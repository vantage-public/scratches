/**
 * Bird's-eye cartoons for the room map: cats seen from above and furniture seen from above.
 * A cat is about 30 px nose to tail; furniture is drawn to that scale.
 */
import looksJson from "./catLooks.json";

export type Look = { fur: string; marks: string; coat: string; extra: string };

const looks = looksJson as Record<string, Look>;

/** A cat added after the portraits were drawn gets a plain look from its badness. */
export function lookFor(id: string, badness: number | null): Look {
  return (
    looks[id] ?? {
      fur: (badness ?? 0) >= 7 ? "#495057" : "#ced4da",
      marks: "#868e96",
      coat: "plain",
      extra: "none",
    }
  );
}

const OUTLINE = "rgba(43, 33, 24, 0.45)";

/** The head, centred on 0,0 and facing +x (east). */
function Head({ look }: { look: Look }) {
  const ear = look.coat === "points" ? look.marks : look.fur;
  return (
    <g>
      {look.extra === "halo" && <circle r={8.8} fill="none" stroke="#fcc419" strokeWidth={1.8} opacity={0.95} />}
      <polygon points="-2,-5.2 2.5,-8.2 2.7,-3.3" fill={ear} stroke={OUTLINE} strokeWidth={0.6} strokeLinejoin="round" />
      <polygon points="-2,5.2 2.5,8.2 2.7,3.3" fill={ear} stroke={OUTLINE} strokeWidth={0.6} strokeLinejoin="round" />
      <polygon points="-0.4,-5.2 1.9,-6.9 2,-4.3" fill="#ffa8a8" />
      <polygon points="-0.4,5.2 1.9,6.9 2,4.3" fill="#ffa8a8" />
      <circle r={6.2} fill={look.fur} stroke={OUTLINE} strokeWidth={0.6} />
      {look.coat === "points" && <ellipse cx={3.2} rx={3.4} ry={3.6} fill={look.marks} />}
      {look.coat === "tuxedo" && <ellipse cx={4.2} rx={2.3} ry={3} fill="#f8f9fa" />}
      {look.coat === "stripes" && <path d="M-3 -1.5 L1 -1.5 M-3 1.5 L1 1.5" stroke={look.marks} strokeWidth={1.1} strokeLinecap="round" />}
      <circle cx={6} r={0.9} fill="#e64980" />
      {look.extra === "headband" && (
        <g stroke="#e03131" strokeLinecap="round">
          <path d="M-1.6 -6.2 L-1.6 6.2" strokeWidth={2.4} />
          <path d="M-2.4 -1 L-9.5 -4.2 M-2.4 1 L-9.5 4.2" strokeWidth={1.3} />
        </g>
      )}
      {look.extra === "combover" && <path d="M-4.6 -4 Q3 -8.4 6.4 -0.6 Q2.2 -3 -2.4 -0.6 Z" fill="#ffd43b" stroke="#f59f00" strokeWidth={0.7} />}
      {look.extra === "tiara" && (
        <g>
          <path d="M-3.4 -4.2 Q-5.6 0 -3.4 4.2" fill="none" stroke="#ffd43b" strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={-4.6} r={1.05} fill="#da77f2" />
        </g>
      )}
    </g>
  );
}

