# Monica vs The Vendor

A pixel-art 2D fighting game that runs in your browser. Monica, a Lagos fintech prodigy, takes on The Vendor, a street-market brawler with an enormous ego.

**Play:** https://legend1-0.github.io/monica-game/

## Modes
- 1 player vs CPU (Easy / Normal / Hard)
- Watch CPU vs CPU

## Controls
| Action | Keyboard | Gamepad / touch |
|---|---|---|
| Move | W A S D or arrow keys | D-pad / stick |
| Light punch | U | □ |
| Heavy punch | I | △ |
| Light kick | J | ✕ |
| Heavy kick | K | ○ |
| Special (hold down for the 2nd) | O | SPECIAL (R1) |
| Super (needs a full power bar) | L | SUPER (R2) |

- Block by holding back (down-back blocks low). Throw with forward + △ up close. Dash by tapping forward twice.
- Esc pauses (on phones, tap the timer).

## Files
`index.html`, `game.js` and `assets/` (sprite atlases and animation data). It's a static site with no build step.

## Credits
- Paper look, paper sound effects and the felt-piano music use the **papercraft** agent skill by xikhar (MIT): `lib/paperkit-2d.js`, `lib/paper-sound.js`, `lib/paper-music.js` (licence in `lib/LICENSE-papercraft`).
- Characters, stages, moves and game code are original to this project.
