# Vantage 1.20.15

## Session re-check reads the whole identity table
- **Wanted:** signed-in website sessions re-checked cheaply every 30 s.
- **Tried:**
  ```yaml
  # application.yaml
  session:
    table: web_session
    identity: account
    valid: (identity == () || identity.status == "active") && (session.assumed || session.expires_at > now())
  ```
  with an `api/*.yaml` on `auth: { local: { session: { sign_in: [sign_in] } } }`.
- **Happened:** `query_stats` → `most_repeated` shows
  `SELECT "id", "volunteer_id", "email", "password_hash", "status" FROM "account"` (kind `get`,
  no `WHERE`) 36 times in about five minutes with three connections open: each re-check seems
  to load every identity row, password hashes included, to find one.
- **Workaround:** none needed on a 6-row table (0.2 ms); it would grow with the table and the
  number of connections.

## A remembered binder filter outlives its `filters:` chip
- **Wanted:** remove a default-on `filters:` chip from a binder.
- **Tried:** deleting the `filters:` entry from the page YAML, then renaming the binder.
- **Happened:** the page keeps showing the chip's condition as an active filter
  (`How bad: deep`), and `ui_interact` offers no action to clear an active filter, so an agent
  can't undo it.
- **Workaround:** the person clicks the chip's ×.