/** A cat from above, facing +x. Curled up when napping. */
export function CatSprite({ look, curled }: { look: Look; curled: boolean }) {
  const tail = look.coat === "points" ? look.marks : look.fur;
  if (curled) {
    return (
      <svg viewBox="0 0 40 40" width={30} height={30} aria-hidden="true">
        <circle cx={19} cy={22} r={10.5} fill={look.fur} stroke={OUTLINE} strokeWidth={0.7} />
        {look.coat === "stripes" && (
          <path d="M11 17 Q14 19 12 23 M14 29 Q17 26 20 30 M24 30 Q24 26 28 26" stroke={look.marks} strokeWidth={1.5} fill="none" strokeLinecap="round" />
        )}
        {look.coat === "patches" && <ellipse cx={15} cy={25} rx={4.5} ry={3.4} fill={look.marks} />}
        <path d="M9.5 25 Q12 33.5 23 32.2" fill="none" stroke={tail} strokeWidth={3.6} strokeLinecap="round" />
        <path d="M9.5 25 Q12 33.5 23 32.2" fill="none" stroke={OUTLINE} strokeWidth={0.6} strokeLinecap="round" />
        <g transform="translate(23 16) rotate(-55)">
          <Head look={look} />
        </g>
        {look.extra === "scarf" && <path d="M16 13.5 Q19 18 23.5 21" stroke="#5c940d" strokeWidth={2.4} fill="none" strokeLinecap="round" />}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" width={30} height={30} aria-hidden="true">
      <path d="M8 20 Q1.5 20 3 12.5" fill="none" stroke={tail} strokeWidth={3} strokeLinecap="round" />
      <path d="M8 20 Q1.5 20 3 12.5" fill="none" stroke={OUTLINE} strokeWidth={0.5} strokeLinecap="round" />
      {look.coat === "tuxedo" && (
        <g fill="#f8f9fa">
          <circle cx={24} cy={14.2} r={1.7} />
          <circle cx={24} cy={25.8} r={1.7} />
        </g>
      )}
      <ellipse cx={16} cy={20} rx={10} ry={7} fill={look.fur} stroke={OUTLINE} strokeWidth={0.7} />
      {look.coat === "stripes" && (
        <path d="M10.5 13.8 Q12 20 10.5 26.2 M14.5 13.1 Q16 20 14.5 26.9 M18.5 13.2 Q20 20 18.5 26.8" stroke={look.marks} strokeWidth={1.4} fill="none" strokeLinecap="round" />
      )}
      {look.coat === "patches" && (
        <g fill={look.marks}>
          <ellipse cx={12} cy={17.5} rx={4} ry={3} />
          <ellipse cx={20} cy={23.4} rx={3.2} ry={2.4} />
        </g>
      )}
      {look.coat === "tuxedo" && <ellipse cx={22.5} cy={20} rx={3} ry={4} fill="#f8f9fa" />}
      {look.extra === "scarf" && <rect x={21.6} y={14} width={2.8} height={12} rx={1.2} fill="#5c940d" />}
      <g transform="translate(28 20)">
        <Head look={look} />
      </g>
    </svg>
  );
}

/* ---------- furniture, from above ---------- */

const WOOD = "#a9713c";
const EDGE = "rgba(43, 33, 24, 0.35)";

function Sofa() {
  return (
    <svg viewBox="0 0 74 34" width={74} height={34}>
      <rect x={0} y={0} width={74} height={34} rx={5} fill="#3b5bdb" />
      <rect x={0} y={0} width={74} height={10} rx={4} fill="#364fc7" />
      <rect x={0} y={0} width={9} height={34} rx={4} fill="#364fc7" />
      <rect x={65} y={0} width={9} height={34} rx={4} fill="#364fc7" />
      <rect x={10} y={11} width={26} height={21} rx={3} fill="#748ffc" stroke={EDGE} />
      <rect x={38} y={11} width={26} height={21} rx={3} fill="#748ffc" stroke={EDGE} />
      <rect x={14} y={2} width={14} height={11} rx={3} fill="#ffd43b" transform="rotate(-8 21 7)" />
    </svg>
  );
}

function Bed() {
  return (
    <svg viewBox="0 0 54 70" width={54} height={70}>
      <rect x={0} y={0} width={54} height={70} rx={4} fill={WOOD} />
      <rect x={3} y={3} width={48} height={64} rx={3} fill="#f8f9fa" />
      <rect x={8} y={6} width={38} height={13} rx={5} fill="#ffffff" stroke={EDGE} />
      <rect x={3} y={28} width={48} height={39} rx={3} fill="#74c0fc" />
      <rect x={3} y={28} width={48} height={6} fill="#a5d8ff" />
      <path d="M10 44 H44 M10 54 H44" stroke="#4dabf7" strokeWidth={1.2} />
    </svg>
  );
}

function CatTree() {
  return (
    <svg viewBox="0 0 60 60" width={60} height={60}>
      <rect x={4} y={4} width={52} height={52} rx={8} fill="#d8c3a5" stroke={EDGE} />
      <circle cx={22} cy={24} r={15} fill="#c9a77c" stroke={EDGE} />
      <circle cx={40} cy={40} r={11} fill="#b08968" stroke={EDGE} />
      <circle cx={42} cy={16} r={7} fill="#c9a77c" stroke={EDGE} />
      <circle cx={22} cy={24} r={3} fill="#8d6e63" />
      <circle cx={40} cy={40} r={2.5} fill="#8d6e63" />
      <path d="M26 30 L30 40" stroke="#495057" strokeWidth={1} />
      <circle cx={30.5} cy={41.5} r={2.6} fill="#e64980" />
    </svg>
  );
}

function Plant() {
  return (
    <svg viewBox="0 0 36 36" width={36} height={36}>
      <circle cx={18} cy={18} r={13} fill="#d9480f" />
      <circle cx={18} cy={18} r={10.5} fill="#5c3d2e" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={18} cy={9} rx={5} ry={9} fill={a % 144 === 0 ? "#2f9e44" : "#40c057"} transform={`rotate(${a} 18 18)`} />
      ))}
      <circle cx={18} cy={18} r={3} fill="#2b8a3e" />
    </svg>
  );
}

function Basket() {
  return (
    <svg viewBox="0 0 48 36" width={48} height={36}>
      <ellipse cx={24} cy={18} rx={23} ry={17} fill="#d4a373" stroke={EDGE} />
      <ellipse cx={24} cy={18} rx={23} ry={17} fill="none" stroke="#b5835a" strokeWidth={2} strokeDasharray="3 3" />
      <ellipse cx={24} cy={18} rx={17} ry={11.5} fill="#ffd8a8" />
      <ellipse cx={26} cy={20} rx={10} ry={6} fill="#ffc078" />
    </svg>
  );
}

