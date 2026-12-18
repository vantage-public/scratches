import { Link } from "react-router";
import { observer, useCollection } from "@vantage-ui/client/react";
import type { Rooms as Room } from "../vantage.gen";
import { useDb } from "../db";
import { danger } from "../fun";
import { RoomMap } from "./RoomMap";

const RoomCats = observer(({ room }: { room: Room }) => {
  const { items, loadState } = useCollection(room.cats.sort("scratch_count", "desc"));
  if (loadState === "loading") return <p className="sub">Counting tails…</p>;
  if (items.length === 0) return <p className="sub">Empty. Or the cats are hiding. Probably hiding.</p>;
  return (
    <ul className="chips">
      {items.map((cat) => (
        <li key={cat.id}>
          <Link to={`/cats/${cat.id}`} className={`chip tone-${danger(cat.scratch_count).tone}`}>
            {danger(cat.scratch_count).emoji} {cat.name}
          </Link>
        </li>
      ))}
    </ul>
  );
});

export const Rooms = observer(() => {
  const db = useDb();
  const { items, error, loadState } = useCollection(db.rooms.sort("name", "asc"));
  return (
    <section>
      <h1>Where to get scratched 🗺️</h1>
      <p className="sub">A field guide to the shelter. Tap a cat to see its crimes.</p>
      <RoomMap />
      {error && <p className="error" role="alert">{error}</p>}
      {loadState === "loading" && <p className="loading">Unfolding the map…</p>}
      {items.map((room) => (
        <div key={room.id} className="card">
          <h2>{room.name} <small>· {room.cat_count ?? 0} cats</small></h2>
          {room.description && <p className="sub">{room.description}</p>}
          <RoomCats room={room} />
        </div>
      ))}
    </section>
  );
});
