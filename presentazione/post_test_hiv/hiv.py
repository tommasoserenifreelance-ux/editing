"""Carosello test HIV, Giornata mondiale contro l'AIDS. Stile versione 1."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build2 import HEAD, TAIL, CERTO_CSS, slide  # noqa: E402

CSS = CERTO_CSS + """
.photo.top .cb{top:110px;bottom:auto;text-shadow:none;color:#141414}
.sm{font-size:40px;line-height:1.35;color:#cfcfcf}
.light .sm{color:#555}
.tag{display:inline-block;font-weight:600;font-size:30px;letter-spacing:.02em;text-transform:uppercase;padding:10px 18px;border-radius:40px;background:var(--red);color:#fff;text-shadow:none}
"""
B = '<div class="badge"><img src="logo.png"></div>'


def photo(i, img, inner, extra=""):
    vig = "" if extra else '<div class="vig"></div>'
    return slide(i, "photo " + extra, f'<div class="full" style="background-image:url({img})"></div>{vig}<div class="cb c-t">{inner}</div>{B}')


def txt(i, mode, inner):
    return slide(i, mode + " ctr", f'<div class="cb">{inner}</div>{B}')


def build():
    o = ""
    o += photo(1, "h_07278.jpg",
               '<div class="lite" style="font-size:40px;line-height:1.2">1 dicembre, Giornata mondiale contro l\'AIDS.</div>'
               '<div class="bold" style="font-size:118px;line-height:.98">Come si fa<br>il <span class="l">test HIV?</span></div>')
    o += txt(2, "dark",
             '<div class="lite" style="font-size:96px;line-height:1">Molti non<br>lo fanno.</div>'
             '<div class="lite" style="font-size:48px;line-height:1.25;color:#cfcfcf">Spesso non per paura del risultato,<br>ma perché non sanno <b style="color:#fff">dove andare</b><br>e <b style="color:#fff">cosa aspettarsi.</b></div>')
    o += txt(3, "light",
             '<div class="lite" style="font-size:54px">Le strade sono due:</div>'
             '<div class="wm" style="font-size:150px;line-height:.98">prelievo<i>.</i><br>pungidito<i>.</i></div>'
             '<div class="lite sm">E non devi per forza andare in ospedale.</div>')
    o += txt(4, "dark",
             '<div class="bold" style="font-size:100px;line-height:1">In ospedale<br><span class="lite">o in qualsiasi</span><br><span class="l">struttura sanitaria.</span></div>'
             '<div class="lite sm">Ambulatori, centri prelievi, laboratori,<br>centri per le infezioni sessualmente trasmesse.</div>'
             '<div class="bold" style="font-size:54px;line-height:1.15">Nelle strutture pubbliche è gratuito,<br>anonimo e quasi sempre<br>senza ricetta.</div>')
    o += photo(5, "h_07156.jpg",
               '<div class="lite" style="font-size:56px">Basta un</div>'
               '<div class="bold" style="font-size:96px;line-height:1">prelievo<br><span class="l">di sangue.</span></div>')
    o += txt(6, "light",
             '<div class="lite" style="font-size:54px;line-height:1.18">Il laboratorio cerca<br>sia il virus che gli anticorpi.</div>'
             '<div class="bold" style="font-size:84px;line-height:1.02">Il risultato arriva<br>in pochi giorni.</div>'
             '<div class="lite sm">Se è positivo, si fa sempre<br>un <b style="color:#141414">test di conferma.</b></div>')
    o += photo(7, "h_07032.jpg",
               '<div class="lite" style="font-size:56px">Oppure lo compri</div>'
               '<div class="bold" style="font-size:110px;line-height:1"><span class="l">in farmacia.</span></div>'
               '<div class="lite" style="font-size:40px;line-height:1.3">Se sei maggiorenne, senza ricetta.<br>Si fa col pungidito, come il test della glicemia.</div>')
    o += txt(8, "dark",
             '<div class="lite" style="font-size:52px;line-height:1.2;color:#cfcfcf">Pungi il dito, fai cadere<br>una goccia sul test e in circa<br>15 minuti hai il risultato.</div>'
             '<div class="wm" style="font-size:130px;line-height:.98">Ed è attendibile<i>.</i></div>'
             '<div class="lite" style="font-size:42px;line-height:1.3;color:#cfcfcf">Se è positivo, lo confermi<br>con un <b style="color:#fff">prelievo.</b></div>')
    o += txt(9, "light",
             '<div class="bold" style="font-size:100px;line-height:1">Quando<br>farlo?</div>'
             '<div class="lite" style="font-size:48px;line-height:1.3"><b>Prelievo:</b> affidabile dopo circa<br>6 settimane dal rapporto a rischio.</div>'
             '<div class="lite" style="font-size:48px;line-height:1.3"><b>Test in farmacia:</b> dopo 3 mesi.</div>')
    o += txt(10, "dark",
             '<div class="lite" style="font-size:54px;line-height:1.15;color:#cfcfcf">Rapporto a rischio<br>nelle ultime</div>'
             '<div class="wm" style="font-size:190px;line-height:.95"><span class="l">72 ore?</span></div>'
             '<div class="lite" style="font-size:42px;line-height:1.35;color:#cfcfcf">Non aspettare il test. Vai in pronto soccorso<br>e chiedi della <b style="color:#fff">PEP</b>, la profilassi post esposizione.<br>Prima si inizia, meglio funziona.</div>')
    o += photo(11, "h_cond.jpg",
               '<div class="lite" style="font-size:56px">La prevenzione resta</div>'
               '<div class="bold" style="font-size:92px;line-height:1">la cosa più<br><span class="r">semplice.</span></div>', "top")
    o += txt(12, "light",
             '<div class="lite" style="font-size:64px">Oggi l\'HIV si cura.</div>'
             '<div class="bold" style="font-size:76px;line-height:1.04">Chi è in terapia,<br>con il virus non rilevabile,<br>non lo trasmette.</div>'
             '<div class="lite sm">Per questo il test conta:<br><b style="color:#141414">prima lo sai, prima ti curi.</b></div>')
    o += txt(13, "dark",
             '<div class="lite" style="font-size:56px;line-height:1.15;color:#cfcfcf">Salva il post, mandalo<br>a chi può servire e</div>'
             '<div class="wm" style="font-size:170px;line-height:.95">seguici<i>.</i></div>'
             '<div class="bold" style="font-size:46px;color:#9a9a9a">@glialtrinfermieri</div>')
    return HEAD.replace("%EXTRA%", CSS) + o + TAIL


if __name__ == "__main__":
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "hiv.html"), "w").write(build())
    print("ok")
