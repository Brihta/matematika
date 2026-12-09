"""Zimski vzorci (style.css razdelek ZIMA in lik.html, ko ima <html> razred "zima", glej zima.js).
Ponovno risanje: python3 vzorci/zima.py vzorci"""
import math, os, random, sys
out = sys.argv[1]
def save(name, body, vb, extra=''):
    open(os.path.join(out, name), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{extra}>{body}</svg>\n')
f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')

def flake(cx, cy, r, col='#fff', op=.3, sw=None, rot=0):
    """Snežinka s šestimi kraki in dvema vejicama na vsakem kraku (črte z zaobljenimi konci)."""
    sw = sw or max(1, r / 6)
    d = []
    for i in range(6):
        a = math.radians(rot + i * 60)
        ex, ey = cx + r * math.cos(a), cy + r * math.sin(a)
        d.append(f'M{f(cx)} {f(cy)} L{f(ex)} {f(ey)}')
        for t, l in ((.5, .32), (.75, .22)):
            bx, by = cx + r * t * math.cos(a), cy + r * t * math.sin(a)
            for s in (-1, 1):
                b = a + s * math.radians(42)
                d.append(f'M{f(bx)} {f(by)} L{f(bx + r * l * math.cos(b))} {f(by + r * l * math.sin(b))}')
    return f'<path d="{" ".join(d)}" fill="none" stroke="{col}" stroke-opacity="{op}" stroke-width="{f(sw)}" stroke-linecap="round"/>'

def scatter(n, W, H, rmin, rmax, seed, margin=None):
    """Naključne točke, ki ne segajo čez rob ploščice (vzorec se ponavlja brez šiva)."""
    random.seed(seed)
    pts = []
    tries = 0
    while len(pts) < n and tries < 5000:
        tries += 1
        r = random.uniform(rmin, rmax)
        m = margin if margin is not None else r + 2
        x, y = random.uniform(m, W - m), random.uniform(m, H - m)
        if all((x - px) ** 2 + (y - py) ** 2 > (r + pr + 14) ** 2 for px, py, pr in pts):
            pts.append((x, y, r))
    return pts

# 1. Svetla stran (domača stran, Do 20): modrikaste snežinke na skoraj beli podlagi
body = ''.join(flake(x, y, r, '#6f98c9', .2, rot=random.uniform(0, 60)) for x, y, r in scatter(8, 240, 240, 5, 11, 3))
save('snezinke.svg', body, '0 0 240 240')

# 2. Bele snežinke za barvne ploščice in pozdravno kartico
random.seed(11)
pts = scatter(7, 180, 180, 4, 10, 5)
body = ''.join(flake(x, y, r, '#fff', random.choice([.22, .3, .38]), rot=random.uniform(0, 60)) for x, y, r in pts)
body += ''.join(f'<circle cx="{f(random.uniform(4, 176))}" cy="{f(random.uniform(4, 176))}" r="{random.choice([1, 1.3, 1.7])}" fill="#fff" fill-opacity="{random.choice([.3, .45])}"/>' for _ in range(14))
save('snezinke-bele.svg', body, '0 0 180 180')

# 3. Temna stran (poštevanka, tekmovanje): komaj vidne snežinke
body = ''.join(flake(x, y, r, '#cfe2ff', .07, rot=random.uniform(0, 60)) for x, y, r in scatter(6, 260, 260, 6, 12, 8))
save('snezinke-temno.svg', body, '0 0 260 260')

# 4. Bitka: kepe (snežna bitka) namesto zmajevih lusk
def ball(cx, cy, r):
    return (f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="#fff" fill-opacity=".26"/>'
            f'<path d="M{f(cx - r * .8)} {f(cy + r * .35)} A{f(r)} {f(r)} 0 0 0 {f(cx + r * .8)} {f(cy + r * .35)}" fill="none" stroke="#2b1406" stroke-opacity=".10" stroke-width="2"/>'
            f'<circle cx="{f(cx - r * .35)}" cy="{f(cy - r * .35)}" r="{f(r * .28)}" fill="#fff" fill-opacity=".35"/>')
save('kepe.svg', ball(11, 10, 7.5) + ball(33, 30, 7.5), '0 0 44 40')

# 5. Snežna odeja na zgornjem robu ploščic (ponavlja se vodoravno)
cap = ('M0 0 H160 V10 C150 14 142 10 134 12 C128 13 126 19 122 19 C118 19 118 13 112 12 C100 10 92 15 80 13 '
       'C70 11 64 9 56 12 C50 14 49 21 45 21 C41 21 41 14 36 12 C26 9 14 14 0 10 Z')
save('sneg-rob.svg', f'<path d="{cap}" fill="#c9dcf1" transform="translate(0 2)"/><path d="{cap}" fill="#fff"/>', '0 0 160 24',
     ' preserveAspectRatio="none"')

# 6. Sneg, ki pada (domača stran): dve plasti, bele pike z nežnim modrim robom (vidne na beli in temni podlagi)
def snow_tile(name, W, n, rmin, rmax, seed, flakes=0):
    random.seed(seed)
    pts = scatter(n, W, W, rmin, rmax, seed)
    body = ''.join(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="#fff" stroke="#5f8ec4" stroke-opacity=".35" stroke-width=".8"/>' for x, y, r in pts)
    for x, y, r in scatter(flakes, W, W, 6, 8, seed + 1):
        body += flake(x, y, r, '#5f8ec4', .5, sw=2.6) + flake(x, y, r, '#fff', 1, sw=1.4)
    save(name, body, f'0 0 {W} {W}')
snow_tile('sneg-pada-1.svg', 300, 11, 1.6, 3, 21)
snow_tile('sneg-pada-2.svg', 420, 6, 2.6, 4.2, 22, flakes=2)

# 7. Pozdravna kartica: zvezde in snežinke na nočnem nebu
random.seed(31)
body = ''.join(f'<circle cx="{random.randint(0, 600)}" cy="{random.randint(0, 200)}" r="{random.choice([.8, 1, 1.3, 1.7])}" fill="#fff" fill-opacity="{random.choice([.3, .45, .65])}"/>' for _ in range(56))
body += ''.join(flake(x, y, r, '#fff', random.choice([.2, .28, .36]), rot=random.uniform(0, 60)) for x, y, r in scatter(9, 600, 200, 5, 12, 32))
save('zima-nebo.svg', body, '0 0 600 200', ' preserveAspectRatio="xMidYMid slice"')

# 8. Pozdravna kartica: zasnežena gričevja spodaj, nekaj smrečic (razmerje 15 : 1, v CSS aspect-ratio)
def pine(x, y, k):
    h, w = 34 * k, 22 * k
    tiers = ''.join(f'<path d="M{f(x)} {f(y - h + i * h * .28)} L{f(x + w * (.32 + i * .1))} {f(y - h * .38 + i * h * .28)} L{f(x - w * (.32 + i * .1))} {f(y - h * .38 + i * h * .28)} Z" fill="#1d4a50"/>' for i in range(3))
    snow = f'<path d="M{f(x)} {f(y - h)} L{f(x + w * .2)} {f(y - h * .78)} Q{f(x)} {f(y - h * .84)} {f(x - w * .2)} {f(y - h * .78)} Z" fill="#fff"/>'
    return f'<rect x="{f(x - 2 * k)}" y="{f(y - 6 * k)}" width="{f(4 * k)}" height="{f(7 * k)}" fill="#3b2a20"/>' + tiers + snow
body = ('<path d="M0 22 Q90 12 190 20 T380 17 T600 14 L600 40 L0 40 Z" fill="#cfe3f6" fill-opacity=".55"/>'
        + pine(300, 21, .5) + pine(322, 20, .38) + pine(520, 17, .46) + pine(540, 18, .34)
        + '<path d="M0 30 Q120 22 250 29 T480 25 T600 27 L600 40 L0 40 Z" fill="#fff"/>'
        + '<path d="M30 35 Q120 31 210 34 M360 34 Q450 30 560 33" fill="none" stroke="#d6e6f6" stroke-width="2.4" stroke-linecap="round"/>')
save('zima-hrib.svg', body, '0 0 600 40', ' preserveAspectRatio="none"')

# 8b. Pozdravna kartica: severni sij (zavese svetlobe kot ozadje »Severni sij« v lik.html), desno, stran od besedila
def aurora(uid, top, bot, c, glow, o=1):
    rays = ''.join(f'<rect x="{x}" y="-20" width="{2 + (x * 7 % 5)}" height="260" fill="{glow}" opacity="{f(.15 + (x * 13 % 7) / 18)}"/>' for x in range(-20, 640, 9))
    return (f'<defs><linearGradient id="a{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c}" stop-opacity="0"/><stop offset=".65" stop-color="{c}" stop-opacity=".55"/><stop offset="1" stop-color="{glow}" stop-opacity=".95"/></linearGradient>'
            f'<linearGradient id="a{uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>'
            f'<mask id="a{uid}m"><path d="{top} {bot} Z" fill="url(#a{uid}w)"/></mask><filter id="a{uid}f" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>'
            f'<g opacity="{o}"><g filter="url(#a{uid}f)"><path d="{top} {bot} Z" fill="url(#a{uid})"/></g><g mask="url(#a{uid}m)">{rays}</g>'
            f'<path d="M{bot.lstrip().lstrip("L")}" fill="none" stroke="{glow}" stroke-width="3" opacity=".55" filter="url(#a{uid}f)"/></g>')
body = (aurora(1, 'M200 -10 C280 -30 340 40 430 10 C510 -16 560 20 640 -6', 'L640 80 C560 112 506 64 430 100 C344 140 280 66 200 92', '#3fe0a0', '#b5ffd9', .9)
        + aurora(2, 'M300 -20 C370 -26 440 20 520 -4 C570 -18 610 4 640 -12', 'L640 42 C606 70 566 36 520 60 C440 92 368 44 300 52', '#3fb6e8', '#aef0ff', .75)
        + aurora(3, 'M-20 -14 C60 -4 120 -14 210 -24', 'L210 22 C120 40 60 16 -20 34', '#c06be0', '#ffb8f0', .5))
save('zima-sij.svg', body, '0 0 600 200', ' preserveAspectRatio="xMidYMid slice"')

# 9. Album: papir z drobnimi snežinkami namesto pikic
save('snezinka-papir.svg', flake(20, 20, 4.5, '#7f9fc4', .28, sw=1.1) + '<circle cx="0" cy="0" r="1" fill="#7f9fc4" fill-opacity=".25"/>', '0 0 40 40')

# 10. Snežna kapa na Brihtini znački (Brihta.png: krog s središčem 127, 123 in polmerom ~95 v sliki 256 × 256).
#     Mehke grbine (4,5 na loku) in tri kaplje, ki visijo čez rob značke.
cx, cy, R = 127, 123, 95
a0, a1, n = 200, 340, 160
outer, inner = [], []
for i in range(n + 1):
    u = i / n
    t = math.radians(a0 + (a1 - a0) * u)
    k = math.sin(math.pi * u) ** .5                 # na koncih se odeja stanjša v nič
    ro = R + k * (9 + 3.2 * math.sin(2 * math.pi * u * 4.5 + .6))
    ri = R - 4 * k - sum(dep * math.exp(-((u - c) / .028) ** 2) for c, dep in ((.27, 12), (.6, 9), (.8, 7))) * k
    outer.append((cx + ro * math.cos(t), cy + ro * math.sin(t)))
    inner.append((cx + ri * math.cos(t), cy + ri * math.sin(t)))
pts = outer + inner[::-1]
d = 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts) + ' Z'
save('sneg-kapa.svg', f'<path d="{d}" fill="#c9dcf1" transform="translate(0 3)"/><path d="{d}" fill="#fff" stroke="#b7cde6" stroke-width="1.5" stroke-linejoin="round"/>',
     '0 0 256 256')
print('zimski vzorci narisani')
