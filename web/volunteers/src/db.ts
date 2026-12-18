import { createVantage } from "@vantage-ui/client";
import { useVantage } from "@vantage-ui/client/react";
import { schema, type Schema } from "./vantage.gen";

const TOKEN_KEY = "scratchmap.token";

export const getToken = () => localStorage.getItem(TOKEN_KEY) ?? undefined;

export const db = createVantage<Schema>({ schema, token: getToken });

export const useDb = () => useVantage<Schema>();

export async function signIn(email: string, password: string): Promise<string | null> {
  const run = await db.run.sign_in.start({ email, password }).done;
  if (!run.ok) return run.error.message;
  localStorage.setItem(TOKEN_KEY, run.value.token);
  const conn = await db.reconnect();
  if (conn.halted) {
    localStorage.removeItem(TOKEN_KEY);
    await db.reconnect();
    return conn.error ?? "The server hissed at us. Try again.";
  }
  return null;
}

export async function signOut() {
  await db.run.sign_out.start({}).done;
  localStorage.removeItem(TOKEN_KEY);
  await db.reconnect();
}

/** A stored token the server no longer accepts: forget it and carry on signed out. */
export async function dropToken() {
  localStorage.removeItem(TOKEN_KEY);
  await db.reconnect();
}
