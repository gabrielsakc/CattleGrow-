#!/usr/bin/env python3
"""Builds manual.html from content.html: crops the real screenshots in shots/ into fig/,
injects the browser frame and numbered callouts, adds the chapter openers, running
headers (named pages) and the table of contents. Page numbers for the TOC come from
toc-pages.json, written by render.cjs after a first pass.

Figure coordinates are given in the units of the image as it was inspected
(`dw` = width the screenshot was viewed at); crops and callouts are converted to
percentages of the cropped image.
"""
import json, re, html, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS, FIG = os.path.join(HERE, "shots"), os.path.join(HERE, "fig")
os.makedirs(FIG, exist_ok=True)

# id: (file, dw, crop (x0,y0,x1,y1) or None, [callout points], route shown in the frame bar)
FIGS = {
    "guest":      ("01-onboarding-web", 2000, (347, 0, 2000, 560), [(1692, 121), (1897, 121), (1735, 40), (1902, 40)], "/app/onboarding"),
    "usermenu":   ("70-user-menu", 1080, (520, 0, 1080, 420), [(790, 272), (695, 355), (685, 57)], "/app"),
    "save":       ("72-save-account", 2000, (690, 160, 1310, 1090), [(1000, 508), (1000, 616), (1000, 752), (1000, 858), (1000, 958), (1094, 1021)], "/auth/save"),
    "login":      ("73-login-account", 2880, (1010, 500, 1870, 1300), [(1440, 853), (1440, 1012), (1440, 1112), (1246, 1202), (1667, 1202)], "/login?account=1"),
    "onbweb":     ("02-onboarding-filled", 2000, (347, 163, 2000, 868), [(1173, 447), (1173, 582), (1173, 687), (531, 785), (816, 785)], "/app/onboarding"),
    "review":     ("03b-review-filled", 1108, (192, 90, 1108, 1000), [(263, 287), (434, 286), (650, 435), (1026, 405), (271, 488), (388, 488)], "/app/onboarding"),
    "products":   ("09-brand-products", 2000, (347, 163, 2000, 1638), [(681, 324), (800, 515), (1545, 633), (489, 872), (650, 1458), (838, 1565)], "/app/brand"),
    "dashboard":  ("07-dashboard", 2000, (347, 163, 2000, 1436), [(1892, 242), (519, 343), (481, 540), (1620, 540), (1700, 775), (559, 956)], "/app"),
    "goal":       ("04-onboarding-goal", 2000, (347, 380, 2000, 1080), [(1206, 580), (1173, 770), (671, 864), (457, 954), (601, 1021)], "/app/onboarding"),
    "plan":       ("06-onboarding-plan", 1905, (330, 330, 1905, 1932), [(803, 353), (461, 434), (500, 727), (519, 878), (504, 1188), (648, 1349), (1727, 1347), (663, 1414)], "/app/onboarding"),
    "calendar":   ("22-calendar", 2000, (347, 163, 2000, 1290), [(475, 341), (684, 341), (1124, 341), (1170, 480), (1262, 453), (789, 783)], "/app/calendar"),
    "calitem":    ("53-calendar-item-confirm", 1280, None, [(640, 334), (292, 836), (275, 987), (346, 1202), (255, 1276), (742, 1352)], "/app/calendar"),
    "studio":     ("14-studio-results", 2000, (347, 163, 2000, 1415), [(698, 386), (577, 463), (698, 630), (698, 804), (590, 930), (563, 1062), (833, 1062), (833, 1186), (550, 1301), (1180, 560)], "/app/studio"),
    "studioconf": ("13-studio-confirm", 1000, (205, 545, 500, 610), [(263, 568), (347, 568), (420, 568)], "/app/studio"),
    "video":      ("16-studio-video", 2000, (410, 830, 985, 1500), [(670, 875), (563, 1336), (556, 1453)], "/app/studio"),
    "library":    ("17-library", 1000, (173, 85, 1000, 680), [(470, 162), (797, 162), (913, 162), (894, 120), (946, 120), (235, 397), (320, 397)], "/app/library"),
    "edit":       ("19-library-edit-preview", 1029, (0, 940, 1029, 2000), [(80, 990), (96, 1339), (254, 1339), (450, 1339), (430, 1585), (903, 1585), (309, 1822), (230, 1915)], "/app/library"),
    "approved":   ("21-library-approved", 1079, (0, 120, 1079, 1250), [(334, 1027), (88, 1217)], "/app/library"),
    "chat":       ("57-chat", 2000, (347, 163, 2000, 1150), [(560, 336), (1790, 345), (845, 425), (1200, 700), (906, 777), (1102, 777), (786, 1055)], "/app/chat"),
    "socials":    ("69-socials-composer", 1000, (173, 85, 1000, 390), [(895, 120), (579, 194), (400, 235), (586, 343)], "/app/socials"),
    "ads":        ("26-ads", 1000, (173, 85, 1000, 450), [(803, 120), (921, 120), (264, 201), (822, 209), (569, 272)], "/app/ads"),
    "adsnew":     ("64-ads-new", 1280, None, [], "/app/ads"),
    "seo":        ("59-seo", 1000, (173, 85, 1000, 1029), [(392, 237), (392, 283), (365, 325), (222, 402), (911, 176), (892, 222), (781, 838), (330, 908)], "/app/seo"),
    "seoeditor":  ("60-seo-editor", 1280, (0, 0, 1280, 1650), [], "/app/seo"),
    "email":      ("58-email-editor", 2880, (520, 236, 2880, 2600), [], "/app/email"),
    "contacts":   ("67-contacts", 1880, (326, 150, 1880, 1960), [(525, 453), (875, 643), (673, 697), (1038, 784), (1474, 532), (978, 1054), (506, 1311), (1209, 1311)], "/app/email/contacts"),
    "sequence":   ("68-sequence-editor", 2880, (520, 236, 2880, 2246), [], "/app/email/sequences"),
    "huntneeds":  ("74-hunt-needs-setup", 2000, (347, 163, 2000, 1000), [(660, 366), (668, 459), (640, 528)], "/app/hunt"),
    "huntnew":    ("41-hunt-composer", 2000, (347, 163, 2000, 900), [(516, 366), (1170, 680), (555, 847), (1000, 847)], "/app/hunt"),
    "hunt":       ("46-hunt-results", 1416, (245, 105, 1416, 995), [(380, 595), (414, 753), (520, 860), (980, 320), (1232, 319), (985, 438), (948, 630)], "/app/hunt/…"),
    "huntlist":   ("46-hunt-results", 1416, (245, 1000, 1416, 1990), [(390, 1102), (1070, 1197), (1245, 1197), (530, 1279), (440, 1326), (1304, 1252)], "/app/hunt/…"),
    "huntconf":   ("44-hunt-confirm", 1000, (270, 235, 730, 390), [(490, 318), (650, 357)], "/app/hunt/…"),
    "drawer1":    ("48-hunt-drawer-full", 654, (0, 0, 654, 1060), [(-16, 187), (-16, 444), (-16, 620), (-16, 777), (-16, 1036)], "/app/hunt/…"),
    "drawer2":    ("48-hunt-drawer-full", 654, (0, 1065, 654, 2000), [(-16, 1090), (-16, 1149), (-16, 1285), (-16, 1354), (-16, 1675), (-16, 1766)], "/app/hunt/…"),
    "bulk":       ("50-hunt-bulk-add", 2000, (555, 458, 1445, 795), [(1284, 742)], "/app/hunt/…"),
    "competitors": ("61-competitors", 2880, (520, 236, 2880, 1500), [], "/app/competitors"),
    "autopilot":  ("62-autopilot", 1932, (334, 160, 1932, 1918), [(685, 332), (430, 415), (1290, 332), (1695, 1025), (795, 1098), (585, 1217), (578, 1264), (962, 1264), (519, 1651)], "/app/autopilot"),
    "analytics":  ("35-analytics", 2880, (520, 236, 2880, 1400), [], "/app/analytics"),
    "integ1":     ("36-integrations", 1293, (224, 105, 1293, 1260), [(703, 265), (420, 380), (510, 319)], "/app/integrations"),
    "integ2":     ("36-integrations", 1293, (224, 1270, 1293, 1965), [(697, 1343), (333, 1404), (815, 1419)], "/app/integrations"),
    "team":       ("37-team", 1000, (173, 85, 1000, 390), [(296, 228), (758, 354), (857, 354)], "/app/team"),
    "settings":   ("39-settings", 917, (159, 75, 917, 800), [(359, 289), (808, 251), (359, 414), (329, 463), (617, 394), (605, 524), (535, 669), (230, 720)], "/app/settings"),
    "activity":   ("39-settings", 917, (159, 812, 917, 1180), [(290, 834), (535, 880)], "/app/settings"),
    "billing":    ("38-billing", 1000, (173, 85, 1000, 580), [(475, 158), (282, 215), (250, 271), (618, 300), (780, 362), (493, 502)], "/app/billing"),
    "bell":       ("71-bell", 1280, None, [], "/app"),
}

