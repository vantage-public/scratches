import { useState, type FormEvent } from "react";
import { signIn } from "../db";
import { useSettings } from "../settings";

// Where the environment's settings list demo accounts (docs/demo-accounts.md), one button per
// volunteer fills them in.
export function SignIn() {
  const demos = useSettings().demo ?? [];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(await signIn(email.trim(), password));
    setBusy(false);
  }

  return (
    <div className="signin">
      <div className="hero">🐈‍⬛</div>
      <h1>Scratch Map</h1>
      <p className="tagline">Find out which cat wants a piece of you today.</p>
      <form onSubmit={submit} className="card">
        <label>
          Email
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="big primary" disabled={busy}>
          {busy ? "Checking for claws…" : "Prove you're not a cat"}
        </button>
      </form>
      {demos.length > 0 && (
        <div className="card">
          <p className="fineprint">Demo accounts: pick a volunteer</p>
          <div className="demo-row">
            {demos.map((d) => (
              <button
                key={d.email}
                type="button"
                className="big"
                onClick={() => {
                  setEmail(d.email);
                  setPassword(d.password);
                  setError(null);
                }}
              >
                {d.role}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="fineprint">No password yet? Ask the shelter office. They have treats and the keys.</p>
    </div>
  );
}
