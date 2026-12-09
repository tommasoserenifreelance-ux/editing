"""Word fixes + every timing of the ozone FAQ reel, from the word timestamps of the tight cut.

Usage: python gai_ozono_timing.py <words.cut.json> <fixed_words_out.json> <cut.mp4> <keep.json> <speed>
Writes src/GliAltriInfermieri/ozono.timing.json
"""
import json, re, subprocess, sys

words_p, fixed_p, mp4, keep_p, speed = sys.argv[1:6]
speed = float(speed)
w = json.load(open(words_p))
for x in w:
    t = x["w"]
    if "paloncino" in t: x["w"] = t.replace("paloncino", "palloncino")
    if t.lower().startswith("canula"): x["w"] = t.replace("canula", "cannula").replace("Canula", "Cannula")
    if t == "dovrei": x["w"] = "devi"
    if t.startswith("stravato"): x["w"] = "stravaso"
w = [x for x in w if x["w"] != "U"]
norm = lambda t: re.sub(r"[^\w']", "", t.lower())
def opt(f, *a):
    try:
        return f(*a)
    except SystemExit:
        return None
def find(seq, start=0):
    seq = seq.split()
    for i in range(start, len(w) - len(seq) + 1):
        if all(norm(w[i + k]["w"]) == norm(s) for k, s in enumerate(seq)): return i
    raise SystemExit("not found: " + " ".join(seq))
i = find("attenta"); w[i + 1]["w"] = "valutazione"; k = i + 2
while not w[k]["w"].endswith("."): w[k]["w"] = ""; k += 1
w[k]["w"] = "clinica."
for k in range(len(w) - 1):
    if w[k]["w"].lower().endswith("ozono") and w[k + 1]["w"].lower().startswith("terapia"):
        w[k]["w"] += w[k + 1]["w"]; w[k]["e"] = w[k + 1]["e"]; w[k + 1]["w"] = ""
    if w[k]["w"] == "digito" and w[k + 1]["w"].startswith("pressione"):
        w[k]["w"] = "digitopressione"; w[k + 1]["w"] = ""
try:
    i = find("ecco qui che si esegue", len(w) - 20); w[i]["w"] = "è"; w[i + 4]["w"] = "forma"; w[i + 5]["w"] = ""
except SystemExit:
    pass  # cut version without the closing part
w = [x for x in w if x["w"]]
i = find("un circuito unico"); w[i + 1]["w"] = "circuito,"
json.dump(w, open(fixed_p, "w"), ensure_ascii=False)

T = lambda seq, st=0: w[find(seq, st)]["s"]
E = lambda seq, st=0: w[find(seq, st) + len(seq.split()) - 1]["e"]
frames = int(subprocess.check_output(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v", "-show_entries",
                                      "stream=nb_read_frames", "-of", "csv=p=0", mp4]).decode().strip().strip(","))
# hard cuts: scene changes in the footage + every pause cut (masked by a punch zoom)
out = subprocess.run(["ffmpeg", "-hide_banner", "-i", mp4, "-vf", "scale=108:192,tblend=all_mode=difference,signalstats,"
                      "metadata=print:key=lavfi.signalstats.YAVG", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
ys = [float(v) for v in re.findall(r"YAVG=([0-9.]+)", out)]
scene = [i + 1 for i, v in enumerate(ys) if v > 12]
keep = json.load(open(keep_p)); acc = 0; pause = []
for s, e in keep[:-1]:
    acc += e - s; pause.append(round(acc / speed))
cuts = []
for c in sorted(set(scene) | set(pause)):
    if not cuts or c - cuts[-1] > 8: cuts.append(c)
tm = {
    "frames": frames, "cuts": cuts,
    "hookTo": T("Le domande"),
    "q": [x for x in [T("quanto sangue"), T("Perché cambia colore"), T("ma me lo ridai"), T("ma è un circuito chiuso"), opt(T, "ma ci sono controindicazioni")] if x is not None],
    "ml": [T("La risposta"), E("150 ml di sangue")],
    "bag1": [T("e portati"), E("trattati con l 'ozono.")],
    "bag2": [T("Ed ecco qui che avremo"), E("più chiaro.")],
    "contra": opt(lambda: [T("Sì, ipertiroidismo"), T("Ma di questo")]),
    "rows": opt(lambda: [T("ipertiroidismo,"), T("favismo,"), T("donne in gravidanza"), T("determinati tipi")]),
    "arm": opt(lambda: [T("Adesso ti tolgo")]),
    "minuto": opt(lambda: [T("tieni premuto"), E("il livido.")]),
    "end": w[-1]["e"],
    "mids": [x["s"] for p, x in zip(w, w[1:]) if re.search(r"[.?!]$", p["w"])],
}
json.dump(tm, open("src/GliAltriInfermieri/ozono.timing.json", "w"), indent=1)
print(json.dumps({k: v for k, v in tm.items() if k not in ("mids", "cuts")}), "cuts", len(cuts))
