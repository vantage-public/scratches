"""Draw a cartoon portrait per cat into web/volunteers/public/portraits/<id>.svg, and write
each cat's look for the bird's-eye map into web/volunteers/src/map/catLooks.json.

Bortis (11) is hand-drawn in web/volunteers/public/bortis.svg and copied as-is.
Run: python3 -I scripts/draw_cats.py
"""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "volunteers" / "public" / "portraits"
LOOKS = ROOT / "web" / "volunteers" / "src" / "map" / "catLooks.json"

# How each cat looks from above on the map: what to draw beyond fur and markings.
# coat: plain | stripes | tuxedo | patches | points ; extra: none | headband | combover | halo | tiara | scarf
TOP_DOWN = {
    1: ("tuxedo", "none"),
    2: ("stripes", "headband"),
    3: ("stripes", "scarf"),
    4: ("patches", "none"),
    5: ("plain", "none"),
    6: ("plain", "tiara"),
    7: ("plain", "halo"),
    8: ("plain", "none"),
    9: ("stripes", "none"),
    10: ("points", "none"),
    11: ("stripes", "combover"),
}
BORTIS_LOOK = {"fur": "#f59f00", "marks": "#d9480f"}

INK = "#2b2118"

# id: (name, fur, markings, stripes, eyes, mood, accessory, bubble, backdrop)
CATS = {
    1: ("Mittens", "#343a40", "#f8f9fa", False, "#40c057", "sweet", "bowtie", "Belly? Go on.", "#d3f9d8"),
    2: ("Thunder", "#868e96", "#495057", True, "#fcc419", "angry", "ninja", "I see ankles.", "#ffc9c9"),
    3: ("Pumpkin", "#f76707", "#d9480f", True, "#f59f00", "sweet", "scarf", "Don't. Stop.", "#fff3bf"),
    4: ("Pepper", "#5c3d2e", "#e8590c", False, "#82c91e", "cheeky", "helmet", "Trousers = ladder.", "#fff3bf"),
    5: ("Salt", "#f8f9fa", "#dee2e6", False, "#4dabf7", "cheeky", "shoelace", "Laces. Now.", "#fff3bf"),
    6: ("Duchess", "#adb5bd", "#868e96", False, "#e8590c", "haughty", "tiara", "Hssss. Charmed.", "#ffc9c9"),
    7: ("Biscuit", "#ffe8cc", "#ffd8a8", False, "#a9713c", "sweet", "halo", "I love you.", "#d3f9d8"),
    8: ("Shadow", "#212529", "#343a40", False, "#ffd43b", "sneaky", "none", "...", "#ffd8a8"),
    9: ("Tiger", "#fd7e14", "#c2410c", True, "#51cf66", "suspicious", "magnifier", "Hmm. Undecided.", "#ffd8a8"),
    10: ("Luna", "#fff4e6", "#5c4033", False, "#339af0", "sleepy", "towel", "Massage time.", "#d3f9d8"),
}


def eyes(mood: str, colour: str, fur: str, line: str) -> str:
    out = []
    for cx in (160, 240):
        if mood == "sleepy":
            out.append(f'<path d="M{cx-20} 192 Q{cx} 204 {cx+20} 192" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/>')
            continue
        if mood == "sneaky":
            # only the eyes glow out of the dark
            out.append(f'<ellipse cx="{cx}" cy="190" rx="22" ry="12" fill="{colour}"/>')
            out.append(f'<ellipse cx="{cx}" cy="190" rx="3" ry="11" fill="{INK}"/>')
            continue
        out.append(f'<ellipse cx="{cx}" cy="190" rx="21" ry="19" fill="#ffffff"/>')
        out.append(f'<circle cx="{cx+2}" cy="192" r="11" fill="{colour}"/>')
        pupil_ry = 9 if mood in ("sweet", "cheeky") else 6
        out.append(f'<ellipse cx="{cx+2}" cy="192" rx="4" ry="{pupil_ry}" fill="{INK}"/>')
        if mood in ("sweet", "cheeky"):
            out.append(f'<circle cx="{cx+6}" cy="186" r="3" fill="#ffffff"/>')
        if mood == "haughty":
            # heavy lids
            out.append(f'<path d="M{cx-22} 188 Q{cx} 168 {cx+22} 188 L{cx+22} 170 L{cx-22} 170 Z" fill="{fur}"/>')
            out.append(f'<path d="M{cx-22} 188 Q{cx} 172 {cx+22} 188" stroke="{line}" stroke-width="3" fill="none"/>')
    # brows
    if mood == "angry":
        out.append(f'<path d="M136 160 L182 176 M264 160 L218 176" stroke="{line}" stroke-width="7" stroke-linecap="round"/>')
    elif mood == "suspicious":
        out.append(f'<path d="M138 172 L182 172" stroke="{line}" stroke-width="6" stroke-linecap="round"/>')
        out.append(f'<path d="M216 160 Q240 146 264 158" stroke="{line}" stroke-width="6" fill="none" stroke-linecap="round"/>')
    return "".join(out)


