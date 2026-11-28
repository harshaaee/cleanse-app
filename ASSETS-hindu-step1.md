# Hindu · Step 1 · Asset checklist (night pond diya ritual)

Put every file in `assets/hindu/` with exactly these names. Send what you have; I will wire them in one by one. Until a file exists, the app draws a placeholder in code.

## The sequence these assets serve
1. Night pond, full moon, still water
2. A hand (male or female, user chooses) holds an unlit match and the unlit diya
3. Match is struck: before (unlit) → spark → burning flame on the matchstick
4. Match flame touches the wick: diya before (unlit) → wick catches → flame grows (dynamic)
5. Hand lowers the lit diya to the water and lets go
6. Water ripples spread from the diya
7. Diya floats slowly for about 5 seconds, then the next screen

## General rules
- Orientation: portrait 9:16, 1080×1920 for full-screen items.
- Video: MP4 (H.264), 24–30 fps, under 3 MB each. Short loops must loop seamlessly.
- Flame, spark and ripple clips: shoot on a pure BLACK background (the app blends them over the scene).
- Hand clips: shoot on a plain GREEN cloth, evenly lit, no shadows on the cloth (so the background can be removed).
- Images: PNG with transparent background when it says "cutout"; JPG for full backgrounds. At least 1080 px on the long side.
- Audio: MP3, mono is fine, under 500 KB each.
- Only use footage and images you own or are free to use. No film clips, no other people's deity art, no watermarks.

## A. Match (3 files)
| File | What to show | Length |
|---|---|---|
| `match-unlit.png` | One unlit matchstick, side view, cutout | still |
| `match-strike.mp4` | Close-up: match head drawn across the box, spark, flame appears. Black background | 2–3 s |
| `match-burning.mp4` | Close-up of the flame on the matchstick, steady with natural flicker. Black background. Loop | 3 s |

## B. Diya before / lighting / after (3 per diya type; 5 types)
Types: clay, banana-leaf (folded leaf on a plantain-stem slice), brass, five-wick, golden. Minimum to start: clay and brass.
| File (replace TYPE) | What to show | Length |
|---|---|---|
| `diya-TYPE-unlit.png` | Unlit diya with oil and wick, three-quarter view from slightly above, cutout | still |
| `diya-TYPE-lighting.mp4` | Close-up: match flame touches the wick, the wick catches, the flame grows from tiny to steady, oil glows. Black background | 3–4 s |
| `diya-TYPE-lit.mp4` | The lit diya, steady flame with natural flicker. Black background. Loop | 5–10 s |

## C. Hands (male and female; 4 clips each)
Same framing for male and female, so they can be swapped. Green cloth background.
| File (replace GENDER = male / female) | What to show | Length |
|---|---|---|
| `hand-GENDER-hold-diya.mp4` | Hand holding the diya from below, steady, slight natural movement. Loop | 3 s |
| `hand-GENDER-strike-match.mp4` | Other hand striking the match on the box | 3 s |
| `hand-GENDER-light-wick.mp4` | Hand brings the burning match to the wick of the diya | 3 s |
| `hand-GENDER-lower-release.mp4` | Hand lowers the diya down to the water, lets go, and withdraws | 3–4 s |

## D. Pond and water
| File | What to show | Length |
|---|---|---|
| `pond-bg.jpg` | Dark pond at night with a full moon and its reflection, 1080×1920. No people, no diyas | still |
| `pond-bg-loop.mp4` | Same pond with very subtle water movement and moon shimmer. Loop | 10 s |
| `ripple.mp4` | One ring ripple spreading on dark water, seen from a low angle. Black background | 4–5 s |
| `diya-float.mp4` | A lit diya drifting slowly on dark water, with its flame reflected | 5–8 s |

## E. Sounds (5 files)
| File | What |
|---|---|
| `snd-match-strike.mp3` | Match scratch and flare |
| `snd-wick-catch.mp3` | Soft whoosh as the wick catches |
| `snd-water-drop.mp3` | Gentle water touch when the diya is released |
| `snd-night-ambient.mp3` | Quiet night: crickets and light water. Loop, 20–30 s |
| `snd-bell-end.mp3` | One soft temple bell for the end |

## What the app already does in code (you can skip filming these if you like)
Moon and reflection, water shimmer, ripples, the 5-second float, streak lamps drifting alongside, and the flame glow on the water. Real footage will look more real; these stay as the fallback.

## Suggested order
1. Diya photos (clay, brass) and `diya-clay-lit.mp4` / `diya-brass-lit.mp4`
2. `match-strike.mp4` and `match-burning.mp4`
3. `diya-clay-lighting.mp4`, `diya-brass-lighting.mp4`
4. Hands: male first, then female
5. `pond-bg.jpg`, `ripple.mp4`, `diya-float.mp4`
6. Sounds
