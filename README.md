# Bullet Force Frida Mod

An experimental Frida and TypeScript project for learning how to inspect and modify Unity IL2CPP behavior at runtime.

This project is intended for educational purposes. Use it only in environments where you have permission to test. I am not responsible for misuse of this project.

## Installation

1. If you are on windows, skip this, if you are on linux: open steam and go to bf and right click it, go to properties, there is an input text field under "Launch options", paste there this: WINEDLLOVERRIDES="version=n,b" %command%

2. Find the folder where "Bullet Force.exe" is by just searching in file explorer, so if you find it, paste these 5 files inside it (version.dll - cheat_bundle.hack - frida.asi - frida.config - aimbot_settings.json), put all of them in same directory as Bullet Force.exe (Bullet Force.exe usually is in `Local Disk C -> Program Files (x86) -> Steam -> steamapps -> common -> Bullet Force`)

3. Launch the game and enter any match

## Commands

Type these in in-game chat to toggle stuff.

- `aimbot enable` – enable strong aim assist
- `aimbot disable` – back to normal
- `esp enable` – always show enemy names + health + triangle
- `esp disable` – back to normal
- `uav enable` – have advanced uav enabled
- `uav disable` – back to normal

Stays on after respawn. Send the command again to toggle.

## Aimbot settings

`aimbot_settings.json`:

```json
{
  "adsStrength": 999999999,
  "adsAngle": 20,
  "adsMaxDegreesPerSecond": 9999999999999
}
```

- `adsAngle` – lock-on angle. Keep it small (like 10-20). If 360 it locks onto anyone around you, huge target switching, you'll spin and kill someone behind you, very sus.
- `adsStrength` – how strong the grip is once it locks onto a target inside that angle.
- `adsMaxDegreesPerSecond` – leave it as is, don't touch.
