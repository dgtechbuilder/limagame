"""Cut the game's UI art out of Dean's Figma exports. Nothing is redrawn: each piece is the Figma layer itself, cropped.

    python3 scripts/figma-art.py        design-refs/lima-kit/*.svg  ->  src/art/lima/*.svg

The exports are whole Figma sections saved as SVG (Figma's own export, text outlined):
  lima-*.svg            "Lima UX Modal" (tFhiqqXalAtzvEwXEEW4zJ): the source for pop-ups, signposts, buttons and slots
  farm-app-modals.svg   "29 Oct Farm Management App" (dvRxEJtTy8rGBPIVmCLb4E, node 19:223): the plain frame with no slots

To take in a changed design, export the section again over the file here and run this. Never edit src/art/lima by hand.
The pieces with wood grain and soft shadows are saved as pictures (HEAVY): as vectors a phone took 27 ms to draw the
frame once, and it is redrawn whenever something on it changes. That step needs node and Playwright's Chromium.
Only the sample words ("CLAIM", "INVENTORY") are left out, because the game writes its own on top.
Checked against Figma by tests/figma-art.spec.ts.
"""
import base64
import copy
import re
import subprocess
import tempfile
from pathlib import Path

from lxml import etree

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'design-refs/lima-kit'
OUT = ROOT / 'src/art/lima'
NS = 'http://www.w3.org/2000/svg'

# piece: (export, layer, crop x y w h, layers left out)
PIECES = {
    'signpost': ('lima-planks', 'Title-Plank', (132, 150, 416, 88), ['Title']),
    'plank': ('lima-planks', 'Title-Plank_2', (922, 152, 320, 66), ['Title_2']),
    'btn-gold': ('lima-buttons', 'Button-Gold', (410, 148, 200, 71), ['Label_2']),
    'btn-gold-pressed': ('lima-buttons', 'Button-Gold-Pressed', (150, 148, 200, 71), ['Label']),
    'btn-green': ('lima-buttons', 'Button-Green', (410, 277, 200, 71), ['Label_4']),
    'btn-green-pressed': ('lima-buttons', 'Button-Green-Pressed', (150, 277, 200, 71), ['Label_3']),
    'btn-wood': ('lima-buttons', 'Button-Wood', (410, 406, 200, 71), ['Label_6']),
    'btn-wood-pressed': ('lima-buttons', 'Button-Wood-Pressed', (150, 406, 200, 71), ['Label_5']),
    'slot': ('lima-slots', 'Slot', (150, 150, 72, 92), []),
    'slot-selected': ('lima-slots', 'Slot-Selected', (260, 150, 72, 92), []),
    # from 2 below its top: in the modal a light line runs there, along the parchment
    'tray': ('lima-slots', 'Slot-Tray', (145, 285, 600, 122), ['Slots']),
    'frame': ('farm-app-modals', 'Wood-Frame_2 Inner-Panel_2', (1000, 180, 760, 540), []),
}


# These are used at many widths. The file fills its box: the art is scaled by height only, cut down the middle, and the
# gap filled by the column of pixels at the cut, so corners, leaves, nails and lip never squash.
ANY_WIDTH = [n for n in PIECES if n.startswith('btn-') or n in ('signpost', 'plank')]

# drawn once into a WebP, at this many times the Figma's size (the game shows them at 0.4 to 0.7, on screens up to 3x)
HEAVY = {'frame': 2, 'tray': 2, 'signpost': 2, 'plank': 2, 'btn-wood': 2, 'btn-wood-pressed': 2}


def pictures(svgs, scale):
    """SVG texts to WebP bytes, by scripts/render-svg.mjs."""
    with tempfile.TemporaryDirectory() as tmp:
        args = []
        for i, svg in enumerate(svgs):
            (Path(tmp) / f'{i}.svg').write_text(svg)
            args += [f'{tmp}/{i}.svg', f'{tmp}/{i}.webp']
        subprocess.run(['node', 'scripts/render-svg.mjs', str(scale), *args], cwd=ROOT, check=True)
        return [(Path(tmp) / f'{i}.webp').read_bytes() for i in range(len(svgs))]


