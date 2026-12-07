"""GLIALTRINFERMIERI carousel: fever, how to measure it. Same 'Certo' style as the approved launch carousel.

Run from the repo root: python carosello/febbre/build.py  ->  carosello/febbre/slides/slide_XX.png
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
.band .lite{{font-size:46px;color:#cfcfcf}}
.band .bold{{font-size:96px;line-height:1}}
</style></head><body>"""

B = '<div class="badge"><img src="img/logo.png"></div>'


def photo(img, inner):
    return f'<div class="s photo"><div class="full" style="background-image:url(img/{img})"></div><div class="vig"></div><div class="cb c-t">{inner}</div>{B}</div>'


def txt(mode, inner):
    return f'<div class="s {mode} ctr"><div class="cb">{inner}</div>{B}</div>'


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
          '<div class="lite" style="font-size:64px;line-height:1">La febbre:</div>'
          '<div class="wm" style="font-size:112px;line-height:.95;margin-top:10px">come si misura<i>.</i></div>'
          '<div class="lite" style="font-size:46px">Strumenti, valori e cosa fare.</div>'),
    txt("dark",
        '<div class="lite" style="font-size:96px;line-height:1">Hai 37,2.<br><b>È febbre?</b></div>'
        '<div class="lite sub" style="font-size:48px;line-height:1.25">Prima di rispondere,<br><b>partiamo da come la misuri.</b></div>'),
    tool("light", "digitale.png", 140, "Digitale",
         "Il più usato a casa. Si usa in tre modi:"
         '<div class="how"><b>Ascellare</b>: ascella asciutta, punta al centro,<br>braccio stretto al corpo fino al bip.</div>'
         '<div class="how"><b>Orale</b>: sotto la lingua, bocca chiusa.<br>Mai subito dopo aver mangiato o bevuto.</div>'
         '<div class="how"><b>Rettale</b>: punta lubrificata, appena inserita.<br>Usata nei neonati, dà circa mezzo grado in più.</div>'),
    tool("dark", "infrarossi.png", 360, "Infrarossi",
         "Si misura sulla fronte,<br>anche <b>senza contatto</b>.<br>Rapido: fronte <b>asciutta</b>,<br>senza sudore né capelli."),
    tool("light", "auricolare.png", 380, "Auricolare",
         "Misura nel condotto uditivo<br>con un sensore a infrarossi.<br>Lettura in pochi secondi:<br><b>tira leggermente l'orecchio indietro.</b>"),
    tool("dark", "mercurio.png", 450, "A mercurio",
         "Quello di una volta: <b>preciso e affidabile</b>,<br>ma servono alcuni minuti.<br>Oggi non si vende più: se lo hai a casa<br><b>maneggialo con cura</b>, il mercurio è tossico."),
    txt("light",
        '<div class="wm" style="font-size:120px;line-height:.98">Come misurarla<br>bene<i>.</i></div>'
        '<div class="lite sub" style="font-size:46px;line-height:1.38"><b>A riposo,</b> non dopo uno sforzo.<br>'
        'Mai subito dopo una <b>doccia calda</b><br>o una bevanda calda.<br><b>Pelle asciutta.</b><br>Sempre <b>lo stesso termometro.</b></div>'),
    txt("dark",
        '<div class="lite" style="font-size:58px;line-height:1.1;margin-bottom:26px">Quando è febbre?</div>'
        '<div class="band"><div class="lite">Fino a 37,5°</div><div class="bold l">normale.</div></div>'
        '<div class="band"><div class="lite">Da 37,5° a 38°</div><div class="bold">febbricola.</div></div>'
        '<div class="band"><div class="lite">Da 38° in su</div><div class="bold r">febbre.</div></div>'),
    # shoot photo DSC06978: hand under the armpit, as if holding the thermometer
    photo("f_06978.jpg",
          '<div class="lite" style="font-size:56px">La febbre non è il nemico.</div>'
          '<div class="bold" style="font-size:88px;line-height:1">È il corpo<br>che <span class="l">si difende.</span></div>'),
    txt("light",
        '<div class="wm" style="font-size:120px;line-height:.98">Cosa fare<i>.</i></div>'
        '<div class="lite sub" style="font-size:46px;line-height:1.38">Bevi <b>tanta acqua.</b><br>Vestiti <b>leggero.</b><br>Sopra i 38°, antipiretico<br><b>solo su prescrizione.</b></div>'
        '<div class="lite sub" style="font-size:46px;line-height:1.2;margin-top:56px">Sopra i 39° per più giorni?</div>'
        '<div class="wm" style="font-size:88px;line-height:1">Chiama il medico<i>.</i></div>'),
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
    await pg.locator('.s').screenshot({ path: png });
  }
  await b.close();
})();
"""
import json
subprocess.run(["node", "-e", js, json.dumps(pages)], check=True)
for h, _ in pages:
    os.remove(h)
print("ok", len(SLIDES))
