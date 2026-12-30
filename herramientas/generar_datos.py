"""Construye datos/ a partir de herramientas/fuente/ (OpenStreetMap + Terrain Tiles).

  python herramientas/generar_datos.py

Coordenadas del juego: metros; origen en el parque principal de Cumbal; x crece al este, z al sur.
"""
import gzip, json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
FUENTE, SALIDA = os.path.join(AQUI, 'fuente'), os.path.join(AQUI, '..', 'datos')
LAT0, LON0 = 0.90966, -77.79247
KX, KZ = 111306.0, 110574.0
X0, Z0, LADO, N = -19500.0, -9000.0, 24000.0, 1025
BASE = 1700.0
rng = np.random.default_rng(1924)

def xz(la, lo): return (lo - LON0) * KX, -(la - LAT0) * KZ

# ---------- utilidades ----------
def suavizar(a, s):
    r = int(3 * s + 1); k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s)); k /= k.sum()
    for eje in (0, 1):
        p = np.pad(a, [(r, r) if i == eje else (0, 0) for i in (0, 1)], mode='edge')
        a = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), eje, p)
    return a

def muestrear(m, u, v):
    u = np.clip(u, 0, m.shape[1] - 1.001); v = np.clip(v, 0, m.shape[0] - 1.001)
    i, j = u.astype(int), v.astype(int); a, b = u - i, v - j
    return (m[j, i] * (1 - a) + m[j, i + 1] * a) * (1 - b) + (m[j + 1, i] * (1 - a) + m[j + 1, i + 1] * a) * b

def ruido(n, celdas):
    g = rng.random((celdas + 2, celdas + 2)); t = np.linspace(0, celdas, n, endpoint=False)
    s = lambda f: f * f * (3 - 2 * f)
    i = t.astype(int); f = s(t - i)
    A = g[np.ix_(i, i)] * (1 - f)[None] + g[np.ix_(i, i + 1)] * f[None]
    B = g[np.ix_(i + 1, i)] * (1 - f)[None] + g[np.ix_(i + 1, i + 1)] * f[None]
    return A * (1 - f)[:, None] + B * f[:, None]

# ---------- OSM ----------
osm = {}
for f in ('osm_region.json', 'osm_casco.json'):
    for e in json.load(open(os.path.join(FUENTE, f), encoding='utf8'))['elements']:
        osm[e['type'], e['id']] = e
osm = list(osm.values())
linea = lambda e: [xz(p['lat'], p['lon']) for p in e.get('geometry', []) if p]
dentro = lambda x, z, m=0: X0 + m < x < X0 + LADO - m and Z0 + m < z < Z0 + LADO - m

ANCHO = dict(trunk=8, trunk_link=6, primary=8, secondary=7.5, tertiary=7, residential=6.5, unclassified=5, service=4, track=3.4, path=1.5, footway=1.8)
vias, rios, aguas, lugares, edificios = [], [], [], [], []
laguna = None
for e in osm:
    t = e.get('tags', {})
    if e['type'] == 'way':
        p = linea(e)
        if 'highway' in t and t['highway'] in ANCHO:
            tramo = []
            for q in p + [None]:
                if q and dentro(*q, 60): tramo.append(q)
                else:
                    if len(tramo) > 1:
                        v = dict(t=t['highway'], p=[round(c, 1) for q2 in tramo for c in q2])
                        if t.get('name'): v['n'] = t['name']
                        vias.append(v)
                    tramo = []
        elif 'waterway' in t:
            p = [q for q in p if dentro(*q, 60)]
            if len(p) > 1: rios.append(dict(t=t['waterway'], p=[round(c, 1) for q in p for c in q]))
        elif t.get('natural') == 'water' and len(p) > 3 and all(dentro(*q, 60) for q in p):
            if t.get('name') == 'Laguna de la Bolsa': laguna = p
            else: aguas.append([round(c, 1) for q in p for c in q])
        elif 'building' in t and len(p) > 3 and t.get('name') not in ('Parroquia San Pedro Apóstol', 'Alcaldía Municipal') and dentro(*p[0], 60):
            q = np.array(p[:-1]); mejor = None
            for a, b in zip(q, np.roll(q, -1, 0)):           # rectángulo mínimo
                an = math.atan2(b[1] - a[1], b[0] - a[0]); c, s = math.cos(an), math.sin(an)
                r = q @ np.array([[c, -s], [s, c]]); mi, ma = r.min(0), r.max(0); area = np.prod(ma - mi)
                if mejor is None or area < mejor[0]:
                    m = (mi + ma) / 2; mejor = (area, m[0] * c - m[1] * s, m[0] * s + m[1] * c, *(ma - mi), an)
            edificios.append(dict(n=t.get('name', ''), r=[round(float(v), 3) for v in mejor[1:]]))
    elif e['type'] == 'node' and 'name' in t and ('place' in t or t.get('natural') in ('peak', 'volcano')):
        x, z = xz(e['lat'], e['lon'])
        if dentro(x, z) and t['name'] != 'Cumbal': lugares.append(dict(n=t['name'], t=t.get('place') or t['natural'], x=round(x), z=round(z)))
