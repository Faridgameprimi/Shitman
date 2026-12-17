# SHITMAN — 2D Arena Stickman Fighter (120 FPS Edition)

2D Stickman Fighting Game with **120 FPS Articulated 2-Bone IK Animations**, Liquid Glass UI, Custom Control/Skill Sizing, and Developer Map Uploader — ready for **GitHub + Vercel** deployment.

## Features
- **120 FPS Smooth Articulated Stickman Engine (`physics.js`, `game.js`)**: Fixed 120Hz physics accumulator with sub-frame interpolation, 2-bone analytical IK limbs, curved Bezier spine, spring-damper landing squash & stretch, signature character weapons, and motion afterimage trails.
- **11 Playable Stickman Fighters (`characters.js`)**: The Second Coming, The Chosen One, The Dark Lord, King Orange, Victim, Herobrine, Purple, Green, Yellow, Red, and Blue — each with Basic Skills, 4 Signature Skills, and Awakening Transformations.
- **Custom Control Size & Skill Size Settings (`index.html`, `style.css`, `data.js`, `analog.js`)**: Adjust Analog Control Size (`60%–150%`), Skill Button Size (`60%–150%`), and Opacity both in the Main Menu Settings tab and live mid-battle.
- **Upgraded Developer Panel (`devpanel.js`, `backgrounds.js`)**: Authenticated access (`Mrfarid`) with Custom Map Image Uploader (file upload or URL + color customization), Arena Physics tuning, Damage & HP editor, and Player Account management.

## Update: non-multiplayer improvements
- Added a 3-2-1-FIGHT countdown before matches.
- Added selectable Analog/Touch, Keyboard/Keybind, and Hybrid control presets in Settings and Battle Setup.
- Improved Battle Setup spacing and responsive styling.
- Reduced frame-time spikes by clamping elapsed time, limiting physics catch-up steps, and dropping excessive accumulated backlog after stalls.
- FPS indicator now reports measured FPS instead of displaying a fabricated 120 FPS value.

Note: Multiplayer was intentionally not added in this update.
