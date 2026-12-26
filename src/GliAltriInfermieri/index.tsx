import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { DISPLAY, FPS, H, INK, LIME, RED, SANS, W } from "./brand";
import { CaptionGroup, Flash, HookLine, ReelConfig, Sticker } from "./config";

export { AGHI, CORTISOLO, DISINF, ESAMI, FEBBRE, MOUNJARO, OZONO, PAPILLOMA, VENE } from "./config";

const sec = (s: number) => Math.round(s * FPS);
export const reelDuration = (c: ReelConfig) => c.videoFrames + sec(c.tail);

// ---------------------------------------------------------------- fonts
const FONTS: [string, string, string][] = [
  ["GaiAnton", "gai/fonts/anton-latin-400-normal.woff2", "400"],
  ["GaiInter", "gai/fonts/inter-tight-latin-300-normal.woff2", "300"],
  ["GaiInter", "gai/fonts/inter-tight-latin-800-normal.woff2", "800"],
  ["GaiInter", "gai/fonts/inter-tight-latin-900-normal.woff2", "900"],
];
const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(
      FONTS.map(([family, file, weight]) => {
        const f = new FontFace(family, `url(${staticFile(file)})`, { weight });
        document.fonts.add(f);
        return f.load();
      }),
    ).then(() => continueRender(handle));
  }, [handle]);
};

const inAny = (f: number, ws: [number, number][]) => ws.some(([a, b]) => f >= a && f < b);

// Bold white type with a dark outline: readable on any shot.
const outline = (px: number): React.CSSProperties => ({
  WebkitTextStroke: `${px}px ${INK}`,
  paintOrder: "stroke fill",
  textShadow: `0 ${px * 0.6}px ${px * 1.6}px rgba(0,0,0,.45)`,
});

// ---------------------------------------------------------------- zoom
const DRIFT = 0.02;
const zoomAt = (c: ReelConfig, frame: number) => {
  const close = inAny(frame, c.closeups);
  const cap = (v: number) => (close ? Math.min(v, 1.05) : v);
  let i = 0;
  while (i + 1 < c.zooms.length && c.zooms[i + 1].f <= frame) i++;
  const z = c.zooms[i];
  const f1 = i + 1 < c.zooms.length ? c.zooms[i + 1].f : reelDuration(c);
  const drift = interpolate(frame, [z.f, f1], [0, DRIFT], { extrapolateRight: "clamp" });
  let scale = cap(z.s) + drift;
  if (!z.instant && i > 0) {
    // quick punch (3 frames) from where the previous framing ended
    const p = c.zooms[i - 1];
    const from = cap(p.s) + DRIFT;
    scale = interpolate(frame - z.f, [0, 3], [from, cap(z.s)], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }) + drift;
  }
  // flashes punch in a bit more
  const t = frame / FPS;
  const fl = c.flashes.find((x) => t >= x.from && t < x.to);
  const flashBoost = fl ? interpolate(t - fl.from, [0, 0.08], [0, 0.08], { extrapolateRight: "clamp" }) : 0;
  return { scale: scale + flashBoost, originY: close ? 0 : 30 };
};

// ---------------------------------------------------------------- focus
/**
 * Slow zoom + pan onto a point of the frame (the hands, the pen, the injection site).
 * The point is brought towards the screen centre but the view never leaves the footage.
 */
const focusAt = (c: ReelConfig, t: number): React.CSSProperties | null => {
  const k = [c.focus, ...(c.focusWindows ?? [])].find((w) => w && w.length > 1 && t >= w[0].t && t <= w[w.length - 1].t);
  if (!k || k.length < 2 || t < k[0].t || t > k[k.length - 1].t) return null;
  let i = 0;
  while (i + 1 < k.length - 1 && k[i + 1].t <= t) i++;
  const a = k[i];
  const b = k[i + 1];
  const p = Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))));
  const fx = a.x + (b.x - a.x) * p;
  const fy = a.y + (b.y - a.y) * p;
  const sc = a.s + (b.s - a.s) * p;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  // screen position of the focus point: ideally centre-ish, limited so the view stays inside the frame
  const tx = clamp(0.5, 1 - (1 - fx) * sc, fx * sc);
  const ty = clamp(c.focusScreenY ?? 0.55, 1 - (1 - fy) * sc, fy * sc);
  return {
    transformOrigin: "0 0",
    transform: `translate(${(tx - fx * sc) * W}px, ${(ty - fy * sc) * H}px) scale(${sc})`,
  };
};