assert laguna
# Bahía del embarcadero: OSM la corta 10-30 m agua adentro; esta orilla se leyó en imagen aérea (zoom 18).
ORILLA = [(-3691,-3688),(-3672,-3650),(-3635,-3620),(-3613,-3607),(-3572,-3579),(-3573,-3572),(-3582,-3562),(-3579,-3551),(-3564,-3542),(-3558,-3546),(-3551,-3542),(-3537,-3532),(-3531,-3522),(-3535,-3510),(-3534,-3501),(-3522,-3490),(-3515,-3476),(-3505,-3460),(-3493,-3446),(-3475,-3443),(-3461,-3436),(-3441,-3432),(-3376,-3429),(-3295,-3435),(-3282,-3402)]
pts = [tuple(map(float, q)) for q in laguna]; pts = pts[:-1] if pts[0] == pts[-1] else pts
cerca_de = lambda x, z: min(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - x, pts[i][1] - z))
ia, ib = cerca_de(-3688.5, -3676.5), cerca_de(-3284.9, -3394.6); n_ = len(pts)
if (ib - ia) % n_ < (ia - ib) % n_: laguna = [pts[(ib + 1 + k) % n_] for k in range((ia - ib - 1) % n_)] + ORILLA
else: laguna = [pts[(ia + 1 + k) % n_] for k in range((ib - ia - 1) % n_)] + ORILLA[::-1]
laguna.append(laguna[0])
vias.append(dict(t='unclassified', p=[-3707, -3265, -3690, -3320, -3670, -3390, -3657, -3420, -3645, -3447, -3632, -3470, -3620, -3485, -3603, -3497]))   # acceso al embarcadero, visible en la imagen aérea

# ---------- relieve ----------
d = np.load(os.path.join(FUENTE, 'relieve_terrarium.npz')); M = suavizar(d['M'], 1.1); n = 2 ** int(d['Z'])
g = np.linspace(0, LADO, N); GX, GZ = np.meshgrid(X0 + g, Z0 + g)
lo = LON0 + GX / KX; la = np.radians(LAT0 - GZ / KZ)
u = ((lo + 180) / 360 * n - d['x0']) * 256; v = ((1 - np.arcsinh(np.tan(la)) / math.pi) / 2 * n - d['y0']) * 256
H = muestrear(M, u - .5, v - .5)
liso = suavizar(H, 4)                                         # el casco se alisa: el satélite ve techos, no calles
w = np.clip(1.6 - np.hypot(GX, GZ) / 900, 0, 1); w = w * w * (3 - 2 * w); H = H * (1 - w) + liso * w
celda = LADO / (N - 1)
def mascara(pol, n, sup=4):
    im = Image.new('L', (n * sup, n * sup)); k = (n - 1) * sup / LADO
    ImageDraw.Draw(im).polygon([((x - X0) * k + sup / 2, (z - Z0) * k + sup / 2) for x, z in pol], fill=255)
    return np.asarray(im.resize((n, n), Image.BOX)) / 255
