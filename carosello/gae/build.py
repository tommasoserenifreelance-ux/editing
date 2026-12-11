"""GLIALTRINFERMIERI carousel: the nurse's role in GAE (grande autoemoinfusione). Same 'Certo' style as the approved launch carousel.

Run from the repo root: python carosello/gae/build.py  ->  carosello/gae/slides/slide_XX.png
"""
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
NM = os.path.relpath(os.path.join(HERE, "..", "..", "node_modules"), HERE)

HEAD = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:IT;font-weight:300;src:url({NM}/@fontsource/inter-tight/files/inter-tight-latin-300-normal.woff2)}}
@font-face{{font-family:IT;font-weight:400;src:url({NM}/@fontsource/inter-tight/files/inter-tight-latin-400-normal.woff2)}}
@font-face{{font-family:IT;font-weight:800;src:url({NM}/@fontsource/inter-tight/files/inter-tight-latin-800-normal.woff2)}}
@font-face{{font-family:IT;font-weight:300;src:url({NM}/@fontsource/inter-tight/files/inter-tight-latin-ext-300-normal.woff2);unicode-range:U+0100-024F}}
:root{{--red:#F24E24;--lime:#C6CC30;--ink:#141414;--blue:#2F8FC4;--paper:#F4F2EE}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{background:#777}}
.s{{width:1080px;height:1350px;position:relative;overflow:hidden;background:#fff;color:var(--ink);font-family:IT}}
b{{font-weight:800}}
.r{{color:var(--red)}} .l{{color:var(--lime)}}
/* ---- Certo (approved launch carousel) ---- */
.full{{position:absolute;inset:0;background:center/cover no-repeat}}
.vig{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.12) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 40%,rgba(0,0,0,.55) 62%,rgba(0,0,0,.84) 100%);z-index:1}}
.dark{{background:#121212;color:#fff}}
.light{{background:#F3F1EC;color:#141414}}
.cb{{position:absolute;left:100px;right:100px;bottom:250px;z-index:5}}
.cb>div+div{{margin-top:22px}}
.c-t{{color:#fff}}
.photo .cb{{text-shadow:0 2px 18px rgba(0,0,0,.3)}}
.lite{{font-weight:300;letter-spacing:-.025em}}
.bold{{font-weight:800;letter-spacing:-.04em}}
.wm{{font-weight:800;letter-spacing:-.05em}}
.wm i{{font-style:normal;color:var(--red)}}
.badge{{position:absolute;left:100px;bottom:96px;width:104px;height:104px;border-radius:50%;background:#fff;z-index:6;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.18)}}
.badge img{{width:76px}}
.badge::after{{content:"";position:absolute;right:-5px;bottom:-5px;width:36px;height:36px;border-radius:50%;background:var(--red);border:5px solid #fff}}
.light .badge{{box-shadow:0 0 0 1px #e2e0da}}
.light .badge::after{{border-color:#F3F1EC}}
.ctr .cb{{top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;text-align:left}}
/* ---- additions for this carousel ---- */
.tool{{display:block;align-self:flex-start;width:auto;max-width:880px;object-fit:contain;filter:drop-shadow(0 22px 30px rgba(0,0,0,.28));margin-bottom:46px}}
.dark .tool{{filter:drop-shadow(0 22px 34px rgba(0,0,0,.6))}}
.sub{{color:#cfcfcf}} .light .sub{{color:#555}}
.sub b{{color:#fff}} .light .sub b{{color:#141414}}
/* a supplied photo shown whole, as a photo card */
.bleed{{background:#000;color:#fff}}
.bleed .top{{position:absolute;left:0;top:0;width:1080px;height:auto;display:block}}
.bleed .cb{{top:auto;bottom:250px}}
/* text slides: centre the content in the space above the logo badge */
.ctr .cb{{top:40px;bottom:230px}}
.card{{display:block;width:800px;height:auto;border-radius:28px;margin-bottom:46px;box-shadow:0 22px 40px rgba(0,0,0,.5)}}
.how{{margin-top:22px;padding-left:34px;position:relative;font-size:38px;line-height:1.3}}
.how::before{{content:"";position:absolute;left:4px;top:.68em;width:14px;height:14px;border-radius:50%;background:var(--lime);transform:translateY(-50%)}}
.band+.band{{margin-top:30px}}
.split .bandimg{{position:absolute;left:0;top:0;width:1080px;height:620px;object-fit:cover;display:block}}
.split.ctr .cb{{top:660px;bottom:230px}}
/* full-bleed video slide: transparent layer laid over the video with ffmpeg */
body:has(.vid){{background:transparent}}
.vid{{background:transparent}}
.vid .cb{{top:110px;bottom:auto}}
.vtg{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45) 0%,rgba(0,0,0,.2) 38%,rgba(0,0,0,0) 50%,rgba(0,0,0,0) 80%,rgba(0,0,0,.25) 100%);z-index:1}}
.band .lite{{font-size:46px;color:#cfcfcf}}
.band .bold{{font-size:96px;line-height:1}}
</style></head><body>"""

B = '<div class="badge"><img src="img/logo.png"></div>'


def photo(img, inner):
    return f'<div class="s photo"><div class="full" style="background-image:url(img/{img})"></div><div class="vig"></div><div class="cb c-t">{inner}</div>{B}</div>'


def txt(mode, inner):
    return f'<div class="s {mode} ctr"><div class="cb">{inner}</div>{B}</div>'


def split(mode, img, inner):
    return f'<div class="s {mode} ctr split"><img class="bandimg" src="img/{img}"><div class="cb">{inner}</div>{B}</div>'


def vid(inner):
    return f'<div class="s photo vid"><div class="vtg"></div><div class="cb c-t">{inner}</div>{B}</div>'


def tool(mode, img, h, name, desc, rot=0):
    if img.endswith(".jpg"):  # a real photo: shown whole, never cut out or masked
        return txt(mode,
                   f'<img class="card" src="img/{img}">'
                   f'<div class="wm" style="font-size:104px;line-height:.98">{name}<i>.</i></div>'
                   f'<div class="lite sub" style="font-size:44px;line-height:1.32">{desc}</div>')
    return txt(mode,
               f'<img class="tool" src="img/{img}" style="height:{h}px;transform:rotate({rot}deg);transform-origin:left center">'
               f'<div class="wm" style="font-size:104px;line-height:.98">{name}<i>.</i></div>'
               f'<div class="lite sub" style="font-size:44px;line-height:1.32">{desc}</div>')


SLIDES = [
    photo("f_cover.jpg",
          '<div class="lite" style="font-size:54px;line-height:1">Grande autoemoinfusione:</div>'
          '<div class="wm" style="font-size:92px;line-height:.95;margin-top:8px">il ruolo dell\'infermiere<i>.</i></div>'),
    txt("dark",
        '<div class="lite" style="font-size:54px;line-height:1.2">La gestione della terapia e la valutazione del paziente sono una competenza infermieristica.</div>'
        '<div class="bold" style="font-size:72px;line-height:1.05">Somministrare una terapia vuol dire <span class="l">seguire il paziente</span>, non solo eseguire un gesto.</div>'),
    vid(
        '<div class="lite" style="font-size:44px;line-height:1.2">Nella GAE il concetto di base è sempre quello:</div>'
        '<div class="wm" style="font-size:76px;line-height:1">la somministrazione di una terapia<i>.</i></div>'
        '<div class="lite sub" style="font-size:38px;line-height:1.3">Come si fa in ospedale, si fa anche in studio. Chiaramente con piccole differenze, ma <b>il principio non cambia.</b></div>'),
    photo("f_07361.jpg",
          '<div class="wm" style="font-size:100px;line-height:.98">Il medico prescrive<i>.</i></div>'
          '<div class="lite" style="font-size:42px;line-height:1.3">Ma è l\'infermiere che poi <b>attua la terapia:</b> valuta i parametri, valuta eventuali cambiamenti del paziente, gestisce le complicanze e <b>se ne rende conto per primo.</b></div>'),
    txt("light",
        '<div class="lite" style="font-size:54px;line-height:1.2">Come nelle strutture ospedaliere,<br>anche nelle strutture private.</div>'
        '<div class="wm" style="font-size:96px;line-height:1">Dopo la prescrizione,<br>ci siamo noi<i>.</i></div>'
        '<div class="lite sub" style="font-size:46px;line-height:1.3">Seguiamo il paziente e stiamo attenti<br>alla sua valutazione.</div>'),
    photo("f_07362.jpg",
        '<div class="wm" style="font-size:96px;line-height:.98"><span class="l">Prima, durante</span> e dopo<i>.</i></div>'
        '<div class="lite sub" style="font-size:40px;line-height:1.3">In ogni fase della somministrazione possono sorgere complicanze, e chi è accanto al paziente <b>deve saperle riconoscere e gestire.</b></div>'),
    txt("light",
        '<div class="lite" style="font-size:54px;line-height:1.2">Non siamo in ospedale,<br>ma in una clinica privata.</div>'
        '<div class="wm" style="font-size:96px;line-height:1">Il ruolo dell\'infermiere<br>è sempre quello<i>.</i></div>'
        '<div class="lite sub" style="font-size:46px;line-height:1.3">Cambia solo il modo in cui lo facciamo.</div>'),
    photo("f_06703.jpg",
          '<div class="lite" style="font-size:58px">In ospedale o in clinica,</div>'
          '<div class="bold" style="font-size:88px;line-height:1">l\'infermiere<br>resta <span class="l">infermiere.</span></div>'),
    txt("dark",
        '<div class="lite" style="font-size:56px;line-height:1.15">Se vuoi sapere quello che<br>gli altri non ti spiegano,</div>'
        '<div class="wm" style="font-size:150px;line-height:.95">seguici<i>.</i></div>'
        '<div class="bold" style="font-size:46px;color:#8a8a8a">@glialtrinfermieri</div>'),
]

out = os.path.join(HERE, "slides")
os.makedirs(out, exist_ok=True)
pages = []
for i, sl in enumerate(SLIDES, 1):
    path = os.path.join(HERE, f"_slide_{i:02d}.html")
    open(path, "w").write(HEAD + sl + "</body></html>")
    pages.append((path, os.path.join(out, f"slide_{i:02d}.png")))
# screenshot with the preinstalled Playwright (Node)
js = """
const { chromium } = require('playwright');
(async () => {
  const pages = JSON.parse(process.argv[1]);
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const [html, png] of pages) {
    await pg.goto('file://' + html);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    await pg.locator('.s').screenshot({ path: png, omitBackground: true });
  }
  await b.close();
})();
"""
import json
subprocess.run(["node", "-e", js, json.dumps(pages)], check=True)
for h, _ in pages:
    os.remove(h)
print("ok", len(SLIDES))
