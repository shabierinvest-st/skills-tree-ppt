#!/usr/bin/env python3
"""Build a clickable tree presentation from a JSON file.

    python build.py tree.json out.html              one self-contained HTML file
    python build.py tree.json out.html --fragment   the same page without <html>/<head>,
                                                    for hosts that wrap the page themselves
    python build.py tree.json --check               only validate the JSON

Standard library only. The output needs no network and no other files.
See references/format.md for the JSON format.
"""
import argparse
import html
import json
import re
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent / "assets"

UI = {
    "sv": {
        "overview": "Översikt", "tabs": "Flikar",
        "what": "Vad är det?", "why": "Varför finns det här?", "whyShort": "Varför:",
        "back": "Tillbaka", "all": "Visa alla grenar", "step": "Visa steg för steg", "reset": "Börja om",
        "zoomIn": "Zooma in", "zoomOut": "Zooma ut", "clickHere": "Klicka här",
        "startHere": "<b>Börja här.</b> Klicka på punkten, så växer trädet.",
        "allHint": "<b>Alla grenar.</b> Klicka på en för att gå in i den.",
        "colBranch": "Gren",
        "noscript": "Trädet behöver JavaScript. Skriv ut sidan för att se allt som en tabell.",
    },
    "en": {
        "overview": "Overview", "tabs": "Tabs",
        "what": "What is it?", "why": "Why is it here?", "whyShort": "Why:",
        "back": "Back", "all": "Show all branches", "step": "Show step by step", "reset": "Start over",
        "zoomIn": "Zoom in", "zoomOut": "Zoom out", "clickHere": "Click here",
        "startHere": "<b>Start here.</b> Click the circle and the tree grows.",
        "allHint": "<b>All branches.</b> Click one to open it.",
        "colBranch": "Branch",
        "noscript": "The tree needs JavaScript. Print the page to see everything as a table.",
    },
}
THEME_KEYS = {
    "hero": "--hero", "dark": "--dark", "deep": "--deep", "light": "--light", "bar": "--bar",
    "accent": "--accent", "accentInk": "--accent-ink", "accentBg": "--accent-bg", "note": "--note",
    "bg": "--bg", "surface": "--surface", "ink": "--ink", "muted": "--muted", "line": "--line",
    "rule": "--rule", "chip": "--chip", "on": "--on", "font": "--font",
}
TOP_KEYS = {"lang", "title", "brand", "subtitle", "audience", "footer", "tabs", "ui", "theme", "root"}
NODE_KEYS = {"t", "s", "w", "y", "l", "r", "n", "src", "tag", "html", "bars", "kids",
             "big", "width", "hl", "wideLabels", "tab", "tabLabel", "tabId"}
TEXT_KEYS = ("s", "w", "y", "n", "src")
# Names the claude.ai address bar keeps for itself, and the page's own element ids
RESERVED = {"settings", "sidebar", "customize", "upgrade", "downloads", "main",
            "tree", "treebox", "tworld", "tsvg", "tnodes", "tcrumb", "tree-data",
            "tback", "tall", "treset", "tin", "tout"}
LEVEL = re.compile(r"\[\[([ABCD])\]\]")
TAGMARK = re.compile(r"\[\[tag:([^\]]+)\]\]")
RISKY = re.compile(r"<\s*(script|iframe|object|embed|style)\b|\son\w+\s*=|javascript:", re.I)


class Problems:
    def __init__(self):
        self.errors, self.warnings = [], []

    def err(self, where, msg):
        self.errors.append(f"{where}: {msg}")

    def warn(self, where, msg):
        self.warnings.append(f"{where}: {msg}")


def marks(s):
    """[[A]]..[[D]] become source-level badges, [[tag:text]] becomes a tag chip."""
    s = LEVEL.sub(lambda m: f'<span class="lv {m.group(1)}">{m.group(1)}</span>', s)
    return TAGMARK.sub(lambda m: f'<span class="tag">{html.escape(m.group(1).strip(), quote=False)}</span>', s)