ml = mascara(laguna, N); dentroL = ml > .5
nivel = float(np.median(H[ml > .99]))
fondo = suavizar(ml, 2.2)
H = np.where(dentroL, nivel - .6 - 9 * np.clip(fondo - .45, 0, 1), np.where(suavizar(ml, 3) > .02, np.maximum(H, nivel + .5), H))
# lagunas de montaña: se aplana su lecho para que quepa un espejo de agua
area = lambda p: abs(sum(p[i] * p[(i + 3) % len(p)] - p[(i + 2) % len(p)] * p[i + 1] for i in range(0, len(p), 2))) / 2
aguas = [a for a in aguas if area(a) > 60]; lagos = []
for a in aguas:
    if area(a) < 3000: lagos.append(dict(p=a)); continue
    m = mascara([(a[i], a[i + 1]) for i in range(0, len(a), 2)], N); y = float(np.percentile(H[m > .3], 25))
    H = np.where(m > .3, y - 1.4, np.where(suavizar(m, 1.2) > .02, np.maximum(H, y + .3), H)); lagos.append(dict(p=a, y=round(y, 2)))
q = np.clip(np.round((H - BASE) * 10), 0, 65535).astype(np.int64)
dif = np.diff(q, axis=1, prepend=0); dif[:, 0] = np.diff(q[:, 0], prepend=0)
dif16 = dif.astype('<i2'); assert (dif16 == dif).all()
b = dif16.view(np.uint8).reshape(-1, 2)
with open(os.path.join(SALIDA, 'relieve.bin.gz'), 'wb') as f:   # bytes bajos y altos aparte: comprime mejor
    f.write(gzip.compress(b[:, 0].tobytes() + b[:, 1].tobytes(), 9, mtime=0))

