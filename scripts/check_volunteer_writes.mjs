// Signs in to the volunteers' website connection as one volunteer and tries the writes it must
// refuse: editing, deleting and inserting records directly instead of through the app's actions.
// Usage: node scripts/check_volunteer_writes.mjs <api url> <email> <password>
// Exit 0 when every write was refused, 1 otherwise. Nothing is changed when it passes.

const [url, email, password] = process.argv.slice(2);
if (!url || !email || !password) {
  console.error("usage: node scripts/check_volunteer_writes.mjs <api url> <email> <password>");
  process.exit(2);
}
const wsUrl = url.replace(/^http/, "ws").replace(/\/$/, "") + "/v1/ws";

function connect() {
  const ws = new WebSocket(wsUrl);
  const waiting = new Map();
  const runs = new Map();
  let next = 1;
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id != null && waiting.has(m.id)) {
      waiting.get(m.id)(m);
      waiting.delete(m.id);
    }
    if (m.t === "run" && runs.has(m.run) && ["done", "failed", "cancelled"].includes(m.status)) {
      runs.get(m.run)(m);
      runs.delete(m.run);
    }
  };
  const send = (frame) =>
    new Promise((resolve) => {
      const id = next++;
      waiting.set(id, resolve);
      ws.send(JSON.stringify({ ...frame, id }));
    });
  const run = (action, args) =>
    new Promise((resolve) => {
      const id = crypto.randomUUID();
      runs.set(id, resolve);
      void send({ t: "invoke", run: id, action, args });
    });
  return new Promise((resolve) => (ws.onopen = () => resolve({ ws, send, run })));
}

const results = [];
const expectRefused = (name, reply) => {
  const refused = reply.t === "rejected" || reply.t === "error";
  results.push({ name, ok: refused, got: refused ? reply.message ?? reply.reason : reply.t });
};

// Sign in, as the website does.
let c = await connect();
await c.send({ t: "hello", protocol: 1 });
const signIn = await c.run("sign_in", { email, password });
c.ws.close();
const token = signIn.result?.token;
if (!token) {
  console.error("sign-in failed:", signIn.error?.message ?? signIn.error);
  process.exit(1);
}

c = await connect();
const welcome = await c.send({ t: "hello", protocol: 1, token });
console.log(`signed in as ${welcome.principal}`);

expectRefused("rate Biscuit's badness 10", await c.send({ t: "flash", table: "cats", rid: "7", patch: { badness: 10 } }));
expectRefused("rename Thunder", await c.send({ t: "flash", table: "cats", rid: "2", patch: { name: "Fluffy" } }));
expectRefused("delete Thunder", await c.send({ t: "delete", table: "cats", rid: "2" }));
expectRefused("file a scratch under someone else's name", await c.send({ t: "flash", table: "scratches", patch: { cat_id: 2, severity: "deep" } }));
expectRefused("change someone's scratch report", await c.send({ t: "flash", table: "scratches", rid: "1", patch: { severity: "deep" } }));
expectRefused("delete a scratch report", await c.send({ t: "delete", table: "scratches", rid: "1" }));
expectRefused("edit a Bortis impression", await c.send({ t: "flash", table: "impressions", rid: "1", patch: { convincing: "barely" } }));
expectRefused("delete a fan note", await c.send({ t: "delete", table: "fan_notes", rid: "1" }));
expectRefused("plant a high score", await c.send({ t: "flash", table: "game_scores", patch: { score: 80 } }));
expectRefused("read the accounts table", await c.send({ t: "open_records", table: "account", ids: ["1"] }));
expectRefused("read the sessions table", await c.send({ t: "open_records", table: "web_session", ids: ["1"] }));

await c.run("sign_out", {});
c.ws.close();

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name} — ${r.got}`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `${failed} write(s) got through` : "every write was refused");
process.exit(failed ? 1 : 0);