def build_figs():
    out = {}
    for fid, (name, dw, crop, pts, route) in FIGS.items():
        im = Image.open(os.path.join(SHOTS, name + ".png")).convert("RGB")
        s = im.width / dw
        box = (0, 0, dw, im.height / s) if crop is None else crop
        x0, y0, x1, y1 = box
        c = im.crop((round(x0 * s), round(y0 * s), round(x1 * s), min(im.height, round(y1 * s))))
        if c.width > 1900:  # ~260 dpi at the widest print size; keeps the PDF light
            c = c.resize((1900, round(c.height * 1900 / c.width)), Image.LANCZOS)
        fn = f"fig/{fid}.jpg"
        c.save(os.path.join(HERE, fn), quality=86, optimize=True, progressive=True)
        h = min(y1, im.height / s) - y0
        g = c.convert("L")
        css = c.width / ((x1 - x0) * s / 2)  # crop px per CSS px (screenshots are 2x)
        def nudge(x, y):
            px, py = (x - x0) / (x1 - x0) * c.width, (y - y0) / h * c.height
            if px < 0:
                return px
            ww, band = max(4, round(11 * css)), max(2, round(5 * css))
            rows = range(max(0, round(py) - band), min(c.height, round(py) + band))
            def uniform(xa, xb):
                vals = [g.getpixel((xx, yy)) for xx in range(max(0, xa), max(1, xb), 2) for yy in rows]
                return max(vals) - min(vals) < 22
            xx, limit = round(px), round(px - 420 * css)
            while xx > max(0, limit):
                if uniform(xx - ww, xx):
                    break
                xx -= 2
            edge = xx if xx > max(0, limit) else round(px)
            return max(edge - 0.032 * c.width, 0.018 * c.width)
        out[fid] = {"src": fn, "w": c.width, "h": c.height, "route": route,
                    "pts": [(nudge(x, y) / c.width * 100, (y - y0) / h * 100) for x, y in pts]}
    return out

