"""GLIALTRINFERMIERI carousel: longevity blood tests (BAP, d-ROMs, salivary cortisol, interleukin-6), the deep dive after the reel; stills from the reel. Same 'Certo' style as the approved launch carousel.

Run from the repo root: python carosello/esami/build.py  ->  carosello/esami/slides/slide_XX.png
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
@font-face{{font-family:HW;font-weight:700;src:url(fonts/caveat-latin-700-normal.woff2)}}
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
.hw{{font-family:HW;font-weight:700;letter-spacing:0}}
.ann{{position:absolute;inset:0;z-index:4;pointer-events:none}}
.ann svg{{position:absolute;inset:0;width:1080px;height:1350px;fill:none;stroke-linecap:round;stroke-linejoin:round}}
.lab{{position:absolute;font-family:IT;font-weight:800;font-size:44px;letter-spacing:-.03em;line-height:1.02;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.35)}}
.lab .nb{{display:inline-flex;width:46px;height:46px;border-radius:50%;background:var(--red);color:#fff;font-size:28px;align-items:center;justify-content:center;margin-right:12px;vertical-align:4px;text-shadow:none}}
.lab .row+.row{{margin-top:10px}}
.lab small{{display:block;font-weight:300;font-size:32px;letter-spacing:-.02em;color:var(--lime);margin-top:4px}}
.rule{{padding:0}}
.light .rule{{border-color:#d9d6cf}}
.rule+.rule{{margin-top:18px}}
.mk{{background:linear-gradient(transparent 58%,rgba(198,204,48,.85) 58%,rgba(198,204,48,.85) 92%,transparent 92%);padding:0 4px}}
.big7{{font-weight:800;font-size:300px;line-height:.8;letter-spacing:-.06em;color:var(--lime)}}
.gl{{display:flex;align-items:baseline;gap:18px;font-size:50px;line-height:1;padding:13px 0}}
.gl .n{{font-weight:300;color:#8a8a8a;font-size:30px;width:40px}}
.gl b{{font-weight:800}}
.gl .lt{{font-weight:300;color:#bdbdbd}}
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
.box.me .cov .cb{{bottom:280px}}
.cov .vig{{background:linear-gradient(180deg,rgba(0,0,0,0) 38%,rgba(0,0,0,.5) 55%,rgba(0,0,0,.5) 74%,rgba(0,0,0,0) 86%,rgba(0,0,0,.2) 100%)}}
.seg .cb{{bottom:225px}}
.seg .cb>div+div{{margin-top:14px}}
.white .k{{color:#9CA11A}}
.k{{color:var(--lime)}}
.box .v{{font-weight:800;font-size:46px;letter-spacing:-.035em;line-height:1.05}}
.box .ic{{flex:none;width:72px;height:72px}}
.arrow{{align-self:center;width:7px;height:59px;background:#141414;position:relative;margin:6px 0 16px}}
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
.sz{{margin-top:34px}}
.sz .row{{display:flex;align-items:center;height:96px;}}
.sz .cn{{flex:none;width:250px;height:auto;margin-right:26px}}
.sz .gg{{flex:none;width:136px;font-weight:800;font-size:60px;letter-spacing:-.045em}}
.sz .cm{{flex:none;width:150px;line-height:1.12}}
.sz .c,.sz .m{{font-weight:300;font-size:29px;color:#a9a9a9;letter-spacing:-.02em}}
.sz .c{{color:#e8e8e8}}
.sz .u{{font-weight:800;font-size:29px;letter-spacing:-.025em;line-height:1.1;color:#fff}}
.prod{{display:block;align-self:center;width:auto;flex:none}}
.white{{background:#fff}}
.white .badge::after{{border-color:#fff}}
.cov .cb{{bottom:280px}}
.cov .vig{{background:linear-gradient(180deg,rgba(0,0,0,0) 38%,rgba(0,0,0,.5) 55%,rgba(0,0,0,.5) 74%,rgba(0,0,0,0) 86%,rgba(0,0,0,.2) 100%)}}
.seg .cb{{bottom:225px}}
.seg .cb>div+div{{margin-top:14px}}
.white .k{{color:#9CA11A}}
.k{{color:var(--lime);font-weight:800;letter-spacing:.04em}}
.cov1 .cb{{bottom:225px}}
.cov1 .vig{{background:linear-gradient(180deg,rgba(0,0,0,0) 52%,rgba(0,0,0,.55) 68%,rgba(0,0,0,.6) 86%,rgba(0,0,0,.3) 100%)}}
.note+.note{{margin-top:70px!important}} .note:first-of-type{{margin-top:56px}}
.note .ic{{flex:none;width:84px;height:84px;color:var(--red);stroke-width:1.8;margin-top:4px}}
.note .b{{font-weight:800;font-size:60px;letter-spacing:-.035em;line-height:1.05}}
.note .w{{font-weight:300;font-size:44px;line-height:1.3;color:#555;margin-top:12px;letter-spacing:-.02em}}
/* esami: no circles, no divider lines; bigger type */
.tl::before{{display:none}}
.tl .st .nn{{background:none;color:var(--red);width:auto;min-width:70px;height:auto;font-size:90px;letter-spacing:-.05em;justify-content:flex-start}}
.tl .st .b{{font-size:62px;line-height:1.02}}
.tl .st .w{{font-size:36px}}
.tl .st+.st{{margin-top:40px}}
.chk div{{font-size:46px}}
.chk span{{background:none;width:60px;height:60px}}
.chk span svg{{width:56px;height:56px;stroke:#9CA11A;stroke-width:3.6}}
</style></head><body>"""

