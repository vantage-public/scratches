import { useRef, useState } from "react";
import { Link } from "react-router";
import { observer, useCollection } from "@vantage-ui/client/react";
import { useDb } from "../db";
import { CatSprite, furnitureArt, lookFor, type FurnitureKind } from "../map/TopDown";

/** A spot on the floor plan, in percent of its width and height. */
type Rect = { x: number; y: number; w: number; h: number };

const decor: Record<string, string> = {
  Sunroom: "☀️",
  "Kitten nursery": "🍼",
  "Quiet room": "🤫",
  "Back corridor": "🚪",
};

type Piece = { kind: FurnitureKind; x: number; y: number; rot?: number; label: string };

/** Furniture per room, seen from above, at spots inside the room (percent), turned by `rot` degrees. */
const furniture: Record<string, Piece[]> = {
  Sunroom: [
    { kind: "sofa", x: 30, y: 82, label: "sofa" },
    { kind: "cattree", x: 80, y: 66, label: "cat tree" },
    { kind: "plant", x: 86, y: 28, label: "plant" },
  ],
  "Kitten nursery": [
    { kind: "basket", x: 22, y: 76, rot: -10, label: "basket" },
    { kind: "teddy", x: 84, y: 36, rot: 20, label: "teddy" },
    { kind: "wool", x: 62, y: 86, label: "wool" },
    { kind: "bowls", x: 80, y: 86, label: "food bowls" },
  ],
  "Quiet room": [
    { kind: "bed", x: 80, y: 68, label: "bed" },
    { kind: "box", x: 22, y: 76, rot: 8, label: "box" },
    { kind: "candle", x: 50, y: 30, label: "candle" },
  ],
  "Back corridor": [
    { kind: "chair", x: 18, y: 72, rot: 90, label: "chair" },
    { kind: "broom", x: 80, y: 32, rot: -25, label: "broom" },
    { kind: "bin", x: 84, y: 84, label: "bin" },
    { kind: "post", x: 46, y: 86, label: "scratching post" },
  ],
};
const defaultFurniture: Piece[] = [{ kind: "post", x: 80, y: 74, label: "scratching post" }];

/** Activities a cat does curled up rather than walking. */
const curledUp = new Set(["Napping", "Loafing", "Purring loudly", "Sitting in a box"]);

/** Turns `next` into the angle nearest `prev`, so a cat turns the short way round. */
function nearestAngle(prev: number, next: number): number {
  let d = next - prev;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return prev + d;
}

/** Rooms in two columns; an odd last room spans both. */
function layout(count: number): Rect[] {
  const rows = Math.max(1, Math.ceil(count / 2));
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / 2);
    const wide = i === count - 1 && count % 2 === 1;
    return { x: wide ? 0 : (i % 2) * 50, y: (row * 100) / rows, w: wide ? 100 : 50, h: 100 / rows };
  });
}

/** Where a room's doorway is: the point of the room nearest the middle of the floor plan. */
function doorOf(r: Rect): { x: number; y: number } {
  const inset = 3;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi - inset, Math.max(lo + inset, v));
  return { x: clamp(50, r.x, r.x + r.w), y: clamp(50, r.y, r.y + r.h) };
}

