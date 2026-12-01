import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "../Testosterone/primitives";
import { mont, ref } from "../IvTherapy/fx";

/*
 * Reference-style pieces (clean light canvas, app-like cards, single centred
 * word beats, typewriter page with highlighter, search bar, glitch title)
 * to mix with the usual LongevaMed speaker/B-roll edit.
 */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sf = "-apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif";
export const INK = "#111114";

/** Light seamless canvas. */
export const Canvas: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "#f4f4f6" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #ffffff, transparent 75%)" }} />
    {children}
  </AbsoluteFill>
);

/** Small centred words, one at a time (reference beats). */
export const WordBeat: React.FC<{ words: { w: string; at: number }[]; size?: number; color?: string }> = ({ words, size = 64, color = INK }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cur = [...words].reverse().find((w) => frame >= w.at);
  if (!cur) return null;
  const k = interpolate(frame - cur.at, [0, 3], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, width, top: height / 2 - size, textAlign: "center", fontFamily: sf, fontWeight: 600, fontSize: size, color, opacity: k, transform: `scale(${0.96 + 0.04 * k})` }}>
      {cur.w}
    </div>
  );
};

/** App-style product card with a photo, title and tags that pop as spoken. */
export const ProductCard: React.FC<{ img: string; title: string; tag?: string; chips: { text: string; at: number; color: string }[]; at?: number }> = ({ img, title, tag, chips, at = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 15, mass: 0.6 } });
  const vertical = height > width;
  const W = vertical ? width * 0.72 : height * 0.5;
  return (
    <div style={{ position: "absolute", left: (width - W) / 2, top: height * (vertical ? 0.24 : 0.05), width: W, transform: `translateY(${(1 - s) * 80}px) scale(${0.92 + 0.08 * s})`, opacity: s }}>
      <div style={{ background: "#fff", borderRadius: 28, padding: 34, boxShadow: "0 18px 50px rgba(0,0,0,0.10)" }}>
        <Img src={staticFile(img)} style={{ width: "100%", borderRadius: 18, display: "block" }} />
        {tag ? <div style={{ fontFamily: sf, fontSize: 30, color: "#e0662b", fontWeight: 600, marginTop: 24 }}>{tag}</div> : null}
        <div style={{ fontFamily: sf, fontSize: 52, color: INK, fontWeight: 600, marginTop: 6, letterSpacing: "-0.01em" }}>{title}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 22 }}>
          {chips.map((c, i) => {
            const k = spring({ frame: frame - c.at, fps, config: { damping: 12, mass: 0.5 } });
            if (frame < c.at) return null;
            return (
              <div key={i} style={{ fontFamily: sf, fontWeight: 700, fontSize: 36, color: "#fff", background: c.color, borderRadius: 40, padding: "8px 24px", transform: `scale(${0.6 + 0.4 * k})`, opacity: k }}>
                {c.text}
                <Sfx at={0} name="pop2" volume={0.14} />
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 26, display: "inline-block", fontFamily: sf, fontSize: 30, color: "#fff", background: "#0a84ff", borderRadius: 30, padding: "10px 30px" }}>Scopri di più</div>
      </div>
    </div>
  );
};

