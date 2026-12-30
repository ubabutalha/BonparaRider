<h1 align="center">বনপাড়া রাইডার · Bonpara Rider</h1>
<p align="center"><b>Highway racing on the real roads of Bangladesh</b><br>Made by <b>Muhammad Abu Talha</b> (মুহাম্মদ আবু তালহা)</p>

![Main menu](images/menu.jpg)

## Install or play on the web

| | |
|---|---|
| **Android app** | **[Download BonparaRider.apk](https://ubabutalha.github.io/BonparaRider/BonparaRider.apk)** (about 1.3 MB, Android 7 or newer) |
| **Web** | **[Play in the browser](https://ubabutalha.github.io/BonparaRider/)** |

After downloading, open the file and allow the install when Android asks. From version 4.0.0 on, the app updates itself: **About → Check for update**. Your money, bikes and career stay as they are.

The game is played offline. It only goes online when you check for an update. Races with friends run over a phone hotspot, without internet.

## Pictures

| | |
|---|---|
| ![Helmet and papers before the race](images/start.jpg) Helmet on, papers ready, then the lights | ![A bazar with footpaths and a garden divider](images/town.jpg) Bazars with footpaths, crossings and a garden divider |
| ![Monsoon rain](images/monsoon.jpg) Monsoon: wet road, longer braking | ![Winter fog](images/winter.jpg) Winter fog |
| ![Night race](images/night.jpg) Night | ![Hatikumrul interchange](images/interchange.jpg) Hatikumrul interchange |
| ![Police check post](images/police.jpg) Police check post | ![Eid rush](images/eid.jpg) Eid rush, with passengers on the roof |
| ![Delivery mission](images/mission.jpg) Delivery mission | ![Village shortcut](images/village.jpg) Village shortcut |
| ![Kids mode](images/kids.jpg) Kids mode: road signs and questions | ![Friends](images/friends.jpg) Friends on one hotspot |
| ![Garage](images/garage.jpg) Garage | ![Prize ceremony](images/podium.jpg) Prize ceremony and everyone's fines |

## What is in the game

**Roads.** Six routes that start in Bonpara and follow real roads: Natore, Pabna, Kushtia, Rajshahi, Bogura and Dhaka. Bridges, bazars, roundabouts, mosques, schools and pumps stand where the map has them.

**Seasons.** Summer, monsoon, autumn, late autumn, winter and spring, at morning, noon, evening or night. Crops, flowering trees and weather change with the season, or you pick the weather yourself.

**Riding.** Tilt or drag to steer, automatic or manual gears, reverse. 18 bikes from 100 to 1200 cc, each with its own top speed, and engine upgrades up to 1300 cc. Three boosts: one ready to use, one you earn by slipstreaming and close passes, and one for a perfectly timed start.

**Life on the road.** Children, students, parents and grandparents on the footpaths and crossings. Buses, trucks, CNGs, rickshaws and vans that give way to a horn. Cows, goats and potholes. Drivers have something to say if you hit them.

**Rules.** Traffic lights, fines, police check posts, tolls, fuel, damage and papers. Computer riders follow the same rules. Each part can be switched off.

**Modes.** Free race with up to 30 riders, ten race levels, twenty delivery missions, races with friends over a hotspot, career, a daily challenge and Eid rush.

**Kids mode.** Kind words instead of taunts, road signs with their meaning, three questions after each level, a daily play limit and a PIN for parents.

**Money.** You start with ৳20,000 and can save up to ৳2,00,000. Premium bikes, helmets, jerseys, stickers and horns cost money, everything else is free.

**Extras.** Badges, stories about the places you pass, village shortcuts, photos from a paused race, replays, photo booth, result pictures to share, radio, your own name, colours and jersey, 30 languages, and graphics that adjust to the phone.

## Race with friends

1. One phone turns on its mobile hotspot. Data is not used.
2. The others join that hotspot over Wi-Fi.
3. The host taps **বন্ধুদের সাথে → রেস খোলো**, the others tap **যোগ দাও**.
4. When everybody is in, the host starts the race.

All phones need the same version of the game.

## Controls

| | Android app | Browser on a computer |
|---|---|---|
| Steer | Tilt the phone, or drag on a pedal | Left / right arrow |
| Speed, brake | Right, left pedal | Up, down arrow |
| Reverse | R | R |
| Boost, super boost | Blue, orange button | Shift, F |
| Horn | Horn button | H |
| Look around | Drag on an empty part of the screen | Drag with the mouse |
| Manual gears | + and − | E and Q |

On a phone browser the game can also steer by tilt.

> This is only a game. On real roads wear a helmet, slow down in rain and fog, and follow the law.

## Build

```sh
cd game
npm ci
python3 build.py        # writes game/index.html, open it in a browser
```

For the Android app, see `android/build.sh`.

- `game/` game code (Three.js)
- `android/` Android app that wraps the game
- `data/` scripts and data that turn OpenStreetMap roads into game routes
- `download/` the newest APK and the file the update button reads

`main` always holds the newest version and goes to the live site on every push. Each version also has its own branch: `version-1.0.0`, `version-2.0.0`, `version-3.0.0`, `version-4.0.0`, `version-5.0.0`. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Credits and licence

Code: GPL-3.0, see [LICENSE](LICENSE). Road, river and place data: © OpenStreetMap contributors, ODbL. Buildings, shops, coach companies, tolls and racer names are made up for the game.

Contact: ubabutalha@gmail.com
