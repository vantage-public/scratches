import { useMemo, useState } from "react";
import { Link } from "react-router";
import { observer, useCollection, useCount, useRecord, useWindow } from "@vantage-ui/client/react";
import { useDb } from "../db";
import { ago } from "../fun";

// Biscuit is cat 7.
const BISCUIT = "7";

const facts = [
  "Has scratched fewer people than the stapler in the office.",
  "Achieves a perfect loaf shape in under four seconds.",
  "Once shared a treat with Salt. Salt is still processing this.",
  "Purrs at a frequency scientists describe as 'very nice'.",
  "Has never been involved in a single Bortis scandal.",
];

const quickNotes = [
  { emoji: "😌", text: "Received a slow blink. I am healed." },
  { emoji: "🍞", text: "Witnessed a flawless loaf. 10/10." },
  { emoji: "💛", text: "Best cat. No further questions." },
];

export const Biscuit = observer(() => {
  const db = useDb();
  const ref = useMemo(() => db.cats.ref(BISCUIT), [db]);
  const { value: biscuit } = useRecord(ref);
  const notes = useWindow(db.fan_notes.where({ cat_id: Number(BISCUIT) }).sort("created_at", "desc"), 0, 50);
  const fans = useCount(db.fan_notes.where({ cat_id: Number(BISCUIT) }));
  const worst = useCollection(db.cats.sort("scratch_count", "desc")).items[0];

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  async function post(text: string) {
    setBusy(true);
    const res = await db.run.leave_fan_note.start({ cat_id: Number(BISCUIT), message: text }).done;
    setBusy(false);
    if (res.ok) {
      setMessage("");
      setStatus({ ok: true, text: "Pinned to the fan wall. Biscuit is pretending not to care, but cares deeply." });
    } else {
      setStatus({ ok: false, text: res.error.message });
    }
  }

  const days = biscuit?.arrived ? Math.max(0, Math.floor((Date.now() - new Date(biscuit.arrived).getTime()) / 86_400_000)) : null;

  return (
    <section className="fan">
      <div className="fan-hero">
        <p className="fan-kicker">💛 The Official 💛</p>
        <h1>Biscuit Appreciation Society</h1>
        <img className="portrait" src={`/portraits/${BISCUIT}.svg`} alt="Cartoon of Biscuit, a cream cat with a halo" />
        <p className="advice">{biscuit?.badness_reason ?? "A loaf of bread with whiskers."}</p>
        <div className="fan-stats">
          <div><b>{biscuit?.badness ?? "?"}/10</b><small>badness</small></div>
          <div><b>{biscuit?.scratch_count ?? "…"}</b><small>scratches, ever</small></div>
          <div><b>{days ?? "…"}</b><small>days of reign</small></div>
          <div><b>{fans.count ?? "…"}</b><small>fan notes</small></div>
        </div>
        <p className="fineprint">📍 Find Biscuit in the {biscuit?.["room.name"] ?? "…"}. Approach freely. Bring love.</p>
      </div>

      <Link to="/biscuit/game" className="play-button">🎮 Play “Pat the Biscuit”</Link>

      <div className="card">
        <h2>Why we love Biscuit</h2>
        <ul className="facts">
          {facts.map((f) => <li key={f}>✨ {f}</li>)}
        </ul>
      </div>

      {worst && worst.id !== BISCUIT && (
        <div className="card versus">
          <h2>Know your options</h2>
          <div className="vs-row">
            <Link to={`/cats/${worst.id}`} className="vs bad">
              <img src={`/portraits/${worst.id}.svg`} alt="" />
              <b>{worst.name}</b>
              <small>{worst.scratch_count} scratches</small>
            </Link>
            <span className="vs-word">vs</span>
            <div className="vs good">
              <img src={`/portraits/${BISCUIT}.svg`} alt="" />
              <b>Biscuit</b>
              <small>{biscuit?.scratch_count ?? "…"} scratches</small>
            </div>
          </div>
          <p className="sub">Choose wisely.</p>
        </div>
      )}

      <div className="card">
        <h2>The Fan Wall 💌</h2>
        <div className="choice-row">
          {quickNotes.map((q) => (
            <button key={q.text} className="big choice" disabled={busy} onClick={() => void post(q.text)}>
              <span className="emoji">{q.emoji}</span>
              {q.text.split(".")[0]}
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          maxLength={280}
          placeholder="Or write your own love letter to Biscuit…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button className="big primary" disabled={busy || message.trim() === ""} onClick={() => void post(message.trim())}>
          {busy ? "Delivering by cat post…" : "Pin it to the wall"}
        </button>
        {status && <p className={status.ok ? "success" : "error"} role="status">{status.text}</p>}

        {notes.error && <p className="error" role="alert">{notes.error}</p>}
        <ul className="notes">
          {notes.items.map((n, i) => (
            <li key={n?.id ?? i} className={`note tilt-${i % 3}`}>
              <p>{n?.message ?? "…"}</p>
              <small>— {n?.["volunteer.name"] ?? "a secret admirer"}, {ago(n?.created_at ?? null)}</small>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
});