B = '<div class="badge"><img src="img/logo.png"></div>'


def photo(img, inner, cls=""):
    if not os.path.exists(os.path.join(HERE, "img", img)):
        img = "ph.jpg"  # template: the client drops in the photo later
    return f'<div class="s photo {cls}"><div class="full" style="background-image:url(img/{img})"></div><div class="vig"></div><div class="cb c-t">{inner}</div>{B}</div>'


def txt(mode, inner):
    return f'<div class="s {mode} ctr"><div class="cb">{inner}</div>{B}</div>'


def split(mode, img, inner):
    return f'<div class="s {mode} ctr split"><img class="bandimg" src="img/{img}"><div class="cb">{inner}</div>{B}</div>'


def vidp(inner):
    return f'<div class="s photo vid"><div class="vig"></div><div class="cb c-t" style="top:auto;bottom:250px">{inner}</div>{B}</div>'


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
IC.update({
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "flame": '<path d="M12 3c1 3 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.5 3 2.5 3-.5-3 0-5.5 0-8z"/>',
    "atom": '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',
})
CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>'


def ic(name):
    return f'<svg class="ic" viewBox="0 0 24 24">{IC[name]}</svg>'


def tiles(items):
    return '<div class="grid2">' + "".join(f'<div class="tile">{ic(i)}<div class="t">{t}</div></div>' for i, t in items) + "</div>"


G7 = [("Giusto", "paziente"), ("Giusto", "farmaco"), ("Giusta", "dose"), ("Giusta", "via"),
      ("Giusto", "orario"), ("Giusta", "registrazione"), ("Giusto", "controllo")]

ARROW = lambda d, head, col="#C6CC30": f'<path d="{d}" stroke="{col}" stroke-width="6"/><path d="{head}" stroke="{col}" stroke-width="6"/>'

SIZES_ROWS = '<div class="row"><img class="cn" src="img/f_can_26.png"><div class="gg" style="color:#A970D8">26G</div><div class="cm"><div class="c">Viola</div><div class="m">0,6 mm</div></div><div class="u">Neonati, vene fragilissime</div></div><div class="row"><img class="cn" src="img/f_can_24.png"><div class="gg" style="color:#F2C318">24G</div><div class="cm"><div class="c">Giallo</div><div class="m">0,7 mm</div></div><div class="u">Bambini, vene piccole e fragili</div></div><div class="row"><img class="cn" src="img/f_can_22.png"><div class="gg" style="color:#4BA3E8">22G</div><div class="cm"><div class="c">Azzurro</div><div class="m">0,9 mm</div></div><div class="u">Vene sottili, terapie standard</div></div><div class="row"><img class="cn" src="img/f_can_20.png"><div class="gg" style="color:#F38DB8">20G</div><div class="cm"><div class="c">Rosa</div><div class="m">1,1 mm</div></div><div class="u">Il più usato nell\'adulto</div></div><div class="row"><img class="cn" src="img/f_can_18.png"><div class="gg" style="color:#4CB85A">18G</div><div class="cm"><div class="c">Verde</div><div class="m">1,3 mm</div></div><div class="u">Trasfusioni, infusioni rapide</div></div><div class="row"><img class="cn" src="img/f_can_17.png"><div class="gg" style="color:#FFFFFF">17G</div><div class="cm"><div class="c">Bianco</div><div class="m">1,5 mm</div></div><div class="u">Infusioni rapide</div></div><div class="row"><img class="cn" src="img/f_can_16.png"><div class="gg" style="color:#A8A8A8">16G</div><div class="cm"><div class="c">Grigio</div><div class="m">1,7 mm</div></div><div class="u">Emergenze, grandi volumi</div></div><div class="row"><img class="cn" src="img/f_can_14.png"><div class="gg" style="color:#F5822A">14G</div><div class="cm"><div class="c">Arancione</div><div class="m">2,1 mm</div></div><div class="u">Emergenze gravi</div></div>'


def test(n, icn, name, p1, p2, size=110):
    return txt("dark",
               f'<div class="wm" style="font-size:150px;line-height:.85;color:var(--lime);margin-bottom:30px">{n}</div>'
               f'<div class="wm" style="font-size:{size}px;line-height:.95">{name}<i>.</i></div>'
               f'<div class="lite sub" style="font-size:50px;line-height:1.3;margin-top:36px">{p1}</div>'
               f'<div class="lite sub" style="font-size:50px;line-height:1.3;margin-top:26px">{p2}</div>')


