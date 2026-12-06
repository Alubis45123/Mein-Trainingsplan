"""Rebuild the original instrument numerals with fontTools (development only)."""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path

# Wide optical readout. Rounded outer counters and tapering joins, with a fixed advance.
outlines = {
    '0': 'M20 0H46Q65 0 65 19V61Q65 80 48 80H20Q2 80 2 62V19Q2 0 20 0Z M20 7Q9 7 9 19V61Q9 73 20 73H46Q58 73 58 61V19Q58 7 46 7Z',
    '1': 'M32 0H40V73H55V80H17V73H32V10L15 23L11 17Z',
    '2': 'M19 0H45Q63 0 63 18V25Q63 34 52 41L18 60Q9 65 9 73H64V80H2V70Q2 60 15 54L48 35Q56 30 56 24V18Q56 7 45 7H20Q9 7 9 19H2Q2 0 19 0Z',
    '3': 'M4 0H45Q63 0 63 18V23Q62 34 52 38Q64 41 64 54V62Q64 80 46 80H3V73H45Q57 73 57 61V54Q57 42 45 42H23V35H45Q56 35 56 23V18Q56 7 45 7H4Z',
    '4': 'M37 0H51V53H65V60H51V80H44V60H1V54Z M44 5L11 53H44Z',
    '5': 'M5 0H62V7H12L10 33H45Q63 33 63 50V62Q63 80 44 80H4V73H44Q56 73 56 61V51Q56 40 44 40H3Z',
    '6': 'M21 0H59V7H22Q9 7 9 20V37Q14 33 22 33H44Q64 33 64 51V62Q64 80 46 80H21Q2 80 2 61V20Q2 0 21 0Z M21 40Q9 40 9 52V61Q9 73 21 73H46Q57 73 57 61V51Q57 40 45 40Z',
    '7': 'M2 0H65V6L28 80H20L56 7H2Z',
    '8': 'M20 0H45Q63 0 63 18V23Q63 34 53 38Q66 42 66 54V62Q66 80 47 80H20Q1 80 1 62V54Q1 42 13 38Q4 35 4 24V18Q4 0 20 0Z M21 7Q11 7 11 18V23Q11 35 22 35H44Q56 35 56 23V18Q56 7 45 7Z M20 42Q8 42 8 54V61Q8 73 20 73H47Q59 73 59 61V54Q59 42 46 42Z',
    '9': 'M20 0H46Q65 0 65 19V60Q65 80 46 80H9V73H46Q58 73 58 61V43Q53 48 45 48H20Q2 48 2 30V19Q2 0 20 0Z M20 7Q9 7 9 19V30Q9 41 20 41H45Q58 41 58 29V19Q58 7 46 7Z',
    ':': 'M4 23H12L14 25V31H6L4 29Z M4 53H12L14 55V61H6L4 59Z',
    '.': 'M5 71H13L15 73V80H5Z', ',': 'M5 71H14L16 73V79L10 90H5L9 80H5Z',
    '−': 'M3 38H45V47H3Z', '-': 'M3 38H35V46H3Z',
    '+': 'M20 21H29V37H46V46H29V63H20V46H3V37H20Z'
}
names = {c: f'u{ord(c):04X}' for c in outlines}
font = FontBuilder(1000, isTTF=True)
font.setupGlyphOrder(['.notdef', *names.values()])
font.setupCharacterMap({ord(c): name for c, name in names.items()})
glyphs = {'.notdef': TTGlyphPen(None).glyph()}
metrics = {'.notdef': (640, 0)}
for character, path in outlines.items():
    pen = TTGlyphPen(None)
    parse_path(path, TransformPen(pen, (10, 0, 0, -10, 30, 800)))
    glyph = pen.glyph()
    glyphs[names[character]] = glyph
    advance = 738 if character.isdigit() else 220 if character in ':.,' else 530
    metrics[names[character]] = (advance, min(p[0] for p in glyph.coordinates))
font.setupGlyf(glyphs)
font.setupHorizontalMetrics(metrics)
font.setupHorizontalHeader(ascent=850, descent=-150)
font.setupNameTable({'familyName': 'Orbital Numerals', 'styleName': 'Regular', 'fullName': 'Orbital Numerals Regular',
                     'psName': 'OrbitalNumerals-Regular', 'version': 'Version 2.1'})
font.setupOS2(sTypoAscender=850, sTypoDescender=-150, usWinAscent=850, usWinDescent=150,
              sCapHeight=800, fsSelection=0x40)
font.setupPost()
font.save(Path(__file__).resolve().parents[1] / 'assets/fonts/um-instrument.ttf')
