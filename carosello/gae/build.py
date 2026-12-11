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
/* ---- graphics ---- */
.ic{{width:64px;height:64px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}}
.grid2{{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:40px}}
.tile{{border-radius:26px;padding:30px 30px 32px;background:#1f1f1f}}
.light .tile{{background:#fff;box-shadow:0 0 0 1px #e2e0da}}
.tile .ic{{color:var(--lime);margin-bottom:18px}}
.light .tile .ic{{color:var(--red)}}
.tile .t{{font-weight:800;font-size:38px;letter-spacing:-.03em;line-height:1.05}}
.flow{{margin-top:44px;display:flex;flex-direction:column;align-items:stretch}}
.box{{border-radius:26px;padding:30px 36px;background:#fff;box-shadow:0 0 0 1px #e2e0da;display:flex;align-items:center;gap:28px}}
.box.me{{background:#141414;color:#fff;box-shadow:none}}
.box .k{{font-weight:800;font-size:24px;letter-spacing:.12em;text-transform:uppercase;color:var(--red);margin-bottom:6px}}
.box.me .k{{color:var(--lime)}}
.box .v{{font-weight:800;font-size:46px;letter-spacing:-.035em;line-height:1.05}}
.box .ic{{flex:none;width:72px;height:72px}}
.arrow{{align-self:center;width:6px;height:56px;background:#141414;position:relative;margin:6px 0 16px}}
.arrow::after{{content:"";position:absolute;left:50%;bottom:-14px;transform:translateX(-50%);border:16px solid transparent;border-top:18px solid #141414;border-bottom:0}}
.g7{{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:40px}}
.g{{display:flex;align-items:center;gap:20px;background:#1f1f1f;border-radius:22px;padding:20px 24px}}
.g .gg{{flex:none;width:66px;height:66px;border-radius:50%;background:var(--lime);color:#141414;font-weight:800;font-size:38px;display:flex;align-items:center;justify-content:center;letter-spacing:-.04em}}
.g .w{{font-size:24px;font-weight:300;color:#bdbdbd;line-height:1}}
.g .b{{font-size:38px;font-weight:800;letter-spacing:-.035em;line-height:1.05;color:#fff}}
.chk{{margin-top:34px;display:flex;flex-direction:column;gap:18px}}
.chk div{{display:flex;align-items:center;gap:22px;font-size:38px;line-height:1.15;font-weight:800;letter-spacing:-.03em}}
.chk span{{flex:none;width:54px;height:54px;border-radius:50%;background:var(--lime);display:flex;align-items:center;justify-content:center}}
.chk span svg{{width:32px;height:32px;fill:none;stroke:#141414;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}}
.tl{{margin-top:44px;position:relative}}
.tl::before{{content:"";position:absolute;left:37px;top:40px;bottom:40px;width:4px;background:#d9d6cf}}
.st{{display:flex;align-items:center;gap:30px;position:relative}}
.st+.st{{margin-top:30px}}
.st .nn{{flex:none;width:78px;height:78px;border-radius:50%;background:var(--red);color:#fff;font-weight:800;font-size:38px;display:flex;align-items:center;justify-content:center}}
.st .b{{font-size:46px;font-weight:800;letter-spacing:-.035em;line-height:1}}
.st .w{{font-size:30px;font-weight:300;color:#555;margin-top:6px;line-height:1.25}}
.chips{{display:flex;flex-wrap:wrap;gap:14px;margin-top:26px}}
.chips div{{font-size:34px;font-weight:800;letter-spacing:-.02em;padding:14px 26px;border-radius:999px;background:rgba(255,255,255,.14);border:2px solid var(--lime);color:#fff}}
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


IC = {
    "drop": '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    "eye": '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    "warn": '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
    "shield": '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M12 9v6M9 12h6"/>',
    "doc": '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h7M9 16h7"/>',
    "nurse": '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/><path d="M12 16v4M10 18h4"/>',
}
CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>'


def ic(name):
    return f'<svg class="ic" viewBox="0 0 24 24">{IC[name]}</svg>'


def tiles(items):
    return '<div class="grid2">' + "".join(f'<div class="tile">{ic(i)}<div class="t">{t}</div></div>' for i, t in items) + "</div>"


G7 = [("Giusto", "paziente"), ("Giusto", "farmaco"), ("Giusta", "dose"), ("Giusta", "via"),
      ("Giusto", "orario"), ("Giusta", "registrazione"), ("Giusto", "controllo")]

SLIDES = [
    photo("f_cover.jpg",
          '<div class="lite" style="font-size:54px;line-height:1">Grande autoemoinfusione:</div>'
          '<div class="wm" style="font-size:92px;line-height:.95;margin-top:8px">il ruolo dell\'infermiere<i>.</i></div>'),
    txt("dark",
        '<div class="wm" style="font-size:80px;line-height:.98">L\'infermiere è la persona che <span class="l">esegue la terapia</span><i>.</i></div>'
        '<div class="lite sub" style="font-size:40px;line-height:1.3;margin-top:26px">Segue il paziente durante la terapia, valuta eventuali rischi e gestisce eventuali complicanze.</div>'
        + tiles([("drop", "Esegue la terapia"), ("eye", "Segue il paziente"), ("warn", "Valuta i rischi"), ("shield", "Gestisce le complicanze")])),
    vid('<div class="lite" style="font-size:44px;line-height:1.2">Un ruolo fondamentale in qualsiasi realtà: in studio, a casa, ovunque si esegua una terapia.</div>'
        '<div class="wm" style="font-size:82px;line-height:1">Il metodo è sempre quello<i>.</i></div>'
        '<div class="lite" style="font-size:38px;line-height:1.3">L\'infermiere è <b>responsabile della somministrazione su prescrizione.</b></div>'),
    txt("light",
        '<div class="wm" style="font-size:84px;line-height:.98">La prescrizione<i>.</i></div>'
        '<div class="lite sub" style="font-size:40px;line-height:1.3;margin-top:22px">Dopo un\'accurata anamnesi raccolta dal medico, c\'è la prescrizione. Noi la verifichiamo e la somministriamo.</div>'
        '<div class="flow">'
        f'<div class="box">{ic("doc")}<div><div class="k">Il medico</div><div class="v">Anamnesi e prescrizione</div></div></div>'
        '<div class="arrow"></div>'
        f'<div class="box me">{ic("nurse")}<div><div class="k">L\'infermiere</div><div class="v">Verifica e somministrazione</div></div></div>'
        '</div>'
        ),
    txt("dark",
        '<div class="lite" style="font-size:44px;line-height:1.1">La prescrizione si verifica con</div>'
        '<div class="wm" style="font-size:104px;line-height:.95">la regola delle <span class="l">7G</span><i>.</i></div>'
        '<div class="g7">' + "".join(f'<div class="g"><div class="gg">G</div><div><div class="w">{a}</div><div class="b">{b}</div></div></div>' for a, b in G7) + '</div>'),
    photo("f_07361.jpg",
          '<div class="wm" style="font-size:96px;line-height:.98">Il paziente<i>.</i></div>'
          '<div class="chk">'
          + "".join(f'<div><span>{CHECK}</span>{t}</div>' for t in ["Chiediamo al paziente i suoi dati", "Ci assicuriamo che non abbia avuto cambiamenti nel suo stato di salute", "Rileviamo i parametri vitali"])
          + '</div>'),
    txt("light",
        '<div class="wm" style="font-size:84px;line-height:.98">La procedura<i>.</i></div>'
        '<div class="tl">'
        + "".join(f'<div class="st"><div class="nn">{i}</div><div><div class="b">{b}</div><div class="w">{w}</div></div></div>'
                  for i, (b, w) in enumerate([
                      ("Accesso venoso", "prepariamo il materiale sterile, scegliamo la vena più adatta e posizioniamo l\'accesso"),
                      ("Prelievo", "il sangue viene prelevato in circuito chiuso"),
                      ("Ossigeno-ozono", "viene miscelato al sangue"),
                      ("Reinfusione", "il sangue viene reinfuso per via endovenosa"),
                  ], 1))
        + '</div>'
        '<div class="lite sub" style="font-size:38px;line-height:1.3;margin-top:40px">Controlliamo che la somministrazione <b>rispetti la prescrizione del medico.</b></div>'),
    photo("f_07362.jpg",
          '<div class="wm" style="font-size:92px;line-height:.98"><span class="l">Durante</span> e dopo<i>.</i></div>'
          '<div class="lite" style="font-size:40px;line-height:1.25;margin-top:18px">Osserviamo il paziente per tutta la reinfusione:</div>'
          '<div class="chips"><div>malessere</div><div>calo di pressione</div><div>ematoma</div></div>'
          '<div class="lite" style="font-size:40px;line-height:1.25;margin-top:28px">Alla fine rimuoviamo l\'accesso venoso, mediciamo e <b>rivalutiamo le sue condizioni.</b></div>'),
    photo("f_06703.jpg",
          '<div class="lite" style="font-size:52px;line-height:1.15">Se vuoi sapere quello che<br>gli altri non ti spiegano,</div>'
          '<div class="wm" style="font-size:140px;line-height:.95">seguici<i>.</i></div>'
          '<div class="bold" style="font-size:44px;color:#ddd">@glialtrinfermieri</div>'),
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
