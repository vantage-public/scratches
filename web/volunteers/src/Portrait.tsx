import { useState } from "react";

/** A cat's cartoon from /portraits/<id>.svg (drawn by scripts/draw_cats.py); a cat added later has none, so it shows `fallback`. */
export function Portrait({ id, name, fallback, className }: { id: string; name: string | null; fallback: string; className: string }) {
  const [missing, setMissing] = useState(false);
  if (missing) return <span className={`${className} portrait-missing`} aria-hidden="true">{fallback}</span>;
  return <img className={className} src={`/portraits/${id}.svg`} alt={`Cartoon of ${name ?? "a cat"}`} onError={() => setMissing(true)} />;
}
