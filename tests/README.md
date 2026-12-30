# Tests

Build the game first (`python3 build.py` in `game/`), then run from `game/` with Node and Playwright (installed globally, with `NODE_PATH=$(npm root -g)` set):

- `node ../tests/logic.js`: saves, shop, kids mode, PIN, play limit, photos
- `node ../tests/race.js lv` (or `ms`, `kid`, `cut`): automatic races, missions, kids levels, shortcuts
- `node ../tests/net.js 4`: four simulated phones in one hotspot race. First compile the network class: `javac -d /tmp/peer ../android/src/bd/talha/bonparanatore/Net.java ../tests/Peer.java`
- `node ../tests/screens.js`, `road.js`, `live.js`: pictures of the screens and the road, and a run in real time

`tools/` makes the option pictures: `node ../tools/pics.js | node ../tools/pic.js`.
