import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "../Testosterone/primitives";
import { INK } from "../Glic/ui";

/*
 * Metilazione graphics, same light app-card language as the Glicazione edit:
 * the chemical switch, the "it touches everything" grid, the homocysteine
 * gauge, active-form rows, the "when to check" list and the final versus.
 */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sf = "-apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const card: React.CSSProperties = { background: "#fff", borderRadius: 30, boxShadow: "0 18px 50px rgba(0,0,0,0.10)" };
const useLayout = () => {
  const { width, height, fps } = useVideoConfig();
  return { width, height, fps, vertical: height > width };
};

/** iOS-style switch flipped by a CH3 group: on at `onAt`, off at `offAt`, on again at `reAt`. */
export const SwitchCard: React.FC<{ onAt: number; offAt?: number; reAt?: number; caption?: string }> = ({ onAt, offAt, reAt, caption = "gruppo metile" }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, vertical } = useLayout();
  const s = spring({ frame, fps, config: { damping: 15 } });
  const isOn = frame >= onAt && !(offAt !== undefined && frame >= offAt && (reAt === undefined || frame < reAt));
  const lastFlip = Math.max(...[onAt, offAt ?? -1, reAt ?? -1].filter((x) => x <= frame), 0);
  const k = spring({ frame: frame - lastFlip, fps, config: { damping: 13, mass: 0.5 } });
  const pos = isOn ? k : frame >= onAt ? 1 - k : 0;
  const SW = vertical ? 520 : 460;
  const SH = SW * 0.52;
  const knob = SH - 28;
  const chip = spring({ frame: frame - (onAt - 10), fps, config: { damping: 14, mass: 0.6 } });
  const bg = `rgb(${Math.round(229 - (229 - 52) * pos)},${Math.round(229 - (229 - 199) * pos)},${Math.round(234 - (234 - 89) * pos)})`;
  return (
    <div style={{ position: "absolute", left: 0, width, top: height * (vertical ? 0.33 : 0.27), display: "flex", flexDirection: "column", alignItems: "center", opacity: s, transform: `translateY(${(1 - s) * 50}px)` }}>
      <div style={{ ...card, padding: vertical ? "70px 80px" : "56px 70px", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "relative", width: SW, height: SH, borderRadius: SH / 2, background: bg }}>
          <div style={{ position: "absolute", top: 14, left: 14 + pos * (SW - knob - 28), width: knob, height: knob, borderRadius: knob / 2, background: "#fff", boxShadow: "0 6px 18px rgba(0,0,0,0.22)" }} />
          <div
            style={{
              position: "absolute",
              top: -SH * 0.62,
              left: 14 + pos * (SW - knob - 28) + knob / 2,
              transform: `translate(-50%, ${(1 - chip) * -120}px)`,
              opacity: chip,
              fontFamily: sf,
              fontWeight: 800,
              fontSize: 54,
              color: "#fff",
              background: "#ff9f0a",
              borderRadius: 22,
              padding: "6px 22px",
            }}
          >
            CH₃
          </div>
        </div>
        <div style={{ marginTop: 40, fontFamily: sf, fontSize: 44, fontWeight: 700, color: isOn ? "#34c759" : "#8e8e93" }}>{frame < onAt ? "…" : isOn ? "ON · acceso" : "OFF · spento"}</div>
        <div style={{ marginTop: 8, fontFamily: sf, fontSize: 32, color: "#6e6e73" }}>{caption}</div>
      </div>
      <Sfx at={onAt} name="pop3" volume={0.16} />
      {offAt !== undefined ? <Sfx at={offAt} name="pop1" volume={0.14} /> : null}
      {reAt !== undefined ? <Sfx at={reAt} name="pop3" volume={0.14} /> : null}
    </div>
  );
};

