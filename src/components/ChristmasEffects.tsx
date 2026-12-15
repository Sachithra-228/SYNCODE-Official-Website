import { useEffect, useRef, useState } from "react";
import { Snowflake } from "lucide-react";
import "@/styles/christmas.css";

// Seasonal decorations: falling snow, Santa's sleigh flying past now and then, and a
// Santa hat on the navbar logo. Everything turns on by itself from 1 December to
// 6 January (checked in the visitor's browser, not at build time) and renders nothing
// during the build-time pre-render, so hydration stays clean.

const STORAGE_KEY = "syncode-snow";
const SNOW_EVENT = "syncode-snow-change";

const isChristmasSeason = (d = new Date()) =>
  d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);

/** True only in the browser, during the season. */
export const useChristmasSeason = () => {
  const [active, setActive] = useState(false);
  useEffect(() => setActive(isChristmasSeason()), []);
  return active;
};

const useSnowEnabled = () => {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const read = () => setEnabled(localStorage.getItem(STORAGE_KEY) !== "off");
    read();
    window.addEventListener(SNOW_EVENT, read);
    return () => window.removeEventListener(SNOW_EVENT, read);
  }, []);

  const toggle = () => {
    localStorage.setItem(STORAGE_KEY, enabled ? "off" : "on");
    window.dispatchEvent(new Event(SNOW_EVENT));
  };

  return [enabled, toggle] as const;
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* Snowfall                                                            */
/* ------------------------------------------------------------------ */

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number };

const Snowfall = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let frame = 0;

    const makeFlake = (anywhere: boolean): Flake => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 0.8 + Math.random() * 2.4,
      vy: 0.35 + Math.random() * 0.9,
      sway: 0.3 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      a: 0.35 + Math.random() * 0.55,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 768 ? 40 : 90;
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const tick = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += Math.sin(t / 1400 + f.phase) * f.sway * 0.35;
        if (f.y > h + 10) Object.assign(f, makeFlake(false));
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.a})`;
        ctx.fill();
      }
      frame = requestAnimationFrame(tick);
    };

    resize();
    frame = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="xmas-snow" />;
};

/* ------------------------------------------------------------------ */
/* Santa's sleigh                                                      */
/* ------------------------------------------------------------------ */

const Reindeer = ({ x = 0, y = 0 }: { x?: number; y?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="205" cy="40" rx="16" ry="7" />
    <path d="M215 36 L225 23 L230 26 L222 41 Z" />
    <ellipse cx="231" cy="23" rx="6.5" ry="3.6" />
    <path d="M189 37 L184 33" strokeWidth="2" />
    <g fill="none" strokeWidth="1.6" strokeLinecap="round">
      <path d="M227 20 L223 9 M224.5 14 L219 11" />
      <path d="M230 20 L233 8 M231.5 13.5 L237 11" />
    </g>
    <g fill="none" strokeWidth="2.4" strokeLinecap="round">
      <path d="M193 45 L185 55" />
      <path d="M198 46 L194 58" />
      <path d="M211 46 L219 56" />
      <path d="M216 44 L226 51" />
    </g>
  </g>
);

const Sleigh = () => (
  <svg viewBox="20 0 230 70" className="xmas-sleigh-svg" fill="currentColor" stroke="currentColor">
    {/* reins */}
    <path d="M110 34 Q150 44 176 40 M176 40 Q200 42 220 37" fill="none" strokeWidth="1" opacity="0.8" />
    <Reindeer x={-50} y={4} />
    <Reindeer />
    {/* sack of presents */}
    <circle cx="58" cy="31" r="11" stroke="none" />
    <path d="M56 20 L60 14 L63 21" strokeWidth="2" fill="none" />
    {/* Santa */}
    <path d="M77 40 Q77 24 88 22 Q99 24 99 40 Z" stroke="none" />
    <circle cx="88" cy="16.5" r="6" stroke="none" />
    <path d="M82 13 Q88 2 101 7 L94 13 Z" stroke="none" />
    <circle cx="102" cy="8" r="2.6" stroke="none" />
    <path d="M96 28 L108 32" strokeWidth="3" strokeLinecap="round" />
    {/* sleigh body and runner */}
    <path d="M36 44 Q30 25 45 23 L52 40 H110 Q118 40 118 32 L123 30 Q125 47 108 52 H48 Q36 52 36 44 Z" stroke="none" />
    <path d="M52 52 V61 M100 52 V61" strokeWidth="2.2" />
    <path d="M28 61 H112 Q125 61 127 52" fill="none" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

const FIRST_FLIGHT_MS = 2500;
const FLIGHT_EVERY_MS = 40000;

const SleighFlyby = () => {
  const [flight, setFlight] = useState(0);
  const [flying, setFlying] = useState(false);

  useEffect(() => {
    let interval: number | undefined;
    const launch = () => {
      setFlight((n) => n + 1);
      setFlying(true);
    };
    const first = window.setTimeout(() => {
      launch();
      interval = window.setInterval(launch, FLIGHT_EVERY_MS);
    }, FIRST_FLIGHT_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, []);

  if (!flying) return null;
  return (
    <div
      key={flight}
      aria-hidden="true"
      className="xmas-sleigh"
      onAnimationEnd={(e) => e.target === e.currentTarget && setFlying(false)}
    >
      <div className="xmas-sleigh-bob">
        <Sleigh />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Santa hat for the logo                                              */
/* ------------------------------------------------------------------ */

export const SantaHat = () => {
  const active = useChristmasSeason();
  if (!active) return null;
  return (
    <svg viewBox="0 0 40 34" aria-hidden="true" className="xmas-hat">
      <path d="M5 26 C8 12 18 3 29 5 C34 6 37 12 36 19 L33 18 C32 13 29 11 26 12 C31 16 32 22 33 26 Z" fill="#d42a2a" />
      <path d="M26 12 C29 11 32 13 33 18 L36 19 C37 12 34 6 29 5 Z" fill="#a91d1d" />
      <rect x="2" y="23.5" width="34" height="8" rx="4" fill="#f5f5f5" />
      <circle cx="35.5" cy="20" r="4" fill="#f5f5f5" />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Everything together                                                 */
/* ------------------------------------------------------------------ */

export const ChristmasEffects = () => {
  const active = useChristmasSeason();
  const [enabled, toggle] = useSnowEnabled();
  const [calm, setCalm] = useState(false);

  useEffect(() => setCalm(prefersReducedMotion()), []);

  if (!active) return null;

  return (
    <>
      {enabled && !calm && <Snowfall />}
      {enabled && !calm && <SleighFlyby />}
      {!calm && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={enabled}
          aria-label={enabled ? "Turn off snow" : "Turn on snow"}
          title={enabled ? "Turn off snow" : "Let it snow"}
          className={`xmas-toggle ${enabled ? "" : "is-off"}`}
        >
          <Snowflake className="h-5 w-5" />
        </button>
      )}
    </>
  );
};

export default ChristmasEffects;
