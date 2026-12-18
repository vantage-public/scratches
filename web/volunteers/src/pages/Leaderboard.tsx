import { Link } from "react-router";
import { observer, useCollection } from "@vantage-ui/client/react";
import { useDb } from "../db";
import { danger } from "../fun";
import { Portrait } from "../Portrait";

export const Leaderboard = observer(() => {
  const db = useDb();
  const { items, loadState, error } = useCollection(db.cats.sort("scratch_count", "desc"));

  return (
    <section>
      <h1>Most Wanted 🏆</h1>
      <p className="sub">Want to be scratched? Start at the top. Want to live? Start at the bottom.</p>
      {error && <p className="error" role="alert">{error}</p>}
      {loadState === "loading" && <p className="loading">Counting claws…</p>}
      <ol className="cards">
        {items.map((cat, i) => {
          const d = danger(cat.scratch_count);
          return (
            <li key={cat.id}>
              <Link to={`/cats/${cat.id}`} className={`cat-card tone-${d.tone}`}>
                <span className="rank">{i === 0 ? "👑" : `#${i + 1}`}</span>
                <Portrait id={cat.id} name={cat.name} fallback={d.emoji} className="avatar" />
                <span className="cat-main">
                  <strong>{cat.name}</strong>
                  <small>📍 {cat["room.name"] ?? "Roaming free"}</small>
                  {cat.badness != null && <small className="badness">😾 Badness {cat.badness}/10</small>}
                </span>
                <span className="score">
                  <b>{cat.scratch_count ?? 0}</b>
                  <small>{d.emoji} {d.label}</small>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
});