// ---------------------------------------------------------------- captions
const captionYAt = (c: ReelConfig, t: number) => {
  const w = (c.captionWindows ?? []).find(([a, b]) => t >= a && t < b);
  return w ? w[2] : c.captionY;
};
const Captions: React.FC<{ c: ReelConfig; t: number }> = ({ c, t }) => {
  const hidden =
    (c.hook.hideCaptions && t < c.hook.to) ||
    c.flashes.some((f) => t >= f.from - 0.02 && t < f.to) ||
    t >= c.slogan.a;
  if (hidden) return null;
  const LEAD = 2 / FPS;
  const g: CaptionGroup | undefined = c.captions.find((x) => t + LEAD >= x.start && t + LEAD < x.end);
  if (!g) return null;
  // a caption never survives a hard cut: if the shot changed after it appeared, drop it
  if (c.zooms.some((z) => z.instant && z.f > 0 && z.f / FPS > g.start + 0.05 && z.f / FPS <= t)) return null;
  const local = (t + LEAD - g.start) * FPS;
  const pop = spring({ frame: local, fps: FPS, config: { damping: 14, stiffness: 260, mass: 0.6 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: captionYAt(c, g.start) * H, // fixed for the whole caption: no jump mid-sentence
        transform: `translateY(-50%) scale(${0.82 + 0.18 * pop})`,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 900,
        fontSize: 76,
        lineHeight: 1.05,
        letterSpacing: "-0.01em",
        textTransform: "uppercase",
      }}
    >
      {g.words.map((w, i) => {
        const on = t + LEAD >= w.t;
        const color = w.style === "lime" ? LIME : w.style === "red" ? RED : "#fff";
        return (
          <span key={i} style={{ color, opacity: on ? 1 : 0.0, ...outline(14) }}>
            {w.text}
            {i < g.words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- hook
const Hook: React.FC<{ c: ReelConfig; t: number }> = ({ c, t }) => {
  const { from, to, y, lines } = c.hook;
  if (t < from || t >= to) return null;
  const f = (t - from) * FPS;
  const out = interpolate(t, [to - 0.18, to], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: y * H,
        transform: "translateY(-50%)",
        textAlign: "center",
        opacity: out,
      }}
    >
      {lines.map((l: HookLine, i) => {
        const s = spring({ frame: f - i * 3, fps: FPS, config: { damping: 11, stiffness: 220, mass: 0.7 } });
        const wob = l.kind === "big" ? Math.sin((f + i * 7) / 9) * 0.6 : 0;
        return (
          <div
            key={i}
            style={{
              transform: `scale(${s}) rotate(${(i % 2 ? 1.5 : -1.5) + wob}deg)`,
              fontFamily: l.kind === "big" ? DISPLAY : SANS,
              fontWeight: l.kind === "big" ? 400 : 300,
              fontSize: l.kind === "big" ? 150 : 58,
              lineHeight: l.kind === "big" ? 0.98 : 1.2,
              color: l.color === "lime" ? LIME : "#fff",
              textTransform: l.kind === "big" ? "uppercase" : "none",
              marginBottom: l.kind === "small" ? 6 : 0,
              ...outline(l.kind === "big" ? 18 : 9),
            }}
          >
            {l.text}
            {l.dot ? <span style={{ color: RED }}>.</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- flash (B/W + speed lines, numbered chapter)
const SpeedLines: React.FC<{ seed: number }> = ({ seed }) => {
  const rays = Array.from({ length: 64 }, (_, i) => {
    const r = Math.sin(i * 91.7 + seed * 13.1) * 0.5 + 0.5;
    const a = (i / 64) * Math.PI * 2 + r * 0.08;
    const inner = 520 + r * 260;
    const w = 0.012 + r * 0.02;
    const p = (ang: number, d: number) => `${W / 2 + Math.cos(ang) * d},${H * 0.5 + Math.sin(ang) * d}`;
    return <polygon key={i} points={`${p(a - w, 1800)} ${p(a + w, 1800)} ${p(a, inner)}`} fill="#fff" opacity={0.55 + r * 0.4} />;
  });
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {rays}
    </svg>
  );
};

const FlashTitle: React.FC<{ fl: Flash; t: number; y: number }> = ({ fl, t, y }) => {
  const f = (t - fl.from) * FPS;
  const s = spring({ frame: f, fps: FPS, config: { damping: 10, stiffness: 240, mass: 0.7 } });
  const out = interpolate(t, [fl.to - 0.12, fl.to], [1, 0], { extrapolateLeft: "clamp" });
  // numbered chapters spin in: the number does two turns, the name follows with one
  const spin = (delay: number, turns: number) => {
    const k = spring({ frame: f - delay, fps: FPS, config: { damping: 14, stiffness: 170, mass: 0.8 } });
    return { transform: `scale(${k}) rotate(${(1 - k) * -360 * turns}deg)`, display: "inline-block" } as React.CSSProperties;
  };
  const spinning = Boolean(fl.num);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: y * H,
        transform: `translateY(-50%) scale(${spinning ? 1 : s}) rotate(-3deg)`,
        textAlign: "center",
        opacity: out,
      }}
    >
      {fl.num ? (
        <div
          style={{
            display: "inline-block",
            background: LIME,
            color: INK,
            fontFamily: DISPLAY,
            fontSize: 96,
            lineHeight: 1,
            padding: "8px 30px 4px",
            borderRadius: 26,
            marginBottom: 14,
            boxShadow: "0 14px 30px rgba(0,0,0,.35)",
            ...spin(0, 2),
          }}
        >
          {fl.num}
        </div>
      ) : null}
      {fl.title.map((line, i) => (
        <div
          key={i}
          style={{
            fontFamily: DISPLAY,
            fontSize: Math.min(fl.title.length > 1 ? 180 : 150, Math.floor(1000 / (0.47 * Math.max(...fl.title.map((l) => l.length + 1))))),
            lineHeight: 0.95,
            color: i === fl.title.length - 1 ? LIME : "#fff",
            ...outline(20),
          }}
        >
          <span style={spinning ? spin(3 + i * 2, 1) : undefined}>
            {line}
            {i === fl.title.length - 1 && !line.endsWith("?") ? <span style={{ color: RED }}>.</span> : null}
          </span>
        </div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- stickers
const stickerOutline =
  "drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(0 18px 24px rgba(0,0,0,.4))";

const StickerView: React.FC<{ s: Sticker; t: number; y: number }> = ({ s, t, y }) => {
  if (t < s.from || t >= s.to) return null;
  const f = (t - s.from) * FPS;
  const inS = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 260, mass: 0.6 } });
  const outS = interpolate(t, [s.to - 0.1, s.to], [1, 0], { extrapolateLeft: "clamp" });
  const rot = "rot" in s && s.rot ? s.rot : 0;
  const base: React.CSSProperties = {
    position: "absolute",
    left: (s.x ?? 0.5) * W,
    top: y * H,
    transform: `translate(-50%,-50%) scale(${inS * outS}) rotate(${rot + (1 - inS) * -12}deg)`,
  };
  let body: React.ReactNode = null;
  if (s.kind === "img") {
    body = <Img src={staticFile(s.src)} style={{ width: s.w, maxHeight: s.h ?? 340, objectFit: "contain", filter: stickerOutline }} />;
  } else if (s.kind === "photo") {
    body = (
      <Img
        src={staticFile(s.src)}
        style={{ width: s.w, borderRadius: 30, border: "10px solid #fff", boxShadow: "0 18px 30px rgba(0,0,0,.4)", display: "block" }}
      />
    );
  } else if (s.kind === "scale") {
    // temperature bands: each row slides in as it is said
    body = (
      <div
        style={{
          background: INK,
          borderRadius: 30,
          border: "6px solid #fff",
          boxShadow: "0 18px 30px rgba(0,0,0,.4)",
          padding: "22px 34px",
          width: 820,
        }}
      >
        {s.rows.map((r, i) => {
          const rf = (t - r.at) * FPS;
          const k = t >= r.at ? spring({ frame: rf, fps: FPS, config: { damping: 13, stiffness: 240, mass: 0.6 } }) : 0;
          const col = r.color === "lime" ? LIME : r.color === "red" ? RED : "#fff";
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                padding: "12px 0",
                borderTop: i ? "2px solid rgba(255,255,255,.15)" : undefined,
                opacity: k,
                transform: `translateX(${(1 - k) * -60}px)`,
              }}
            >
              <div style={{ width: 26, height: 26, borderRadius: 13, background: col, flex: "none" }} />
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, color: "#fff", flex: 1, letterSpacing: "-0.01em" }}>{r.range}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 70, lineHeight: 1, color: col }}>{r.label}</div>
            </div>
          );
        })}
      </div>
    );
  } else {
    body = (
      <div
        style={{
          background: INK,
          borderRadius: 30,
          padding: "22px 40px 26px",
          textAlign: "center",
          border: "6px solid #fff",
          boxShadow: "0 18px 30px rgba(0,0,0,.4)",
        }}
      >
        <div
          style={{
            fontFamily: DISPLAY,
            // long second line: smaller type so the badge stays on two lines
            fontSize: s.big.split(" ").slice(2).join(" ").length > 10 ? 90 : 118,
            lineHeight: 0.95,
            color: "#fff",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: LIME }}>{s.big.split(" ").slice(0, 2).join(" ")}</span>
          <br />
          {s.big.split(" ").slice(2).join(" ")}
          <span style={{ color: RED }}>.</span>
        </div>
      </div>
    );
  }
  let x: React.ReactNode = null;
  if (s.kind === "img" && s.xAt !== undefined && t >= s.xAt) {
    const xf = (t - s.xAt) * FPS;
    const xs = spring({ frame: xf, fps: FPS, config: { damping: 9, stiffness: 320, mass: 0.5 } });
    x = (
      <Img
        src={staticFile("gai/img/x.png")}
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 360,
          transform: `translate(-50%,-50%) scale(${2 - xs}) rotate(${(1 - xs) * 20}deg)`,
          opacity: Math.min(1, xf / 2),
          filter: "drop-shadow(0 8px 14px rgba(0,0,0,.45))",
        }}
      />
    );
  }
  // little shake when the X lands
  const shake = s.kind === "img" && s.xAt !== undefined && t >= s.xAt && t < s.xAt + 0.25 ? Math.sin(t * 90) * 10 : 0;
  return (
    <div style={{ ...base, marginLeft: shake }}>
      <div style={{ position: "relative" }}>
        {body}
        {x}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- slogan
const Slogan: React.FC<{ c: ReelConfig; t: number }> = ({ c, t }) => {
  if (t < c.slogan.a) return null;
  const fa = (t - c.slogan.a) * FPS;
  const fb = (t - c.slogan.b) * FPS;
  const sa = spring({ frame: fa, fps: FPS, config: { damping: 14, stiffness: 200 } });
  const sb = spring({ frame: fb, fps: FPS, config: { damping: 14, stiffness: 200 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: c.slogan.y * H,
        transform: `translateY(-50%) scale(${0.9 + 0.1 * sa})`,
        textAlign: "center",
        opacity: sa,
        color: "#fff",
        fontFamily: SANS,
        // no box: a soft dark halo keeps the type readable on the footage
        textShadow: "0 3px 14px rgba(0,0,0,.85), 0 0 5px rgba(0,0,0,.7), 0 0 2px rgba(0,0,0,.9)",
      }}
    >
      <div style={{ fontWeight: 300, fontSize: 58, lineHeight: 1 }}>Noi siamo</div>
      <div style={{ fontWeight: 800, fontSize: 88, lineHeight: 1.02, letterSpacing: "-0.035em", marginTop: 6, ...outline(8) }}>
        GLIALTRINFERMIERI<span style={{ color: RED }}>.</span>
      </div>
      <div style={{ opacity: t >= c.slogan.b ? sb : 0, transform: `translateY(${(1 - sb) * 20}px)`, marginTop: 22 }}>
        <div style={{ fontWeight: 300, fontSize: 50, lineHeight: 1.15 }}>Vi spieghiamo quello che</div>
        <div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.15, letterSpacing: "-0.02em", ...outline(7) }}>
          <span style={{ color: LIME }}>gli altri</span> non vi spiegano<span style={{ color: RED }}>.</span>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- sound effects
// Swoosh peaks 0.35 s after it starts, so it is started early to peak on the visual change.
const SWOOSH_PEAK = 0.35;
const Sfx: React.FC<{ c: ReelConfig }> = ({ c }) => {
  // at = moment the sound must land on
  const cues: { at: number; src: string; lead: number; v: number }[] = [];
  const swoosh = (at: number, v: number) => cues.push({ at, src: "swoosh_u", lead: SWOOSH_PEAK, v });
  swoosh(c.hook.from + SWOOSH_PEAK, 0.8);
  c.hook.lines.forEach((_, i) => cues.push({ at: c.hook.from + (i * 3) / FPS + 0.05, src: "pop_u", lead: 0.02, v: 0.9 }));
  for (const x of c.slides ?? []) swoosh(x + 0.05, 0.9);
  // riser under the hook question, peaking as it lands (riser.wav peaks 2.85 s in)
  if (c.hook.riserPeak !== undefined) cues.push({ at: c.hook.riserPeak, src: "riser", lead: 2.85, v: 0.55 });
  for (const s of c.stickers) {
    if (s.kind === "scale") for (const r of s.rows) cues.push({ at: r.at, src: "pop_u", lead: 0.02, v: 1 });
    else if (s.kind === "img" && s.wrong) cues.push({ at: s.from + 0.04, src: "wrong", lead: 0.05, v: 0.8 });
    else cues.push({ at: s.from, src: "pop_u", lead: 0.02, v: 1 });
    if (s.kind === "img" && s.xAt !== undefined) cues.push({ at: s.xAt, src: "wrong", lead: 0.05, v: 0.7 });
  }
  // B/W flashes: reverse-cymbal swell into a soft deep timpani hit (peak 0.72 s in)
  for (const f of c.flashes) {
    if (f.bw === false) {
      // colour question cards: swoosh as they spin in, pop as they land
      cues.push({ at: f.from + 0.05, src: "swoosh_u", lead: SWOOSH_PEAK, v: 0.85 });
      cues.push({ at: f.from + 0.3, src: "pop_u", lead: 0.02, v: 1 });
    } else {
      cues.push({ at: f.from, src: "flash", lead: 0.72, v: 0.9 });
      if (f.num) cues.push({ at: f.from + 0.2, src: "swoosh_u", lead: SWOOSH_PEAK, v: 0.5 });
    }
  }
  // a swoosh on every zoom, unless another effect already lands there
  for (const z of c.zooms) {
    const at = z.f / FPS;
    if (at < 0.5) continue;
    if (cues.some((q) => Math.abs(q.at - at) < 0.3)) continue;
    swoosh(at, 0.7);
  }
  return (
    <>
      {cues.map((q, i) => (
        <Sequence key={i} from={Math.max(0, sec(q.at - q.lead))} durationInFrames={sec(1.2)} layout="none">
          <Audio src={staticFile(`gai/sfx/${q.src}.wav`)} volume={q.v} />
        </Sequence>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- reel
export const GaiReel: React.FC<{ config: ReelConfig }> = ({ config: c }) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const z = zoomAt(c, frame);
  const flash = c.flashes.find((f) => t >= f.from && t < f.to);
  const bw = flash && flash.bw !== false;
  // whip slide: the picture enters from the right in 0.3 s with a bit of motion blur
  const sl = (c.slides ?? []).find((x) => t >= x && t < x + 0.3);
  const slideK = sl === undefined ? 1 : Easing.out(Easing.cubic)((t - sl) / 0.3);
  const slideX = (1 - slideK) * W * 0.12;
  const slideScale = 1 + (1 - slideK) * 0.26; // enough to always cover the frame edges while it slides
  const slideBlur = (1 - slideK) * 22;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill
        style={{
          ...(focusAt(c, t) ?? { transform: `scale(${z.scale})`, transformOrigin: `50% ${z.originY}%` }),
          filter: [bw ? "grayscale(1) contrast(1.25) brightness(1.05)" : "", slideBlur > 0.5 ? `blur(${slideBlur}px)` : ""].join(" ").trim() || undefined,
        }}
      >
        <AbsoluteFill style={{ transform: slideX ? `translateX(${slideX}px) scale(${slideScale})` : undefined }}>
        <Sequence durationInFrames={c.videoFrames} layout="none">
          <OffthreadVideo src={staticFile(c.video)} style={{ width: W, height: H, objectFit: "cover" }} />
        </Sequence>
        {/* hold on the real last frame (a still extracted from the cut) so the end never jumps */}
        <Sequence from={c.videoFrames} layout="none">
          <Img src={staticFile(c.video.replace("_cut.mp4", "_last.jpg"))} style={{ width: W, height: H, objectFit: "cover" }} />
        </Sequence>
        </AbsoluteFill>
      </AbsoluteFill>
      {bw ? <SpeedLines seed={Math.floor(frame / 2)} /> : null}
      {c.stickers.map((s, i) => (
        <StickerView key={i} s={s} t={t} y={s.y ?? c.stickerY} />
      ))}
      <Hook c={c} t={t} />
      {flash ? <FlashTitle fl={flash} t={t} y={c.stickerY + 0.02} /> : null}
      <Captions c={c} t={t} />
      <Slogan c={c} t={t} />
      <Sfx c={c} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- covers
export type CoverProps = { still: string; small: string; lines: HookLine[]; y: number; titleOnTop?: boolean; smallSize?: number };

/** Reel cover: a frame of the footage + the hook in brand type, kept inside the 3:4 grid crop. */
export const GaiCover: React.FC<CoverProps> = ({ still, small, lines, y, titleOnTop, smallSize }) => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Img src={staticFile(still)} style={{ width: W, height: H, objectFit: "cover" }} />
      <AbsoluteFill
        style={{
          background: titleOnTop
            ? "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,.2) 30%, rgba(0,0,0,0) 45%)"
            : "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,.45) 62%, rgba(0,0,0,.55) 80%, rgba(0,0,0,.2) 100%)",
        }}
      />
      <div style={{ position: "absolute", left: 50, right: 50, top: y * H, transform: "translateY(-50%)", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 300, fontSize: smallSize ?? 64, color: "#fff", marginBottom: 10, ...outline(smallSize ? 10 : 8) }}>{small}</div>
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              fontFamily: DISPLAY,
              fontSize: 178,
              lineHeight: 0.96,
              color: l.color === "lime" ? LIME : "#fff",
              transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)`,
              ...outline(18),
            }}
          >
            {l.text}
            {l.dot ? <span style={{ color: RED }}>.</span> : null}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const COVER_CORTISOLO: CoverProps = {
  still: "gai/cover/mix_cortisolo.jpg", // shoot photos DSC06891 + DSC06563 (presentation portrait) cut out and combined
  small: "Cortisolo salivare",
  y: 0.69,
  lines: [
    { text: "IL TEST CHE", kind: "big" },
    { text: "TUTTI SBAGLIANO", kind: "big", color: "lime", dot: true },
  ],
};

export const COVER_AGHI: CoverProps = {
  still: "gai/cover/mix_aghi.jpg", // shoot photos DSC07178 + DSC06550 (presentation portrait) cut out and combined
  small: "Ozonoterapia e IV therapy",
  y: 0.69,
  lines: [
    { text: "L'AGO RESTA", kind: "big" },
    { text: "IN VENA?", kind: "big", color: "lime" },
  ],
};

export const COVER_MOUNJARO: CoverProps = {
  still: "gai/cover/close_mounjaro.jpg", // shoot close-up DSC06769: just the pen in his hands
  small: "Tirzepatide",
  y: 0.7,
  lines: [
    { text: "COME SI FA", kind: "big" },
    { text: "L'INIEZIONE?", kind: "big", color: "lime" },
  ],
};

export const COVER_FEBBRE: CoverProps = {
  still: "gai/cover/mix_febbre.jpg", // presentation portraits DSC06508 + DSC06556 (same framing), standing on the bottom edge
  small: "La febbre:",
  y: 0.237,
  titleOnTop: true,
  lines: [
    { text: "COME SI", kind: "big" },
    { text: "MISURA?", kind: "big", color: "lime" },
  ],
};

export const COVER_OZONO: CoverProps = {
  still: "gai/cover/ozono.jpg", // frame at 28.5 s: pointing at the blood bag during the session
  small: "Ozonoterapia:",
  smallSize: 110,
  y: 0.66,
  lines: [
    { text: "LE DOMANDE", kind: "big" },
    { text: "PIÙ FREQUENTI", kind: "big", color: "lime" },
  ],
};
