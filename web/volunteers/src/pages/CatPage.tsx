import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { observer, useCollection, useRecord, useWindow } from "@vantage-ui/client/react";
import { useDb } from "../db";
import { Portrait } from "../Portrait";
import { ago, badnessWord, cheer, danger, severities, severityLabel } from "../fun";

export const CatPage = observer(() => {
  const { id = "" } = useParams();
  const db = useDb();
  const ref = useMemo(() => db.cats.ref(id), [db, id]);
  const { value: cat, status, error } = useRecord(ref);
  const recent = useWindow(db.scratches.where({ cat_id: Number(id) }).sort("happened_at", "desc"), 0, 10);
  const rooms = useCollection(db.rooms.sort("name", "asc"));

  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (status === "error") return <p className="error" role="alert">{error}</p>;
  if (status === "missing") return <p className="loading">No such cat. It may have been a very fluffy slipper.</p>;
  if (!cat) return <p className="loading">Coaxing the cat out from under the sofa…</p>;

  const d = danger(cat.scratch_count);

  async function logScratch(severity: string) {
    setBusy(true);
    const res = await db.run.log_scratch.start({ cat_id: Number(id), severity, note: note.trim() || undefined }).done;
    setBusy(false);
    if (res.ok) {
      setNote("");
      setMessage({ ok: true, text: cheer() });
    } else {
      setMessage({ ok: false, text: res.error.message });
    }
  }

  async function move(roomId: string) {
    if (!roomId || Number(roomId) === cat?.room_id) return;
    const res = await db.run.move_cat.start({ cat_id: Number(id), room_id: Number(roomId) }).done;
    setMessage(res.ok ? { ok: true, text: "Moved. The cat will act like it was its idea." } : { ok: false, text: res.error.message });
  }

  return (
    <section>
      <Link to="/" className="back">← Most Wanted</Link>
      <div className={`profile tone-${d.tone}`}>
        <Portrait key={id} id={id} name={cat.name} fallback={d.emoji} className="portrait" />
        <h1>{cat.name}</h1>
        <p className="danger-label">{d.label} · {cat.scratch_count ?? 0} scratches</p>
        <p className="advice">{d.advice}</p>
        <div className="meter" aria-label={`Badness ${cat.badness ?? "unrated"} out of 10`}>
          <div className="meter-title">
            Badness: <b>{cat.badness ?? "?"}/10</b> · {badnessWord(cat.badness)}
          </div>
          <div className="meter-bar">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={cat.badness != null && i < cat.badness ? "on" : ""}>😾</span>
            ))}
          </div>
          {cat.badness_reason && <p className="verdict">“{cat.badness_reason}”</p>}
        </div>
        <dl>
          <dt>Find them in</dt>
          {/* A cat added a moment ago arrives before its room name does; the room list has it. */}
          <dd>📍 {cat["room.name"] ?? rooms.items.find((r) => Number(r.id) === cat.room_id)?.name ?? "Nobody knows"}</dd>
          {cat.colour && (<><dt>Looks like</dt><dd>{cat.colour}</dd></>)}
          {cat.notes && (<><dt>Known for</dt><dd>{cat.notes}</dd></>)}
        </dl>
      </div>

      <div className="card">
        <h2>I got scratched! 🩸</h2>
        <input placeholder="What were you doing? (optional, no judgement)" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="choice-row">
          {severities.map((s) => (
            <button key={s.value} className="big choice" disabled={busy} onClick={() => void logScratch(s.value)}>
              <span className="emoji">{s.emoji}</span>
              {s.label}
            </button>
          ))}
        </div>
        {message && <p className={message.ok ? "success" : "error"} role="status">{message.text}</p>}
      </div>

      <div className="card">
        <h2>Move to another room</h2>
        <select value={cat.room_id ?? ""} onChange={(e) => void move(e.target.value)} disabled={rooms.loadState === "loading"}>
          {cat.room_id == null && <option value="">Pick a room…</option>}
          {rooms.items.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <h2>Crime record</h2>
        {recent.error && <p className="error" role="alert">{recent.error}</p>}
        {recent.settled && recent.items.length === 0 && <p className="sub">Spotless. Suspiciously spotless.</p>}
        <ul className="log">
          {recent.items.map((s, i) => {
            const sev = severityLabel(s?.severity ?? null);
            return (
              <li key={s?.id ?? i}>
                <span className="emoji">{sev.emoji}</span>
                <span>
                  <strong>{s?.["volunteer.name"] ?? "…"}</strong> · {sev.label}
                  {s?.note && <em> — {s.note}</em>}
                  <small>{ago(s?.happened_at ?? null)}</small>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
});