/** Grid of cards (emoji + label) that pop as named. */
export const IconGrid: React.FC<{ items: { emoji: string; label: string; at: number }[]; title?: string }> = ({ items, title }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, vertical } = useLayout();
  const cols = vertical ? 2 : items.length;
  const W = vertical ? width * 0.38 : width * 0.18;
  return (
    <div style={{ position: "absolute", left: 0, width, top: height * (vertical ? 0.26 : 0.28), display: "flex", flexDirection: "column", alignItems: "center" }}>
      {title ? <div style={{ fontFamily: sf, fontSize: vertical ? 52 : 46, fontWeight: 700, color: INK, marginBottom: 44 }}>{title}</div> : null}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${W}px)`, gap: 32 }}>
        {items.map((it, i) => {
          const k = spring({ frame: frame - it.at, fps, config: { damping: 12, mass: 0.5 } });
          return (
            <div key={i} style={{ ...card, height: W * 0.92, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: frame >= it.at ? k : 0.12, transform: `scale(${0.8 + 0.2 * (frame >= it.at ? k : 0)})` }}>
              <div style={{ fontSize: W * 0.32 }}>{it.emoji}</div>
              <div style={{ fontFamily: sf, fontSize: vertical ? 46 : 40, fontWeight: 700, color: INK, marginTop: 14 }}>{it.label}</div>
            </div>
          );
        })}
      </div>
      {items.map((it, i) => (
        <Sfx key={i} at={it.at} name={(["pop1", "pop2", "pop3"] as const)[i % 3]} volume={0.14} />
      ))}
    </div>
  );
};

/** Homocysteine gauge: the bar climbs from the normal zone into red at `highAt`. */
export const Gauge: React.FC<{ label: string; at: number; highAt: number }> = ({ label, at, highAt }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, vertical } = useLayout();
  const s = spring({ frame, fps, config: { damping: 15 } });
  const v = interpolate(frame, [at, at + 12, highAt, highAt + 14], [0, 38, 38, 88], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const high = frame >= highAt;
  const col = v < 50 ? "#34c759" : v < 70 ? "#ff9f0a" : "#ff3b30";
  const W = vertical ? width * 0.8 : width * 0.52;
  return (
    <div style={{ position: "absolute", left: (width - W) / 2, top: height * (vertical ? 0.34 : 0.3), width: W, opacity: s, transform: `translateY(${(1 - s) * 60}px)` }}>
      <div style={{ ...card, padding: "44px 44px 50px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: sf, fontSize: 48, fontWeight: 700, color: INK }}>{label}</div>
          <div style={{ fontFamily: sf, fontSize: 46, fontWeight: 800, color: col }}>{high ? "ALTA" : "nella norma"}</div>
        </div>
        <div style={{ position: "relative", marginTop: 34, height: 34, borderRadius: 17, background: "linear-gradient(90deg, #d8f5df 0%, #d8f5df 50%, #ffe8c7 50%, #ffe8c7 70%, #ffd6d3 70%)" }}>
          <div style={{ width: `${v}%`, height: "100%", background: col, borderRadius: 17 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontFamily: sf, fontSize: 28, color: "#8e8e93" }}>
          <span>bassa</span>
          <span>alta</span>
        </div>
      </div>
      <Sfx at={highAt} name="whoosh_down" volume={0.14} />
    </div>
  );
};

/** "Common form -> active (methylated) form" rows. */
export const FormsCard: React.FC<{ rows: { from: string; to: string; at: number }[]; title: string }> = ({ rows, title }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, vertical } = useLayout();
  const s = spring({ frame, fps, config: { damping: 15 } });
  const W = vertical ? width * 0.88 : width * 0.6;
  return (
    <div style={{ position: "absolute", left: (width - W) / 2, top: height * (vertical ? 0.24 : 0.17), width: W, opacity: s }}>
      <div style={{ fontFamily: sf, fontSize: vertical ? 52 : 50, fontWeight: 700, color: INK, textAlign: "center", marginBottom: 36 }}>{title}</div>
      {rows.map((r, i) => {
        const k = spring({ frame: frame - r.at, fps, config: { damping: 14, mass: 0.6 } });
        return (
          <div key={i} style={{ ...card, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "28px 34px", marginBottom: 24, opacity: frame >= r.at ? k : 0, transform: `translateX(${(1 - k) * 80}px)` }}>
            <div style={{ fontFamily: sf, fontSize: vertical ? 34 : 36, color: "#8e8e93", textDecoration: "line-through" }}>{r.from}</div>
            <div style={{ fontFamily: sf, fontSize: 40, color: "#c7c7cc", margin: "0 18px" }}>→</div>
            <div style={{ fontFamily: sf, fontSize: vertical ? 38 : 40, fontWeight: 800, color: "#34c759" }}>{r.to}</div>
          </div>
        );
      })}
      {rows.map((r, i) => (
        <Sfx key={i} at={r.at} name="pop2" volume={0.14} />
      ))}
    </div>
  );
};

/** "When to check" list with ticks. */
export const Checklist: React.FC<{ title: string; items: { text: string; at: number }[] }> = ({ title, items }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, vertical } = useLayout();
  const s = spring({ frame, fps, config: { damping: 15 } });
  const W = vertical ? width * 0.84 : width * 0.5;
  return (
    <div style={{ position: "absolute", left: (width - W) / 2, top: height * (vertical ? 0.26 : 0.16), width: W, opacity: s, transform: `translateY(${(1 - s) * 50}px)` }}>
      <div style={{ ...card, padding: "44px 48px" }}>
        <div style={{ fontFamily: sf, fontSize: 50, fontWeight: 800, color: INK, marginBottom: 26 }}>{title}</div>
        {items.map((it, i) => {
          const k = spring({ frame: frame - it.at, fps, config: { damping: 12, mass: 0.5 } });
          const on = frame >= it.at;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", marginTop: 22, opacity: on ? 1 : 0.25 }}>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: on ? "#34c759" : "#e5e5ea", color: "#fff", fontFamily: sf, fontWeight: 800, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.7 + 0.3 * k : 1})` }}>✓</div>
              <div style={{ marginLeft: 24, fontFamily: sf, fontSize: 40, fontWeight: 600, color: INK }}>{it.text}</div>
            </div>
          );
        })}
      </div>
      {items.map((it, i) => (
        <Sfx key={i} at={it.at} name="pop3" volume={0.14} />
      ))}
    </div>
  );
};

