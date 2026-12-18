import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { observer, useCollection } from "@vantage-ui/client/react";
import { useDb } from "../db";

export const AddCat = observer(() => {
  const db = useDb();
  const navigate = useNavigate();
  const rooms = useCollection(db.rooms.sort("name", "asc"));
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [colour, setColour] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await db.run.add_cat
      .start({
        name: name.trim(),
        room_id: Number(roomId),
        colour: colour.trim() || undefined,
        notes: notes.trim() || undefined,
      })
      .done;
    setBusy(false);
    if (!res.ok) return setError(res.error.message);
    navigate(`/cats/${res.value.id}`);
  }

  return (
    <section>
      <h1>A new challenger appears ➕</h1>
      <p className="sub">Register a fresh cat before it registers itself on your ankles.</p>
      <form onSubmit={submit} className="card">
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Sir Fluffington" required />
        </label>
        <label>
          Room
          <select value={roomId} onChange={(e) => setRoomId(e.target.value)} required>
            <option value="">Where does it live?</option>
            {rooms.items.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </label>
        <label>
          Looks like
          <input value={colour} onChange={(e) => setColour(e.target.value)} placeholder="Grey, judgemental" />
        </label>
        <label>
          Known for
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Sits in boxes. Fights boxes." />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="big primary" disabled={busy}>{busy ? "Opening the carrier…" : "Release the cat"}</button>
      </form>
    </section>
  );
});