json.dump(dict(x0=X0, z0=Z0, lado=LADO, n=N, base=BASE, laguna=dict(nivel=round(nivel, 2), p=[round(c, 1) for q2 in laguna for c in q2]),
     vias=vias, rios=rios, aguas=lagos, lugares=lugares, edificios=edificios),
     open(os.path.join(SALIDA, 'mundo.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

# ---------- color del suelo ----------
T = 2048; px = LADO / T; e = (np.arange(T) + .5) * px / celda; EX, EZ = np.meshgrid(e, e)
h = muestrear(H, EX, EZ); gz, gx = np.gradient(h, px); pend = np.hypot(gx, gz)
f1, f2, f3 = ruido(T, 40), ruido(T, 170), ruido(T, 700)
fb = f1 * .5 + f2 * .3 + f3 * .2
PX = X0 + (np.arange(T) + .5) * px; XX, ZZ = np.meshgrid(PX, Z0 + (np.arange(T) + .5) * px)
C = lambda *c: np.array(c, float)
# parcelas: Voronoi sobre rejilla girada (la «colcha de retazos» nariñense)
an = .35 + .5 * (f1 - .5); ca, sa = math.cos(.3), math.sin(.3)
U = (XX * ca + ZZ * sa) / 150 + 1.1 * f2; V = (-XX * sa + ZZ * ca) / 85 + 1.1 * f1
ui, vi = np.floor(U).astype(int), np.floor(V).astype(int); d1 = np.full((T, T), 9.); d2 = d1.copy(); idx = np.zeros((T, T), int)
azar = lambda a, b, s: np.modf(np.abs(np.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453))[0]
for i in (-1, 0, 1):
    for j in (-1, 0, 1):
        a, b2 = ui + i, vi + j; dd = np.maximum(np.abs(a + .2 + .6 * azar(a, b2, 1) - U), np.abs(b2 + .2 + .6 * azar(a, b2, 2) - V))
        cerca = dd < d1; d2 = np.where(cerca, d1, np.minimum(d2, dd)); d1 = np.where(cerca, dd, d1); idx = np.where(cerca, a * 7919 + b2, idx)
paleta = np.array([[92, 122, 52], [108, 138, 60], [82, 112, 50], [124, 146, 72], [70, 98, 46], [140, 146, 84], [102, 82, 56], [96, 130, 58], [116, 128, 62], [84, 118, 54]], float)
campo = paleta[np.floor(azar(idx, 3, 5) * 10).astype(int)] * (.88 + .24 * f3[..., None])
seto = np.clip(1 - (d2 - d1) / .1, 0, 1)[..., None] * .72
campo = campo * (1 - seto) + C(40, 58, 32) * seto
monte = C(62, 84, 42) * (.75 + .5 * f3[..., None])
pajonal = (C(134, 116, 76) * f2[..., None] + C(112, 96, 62) * (1 - f2[..., None])) * (.82 + .36 * f3[..., None])
roca = (C(112, 102, 92) * f2[..., None] + C(88, 80, 74) * (1 - f2[..., None])) * (.75 + .5 * f3[..., None])
paso = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))[..., None]
c = campo; r = paso(.24, .42, pend + .12 * (fb - .5)); c = c * (1 - r) + monte * r
r = paso(3440, 3600, h + 160 * (fb - .5)); c = c * (1 - r) + pajonal * r
# alrededor de la laguna las faldas son monte oscuro y solo las cimas quedan pardas
cerca = paso(0, .35, 1 - np.hypot(XX + 2100, ZZ + 4700) / 5600); r = cerca * paso(3440, 3490, h + 60 * (fb - .5)) * (1 - paso(3600, 3760, h + 260 * (fb - .5))) * paso(.05, .16, pend + .1 * (f2 - .5))
c = c * (1 - r * .85) + (C(58, 66, 42) * f3[..., None] + C(76, 70, 48) * (1 - f3[..., None])) * r * .85
r = cerca * paso(3580, 3740, h) * .6; c = c * (1 - r) + C(122, 108, 78) * (.8 + .4 * f3[..., None]) * r
r = np.maximum(paso(4080, 4380, h + 300 * (fb - .5)), paso(.75, 1.05, pend + .3 * (fb - .5)) * paso(3300, 3700, h)); c = c * (1 - r) + roca * r
def mancha(x, z, rx, rz, color, f=1., g=0., borde=.45):
    """Mezcla una elipse girada g de contorno irregular; colores tomados de imagen aérea y fotos."""
    m = max(rx, rz) * 1.7; i0, i1 = (np.clip([(x - m - X0) / px, (x + m - X0) / px], 0, T)).astype(int); j0, j1 = (np.clip([(z - m - Z0) / px, (z + m - Z0) / px], 0, T)).astype(int); W = np.s_[j0:j1, i0:i1]
    dx, dz = XX[W] - x, ZZ[W] - z; a = (dx * math.cos(g) + dz * math.sin(g)) / rx; b2 = (-dx * math.sin(g) + dz * math.cos(g)) / rz
    r = paso(0, borde, 1 - np.hypot(a, b2) + .9 * (fb[W] - .5)) * f; c[W] = c[W] * (1 - r) + C(*color) * (.86 + .28 * f3[W][..., None]) * r
radial = lambda x, z, k: (.5 + .5 * np.sin(np.arctan2(ZZ - z, XX - x) * k + 5 * f2))[..., None]
# faldas altas del Cumbal: gris violáceo con vetas pardo rosadas
r = paso(4120, 4420, h) * (np.hypot(XX + 11000, ZZ + 4800) < 3200)[..., None]; t = radial(-10900, -4900, 23); c = c * (1 - r * .75) + (C(122, 112, 118) * (1 - t) + C(146, 124, 114) * t) * (.8 + .4 * f3[..., None]) * r * .75
mancha(-10760, -4700, 300, 280, (188, 162, 102), .8); mancha(-10700, -4760, 90, 60, (217, 211, 196), .7); mancha(-10855, -5140, 75, 60, (217, 211, 196), .7)      # collado ocre
mancha(-10400, -5150, 330, 300, (143, 139, 132), .7); mancha(-10400, -5150, 255, 235, (214, 200, 178), .92); r = (1 - np.clip(np.hypot(XX + 10400, ZZ + 5150) / 420, 0, 1))[..., None] * radial(-10400, -5150, 11) ** 4 * .6; c = c * (1 - r) + C(176, 108, 84) * r
mancha(-10470, -5110, 90, 60, (208, 208, 146), .8); mancha(-10250, -5180, 95, 45, (214, 214, 168), .8); mancha(-10345, -5190, 58, 24, (62, 70, 66), .8)               # cono nororiental
mancha(-11595, -4510, 125, 115, (163, 154, 130), .9); mancha(-11690, -4570, 70, 34, (150, 104, 84), .6, .8); mancha(-11553, -4164, 95, 70, (82, 78, 72), .8)         # La Plazuela y colada
for x, z, q in ((-11947, -4448, 46), (-11857, -4480, 34), (-11663, -4194, 52), (-11770, -4078, 48), (-11401, -4460, 26), (-11457, -4403, 26)): mancha(x, z, q, q * .7, (206, 204, 190), .85)
# Chiles: anfiteatro ocre al norte, ladera rojiza al sureste
r = paso(4250, 4500, h) * (np.hypot(XX + 16100, ZZ - 10266) < 1500)[..., None] * .6; c = c * (1 - r) + C(116, 98, 78) * (.8 + .4 * f3[..., None]) * r
mancha(-15960, 9760, 420, 560, (176, 140, 84), .75, -.35); mancha(-15750, 10700, 260, 330, (154, 114, 96), .65); mancha(-14954, 11820, 75, 60, (216, 210, 196), .85)
r = paso(4690, 4760, h + 110 * (fb - .5)) * .45; c = c * (1 - r) + C(226, 230, 234) * r                 # escarcha rala, solo en lo más alto
mancha(-16100, 10266, 130, 130, (150, 114, 92), .85)                                                # cumbre pardo rojiza del Chiles
r = np.clip(suavizar(ml, 1.6), 0, 1); r = np.asarray(Image.fromarray((r * 255).astype('uint8')).resize((T, T), Image.BICUBIC))[..., None] / 255
c = c * (1 - r * .8) + (C(92, 66, 46) * f3[..., None] + C(62, 46, 34) * (1 - f3[..., None])) * r * .8  # juncal de la orilla, pardo rojizo en la aérea
for x, z, a, b, g in ((-3836, -3666, 125, 85, 0), (-3203, -3355, 400, 140, -.59), (-2950, -3480, 150, 190, 0), (-3752, -4108, 85, 110, 0), (-3513, -4347, 95, 120, 0), (-3800, -4290, 120, 110, 0)): mancha(x, z, a, b, (84, 58, 42), .85, g, .3)
im = Image.fromarray(np.clip(c, 0, 255).astype('uint8')); S = 2; im = im.resize((T * S, T * S), Image.BICUBIC); D = ImageDraw.Draw(im); k = T * S / LADO
P = lambda p: [((p[i] - X0) * k, (p[i + 1] - Z0) * k) for i in range(0, len(p), 2)]
for r in rios: D.line(P(r['p']), fill=(62, 92, 62) if r['t'] == 'stream' else (74, 104, 100), width=2 if r['t'] == 'stream' else 3)
for a in aguas: D.polygon(P(a), fill=(30, 58, 54), outline=(96, 66, 46))
COL = dict(track=(142, 122, 92), path=(136, 120, 90), footway=(136, 120, 90), unclassified=(150, 134, 108))
for v in vias: D.line(P(v['p']), fill=COL.get(v['t'], (120, 118, 114)), width=max(1, round(ANCHO[v['t']] * k)))
im = im.resize((T, T), Image.LANCZOS); im.save(os.path.join(SALIDA, 'suelo.webp'), quality=82, method=6)
# mapa con sombreado
luz = np.clip((gx * .7 + gz * .7) / np.sqrt(1 + pend ** 2) * 1.1 + .92, .35, 1.35)[..., None]
m = Image.fromarray(np.clip(np.asarray(im) * luz * 1.12 + 6, 0, 255).astype('uint8')); D = ImageDraw.Draw(m); k = T / LADO
D.polygon(P([c2 for q2 in laguna for c2 in q2]), fill=(72, 118, 142))
for v in vias:
    if v['t'] in ('primary', 'secondary', 'tertiary', 'trunk', 'unclassified'): D.line(P(v['p']), fill=(240, 226, 190), width=2)
m.save(os.path.join(SALIDA, 'mapa.webp'), quality=80, method=6)
print('vias', len(vias), 'km', round(sum(math.hypot(v['p'][i + 2] - v['p'][i], v['p'][i + 3] - v['p'][i + 1]) for v in vias for i in range(0, len(v['p']) - 2, 2)) / 1000),
      '| edificios', len(edificios), '| lugares', len(lugares), '| laguna', round(nivel, 1), 'm', len(laguna), 'pts', '| cota', H.min(), H.max())
