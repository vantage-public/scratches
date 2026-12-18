import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { observer, useWindow } from "@vantage-ui/client/react";
import { useDb } from "../db";
import { ago } from "../fun";

const BISCUIT = "7";
// Thunder, Duchess, Shadow and Bortis: do not pat.
const MENACES = ["2", "6", "8", "11"];
const ROUND_MS = 30_000;
const HOLES = 9;
const BEST_KEY = "scratchmap.patbest";

type Pop = { key: number; catId: string; good: boolean; hit?: "pat" | "ouch" };

export function rankFor(score: number): string {
  if (score <= 0) return "Scratch Magnet 🩹";
  if (score < 10) return "Loaf Novice 🍞";
  if (score < 20) return "Purr Apprentice 😺";
  if (score < 30) return "Certified Biscuit Whisperer 💛";
  return "Supreme Loaf Lord 👑";
}

export const PatTheBiscuit = observer(() => {
  const db = useDb();
  const hall = useWindow(db.game_scores.sort("score", "desc"), 0, 10);

  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [holes, setHoles] = useState<(Pop | null)[]>(() => Array(HOLES).fill(null));
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(ROUND_MS);
  const [shake, setShake] = useState(false);
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY) ?? "0"));
  const [submit, setSubmit] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  const timers = useRef(new Set<number>());
  const nextKey = useRef(1);
  const scoreRef = useRef(0);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }, []);

  const stopAll = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current.clear();
  }, []);

  useEffect(() => stopAll, [stopAll]);

  const spawn = useCallback(
    (progress: number) => {
      const key = nextKey.current++;
      const good = Math.random() < 0.6;
      const catId = good ? BISCUIT : MENACES[Math.floor(Math.random() * MENACES.length)]!;
      setHoles((hs) => {
        const empty = hs.flatMap((h, i) => (h === null ? [i] : []));
        if (empty.length === 0) return hs;
        const at = empty[Math.floor(Math.random() * empty.length)]!;
        const next = [...hs];
        next[at] = { key, catId, good };
        return next;
      });
      // Cats stay up for less time as the round goes on.
      later(() => setHoles((hs) => hs.map((h) => (h?.key === key && !h.hit ? null : h))), 1100 - 450 * progress);
    },
    [later],
  );

  const start = useCallback(() => {
    stopAll();
    setHoles(Array(HOLES).fill(null));
    setScore(0);
    scoreRef.current = 0;
    setSubmit(null);
    setLeft(ROUND_MS);
    setPhase("playing");
    const started = Date.now();

    const loop = () => {
      const elapsed = Date.now() - started;
      if (elapsed >= ROUND_MS) return;
      const progress = elapsed / ROUND_MS;
      spawn(progress);
      later(loop, 850 - 450 * progress);
    };
    loop();

    const tick = () => {
      const remaining = ROUND_MS - (Date.now() - started);
      if (remaining <= 0) {
        stopAll();
        setLeft(0);
        setHoles(Array(HOLES).fill(null));
        setPhase("over");
        const final = scoreRef.current;
        setBest((b) => {
          const nb = Math.max(b, final);
          localStorage.setItem(BEST_KEY, String(nb));
          return nb;
        });
        return;
      }
      setLeft(remaining);
      later(tick, 100);
    };
    tick();
  }, [later, spawn, stopAll]);

  function tap(i: number) {
    const pop = holes[i];
    if (phase !== "playing" || !pop || pop.hit) return;
    const delta = pop.good ? 1 : -2;
    scoreRef.current += delta;
    setScore(scoreRef.current);
    setHoles((hs) => hs.map((h, j) => (j === i && h ? { ...h, hit: pop.good ? "pat" : "ouch" } : h)));
    if (!pop.good) {
      setShake(true);
      later(() => setShake(false), 350);
    }
    later(() => setHoles((hs) => hs.map((h) => (h?.key === pop.key ? null : h))), 380);
  }

  async function sendScore() {
    setSending(true);
    const res = await db.run.submit_score.start({ score: scoreRef.current }).done;
    setSending(false);
    setSubmit(res.ok ? { ok: true, text: "Entered into the Hall of Purr. Biscuit is proud of you." } : { ok: false, text: res.error.message });
  }

  return (
    <section className="game">
      <Link to="/biscuit" className="back">← Biscuit Appreciation Society</Link>
      <h1>Pat the Biscuit 🎮</h1>
      <p className="sub">Pat Biscuit for purrs. Do <b>not</b> pat the menaces. 30 seconds. Go.</p>

      <div className="hud">
        <div><b>{score}</b><small>purrs</small></div>
        <div><b>{Math.ceil(left / 1000)}</b><small>seconds</small></div>
        <div><b>{best}</b><small>your best</small></div>
      </div>

      <div className={`board${shake ? " shake" : ""}`}>
        {holes.map((pop, i) => (
          <button
            key={i}
            className={`hole${pop ? " up" : ""}${pop?.hit ? ` hit-${pop.hit}` : ""}`}
            onPointerDown={(e) => {
              e.preventDefault();
              tap(i);
            }}
            aria-label={pop ? (pop.good ? "Biscuit! Pat her" : "A menace. Don't touch") : "Empty box"}
          >
            {pop && <img src={`/portraits/${pop.catId}.svg`} alt="" draggable={false} />}
            {pop?.hit === "pat" && <span className="pop-text good">+1 purr</span>}
            {pop?.hit === "ouch" && <span className="pop-text bad">-2 ouch!</span>}
          </button>
        ))}
      </div>

      {phase === "ready" && (
        <button className="big primary" onClick={start}>Start patting 🐾</button>
      )}
      {phase === "playing" && <p className="sub center">Pat pat pat…</p>}
      {phase === "over" && (
        <div className="card center">
          <h2>Time's up!</h2>
          <p className="final">{score} purrs</p>
          <p className="danger-label">{rankFor(score)}</p>
          {!submit?.ok && (
            <button className="big primary" disabled={sending} onClick={() => void sendScore()}>
              {sending ? "Engraving your name…" : "Add to the Hall of Purr"}
            </button>
          )}
          {submit && <p className={submit.ok ? "success" : "error"} role="status">{submit.text}</p>}
          <button className="big again" onClick={start}>Pat again</button>
        </div>
      )}

      <div className="card">
        <h2>Hall of Purr 🏅</h2>
        {hall.error && <p className="error" role="alert">{hall.error}</p>}
        {hall.settled && hall.items.length === 0 && <p className="sub">No scores yet. Be the first legend.</p>}
        <ol className="hall">
          {hall.items.map((s, i) => (
            <li key={s?.id ?? i}>
              <span className="place">{["🥇", "🥈", "🥉"][i] ?? `${i + 1}.`}</span>
              <span className="who">{s?.["volunteer.name"] ?? "…"}<small>{ago(s?.played_at ?? null)}</small></span>
              <b>{s?.score ?? "…"}</b>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
});
