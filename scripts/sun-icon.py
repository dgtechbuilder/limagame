"""The game's one sun: Dean's flat yellow sun (two-tone disc, 24 round rays, long and short in turn), drawn as vectors
so it stays sharp at any size. Writes public/assets/icons/sun.svg (pictures, `icon('sun')`) and puts the same sun
into the icon font (src/fonts/twemoji.woff2) as the glyph for ☀ / ☀️, so every sun in text, on the canvas and in
pictures is this one. Run after changing the drawing: python3 scripts/sun-icon.py  (needs: pip install fonttools brotli)

Measured from the 512 px source picture: disc r 128 at (256, 256); the lighter face is a circle r 126 at (294, 287)
cut to the disc; rays start 152 from the centre, long ones end at 232 (16 wide), short ones at 201.5 (15 wide).
The upper-left rays (225° round to 45°, clockwise from the top) are the darker yellow, like the disc's rim."""
import math
import os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DARK, LIGHT = '#FFC000', '#FFCF00'
C, R = 256.0, 128.0
FACE_X, FACE_Y, FACE_R = 294.0, 287.0, 126.0
# the picture's own edges (the source has 16 px of empty margin all round): the art fills its box edge to edge
VIEW = (16, 16, 480, 480)


def f(n):
    return ('%.2f' % n).rstrip('0').rstrip('.')


def ray(k):
    """One ray as a closed stadium path: k = 0..23, every 15°, clockwise from the top."""
    a = math.radians(k * 15)
    long = k % 2 == 0
    r0, r1, w = 152.0, (232.0 if long else 201.5), (16.0 if long else 15.0)
    ux, uy = math.sin(a), -math.cos(a)  # outward
    nx, ny = -uy, ux  # across
    h = w / 2
    x0, y0, x1, y1 = C + ux * r0, C + uy * r0, C + ux * r1, C + uy * r1
    p = lambda x, y: f(x) + ' ' + f(y)
    return (
        f'M{p(x0 + nx * h, y0 + ny * h)} L{p(x1 + nx * h, y1 + ny * h)} '
        f'A{f(h)} {f(h)} 0 0 0 {p(x1 - nx * h, y1 - ny * h)} '
        f'L{p(x0 - nx * h, y0 - ny * h)} A{f(h)} {f(h)} 0 0 0 {p(x0 + nx * h, y0 + ny * h)} Z'
    )


def dark_ray(k):
    deg = k * 15
    return deg >= 225 or deg <= 45


def circle(cx, cy, r):
    return f'M{f(cx - r)} {f(cy)} A{f(r)} {f(r)} 0 1 0 {f(cx + r)} {f(cy)} A{f(r)} {f(r)} 0 1 0 {f(cx - r)} {f(cy)} Z'


def face():
    """The lighter face: the circle at (294, 287) cut to the disc, a lens of two arcs."""
    dx, dy = FACE_X - C, FACE_Y - C
    d = math.hypot(dx, dy)
    a = (R * R - FACE_R * FACE_R + d * d) / (2 * d)
    h = math.sqrt(R * R - a * a)
    mx, my = C + a * dx / d, C + a * dy / d
    p1 = (mx + h * dy / d, my - h * dx / d)  # upper right
    p2 = (mx - h * dy / d, my + h * dx / d)  # lower left
    # from p1 along the face circle through its upper-left side to p2, then back along the disc's lower-right rim
    return (
        f'M{f(p1[0])} {f(p1[1])} A{f(FACE_R)} {f(FACE_R)} 0 0 0 {f(p2[0])} {f(p2[1])} '
        f'A{f(R)} {f(R)} 0 0 0 {f(p1[0])} {f(p1[1])} Z'
    )


LAYERS = [
    (DARK, ' '.join(ray(k) for k in range(24) if dark_ray(k))),
    (LIGHT, ' '.join(ray(k) for k in range(24) if not dark_ray(k))),
    (DARK, circle(C, C, R)),
    (LIGHT, face()),
]


def write_svg():
    body = ''.join(f'<path fill="{c}" d="{d}"/>' for c, d in LAYERS)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str, VIEW))}">{body}</svg>\n'
    out = os.path.join(ROOT, 'public/assets/icons/sun.svg')
    with open(out, 'w') as fh:
        fh.write(svg)
    print('wrote', os.path.relpath(out, ROOT))


def write_font():
    from fontTools.ttLib import TTFont
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    from fontTools.pens.cu2quPen import Cu2QuPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.svgLib.path import parse_path
    from fontTools.ttLib.tables.C_O_L_R_ import LayerRecord

    path = os.path.join(ROOT, 'src/fonts/twemoji.woff2')
    font = TTFont(path)
    glyf, hmtx, colr, cpal = font['glyf'], font['hmtx'], font['COLR'], font['CPAL']
    base = font.getBestCmap()[0x2600]
    # Twemoji's emoji box in this font: x 0..512, y -64..448 (y up); the sun's box fills it
    vx, vy, vw, vh = VIEW
    s = 512 / vw
    matrix = (s, 0, 0, -s, -vx * s, 448 + vy * s)

    def colour(hexstr):
        rgba = tuple(int(hexstr[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
        pal = cpal.palettes[0]
        for i, c in enumerate(pal):
            if (c.red, c.green, c.blue, c.alpha) == rgba:
                return i
        from fontTools.ttLib.tables.C_P_A_L_ import Color
        for p in cpal.palettes:
            p.append(Color(red=rgba[0], green=rgba[1], blue=rgba[2], alpha=255))
        cpal.numPaletteEntries += 1
        return len(pal) - 1

    order = font.getGlyphOrder()
    layers = []
    for i, (c, d) in enumerate(LAYERS):
        name = f'{base}_sun{i}'
        pen = TTGlyphPen(None)
        parse_path(d, TransformPen(Cu2QuPen(pen, max_err=0.5, reverse_direction=True), matrix))
        g = pen.glyph()
        if name not in glyf:
            order.append(name)
        glyf[name] = g
        g.recalcBounds(glyf)
        hmtx[name] = (512, g.xMin)
        layers.append(LayerRecord(name=name, colorID=colour(c)))
    font.setGlyphOrder(order)
    colr[base] = layers
    font['maxp'].numGlyphs = len(order)
    font.flavor = 'woff2'
    font.save(path)
    print('wrote', os.path.relpath(path, ROOT), 'glyph', base)


if __name__ == '__main__':
    write_svg()
    write_font()
