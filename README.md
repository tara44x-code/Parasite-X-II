# Parasite X II

2D action platformer for Android. Run, jump, roll, climb ledges and fight the parasites across three levels, ending with a boss fight against **The Mother Host**.

## Download the APK

Every push to `main` builds the game automatically with GitHub Actions.

1. Open the **Releases** page of this repository (right side of the repo page).
2. Download **ParasiteX2.apk** from the newest release.
3. Open it on your phone and allow "install from unknown sources" if Android asks.

The APK is also attached to each run under **Actions → Build APK → Artifacts**.

## What is in the game (v2.0)

| Part | Details |
|---|---|
| Main menu | Title art, New game, Levels (pick any unlocked level), Options, Exit |
| Options | Music, sound, difficulty, Arabic/English, vibration, touch-button size, **outfit (10 outfits)**, **infinite health**, **infinite ammo**, blood effects, laser sight |
| Levels | 5 levels: Moonlit Ruins, Crystal Isles, Lava Caves, Volcano Fortress, Parasite Keep |
| Bosses | Blood Wolf, Abyss Kraken, Stone Golem, Crimson Dragon, Mother Host, plus elite mid-bosses (General, Mad King, Death Knight, Lich King) |
| Enemies | 20 soldier types (riflemen, snipers with laser sights, minigun, bazooka, flamethrower, toxic, ice, riot shield, medic, officers) and monsters (orcs, skeletons, demons, wraiths, samurai, vikings, mages, knights) plus the parasite bugs |
| Weapons | Pistol, SMG, assault rifle, magnum, grenades, knife |
| Stealth | Soldiers have vision cones, hear gunshots and call for help. Crouch in the dark to stay hidden and knife enemies from behind for silent kills |

### Controls

Touch: joystick on the left (move, push up to aim up, push down to crouch or aim down), buttons for jump, shoot, roll, grenade, knife and weapon swap. Shooting aims at the nearest enemy in front, including the low bugs.

Keyboard (browser): A/D move, W/S aim, S crouch, Space jump, J shoot, K roll, L grenade, F knife, Q swap weapon, Esc pause.

## Project layout

```
app/src/main/assets/www/   the game (HTML5 canvas: js/core, world, actors, render, scenes + assets)
app/src/main/java/...      Android wrapper (full-screen WebView, vibration, back button)
.github/workflows/         builds the APK and publishes a release
keystore/                  signing key so updates install over the old version
```

To play in a browser, open `app/src/main/assets/www/index.html`.
To build locally, open the folder in Android Studio and run the `app` configuration.

> The signing key in `keystore/` is for personal builds. Make a private key before publishing to Google Play.
