// One cat wandering the shelter. Started per real cat by action/start_cat_sim.yaml with
// args: cat_id, name, room_id, rooms (#{ id, name } each), badness.
// x and y are 0–100 inside the room. `door: true` means the cat stands in its room's
// doorway; the website draws that at the door, so a cat changing rooms walks
// door → door → into the room instead of jumping.
// Cats mostly sit still: each turn a cat either rests where it is or takes a short stroll,
// and restless (bad) cats stroll more often. The website glides each move over 4 s.
if args.cat_id == () { done(); }

let id = args.cat_id;
let room = args.room_id;
let rooms = args.rooms;
let badness = if args.badness == () { 5 } else { args.badness };
let restless = badness.to_float() / 10.0;
let x = rand_float(20.0, 80.0);
let y = rand_float(40.0, 80.0);  // the top strip holds the room's name

let resting = ["Napping", "Loafing", "Grooming", "Staring at a wall", "Sitting in a box", "Purring loudly"];
let strolling = ["Wandering", "Sniffing around", "Stretching legs", "Following a smell"];
let menace = ["Stalking ankles", "Zoomies!", "Knocking things off shelves", "Glaring at volunteers", "Sharpening claws", "Plotting"];
let bortis = ["Giving a speech to the pigeons", "Building a wall of toys", "Admiring the comb-over", "Claiming the best spot", "Pointing at the window"];

let home = rooms.filter(|r| r.id == room);
let room_name = if home.is_empty() { "?" } else { home[0].name };
let activity = pick(resting);

table().insert(#{ id: id, name: args.name, room_id: room, room_name: room_name, x: x, y: y, door: false, activity: activity, badness: badness, updated_at: wall_now() });

loop {
    // A napping cat stays down for a long while; otherwise the next turn comes in 6–14 s.
    if activity == "Napping" || activity == "Loafing" {
        sleep(seconds(rand_float(25.0, 60.0)));
    } else {
        sleep(seconds(rand_float(6.0, 14.0)));
    }

    // Now and then, a cat leaves for another room.
    if rooms.len() > 1 && chance(0.01 + 0.04 * restless) {
        let next = pick(rooms);
        while next.id == room { next = pick(rooms); }

        // Walk to this room's doorway…
        activity = "Heading to the " + next.name;
        table().patch(id, #{ door: true, activity: activity, updated_at: wall_now() });
        sleep(seconds(4.5));
        // …through to the next room's doorway…
        room = next.id;
        table().patch(id, #{ room_id: room, room_name: next.name, door: true, updated_at: wall_now() });
        sleep(seconds(4.5));
        // …and a few steps in.
        x = rand_float(30.0, 70.0);
        y = rand_float(45.0, 70.0);
        activity = "Sniffing the new room";
        if !table().patch(id, #{ door: false, x: x, y: y, activity: activity, updated_at: wall_now() }) { done(); }
        continue;
    }

    // Most turns: stay put and maybe do something else where it sits.
    if !chance(0.2 + 0.35 * restless) {
        if chance(0.4) {
            activity = if args.name == "Bortis" && chance(0.5) { pick(bortis) } else { pick(resting) };
            if !table().patch(id, #{ activity: activity, updated_at: wall_now() }) { done(); }
        }
        continue;
    }

    // A short stroll.
    let step = 5.0 + 12.0 * restless;
    x = (x + rand_float(-step, step)).max(12.0).min(88.0);
    y = (y + rand_float(-step, step)).max(38.0).min(85.0);
    activity = if args.name == "Bortis" && chance(0.5) {
        pick(bortis)
    } else if chance(restless * 0.7) {
        pick(menace)
    } else {
        pick(strolling)
    };

    if !table().patch(id, #{ x: x, y: y, activity: activity, updated_at: wall_now() }) {
        done();  // the row is gone: this cat has been taken off the map
    }
}