def slug(text, used, prefix="t"):
    s = unicodedata.normalize("NFKD", str(text)).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:40].strip("-") or prefix
    if s[0].isdigit():
        s = prefix + "-" + s
    if s.startswith("pr-"):  # the print blocks use pr-<tab>
        s = "t-" + s
    if s in RESERVED or s.startswith("comment-"):
        s = s + "-1"
    base, i = s, 2
    while s in used:
        s, i = f"{base}-{i}", i + 1
    used.add(s)
    return s


def clean_text(v, where, p):
    if not isinstance(v, str):
        p.err(where, "should be text")
        return ""
    if RISKY.search(v):
        p.warn(where, "contains script-like HTML; the page inserts text as HTML, so remove it unless you wrote it on purpose")
    return marks(v)


def check_node(n, path, depth, p, stats):
    where = " › ".join(path)
    if not isinstance(n, dict):
        p.err(where, "a node must be an object")
        return
    stats["nodes"] += 1
    stats["depth"] = max(stats["depth"], depth)
    for k in n:
        if k not in NODE_KEYS:
            p.warn(where, f"unknown key '{k}' (typo?)")
    t = n.get("t")
    if not isinstance(t, str) or not t.strip():
        p.err(where, "every node needs a title in 't'")
        t = "?"
    n["t"] = t.strip()
    if len(n["t"]) > 48:
        p.warn(where, f"title is {len(n['t'])} characters; keep titles short and put detail in 'w'")
    if depth > 0 and not n.get("w"):
        p.warn(where, "missing 'w' (what is it?)")
    if depth > 0 and not n.get("y"):
        p.warn(where, "missing 'y' (why is it here?)")
    for k in TEXT_KEYS:
        if k in n:
            n[k] = clean_text(n[k], f"{where} [{k}]", p)
    if "tag" in n:
        n["tag"] = html.escape(str(n["tag"]), quote=False)
    if "html" in n:
        if not isinstance(n["html"], str):
            p.err(where, "'html' should be text")
        elif RISKY.search(n["html"]):
            p.warn(where, "'html' contains script-like HTML")
    if "l" in n:
        if not isinstance(n["l"], list):
            p.err(where, "'l' should be a list of text")
        else:
            n["l"] = [clean_text(x, f"{where} [l]", p) for x in n["l"]]
    if "r" in n:
        ok = isinstance(n["r"], list) and all(isinstance(x, list) and len(x) == 2 for x in n["r"])
        if not ok:
            p.err(where, "'r' should be a list of [label, value] pairs")
        else:
            n["r"] = [[clean_text(str(a), f"{where} [r]", p), clean_text(str(b), f"{where} [r]", p)] for a, b in n["r"]]
    if "bars" in n:
        b = n["bars"]
        rows = b.get("rows") if isinstance(b, dict) else None
        if not isinstance(rows, list) or not all(isinstance(x, list) and len(x) >= 2 and isinstance(x[1], (int, float)) for x in rows):
            p.err(where, "'bars' should be {\"rows\": [[label, number, highlight?, shown text?], ...]}")
        else:
            for x in rows:
                x[0] = clean_text(str(x[0]), f"{where} [bars]", p)
                if len(x) > 3 and x[3] is not None:
                    x[3] = clean_text(str(x[3]), f"{where} [bars]", p)
            if "unit" in b:
                b["unit"] = html.escape(str(b["unit"]), quote=False)
    if "width" in n and not (isinstance(n["width"], (int, float)) and 240 <= n["width"] <= 900):
        p.warn(where, "'width' should be a number of pixels between 240 and 900")
        n.pop("width")
    kids = n.get("kids", [])
    if not isinstance(kids, list):
        p.err(where, "'kids' should be a list")
        kids = n["kids"] = []
    if len(kids) > 8:
        p.warn(where, f"{len(kids)} branches; more than about 7 is hard to read, so group some of them")
    for k in kids:
        title = k.get("t", "?") if isinstance(k, dict) else "?"
        check_node(k, path + [str(title)], depth + 1, p, stats)


