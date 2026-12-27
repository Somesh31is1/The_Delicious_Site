import { useEffect, useState } from "react";
import { ArrowUp, BellRing, Pause, Play, RotateCcw, Sparkles, Timer, X } from "lucide-react";
import { useScrollProgress } from "../hooks/useMotion";
import { useKitchen } from "../context/KitchenContext";

const MARQUEE_DISHES = [
  "Shimla Mirchi Bhaji",
  "Chivai Cha Zunka",
  "Vangyache Bharit",
  "Varan Batti",
  "Gangafal Chi Bhaji",
  "Bhajani Chakli",
  "Ambadichi Bhaji",
  "Sabudana Khichdi",
  "Mirchi Chi Bhaji",
  "Paneer Butter Masala",
];

export function CulinaryMarquee() {
  const track = (
    <div className="marquee-group">
      {MARQUEE_DISHES.map((dish) => (
        <span key={dish} className="marquee-item">
          <Sparkles size={13} aria-hidden="true" />
          {dish}
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee-band" aria-hidden="true">
      <div className="marquee-track">
        {track}
        {track}
      </div>
    </div>
  );
}

export function BackToTop() {
  const { progress, y } = useScrollProgress();
  const visible = y > 420;
  const r = 19;
  const c = 2 * Math.PI * r;
  return (
    <button
      type="button"
      className={`back-to-top${visible ? " is-visible" : ""}`}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r={r} className="btt-track" />
        <circle
          cx="22"
          cy="22"
          r={r}
          className="btt-ring"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - progress)}
        />
      </svg>
      <ArrowUp size={17} />
    </button>
  );
}

export function ToastHost() {
  const { toast, clearToast } = useKitchen();
  if (!toast) return null;
  return (
    <div className="toast-host" role="status" aria-live="polite">
      <button type="button" className="toast-pill" onClick={clearToast}>
        <span>{toast}</span>
        <X size={15} />
      </button>
    </div>
  );
}

export function AmbientGrain() {
  return <div className="ambient-grain" aria-hidden="true" />;
}

/** Floating kitchen timer triggered from any recipe step */
export function KitchenTimer({ timer, onClose }) {
  const [remaining, setRemaining] = useState(timer.seconds);
  const [running, setRunning] = useState(true);
  const done = remaining <= 0;

  useEffect(() => {
    setRemaining(timer.seconds);
    setRunning(true);
  }, [timer.id, timer.seconds]);

  useEffect(() => {
    if (!running || done) return;
    const handle = setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(handle);
  }, [running, done]);

  const mins = Math.floor(remaining / 60);
  const secs = String(remaining % 60).padStart(2, "0");
  const pct = Math.max(0, Math.min(100, (1 - remaining / Math.max(1, timer.seconds)) * 100));

  return (
    <aside
      className={`kitchen-timer${done ? " is-done" : ""}`}
      aria-label="Cooking timer"
      role="status"
    >
      <div className="timer-progress" style={{ width: `${pct}%` }} />
      <div className="timer-body">
        <div className="timer-icon">
          {done ? <BellRing size={18} /> : <Timer size={18} />}
        </div>
        <div className="timer-info">
          <small>{done ? "Timer done!" : timer.label}</small>
          <strong>
            {mins}:{secs}
          </strong>
        </div>
        <div className="timer-actions">
          {!done && (
            <button
              type="button"
              className="timer-btn"
              aria-label={running ? "Pause timer" : "Resume timer"}
              onClick={() => setRunning((v) => !v)}
            >
              {running ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
            </button>
          )}
          <button
            type="button"
            className="timer-btn"
            aria-label="Reset timer"
            onClick={() => {
              setRemaining(timer.seconds);
              setRunning(true);
            }}
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            className="timer-btn"
            aria-label="Close timer"
            onClick={onClose}
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