/** Final versus: one-size formula vs tailored preparation. */
export const Versus: React.FC<{ leftAt: number; rightAt: number }> = ({ leftAt, rightAt }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, vertical } = useLayout();
  const box = (at: number, good: boolean) => {
    const k = spring({ frame: frame - at, fps, config: { damping: 13, mass: 0.6 } });
    return (
      <div style={{ ...card, width: vertical ? width * 0.8 : width * 0.32, padding: "40px 40px", opacity: frame >= at ? k : 0, transform: `translateY(${(1 - k) * 60}px)`, border: `5px solid ${good ? "#34c759" : "#ff3b30"}` }}>
        <div style={{ fontSize: 64 }}>{good ? "✅" : "❌"}</div>
        <div style={{ fontFamily: sf, fontSize: 48, fontWeight: 800, color: INK, marginTop: 14 }}>{good ? "Su misura" : "Uguale per tutti"}</div>
        <div style={{ fontFamily: sf, fontSize: 32, color: "#6e6e73", marginTop: 8 }}>{good ? "costruita su esami e persona" : "la solita formula standard"}</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 0, width, top: height * (vertical ? 0.22 : 0.24), display: "flex", flexDirection: vertical ? "column" : "row", alignItems: "center", justifyContent: "center", gap: vertical ? 40 : 70 }}>
      {box(rightAt, true)}
      <div style={{ fontFamily: sf, fontSize: 44, fontWeight: 800, color: "#c7c7cc" }}>vs</div>
      {box(leftAt, false)}
      <Sfx at={rightAt} name="pop2" volume={0.14} />
      <Sfx at={leftAt} name="pop1" volume={0.14} />
    </div>
  );
};

/** Bare iPhone-style switch for the dark cards: flips on/off/on as spoken. */
export const IosSwitch: React.FC<{ onAt: number; offAt?: number; reAt?: number; top: number; w?: number }> = ({ onAt, offAt, reAt, top, w = 520 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isOn = frame >= onAt && !(offAt !== undefined && frame >= offAt && (reAt === undefined || frame < reAt));
  const lastFlip = Math.max(...[onAt, offAt ?? -1, reAt ?? -1].filter((x) => x <= frame), 0);
  const k = spring({ frame: frame - lastFlip, fps, config: { damping: 13, mass: 0.5 } });
  const pos = frame < onAt ? 0 : isOn ? k : 1 - k;
  const enter = spring({ frame, fps, config: { damping: 14 } });
  const h = w * 0.56;
  const knob = h - 24;
  const mix = (a: number, b: number) => Math.round(a + (b - a) * pos);
  return (
    <div style={{ position: "absolute", left: (width - w) / 2, top: height * top - h / 2, width: w, height: h, borderRadius: h / 2, background: `rgb(${mix(58, 52)},${mix(58, 199)},${mix(62, 89)})`, border: "5px solid rgba(255,255,255,0.9)", boxShadow: "0 18px 40px rgba(0,0,0,0.5)", transform: `scale(${enter}) rotate(-3deg)` }}>
      <div style={{ position: "absolute", top: 7, left: 7 + pos * (w - knob - 24), width: knob, height: knob, borderRadius: knob / 2, background: "#fff", boxShadow: "0 6px 16px rgba(0,0,0,0.3)" }} />
      <Sfx at={onAt} name="pop3" volume={0.18} />
      {offAt !== undefined ? <Sfx at={offAt} name="pop1" volume={0.16} /> : null}
      {reAt !== undefined ? <Sfx at={reAt} name="pop3" volume={0.16} /> : null}
    </div>
  );
};