def any_width(svg, box, heavy=0):
    x, y, w, h = box
    cx, far = x + w / 2, 2000
    defs = svg.find(f'{{{NS}}}defs')
    # A plank's soft shadow goes in a picture of its own underneath. The halves of the solid art overlap by a hair, so no
    # line shows where they meet; halves of a see-through shadow can't, or it would double.
    soft = ''
    for lip in svg.xpath('.//*[local-name()="g"][@filter]'):
        soft += etree.tostring(lip, encoding='unicode', with_tail=False)
        del lip.attrib['filter']
    solid = ''.join(etree.tostring(e, encoding='unicode') for e in svg if e is not defs)
    inner = ''.join(etree.tostring(e, encoding='unicode') for e in defs)

    if heavy:
        head = f'<svg xmlns="{NS}" width="{w}" height="{h}" viewBox="{x} {y} {w} {h}" fill="none"><defs>{inner}</defs>'
        layers = [solid, soft] if soft else [solid]
        shots = pictures([head + layer + '</svg>' for layer in layers], heavy)
        solid, soft = ([
            f'<image x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="none" href="data:image/webp;base64,{base64.b64encode(shot).decode()}"/>'
            for shot in shots
        ] + [''])[:2]
        inner = ''

    def mask(name, mx, mw):
        # masks, not clips: a clip would let the lip under the face bleed through at the cut
        return f'<mask id="{name}" maskUnits="userSpaceOnUse" x="{mx}" y="{y}" width="{mw}" height="{h}"><rect x="{mx}" y="{y}" width="{mw}" height="{h}" fill="#fff"/></mask>'

    def half(art, over, at, width, view_x, align, art_x, gap_x):
        # the art up to the cut, then the column at the cut pulled out to the length of the gap
        key = f'{art}{at[0]}'
        return (
            mask(f'{key}a', art_x, w / 2 + over)
            + mask(f'{key}g', gap_x, far)
            + f'<svg x="{at}" width="{width}" height="100%" viewBox="{view_x} {y} 1 {h}" preserveAspectRatio="{align} meet">'
            f'<g mask="url(#{key}a)"><use href="#{art}"/></g>'
            f'<g mask="url(#{key}g)"><svg x="{gap_x - 4}" y="{y}" width="{far + 8}" height="{h}" viewBox="{cx} {y} 1 {h}" preserveAspectRatio="none"><use href="#{art}"/></svg></g></svg>'
        )

    def picture(art, over):
        left = half(art, over, '0', '50.5%' if over else '50%', x, 'xMinYMin', x, cx)
        return left + half(art, over, '50%', '50%', x + w - 1, 'xMaxYMin', cx - over, cx - far)

    art = f'<defs>{inner}<g id="solid">{solid}</g>' + (f'<g id="soft">{soft}</g>' if soft else '') + '</defs>'
    body = (picture('soft', 0) if soft else '') + picture('solid', 1.5)
    return f'<svg xmlns="{NS}" width="100%" height="100%" fill="none">' + (art + body).replace(f' xmlns="{NS}"', '') + '</svg>'


def refs(node):
    text = etree.tostring(node, encoding='unicode')
    return set(re.findall(r'url\(#([^)]+)\)', text)) | set(re.findall(r'href="#([^"]+)"', text))


def cut(export, layers, box, drop, stretch=False, heavy=0):
    root = etree.parse(str(SRC / f'{export}.svg')).getroot()
    by_id = {e.get('id'): e for e in root.iter() if isinstance(e.tag, str) and e.get('id')}
    x, y, w, h = box
    svg = etree.Element(f'{{{NS}}}svg', nsmap={None: NS})
    for k, v in (('width', w), ('height', h), ('viewBox', f'{x} {y} {w} {h}'), ('fill', 'none')):
        svg.set(k, str(v))
    names = layers.split()
    for name in names:
        layer = copy.deepcopy(by_id[name])
        for e in list(layer.iter()):
            if isinstance(e.tag, str) and e.get('id') in drop:
                e.getparent().remove(e)
        svg.append(layer)
    # the gradients, shadows and masks the layers use, and what those use in turn
    defs = etree.Element(f'{{{NS}}}defs')
    have, todo = {e.get('id') for e in svg.iter() if isinstance(e.tag, str)}, refs(svg)
    while todo - have:
        ref = sorted(todo - have)[0]
        d = copy.deepcopy(by_id[ref])
        defs.append(d)
        have |= {e.get('id') for e in d.iter() if isinstance(e.tag, str)}
        todo |= refs(d)
    svg.append(defs)
    # layer names aren't needed in the game; keep only the ids something points at
    for e in svg.iter():
        if isinstance(e.tag, str) and e.get('id') and e.get('id') not in todo:
            del e.attrib['id']
    return any_width(svg, box, heavy) if stretch else etree.tostring(svg, encoding='unicode')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.iterdir():
        old.unlink()
    for name, (export, layers, box, drop) in PIECES.items():
        heavy = HEAVY.get(name, 0)
        out = cut(export, layers, box, drop, name in ANY_WIDTH, heavy)
        if name in ANY_WIDTH or not heavy:
            (OUT / f'{name}.svg').write_text(out)
            continue
        (OUT / f'{name}.webp').write_bytes(pictures([out], heavy)[0])
        if name == 'tray':
            # the Shop's tab column: the same tray stood on end, so its grain runs along it
            x, y, w, h = box
            turned = out.replace(f'width="{w}" height="{h}" viewBox="{x} {y} {w} {h}"', f'width="{h}" height="{w}" viewBox="0 0 {h} {w}"', 1)
            start, end = turned.index('<g'), turned.index('<defs>')
            turned = f'{turned[:start]}<g transform="matrix(0 1 1 0 {-y} {-x})">{turned[start:end]}</g>{turned[end:]}'
            (OUT / 'tray-column.webp').write_bytes(pictures([turned], heavy)[0])
    for f in sorted(OUT.iterdir()):
        print(f'{f.name}  {f.stat().st_size // 1024 + 1} KB')
