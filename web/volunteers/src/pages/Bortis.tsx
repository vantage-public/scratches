import { useMemo, useState } from "react";
import { observer, useCount, useRecord, useWindow } from "@vantage-ui/client/react";
import { useDb } from "../db";
import { ago, convincingLabel, convincingLevels } from "../fun";

export const Bortis = observer(() => {
  const db = useDb();
  // Bortis is cat 11, as on the desktop's Bortis page.
  const bortisRef = useMemo(() => db.cats.ref("11"), [db]);
  const { value: bortis } = useRecord(bortisRef);
  const log =useWindow(db.impressions.sort("happened_at", "desc"), 0, 50);
  const total = useCount(db.impressions.sort("happened_at", "desc"));
  const uncanny = useCount(db.impressions.where({ convincing: "uncanny" }));

  const [what, setWhat] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function report(convincing: string) {
    setBusy(true);
    const res = await db.run.log_impression.start({ what_happened: what.trim(), convincing }).done;
    setBusy(false);
    if (res.ok) {
      setWhat("");
      setMessage({ ok: true, text: "Filed. Bortis says it's fake news." });
    } else {
      setMessage({ ok: false, text: res.error.message });
    }
  }

  return (
    <section>
      <div className="breaking">
        <span className="ticker">BREAKING</span> Orange cat in the Sunroom still pretending to be Donald Trump
      </div>
      <div className="profile tone-apex bortis">
        <img className="portrait" src="/portraits/11.svg" alt="Bortis, an orange cat with a golden comb-over and a long red tie, pointing" />
        <h1>Bortis</h1>
        <p className="advice">Has the best kibble. Tremendous kibble. Everybody says so.</p>
        {bortis && (
          <p className="danger-label">
            😾 Badness {bortis.badness ?? "?"}/10{bortis.badness_reason ? ` · ${bortis.badness_reason}` : ""}
          </p>
        )}
        <div className="stats">
          <div><b>{total.count ?? "…"}</b><small>impressions</small></div>
          <div><b>{uncanny.count ?? "…"}</b><small>uncanny ones</small></div>
        </div>
      </div>

      <div className="card">
        <h2>Bortis is doing it again 📣</h2>
        <textarea
          rows={3}
          placeholder="What did Bortis do? e.g. 'Declared the cat bed a very successful property.'"
          value={what}
          onChange={(e) => setWhat(e.target.value)}
        />
        <p className="sub">How convincing was it?</p>
        <div className="choice-row">
          {convincingLevels.map((c) => (
            <button key={c.value} className="big choice" disabled={busy || what.trim() === ""} onClick={() => void report(c.value)}>
              <span className="emoji">{c.emoji}</span>
              {c.label}
            </button>
          ))}
        </div>
        {message && <p className={message.ok ? "success" : "error"} role="status">{message.text}</p>}
      </div>

      <div className="card">
        <h2>The Bortis Files 🗂️</h2>
        {log.error && <p className="error" role="alert">{log.error}</p>}
        <ul className="log">
          {log.items.map((imp, i) => {
            const c = convincingLabel(imp?.convincing ?? null);
            return (
              <li key={imp?.id ?? i}>
                <span className="emoji">{c.emoji}</span>
                <span>
                  {imp?.what_happened ?? "…"}
                  <small>
                    {c.label} · seen by {imp?.["volunteer.name"] ?? "a mystery witness"} · {ago(imp?.happened_at ?? null)}
                  </small>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
});