def load(src, p):
    try:
        d = json.loads(Path(src).read_text(encoding="utf-8-sig"))
    except json.JSONDecodeError as e:
        p.err(str(src), f"not valid JSON: {e}")
        return None
    if not isinstance(d, dict) or not isinstance(d.get("root"), dict):
        p.err(str(src), "the file must be an object with a 'root' node")
        return None
    for k in d:
        if k not in TOP_KEYS:
            p.warn("top level", f"unknown key '{k}' (typo?)")
    lang = d.get("lang", "en")
    base = UI.get(lang[:2], UI["en"])
    ui = dict(base)
    for k, v in (d.get("ui") or {}).items():
        if k not in base:
            p.warn("ui", f"unknown label '{k}'")
        ui[k] = str(v)
    d["ui"] = ui
    d["lang"] = lang
    stats = {"nodes": 0, "depth": 0}
    root = d["root"]
    check_node(root, [str(root.get("t", "root"))], 0, p, stats)
    if not root.get("w"):
        p.warn(str(root.get("t", "root")), "the root should say in 'w' what the whole tree is about")
    if not root.get("kids"):
        p.err(str(root.get("t", "root")), "the root needs at least one branch in 'kids'")
    d["_stats"] = stats
    theme = d.get("theme") or {}
    for k, v in list(theme.items()):
        if k not in THEME_KEYS:
            p.warn("theme", f"unknown colour '{k}'")
            theme.pop(k)
        elif not re.fullmatch(r"[#\w\s,().%'\"-]{1,120}", str(v)) or re.search(r"url|expression|[;{}<>]", str(v), re.I):
            p.err("theme", f"'{k}' is not a plain CSS value")
            theme.pop(k)
    d["theme"] = theme
    return d


def tabs_of(d):
    used = set()
    tabs = [{"id": slug(d["ui"]["overview"], used, "overview"), "label": d["ui"]["overview"], "i": -1}]
    if d.get("tabs", True):
        for i, k in enumerate(d["root"]["kids"]):
            if k.get("tab", True):
                tabs.append({"id": slug(k.get("tabId") or k["t"], used), "label": str(k.get("tabLabel") or k["t"]), "i": i})
    return tabs