SLIDES = [
    photo("f_cover.jpg",
          '<div class="lite" style="font-size:48px;line-height:1.12">Esami perfetti, ma sei sempre <b>stanco?</b><br>Scopriamo insieme alcuni esami</div>'
          '<div class="wm" style="font-size:108px;line-height:.9;margin-top:14px">poco conosciuti<br>ma <span class="l">fondamentali</span><i>.</i></div>', "cov1"),
    photo("f_esami.jpg",
          '<div class="wm" style="font-size:96px;line-height:.95">Nei range non vuol dire <span class="l">stare bene</span><i>.</i></div>'
          '<div class="lite" style="font-size:40px;line-height:1.3">Emocromo, glicemia, colesterolo, fegato: gli esami di routine servono a scoprire <b>una malattia</b> o un valore fuori norma.</div>'
          '<div class="lite" style="font-size:40px;line-height:1.3">Ma puoi essere <b>«nella norma»</b> e sentirti comunque stanco, senza energie, e dormire male.</div>', "cov"),
    txt("light white",
        '<div class="wm" style="font-size:120px;line-height:.95;margin-bottom:56px"><span style="color:var(--red)">Prima di iniziare</span><i>.</i></div>'
        '<div class="note"><div><div class="b">Non ci sostituiamo al medico.</div>'
        '<div class="w">Ti raccontiamo cosa usiamo nel nostro lavoro: per capire se questi esami fanno al caso tuo, parlane sempre con il tuo medico.</div></div></div>'
        '<div class="note"><div><div class="b">Non sono esami prescrivibili.</div>'
        '<div class="w">Non rientrano tra gli esami che si possono prescrivere con il Servizio Sanitario Nazionale.</div></div></div>'),
    txt("light white",
        '<div class="wm" style="font-size:100px;line-height:.95">Gli esami che usiamo <span style="color:var(--red)">ogni giorno</span><i>.</i></div>'
        '<div class="tl">'
        '<div class="st"><div class="nn">1</div><div><div class="b">BAP test</div><div class="w">Le tue difese antiossidanti</div></div></div>'
        '<div class="st"><div class="nn">2</div><div><div class="b">d-ROMs test</div><div class="w">Lo stress ossidativo</div></div></div>'
        '<div class="st"><div class="nn">3</div><div><div class="b">Cortisolo salivare</div><div class="w">L\'ormone dello stress e il suo ritmo</div></div></div>'
        '<div class="st"><div class="nn">4</div><div><div class="b">Interleuchina 6</div><div class="w">L\'infiammazione silenziosa</div></div></div>'
        '</div>'),
    test("01", "shield", "BAP test",
         'Misura il <b>potenziale antiossidante</b> del sangue: quanto sono forti le tue difese contro i <b>radicali liberi.</b>',
         'Se le difese sono basse, le cellule sono più esposte all\'usura e all\'invecchiamento.'),
    test("02", "atom", "d-ROMs test",
         'Misura i <b>radicali liberi</b> che circolano nel sangue, cioè il tuo livello di <b>stress ossidativo.</b>',
         'Letto insieme al BAP test ti dice se l\'equilibrio tra attacco e difese è <b>a tuo favore.</b>'),
    test("03", "clock", "Cortisolo salivare",
         'Il cortisolo è <b>l\'ormone dello stress.</b> Si misura con piccoli campioni di saliva, raccolti a casa in diversi momenti della giornata.',
         'Così si vede il suo <b>ritmo</b>: se è alterato può spiegare stanchezza e sonno disturbato.', 100),
    test("04", "flame", "Interleuchina 6",
         'È una delle molecole che segnalano <b>l\'infiammazione.</b>',
         'Valori alti nel tempo indicano un\'<b>infiammazione cronica silenziosa</b>, che con gli anni è legata a molte malattie dell\'invecchiamento.', 104),
    txt("light white",
        '<div class="wm" style="font-size:110px;line-height:.95">Perché li usiamo<i>?</i></div>'
        '<div class="lite sub" style="font-size:44px;line-height:1.3;margin-top:30px">Nella nostra pratica di tutti i giorni ci aiutano spesso a <b>risalire al perché</b> di:</div>'
        '<div class="tl" style="margin-top:34px">'
        '<div class="st"><div class="nn">1</div><div><div class="b">Una stanchezza che non passa</div></div></div>'
        '<div class="st"><div class="nn">2</div><div><div class="b">Un sonno che non riposa</div></div></div>'
        '<div class="st"><div class="nn">3</div><div><div class="b">Poca energia e troppo stress</div></div></div>'
        '</div>'
        '<div class="lite sub" style="font-size:42px;line-height:1.3;margin-top:50px">Non sostituiscono gli esami di routine: <b>si aggiungono.</b></div>'),
    photo("f_seguici.jpg",
          '<div class="lite" style="font-size:44px;line-height:1.15">Se vuoi sapere quello che<br>gli altri non ti spiegano,</div>'
          '<div class="wm" style="font-size:120px;line-height:.95">seguici<i>.</i></div>'
          '<div class="bold" style="font-size:40px;color:#ddd">@glialtrinfermieri</div>', "seg"),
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
  const pg = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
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