function Box() {
  return (
    <svg viewBox="0 0 48 48" width={48} height={48}>
      <polygon points="8,8 40,8 46,0 2,0" fill="#e9c46a" />
      <polygon points="8,40 40,40 46,48 2,48" fill="#e9c46a" />
      <rect x={8} y={8} width={32} height={32} fill="#d4a373" stroke={EDGE} />
      <rect x={12} y={12} width={24} height={24} fill="#a47148" />
      <path d="M12 12 L36 36" stroke="#8d5b3a" strokeWidth={0.8} />
    </svg>
  );
}

function Chair() {
  return (
    <svg viewBox="0 0 36 38" width={36} height={38}>
      <rect x={2} y={0} width={32} height={8} rx={3} fill="#7f4f24" />
      <rect x={4} y={6} width={28} height={28} rx={4} fill={WOOD} stroke={EDGE} />
      <path d="M10 12 H26 M10 20 H26 M10 28 H26" stroke="#8d5b3a" strokeWidth={1} />
    </svg>
  );
}

function Broom() {
  return (
    <svg viewBox="0 0 56 16" width={56} height={16}>
      <path d="M2 8 H36" stroke="#a9713c" strokeWidth={2.6} strokeLinecap="round" />
      <polygon points="36,5 36,11 54,15 54,1" fill="#fab005" stroke="#e67700" />
      <path d="M40 5 L52 3 M40 8 L53 8 M40 11 L52 13" stroke="#e67700" strokeWidth={0.8} />
    </svg>
  );
}

function Bin() {
  return (
    <svg viewBox="0 0 26 26" width={26} height={26}>
      <circle cx={13} cy={13} r={12} fill="#868e96" stroke={EDGE} />
      <circle cx={13} cy={13} r={9} fill="#495057" />
      <path d="M8 11 Q12 8 15 12 Q17 15 19 13" stroke="#f8f9fa" strokeWidth={1.4} fill="none" />
    </svg>
  );
}

function Teddy() {
  return (
    <svg viewBox="0 0 26 26" width={26} height={26}>
      <circle cx={7} cy={6} r={3.2} fill="#8d6e63" />
      <circle cx={19} cy={6} r={3.2} fill="#8d6e63" />
      <circle cx={13} cy={17} r={8} fill="#a1887f" />
      <circle cx={13} cy={10} r={6.5} fill="#8d6e63" />
      <circle cx={13} cy={12} r={2.4} fill="#d7ccc8" />
      <circle cx={13} cy={11.2} r={0.9} fill="#3e2723" />
    </svg>
  );
}

function Wool() {
  return (
    <svg viewBox="0 0 26 16" width={26} height={16}>
      <path d="M12 8 Q18 14 25 10" stroke="#e03131" strokeWidth={1} fill="none" />
      <circle cx={8} cy={8} r={7} fill="#fa5252" />
      <path d="M3 6 Q8 2 13 6 M3 10 Q8 14 13 10 M6 2.5 Q10 8 6 13.5" stroke="#c92a2a" strokeWidth={0.9} fill="none" />
    </svg>
  );
}

function Candle() {
  return (
    <svg viewBox="0 0 18 18" width={18} height={18}>
      <circle cx={9} cy={9} r={8.5} fill="#ffe066" opacity={0.35} />
      <circle cx={9} cy={9} r={5} fill="#fff9db" stroke={EDGE} />
      <circle cx={9} cy={9} r={2} fill="#fd7e14" />
    </svg>
  );
}

function Bowls() {
  return (
    <svg viewBox="0 0 34 18" width={34} height={18}>
      <circle cx={8.5} cy={9} r={8} fill="#e64980" />
      <circle cx={8.5} cy={9} r={5.5} fill="#8d6e63" />
      <circle cx={25.5} cy={9} r={8} fill="#228be6" />
      <circle cx={25.5} cy={9} r={5.5} fill="#a5d8ff" />
    </svg>
  );
}

function Post() {
  return (
    <svg viewBox="0 0 30 30" width={30} height={30}>
      <rect x={1} y={1} width={28} height={28} rx={4} fill="#d8c3a5" stroke={EDGE} />
      <circle cx={15} cy={15} r={8} fill="#c9a77c" stroke="#a47148" strokeWidth={1.5} strokeDasharray="2 2" />
    </svg>
  );
}

export const furnitureArt = {
  sofa: Sofa,
  bed: Bed,
  cattree: CatTree,
  plant: Plant,
  basket: Basket,
  box: Box,
  chair: Chair,
  broom: Broom,
  bin: Bin,
  teddy: Teddy,
  wool: Wool,
  candle: Candle,
  bowls: Bowls,
  post: Post,
} as const;

export type FurnitureKind = keyof typeof furnitureArt;
