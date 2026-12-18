export interface Danger {
  label: string;
  emoji: string;
  tone: "calm" | "spicy" | "menace" | "apex";
  advice: string;
}

/** How dangerous a cat is, judged by its scratches so far. */
export function danger(scratches: number | null): Danger {
  const n = scratches ?? 0;
  if (n >= 30) return { label: "Apex predator", emoji: "🦖", tone: "apex", advice: "Bring a sword. Or at least oven mitts." };
  if (n >= 15) return { label: "Certified menace", emoji: "😈", tone: "menace", advice: "Approach only if you have something to prove." };
  if (n >= 6) return { label: "Spicy", emoji: "🌶️", tone: "spicy", advice: "Cuddly, with terms and conditions." };
  return { label: "Purr-fectly safe", emoji: "😇", tone: "calm", advice: "Probably. Cats are liars." };
}

/** The badness verdict, out of 10, as a word. */
export function badnessWord(score: number | null): string {
  if (score == null) return "Unrated (suspicious)";
  if (score >= 9) return "Public enemy";
  if (score >= 7) return "Menace to society";
  if (score >= 5) return "Questionable";
  if (score >= 3) return "Mostly harmless";
  return "Angel (allegedly)";
}

export const severities = [
  { value: "light", label: "A wee nick", emoji: "🩹" },
  { value: "medium", label: "Ouch, actually", emoji: "😬" },
  { value: "deep", label: "Call my mum", emoji: "🚑" },
] as const;

export const severityLabel = (s: string | null) => severities.find((x) => x.value === s) ?? severities[0];

export const convincingLevels = [
  { value: "barely", label: "Barely", emoji: "🥱" },
  { value: "somewhat", label: "Somewhat", emoji: "🤨" },
  { value: "uncanny", label: "Uncanny", emoji: "🍊" },
] as const;

export const convincingLabel = (c: string | null) => convincingLevels.find((x) => x.value === c) ?? convincingLevels[1];

const scratchCheers = [
  "Logged. Your sacrifice will be remembered.",
  "Recorded for science. Please wash your hands.",
  "Another one for the leaderboard. Brave soul.",
  "Noted. The cat is unrepentant.",
];

export const cheer = () => scratchCheers[Math.floor(Math.random() * scratchCheers.length)]!;

/** "3 hours ago", "2 days ago". */
export function ago(iso: string | null): string {
  if (!iso) return "at some point";
  const secs = (Date.now() - new Date(iso).getTime()) / 1000;
  if (secs < 60) return "just now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 45) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