export const RoomMap = observer(() => {
  const db = useDb();
  const rooms = useCollection(db.rooms.sort("name", "asc"));
  const cats = useCollection(db.cat_positions.sort("name", "asc"));
  // Every live cat is already loaded for the map, so "asleep" is just an empty, settled list
  // (a separate count would re-query after every move).
  const asleep = cats.loadState !== "loading" && !cats.error && cats.items.length === 0;
  const [open, setOpen] = useState<string | null>(null);
  const heading = useRef(new Map<string, { x: number; y: number; angle: number }>());
  const [waking, setWaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rects = layout(rooms.items.length);
  const rectOf = new Map(rooms.items.map((r, i) => [Number(r.id), rects[i]!]));
  const rows = Math.max(1, Math.ceil(rooms.items.length / 2));

  async function wake() {
    setWaking(true);
    const res = await db.run.start_cat_sim.start({}).done;
    setWaking(false);
    if (!res.ok) setError(res.error.message);
  }

  return (
    <div className="map-wrap">
      <div className="map-head">
        <h2>Live cat map 📡</h2>
        <span className="live-dot">LIVE</span>
      </div>
      <p className="sub">A bird's-eye simulation of who's prowling where. Red “!” means approach with oven mitts.</p>
      {asleep && (
        <div className="asleep">
          <p>All the cats are asleep. Suspicious.</p>
          <button className="big primary" disabled={waking} onClick={() => void wake()}>
            {waking ? "Shaking the treat tin…" : "Wake up the cats 🥫"}
          </button>
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}

      <div className="floorplan" style={{ height: `${rows * 210}px` }}>
        {rooms.items.map((room, i) => {
          const r = rects[i]!;
          const door = doorOf(r);
          return (
            <div key={room.id} className="room-tile" style={{ left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%` }}>
              <span className="room-label">{decor[room.name ?? ""] ?? "🏠"} {room.name}</span>
              {(furniture[room.name ?? ""] ?? defaultFurniture).map((f) => {
                const Art = furnitureArt[f.kind];
                return (
                  <span
                    key={f.label}
                    className="furniture"
                    title={f.label}
                    style={{ left: `${f.x}%`, top: `${f.y}%`, transform: `translate(-50%, -50%) rotate(${f.rot ?? 0}deg)` }}
                  >
                    <Art />
                  </span>
                );
              })}
              {/* the doorway, drawn where this room meets the hallway */}
              <span
                className="doorway"
                style={{ left: `${((door.x - r.x) / r.w) * 100}%`, top: `${((door.y - r.y) / r.h) * 100}%` }}
              />
            </div>
          );
        })}

        <span className="hub" title="The hallway">🐾</span>

        {cats.items.map((c) => {
          const r = rectOf.get(c.room_id ?? -1);
          if (!r) return null;
          const spot = c.door
            ? doorOf(r)
            : {
                x: r.x + (r.w * Math.min(88, Math.max(12, c.x ?? 50))) / 100,
                y: r.y + (r.h * Math.min(85, Math.max(32, c.y ?? 50))) / 100,
              };
          const bad = (c.badness ?? 0) >= 7;
          // Face the way the cat is walking: compare with where it was drawn last time,
          // in pixels (the plan is about 340 px wide and `rows * 210` px tall). A cat that stays put
          // keeps facing the same way.
          const prev = heading.current.get(c.id);
          let angle = prev?.angle ?? 0;
          if (prev) {
            const dx = ((spot.x - prev.x) * 340) / 100;
            const dy = ((spot.y - prev.y) * rows * 210) / 100;
            if (Math.hypot(dx, dy) > 1) angle = nearestAngle(angle, (Math.atan2(dy, dx) * 180) / Math.PI);
          }
          heading.current.set(c.id, { x: spot.x, y: spot.y, angle });
          const curled = !c.door && curledUp.has(c.activity ?? "");
          return (
            <Link
              key={c.id}
              to={`/cats/${c.id}`}
              className={`walker${bad ? " walker-bad" : ""}`}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              onPointerEnter={() => setOpen(c.id)}
              onPointerLeave={() => setOpen((o) => (o === c.id ? null : o))}
            >
              <span className="sprite" style={{ transform: `rotate(${curled ? 0 : angle}deg)` }}>
                <CatSprite look={lookFor(c.id, c.badness)} curled={curled} />
              </span>
              <span className="walker-name">{c.name}</span>
              {open === c.id && <span className="walker-doing">{c.activity}</span>}
              {open !== c.id && bad && <span className="walker-alert">!</span>}
            </Link>
          );
        })}
      </div>
      <p className="fineprint">Hover over or tap a cat to see what it's up to. The simulation doesn't change anyone's real room.</p>
    </div>
  );
});
