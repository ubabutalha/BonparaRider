# Bonpara Rider (বনপাড়া রাইডার)

A 3D bike racing game on real Bangladeshi highways. Race against up to 30 riders to Dhaka, Rajshahi, Bogura, Pabna, Kushtia and Natore, with day and night modes, custom bikes and traffic rules.

**Play in the browser:** https://ubabutalha.github.io/BonparaRider/

Made by **Mohammad Abu Talha** · ubabutalha@gmail.com

## Controls

| | Android app | Browser |
|---|---|---|
| Steer | Tilt the phone, or drag on Speed | Arrow keys, or drag on Speed |
| Speed / brake | Right / left pedal | Up / down arrow |
| Manual gears | + and − | E and Q |

## Build

```sh
cd game
npm ci
python3 build.py        # writes game/index.html, open it in a browser
```

For the Android app, see `android/build.sh`.

## Folders

- `game/` game code (Three.js)
- `android/` Android app that wraps the game
- `data/` scripts and data that turn OpenStreetMap roads into game routes

`main` always holds the newest version and is published to the live site on every push. Each version also has its own branch: `version-1.0.0`, `version-2.0.0`, `version-3.0.0`. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Credits and licence

Code: GPL-3.0, see [LICENSE](LICENSE). Road, river and place data: © OpenStreetMap contributors, ODbL. Buildings, shops and racer names are made up for the game.
