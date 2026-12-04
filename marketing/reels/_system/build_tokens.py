"""Generates tokens.css from tokens.json. Run after editing tokens.json:

  python3 marketing/reels/_system/build_tokens.py
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "tokens.json")))

px = lambda v: f"{v}px"
out = ["/* GENERATED from tokens.json by build_tokens.py. Do not edit by hand. */", ":root {"]


def section(name):
    out.append(f"\n  /* {name} */")


section("canvas")
for k, v in T["canvas"].items():
    if k != "fps":
        out.append(f"  --canvas-{k}: {px(v)};")

section("color")
for k, v in T["color"].items():
    out.append(f"  --color-{k}: {v};")

section("font")
for k, v in T["font"].items():
    out.append(f"  --font-{k}: {v};")

section("type")
for name, t in T["type"].items():
    out.append(f"  --type-{name}-size: {px(t['size'])};")
    out.append(f"  --type-{name}-weight: {t['weight']};")
    out.append(f"  --type-{name}-line-height: {t['line-height']};")
    out.append(f"  --type-{name}-tracking: {px(t['tracking'])};")

section("space")
for k, v in T["space"].items():
    out.append(f"  --space-{k}: {px(v)};")

section("radius")
for k, v in T["radius"].items():
    out.append(f"  --radius-{k}: {px(v)};")

section("shadow")
for k, v in T["shadow"].items():
    out.append(f"  --shadow-{k}: {v};")

section("motion")
for k, v in T["motion"].items():
    if k == "ease":
        out.append(f"  --motion-ease: {v};")
    elif k == "enter-offset":
        out.append(f"  --motion-enter-offset: {px(v)};")
    elif k in ("scene-exit-zoom", "cut-bump", "shot-push"):  # unitless scale amounts
        out.append(f"  --motion-{k}: {v};")
    else:
        out.append(f"  --motion-{k}: {v}s;")

out.append("}\n")
open(os.path.join(HERE, "tokens.css"), "w").write("\n".join(out))
print("wrote tokens.css")
