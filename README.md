# Parasite X II

2D action platformer for Android. Run, jump, roll, climb ledges and fight the parasites across three levels, ending with a boss fight against **The Mother Host**.

## Download the APK

Every push to `main` builds the game automatically with GitHub Actions.

1. Open the **Releases** page of this repository (right side of the repo page).
2. Download **ParasiteX2.apk** from the newest release.
3. Open it on your phone and allow "install from unknown sources" if Android asks.

The APK is also attached to each run under **Actions → Build APK → Artifacts**.

## What is in the game

| Screen | Details |
|---|---|
| Main menu | Title art, New game, Continue (unlocked level), Options, Exit |
| Options | Music volume, sound volume, difficulty (Easy/Normal/Hard), language (Arabic/English), vibration, touch-button size |
| Gameplay | 3 levels, checkpoints, keys and gates, pistol + assault rifle, grenades, health potions, medkits, extra lives, crystals and coins |
| Enemies | Crawlers, acid spitters, flying parasites, and the final boss with three attacks |

### Controls

Touch: ◀ ▶ move, ▲ jump (hold for higher), gun = shoot, ↻ = roll (dodges damage), grenade = throw. Jump into a ledge to climb it.

Keyboard (browser): arrows/A D move, Space jump, J shoot, K roll, L grenade, Esc pause.

## Project layout

```
app/src/main/assets/www/   the game (HTML5 canvas, game.js + sprites)
app/src/main/java/...      Android wrapper (full-screen WebView, vibration, back button)
.github/workflows/         builds the APK and publishes a release
keystore/                  signing key so updates install over the old version
```

To play in a browser, open `app/src/main/assets/www/index.html`.
To build locally, open the folder in Android Studio and run the `app` configuration.

> The signing key in `keystore/` is for personal builds. Make a private key before publishing to Google Play.