def page_parts(d):
    e = lambda s: html.escape(str(s), quote=True)
    ui, tabs = d["ui"], d["tabs_"]
    title = d.get("title") or d["root"]["t"]
    nav = "".join(f'<button type="button" data-tab="{t["id"]}">{e(t["label"])}</button>' for t in tabs)
    treebox = (
        '<div id="treebox" class="screenonly">'
        '<div class="treebar"><div id="tcrumb" class="tcrumb" aria-live="polite"></div><div class="tbtns">'
        f'<button type="button" class="ghost" id="tBack">{e(ui["back"])}</button>'
        f'<button type="button" class="ghost" id="tAll">{e(ui["all"])}</button>'
        f'<button type="button" class="ghost" id="tReset">{e(ui["reset"])}</button>'
        f'<span class="tzoom"><button type="button" class="ghost" id="tOut" aria-label="{e(ui["zoomOut"])}">–</button>'
        f'<button type="button" class="ghost" id="tIn" aria-label="{e(ui["zoomIn"])}">+</button></span></div></div>'
        '<div id="tree" class="tree"><div id="tworld"><svg id="tsvg" aria-hidden="true"></svg><div id="tnodes"></div></div></div>'
        '</div>'
    )
    secs = []
    for j, t in enumerate(tabs):
        secs.append(
            f'<section id="{t["id"]}" class="section" aria-label="{e(t["label"])}">\n'
            + (treebox + "\n" if j == 0 else "")
            + f'<div class="printonly"><h2>{e(t["label"])}</h2><div id="pr-{t["id"]}"></div></div>\n</section>'
        )
    head = "<header>\n"
    if d.get("brand"):
        head += f'<div class="brand">{e(d["brand"])}</div>\n'
    head += f'<div class="hero">{e(title)}</div>\n'
    if d.get("subtitle"):
        head += f'<p class="subtitle">{marks(str(d["subtitle"]))}</p>\n'
    if d.get("audience"):
        head += f'<span class="aud">{marks(str(d["audience"]))}</span>\n'
    head += "</header>\n"
    body = (
        head
        + '<main class="wrap">\n'
        + f'<nav aria-label="{e(ui["tabs"])}"{"" if len(tabs) > 1 else " hidden"}>{nav}</nav>\n'
        + f'<noscript><p class="nojs">{e(ui["noscript"])}</p></noscript>\n'
        + "\n".join(secs) + "\n"
        + (f'<p class="foot">{marks(str(d["footer"]))}</p>\n' if d.get("footer") else "")
        + "</main>\n"
    )
    css = (ASSETS / "style.css").read_text(encoding="utf-8")
    if d["theme"]:
        css += ":root{" + ";".join(f"{THEME_KEYS[k]}:{v}" for k, v in d["theme"].items()) + "}\n"
    data = {"lang": d["lang"], "ui": ui, "tabs": tabs, "root": d["root"]}
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    # Safe inside <script>: no tag-like text, no line separators that break older parsers
    blob = blob.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
    blob = blob.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    js = (ASSETS / "engine.js").read_text(encoding="utf-8")
    return title, css, body, blob, js


def render(d, fragment):
    title, css, body, blob, js = page_parts(d)
    t = html.escape(str(title), quote=False)
    top = f'<title>{t}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<style>\n{css}</style>\n'
    tail = f'<script type="application/json" id="tree-data">{blob}</script>\n<script>\n{js}</script>\n'
    if fragment:
        return top + body + tail
    lang = html.escape(d["lang"], quote=True)
    return (
        f'<!doctype html>\n<html lang="{lang}">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        + top + "</head>\n<body>\n" + body + tail + "</body>\n</html>\n"
    )


def main(argv=None):
    ap = argparse.ArgumentParser(description="Build a clickable tree presentation from JSON.")
    ap.add_argument("source", help="tree JSON file")
    ap.add_argument("out", nargs="?", help="output .html file")
    ap.add_argument("--fragment", action="store_true", help="leave out <html>, <head> and <body>")
    ap.add_argument("--check", action="store_true", help="validate only")
    ap.add_argument("--strict", action="store_true", help="treat warnings as errors")
    a = ap.parse_args(argv)
    p = Problems()
    d = load(a.source, p)
    for w in p.warnings:
        print("warning:", w, file=sys.stderr)
    for x in p.errors:
        print("error:", x, file=sys.stderr)
    if p.errors or d is None or (a.strict and p.warnings):
        print(f"stopped: {len(p.errors)} errors, {len(p.warnings)} warnings", file=sys.stderr)
        return 1
    d["tabs_"] = tabs_of(d)
    s = d["_stats"]
    summary = f"{s['nodes']} boxes, {s['depth']} levels deep, {len(d['tabs_'])} tabs, {len(p.warnings)} warnings"
    if s["depth"] > 5:
        print("warning: more than 5 levels deep; readers get lost, so flatten the tree", file=sys.stderr)
    if len(d["tabs_"]) > 11:
        print("warning: more than 10 tabs; group the main branches", file=sys.stderr)
    if a.check or not a.out:
        print("ok:", summary)
        return 0
    out = Path(a.out)
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(render(d, a.fragment))
    print(f"ok: {summary} -> {out} ({out.stat().st_size:,} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