def mouth(mood: str) -> str:
    nose = '<path d="M190 220 L210 220 L200 232 Z" fill="#e64980"/>'
    shapes = {
        "sweet": '<path d="M180 240 Q190 252 200 240 Q210 252 220 240" stroke="#2b2118" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
        "angry": '<path d="M178 252 L222 252" stroke="#2b2118" stroke-width="4" stroke-linecap="round"/><path d="M186 252 L190 262 L194 252 M206 252 L210 262 L214 252" fill="#ffffff" stroke="#2b2118" stroke-width="2"/>',
        "cheeky": '<path d="M180 240 Q200 262 220 240" stroke="#2b2118" stroke-width="3.5" fill="#c2255c"/><path d="M196 250 Q204 266 212 250" fill="#ff8787"/>',
        "haughty": '<path d="M186 248 Q200 242 214 248" stroke="#2b2118" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
        "sneaky": '<path d="M178 244 Q205 258 224 238" stroke="#ffd43b" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
        "suspicious": '<path d="M184 250 Q200 244 216 252" stroke="#2b2118" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
        "sleepy": '<ellipse cx="200" cy="250" rx="7" ry="9" fill="#c2255c"/><text x="268" y="150" font-family="Trebuchet MS, sans-serif" font-size="26" font-weight="bold" fill="#5c4033">z</text><text x="288" y="126" font-family="Trebuchet MS, sans-serif" font-size="20" font-weight="bold" fill="#5c4033">z</text>',
    }
    return nose + shapes[mood]


def accessory(kind: str, marks: str) -> tuple[str, str]:
    """Returns (behind the head, in front of the head)."""
    if kind == "bowtie":
        return "", '<path d="M170 300 L200 312 L170 326 Z M230 300 L200 312 L230 326 Z" fill="#e03131" stroke="#2b2118" stroke-width="2"/><circle cx="200" cy="312" r="6" fill="#c92a2a"/>'
    if kind == "ninja":
        return ('<path d="M290 150 Q330 140 345 170 M292 160 Q325 168 335 196" stroke="#e03131" stroke-width="9" fill="none" stroke-linecap="round"/>',
                '<path d="M100 150 Q200 118 300 150 L298 168 Q200 138 102 168 Z" fill="#e03131"/>')
    if kind == "scarf":
        return "", '<path d="M120 288 Q200 318 280 288 L282 308 Q200 338 118 308 Z" fill="#5c940d"/><path d="M240 304 L250 360 L272 356 L258 300 Z" fill="#74b816"/>'
    if kind == "helmet":
        return "", '<path d="M108 150 Q200 40 292 150 Z" fill="#fab005" stroke="#2b2118" stroke-width="3"/><circle cx="200" cy="96" r="10" fill="#ffffff" stroke="#2b2118" stroke-width="3"/>'
    if kind == "shoelace":
        return "", '<path d="M150 250 Q175 262 200 252 Q235 238 262 268 Q280 290 300 286" stroke="#339af0" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M150 250 Q175 262 200 252 Q235 238 262 268 Q280 290 300 286" stroke="#1864ab" stroke-width="2" fill="none" stroke-dasharray="6 6"/>'
    if kind == "tiara":
        return "", '<path d="M150 118 L165 88 L182 110 L200 76 L218 110 L235 88 L250 118 Z" fill="#ffd43b" stroke="#f08c00" stroke-width="3"/><circle cx="200" cy="96" r="6" fill="#da77f2"/>'
    if kind == "halo":
        return "", '<ellipse cx="200" cy="72" rx="62" ry="15" fill="none" stroke="#fcc419" stroke-width="8"/>'
    if kind == "magnifier":
        return "", '<path d="M300 300 L338 338" stroke="#5c4033" stroke-width="10" stroke-linecap="round"/><circle cx="286" cy="286" r="26" fill="#e7f5ff" fill-opacity="0.6" stroke="#495057" stroke-width="7"/>'
    if kind == "towel":
        return "", '<path d="M104 150 Q200 70 296 150 Q296 120 270 104 Q200 70 130 104 Q104 120 104 150 Z" fill="#ffffff" stroke="#dee2e6" stroke-width="3"/><path d="M130 116 Q200 86 270 116" stroke="#ffc9c9" stroke-width="4" fill="none"/>'
    return "", ""


