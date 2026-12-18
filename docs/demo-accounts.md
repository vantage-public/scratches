# Demo accounts

Development and demos only. `tests/seed.sql` is the dev seed and the only place these accounts
get a password. **A real shelter must never load `tests/seed.sql`**: its volunteers get their
passwords from the desktop (Volunteers → Set website password).

Every volunteer's password is `scratches-demo-2026`.

| volunteer | email |
|---|---|
| Aisha Khan | aisha@example.org |
| Ben Lowe | ben@example.org |
| Carla Mendes | carla@example.org |
| Dev Patel | dev@example.org |
| Eve Novak | eve@example.org |
| Finn O'Brien | finn@example.org |

## Demo buttons on the website's sign-in

The sign-in page shows one button per volunteer only when the environment's settings list demo
accounts. The website reads `/config/settings.json` at start (no file: no buttons).

- Locally the file is `web/volunteers/public/config/settings.json`. Git ignores it; copy
  `deploy/hosted-demo/settings.json` there on a demo machine.
- The hosted demo (scratches.apps.vantage-ui.com) has the buttons: the `Dockerfile` copies
  `deploy/hosted-demo/settings.json` to `/app/web/config/settings.json`.
- An installation of your own leaves that `Dockerfile` line out.
