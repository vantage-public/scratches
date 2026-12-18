# Scratches

A scratch map for a cat shelter where the cats scratch everyone, built with
[Vantage](https://github.com/romaninsh/vantage). Volunteers log each scratch (which cat, who, how
bad) on their phones; anyone who wants to be scratched can see which cats scratch the most and
which room to find them in. Bortis, who keeps pretending to be Donald Trump, has a log of his own.

- **Desktop app (Vantage):** for the shelter owner. Rooms, cats, volunteers, scratches, and who
  may sign in to the website.
- **Website (`web/volunteers/`):** for volunteers. React, connected to Vantage's WebSocket API
  (`api/volunteers.yaml`), with a live map of the cats wandering between rooms.

## Licence

Apache License 2.0, see `LICENSE`.