def draw(cat_id: int) -> str:
    name, fur, marks, stripes, eye, mood, acc, bubble, backdrop = CATS[cat_id]
    line = "#495057" if fur in ("#212529", "#343a40") else "#2b2118"
    ear_inner = "#ffa8a8"
    behind, front = accessory(acc, marks)
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" width="400" height="420">',
        f"<title>{name}, a cartoon cat</title>",
        f'<circle cx="200" cy="200" r="190" fill="{backdrop}"/>',
        f'<circle cx="200" cy="200" r="150" fill="#ffffff" fill-opacity="0.35"/>',
        # body
        f'<path d="M95 420 C95 330 130 290 200 290 C270 290 305 330 305 420 Z" fill="{fur}"/>',
        f'<ellipse cx="200" cy="380" rx="50" ry="60" fill="{marks}" fill-opacity="0.55"/>',
        behind,
        # ears
        f'<path d="M110 150 L120 55 L185 115 Z" fill="{fur}"/>',
        f'<path d="M290 150 L280 55 L215 115 Z" fill="{fur}"/>',
        f'<path d="M125 135 L130 80 L170 118 Z" fill="{marks if cat_id == 10 else ear_inner}"/>',
        f'<path d="M275 135 L270 80 L230 118 Z" fill="{marks if cat_id == 10 else ear_inner}"/>',
        # head
        f'<ellipse cx="200" cy="195" rx="105" ry="98" fill="{fur}"/>',
    ]
    if cat_id == 6:
        # Duchess's long fur: a ruff around the face
        parts.append(f'<path d="M98 220 Q80 260 110 280 Q120 300 150 296 Q175 312 200 300 Q225 312 250 296 Q280 300 290 280 Q320 260 302 220" fill="{fur}" stroke="{marks}" stroke-width="3"/>')
    if cat_id == 4:
        # tortoiseshell patches
        parts.append(f'<path d="M110 170 Q140 120 190 118 Q160 160 150 210 Q120 210 110 170 Z" fill="{marks}"/>')
        parts.append(f'<path d="M250 230 Q290 220 298 190 Q300 240 260 270 Z" fill="{marks}"/>')
    if cat_id == 1:
        # tuxedo muzzle and chest
        parts.append(f'<path d="M150 215 Q200 180 250 215 Q260 270 200 285 Q140 270 150 215 Z" fill="{marks}"/>')
        parts.append(f'<path d="M160 292 L200 345 L240 292 Z" fill="{marks}"/>')
    if cat_id == 10:
        # Siamese mask
        parts.append(f'<ellipse cx="200" cy="225" rx="58" ry="52" fill="{marks}" fill-opacity="0.85"/>')
    if stripes:
        parts.append(f'<path d="M175 112 Q180 135 172 150 M200 108 Q202 132 200 148 M225 112 Q220 135 228 150" stroke="{marks}" stroke-width="6" fill="none" stroke-linecap="round"/>')
        parts.append(f'<path d="M100 190 Q118 195 128 205 M102 215 Q118 216 128 224 M300 190 Q282 195 272 205 M298 215 Q282 216 272 224" stroke="{marks}" stroke-width="5" fill="none" stroke-linecap="round"/>')
    if mood == "sweet":
        parts.append('<ellipse cx="135" cy="228" rx="16" ry="9" fill="#ff8787" fill-opacity="0.5"/><ellipse cx="265" cy="228" rx="16" ry="9" fill="#ff8787" fill-opacity="0.5"/>')
    parts.append(eyes(mood, eye, fur, line))
    parts.append(mouth(mood))
    whisker = "#adb5bd" if fur in ("#212529", "#343a40") else INK
    parts.append(f'<path d="M150 232 L88 222 M150 242 L86 246 M250 232 L312 222 M250 242 L314 246" stroke="{whisker}" stroke-width="2.5" stroke-linecap="round"/>')
    parts.append(front)
    # speech bubble, sized to the text
    width = max(90, 11 * len(bubble) + 30)
    parts.append(
        f'<path d="M18 30 H{18+width} Q{30+width} 30 {30+width} 42 V74 Q{30+width} 86 {18+width} 86 H70 L50 106 L54 86 H18 Q6 86 6 74 V42 Q6 30 18 30 Z" fill="#ffffff" stroke="{INK}" stroke-width="3"/>'
    )
    parts.append(f'<text x="{18 + width / 2:.0f}" y="65" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-size="18" font-weight="bold" fill="{INK}">{bubble}</text>')
    parts.append("</svg>")
    return "\n".join(p for p in parts if p)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for cat_id in CATS:
        (OUT / f"{cat_id}.svg").write_text(draw(cat_id))
    shutil.copyfile(OUT.parent / "bortis.svg", OUT / "11.svg")
    print(f"drew {len(CATS) + 1} portraits into {OUT.relative_to(ROOT)}")

    looks = {}
    for cat_id, (coat, extra) in TOP_DOWN.items():
        if cat_id in CATS:
            _, fur, marks, *_ = CATS[cat_id]
        else:
            fur, marks = BORTIS_LOOK["fur"], BORTIS_LOOK["marks"]
        looks[str(cat_id)] = {"fur": fur, "marks": marks, "coat": coat, "extra": extra}
    LOOKS.parent.mkdir(parents=True, exist_ok=True)
    LOOKS.write_text(json.dumps(looks, indent=2) + "\n")
    print(f"wrote {len(looks)} map looks into {LOOKS.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