/** "Elasticità" app card: a progress bar that drains from 100 % to `to`. */
export const ElasticCard: React.FC<{ label: string; at: number; to: number; cedeAt?: number }> = ({ label, at, to, cedeAt }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 15 } });
  const v = interpolate(frame, [at, at + 30], [100, to], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const col = v > 75 ? "#34c759" : v > 55 ? "#ff9f0a" : "#ff3b30";
  const W = height > width ? width * 0.78 : width * 0.5;
  return (
    <div style={{ position: "absolute", left: (width - W) / 2, top: height * 0.36, width: W, opacity: s, transform: `translateY(${(1 - s) * 60}px)` }}>
      <div style={{ background: "#fff", borderRadius: 30, padding: "44px 44px 50px", boxShadow: "0 18px 50px rgba(0,0,0,0.10)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: sf, fontSize: 46, fontWeight: 600, color: INK }}>{label}</div>
          <div style={{ fontFamily: sf, fontSize: 64, fontWeight: 700, color: col }}>{Math.round(v)}%</div>
        </div>
        <div style={{ marginTop: 30, height: 30, borderRadius: 15, background: "#ececf0", overflow: "hidden" }}>
          <div style={{ width: `${v}%`, height: "100%", background: col, borderRadius: 15 }} />
        </div>
        {cedeAt !== undefined && frame >= cedeAt ? (
          <div style={{ marginTop: 28, fontFamily: sf, fontSize: 38, color: "#ff3b30", fontWeight: 600, opacity: interpolate(frame - cedeAt, [0, 4], [0, 1], clamp) }}>⚠︎ cede prima</div>
        ) : null}
      </div>
      <Sfx at={at} name="whoosh_down" volume={0.13} />
    </div>
  );
};

/** Typewriter page (out of focus edges) with one word highlighted as spoken. */
export const DocHighlight: React.FC<{ lines: string[]; word: string; at: number }> = ({ lines, word, at }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const push = interpolate(frame, [0, 60], [1.05, 1.2], clamp);
  const hl = interpolate(frame, [at, at + 6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#efefec", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: width * 0.04, top: height * (height > width ? 0.3 : 0.08), width: width * 1.3, transform: `scale(${push})`, transformOrigin: "30% 40%" }}>
        {lines.map((l, i) => {
          const blur = Math.abs(i - 3) * 1.6;
          const parts = l.split(word);
          return (
            <div key={i} style={{ fontFamily: "'Courier New', Courier, monospace", fontSize: 56, lineHeight: 1.55, color: "#2a2a2a", filter: `blur(${blur}px)`, whiteSpace: "nowrap" }}>
              {parts.length > 1 ? (
                <>
                  {parts[0]}
                  <span style={{ position: "relative" }}>
                    <span style={{ position: "absolute", left: -6, right: -6, top: 6, bottom: 2, background: "#ffe600", transformOrigin: "0 50%", transform: `scaleX(${hl})`, zIndex: 0 }} />
                    <span style={{ position: "relative" }}>{word}</span>
                  </span>
                  {parts[1]}
                </>
              ) : (
                l
              )}
            </div>
          );
        })}
      </div>
      <Sfx at={at} name="draw" volume={0.14} />
    </AbsoluteFill>
  );
};

/** Search bar that types a query, then shows result rows. */
export const SearchBar: React.FC<{ query: string; at: number; results: string[] }> = ({ query, at, results }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const n = Math.floor(interpolate(frame, [at, at + query.length * 0.9], [0, query.length], clamp));
  const typed = query.slice(0, n);
  const done = frame > at + query.length * 0.9 + 4;
  const vertical = height > width;
  const W = vertical ? width * 0.84 : width * 0.55;
  return (
    <div style={{ position: "absolute", left: (width - W) / 2, top: height * (vertical ? 0.3 : 0.12), width: W }}>
      <div style={{ textAlign: "center", fontFamily: sf, fontSize: 92, fontWeight: 600, marginBottom: 40 }}>
        <span style={{ color: "#4285F4" }}>G</span><span style={{ color: "#EA4335" }}>o</span><span style={{ color: "#FBBC05" }}>o</span><span style={{ color: "#4285F4" }}>g</span><span style={{ color: "#34A853" }}>l</span><span style={{ color: "#EA4335" }}>e</span>
      </div>
      <div style={{ background: "#fff", borderRadius: 60, padding: "26px 40px", boxShadow: "0 10px 30px rgba(0,0,0,0.10)", fontFamily: sf, fontSize: 44, color: INK, minHeight: 56 }}>
        {typed}
        <span style={{ opacity: Math.floor(frame / 8) % 2 ? 0 : 1, color: "#4285F4" }}>|</span>
      </div>
      {results.map((r, i) => {
        const s = spring({ frame: frame - (at + query.length * 0.9 + 6 + i * 5), fps, config: { damping: 15 } });
        if (!done) return null;
        return (
          <div key={i} style={{ marginTop: 22, background: "#fff", borderRadius: 20, padding: "22px 30px", fontFamily: sf, fontSize: 36, color: "#1a0dab", opacity: s, transform: `translateY(${(1 - s) * 30}px)`, boxShadow: "0 6px 18px rgba(0,0,0,0.06)" }}>
            {r}
          </div>
        );
      })}
      <Sfx at={at} name="typing" volume={0.12} />
    </div>
  );
};

/** Big title that glitches in (RGB split + slice jitter), then settles. */
export const GlitchTitle: React.FC<{ text: string; at: number; top: number; size?: number; color?: string }> = ({ text, at, top, size = 150, color = INK }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (frame < at) return null;
  const t = frame - at;
  const g = t < 10 ? 1 - t / 10 : 0;
  const jit = (k: number) => (g > 0 ? Math.sin((t + k) * 12.9) * 26 * g : 0);
  const base: React.CSSProperties = { position: "absolute", left: 0, width, top: height * top - size / 2, textAlign: "center", fontFamily: mont, fontWeight: 900, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1 };
  return (
    <>
      {g > 0 ? <div style={{ ...base, color: "#ff2d55", transform: `translateX(${jit(1)}px)`, mixBlendMode: "multiply", opacity: 0.8 }}>{text}</div> : null}
      {g > 0 ? <div style={{ ...base, color: "#00c7ff", transform: `translateX(${jit(3)}px)`, mixBlendMode: "multiply", opacity: 0.8 }}>{text}</div> : null}
      <div style={{ ...base, color, clipPath: g > 0 ? `inset(${(Math.abs(jit(5)) % 40)}% 0 ${(Math.abs(jit(7)) % 30)}% 0)` : "none" }}>{text}</div>
      <Sfx at={0} name="glitch" volume={0.2} />
    </>
  );
};

export { ref };

/** Three app-style cards in a row that pop in as named (the "trittico"). */
export const TrioCards: React.FC<{ items: { title: string; sub: string; at: number; color: string }[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const vertical = height > width;
  const W = vertical ? width * 0.8 : width * 0.24;
  return (
    <div style={{ position: "absolute", left: 0, width, top: vertical ? height * 0.2 : height * 0.3, display: "flex", flexDirection: vertical ? "column" : "row", alignItems: "center", justifyContent: "center", gap: 36 }}>
      {items.map((it, i) => {
        const s = spring({ frame: frame - it.at, fps, config: { damping: 14, mass: 0.6 } });
        return (
          <div key={i} style={{ width: W, background: "#fff", borderRadius: 28, padding: "40px 36px", boxShadow: "0 18px 50px rgba(0,0,0,0.10)", opacity: frame >= it.at ? s : 0, transform: `translateY(${(1 - s) * 60}px)` }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: it.color, marginBottom: 24 }} />
            <div style={{ fontFamily: sf, fontSize: 50, fontWeight: 700, color: INK, letterSpacing: "-0.01em" }}>{it.title}</div>
            <div style={{ fontFamily: sf, fontSize: 32, color: "#6e6e73", marginTop: 8 }}>{it.sub}</div>
          </div>
        );
      })}
      {items.map((it, i) => (
        <Sfx key={`s${i}`} at={it.at} name="pop2" volume={0.14} />
      ))}
    </div>
  );
};

/** Vicious circle: "più X" steps light up in a loop with a rising line chart. */
export const ViciousLoop: React.FC<{ steps: { text: string; at: number }[] }> = ({ steps }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const cx = width / 2;
  const cy = height * (vertical ? 0.42 : 0.45);
  const R = vertical ? 300 : 300;
  const lit = steps.filter((s) => frame >= s.at).length;
  const spin = interpolate(frame, [0, 300], [0, 360]);
  // chart
  const pts = steps.map((s, i) => ({ x: i / (steps.length - 1), y: 0.15 + i * 0.25, on: frame >= s.at }));
  const CW = vertical ? width * 0.7 : width * 0.3;
  const CH = vertical ? 260 : 300;
  const chartX = vertical ? (width - CW) / 2 : width * 0.62;
  const chartY = vertical ? height * 0.72 : height * 0.3;
  return (
    <>
      <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(${vertical ? cx : width * 0.3} ${cy})`}>
          <circle r={R} fill="none" stroke="#d9d9de" strokeWidth={6} strokeDasharray="14 14" transform={`rotate(${spin})`} />
        </g>
        {lit > 0 ? (
          <g transform={`translate(${chartX} ${chartY})`}>
            <line x1={0} y1={CH} x2={CW} y2={CH} stroke="#c7c7cc" strokeWidth={3} />
            <polyline
              fill="none"
              stroke="#ff3b30"
              strokeWidth={8}
              strokeLinejoin="round"
              points={pts.filter((p) => p.on).map((p) => `${p.x * CW},${CH - p.y * CH}`).join(" ")}
            />
          </g>
        ) : null}
      </svg>
      {steps.map((st, i) => {
        const a = (i / steps.length) * Math.PI * 2 - Math.PI / 2;
        const x = (vertical ? cx : width * 0.3) + Math.cos(a) * R;
        const y = cy + Math.sin(a) * R;
        const on = frame >= st.at;
        const k = interpolate(frame - st.at, [0, 6], [0, 1], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${on ? 1 + 0.08 * (1 - k) : 0.9})`, background: on ? "#ff3b30" : "#fff", color: on ? "#fff" : "#b0b0b5", fontFamily: sf, fontWeight: 700, fontSize: 40, borderRadius: 40, padding: "14px 30px", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.10)" }}>
            {st.text}
          </div>
        );
      })}
      {steps.map((st, i) => (
        <Sfx key={i} at={st.at} name="pop3" volume={0.14} />
      ))}
    </>
  );
};