def figure_html(fid, f):
    marks = "".join(f'<span class="cm" style="left:{x:.2f}%;top:{y:.2f}%">{i + 1}</span>' for i, (x, y) in enumerate(f["pts"]))
    maxw = 200 * f["w"] / f["h"]  # keep every screenshot under ~200 mm tall so it never splits
    style = f' style="max-width:{maxw:.1f}mm"' if maxw < 176 else ""
    return (f'<div class="frame"{style}><div class="bar"><span class="host">jagu.vercel.app</span>{html.escape(f["route"])}</div>'
            f'<div class="pic" style="aspect-ratio:{f["w"]}/{f["h"]}"><img src="{f["src"]}" alt="">{marks}</div></div>')

def main():
    figs = build_figs()
    content = open(os.path.join(HERE, "content.html"), encoding="utf-8").read()
    pages = {}
    try:
        pages = json.load(open(os.path.join(HERE, "toc-pages.json")))
    except FileNotFoundError:
        pass

    def fig_sub(m):
        fid = m.group(2)
        if fid not in figs:
            raise SystemExit(f"unknown figure {fid}")
        return m.group(1) + figure_html(fid, figs[fid])
    content = re.sub(r'(<figure class="shot[^"]*" data-fig="([a-z0-9]+)"[^>]*>)', fig_sub, content)

    # Chapters: <section class="ch" data-n="05" data-title="…" data-short="…" data-pose="x.webp" data-route="/app/…">
    chapters = re.findall(r'<section class="ch" data-n="(\d+)" data-title="([^"]+)" data-short="([^"]+)" data-pose="([^"]+)" data-route="([^"]*)" data-part="([^"]*)">', content)
    page_css = []
    for n, title, short, pose, route, part in chapters:
        page_css.append(f'@page c{n} {{ @top-left {{ content: "{n}  ·  {short}"; }} }}')
    def opener(m):
        n, title, short, pose, route, part = m.groups()
        return (f'<section class="ch" id="c{n}" style="page:c{n}"><div class="opener"><div class="op-top"><span class="op-eyebrow">CAPÍTULO {n}</span>'
                f'<span class="op-part">{html.escape(part)}</span></div><div class="op-num">{n}</div>'
                f'<img class="op-pose{" wide" if pose.startswith(("asoma","caza")) else ""}" src="img/{pose.rsplit(".",1)[0]}-honey.jpg" alt=""><h1 class="op-title">{title}</h1>'
                + (f'<div class="op-route">{html.escape(route)}</div>' if route else ""))
    content = re.sub(r'<section class="ch" data-n="(\d+)" data-title="([^"]+)" data-short="([^"]+)" data-pose="([^"]+)" data-route="([^"]*)" data-part="([^"]*)">', opener, content)
    content = content.replace('<!--/opener-->', '</div>')

    # Table of contents, grouped by part
    toc, cur = [], None
    for n, title, short, pose, route, part in chapters:
        if part != cur:
            if cur is not None:
                toc.append("</ol>")
            toc.append(f'<h3 class="toc-part">{html.escape(part)}</h3><ol class="toc-list">')
            cur = part
        pg = pages.get(n, "")
        toc.append(f'<li><a href="#c{n}"><span class="toc-n">{n}</span><span class="toc-t">{title}</span><span class="toc-dots"></span><span class="toc-p">{pg}</span></a></li>')
    toc.append("</ol>")
    content = content.replace("<!--TOC-->", "".join(toc))

    tpl = open(os.path.join(HERE, "template.html"), encoding="utf-8").read()
    out = tpl.replace("/*PAGE_CSS*/", "\n".join(page_css)).replace("<!--CONTENT-->", content)
    open(os.path.join(HERE, "manual.html"), "w", encoding="utf-8").write(out)
    print(f"built manual.html: {len(chapters)} chapters, {len(figs)} figures, toc pages: {'yes' if pages else 'no'}")

if __name__ == "__main__":
    main()
