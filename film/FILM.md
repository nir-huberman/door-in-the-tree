# The Door in the Tree: treatment

**Logline.** Four friends chase a ball behind the old tree in their garden, find a small wooden door, and step into a riverside village
more than 5,000 years ago, where they see how rolling logs and a potter's spinning wheel became the first wheels on a cart; back home they
build a cart of their own.

**The central image.** The four kids pushing the very first cart, its two solid wooden wheels turning for the first time, in golden light.

**Look.** Soft smooth cartoon, 2D (Canvas 2D, WebGL glow for the door's light). Original round characters, smooth eased motion, soft
gradients, a warm late-afternoon key light with a rim on every character, gentle shadows on the ground.
- Garden: grass green #7cc35a, sky #bfe6ff, cream light #fff3d6, tree bark #8a5a3c.
- Ancient village: sand #e8c98f, mud brick #c58b5a, river teal #4fa3a5, reed green #9bb85a, sunset gold #ffb347.
- Kids: each owns one colour so they read at thumbnail size: yellow raincoat, red cap, green overalls, blue shirt with glasses.
- Door light: warm white-gold #fff1b8.

**Sound.** Generated in Web Audio from the film's own timeline (~90 s):
- garden: plucked ukulele-like melody, glockenspiel, birds, ball bounces;
- the door: a rising shimmer and whoosh;
- the village: frame drum, reed-flute melody over a soft drone, water, the creak of logs and wheels;
- home: the garden theme returns, fuller, with a happy rolling rattle.

**Structure.** Three movements.

| Time | Beat | What we see | What changes | Camera | Light | Text (Hebrew) |
|---|---|---|---|---|---|---|
| 0–4 | hook | a red ball bounces toward us across a sunny garden | the four kids run in behind it | low, close to the grass | bright afternoon | — |
| 4–14 | play | the kids pass the ball, laugh, one jumps | a big kick sends it rolling behind the old tree | wide, gentle pan | warm | — |
| 14–24 | discovery | behind the tree, a small wooden door in the trunk, light leaking from its edges | they look at each other; one knocks; it creaks open | push in on the door | gold light spills out | "דלת קטנה... בתוך העץ?" |
| 24–30 | through | they step into the light, one by one | white-gold swirl, then a new sky | fly through the door | whiteout to sunset gold | — |
| 30–42 | rollers | a riverside village of mud brick; workers pull a heavy stone over rolling logs | a log rolls out the back, is carried to the front | wide, slow drift | low gold sun | "פעם, כדי להזיז דברים כבדים, גלגלו אותם על בולי עץ" |
| 42–52 | the potter | a potter spins clay on a flat round wheel | the kids stare at the spinning disc | medium, on the wheel | warm | "גם הקדרים השתמשו בגלגל: לסובב חימר" |
| 52–64 | the idea | an old carpenter fits two solid round wheels onto a pole under a box | the kids help push; the first cart rolls | wide, then tracking the cart | sun flares behind | "לפני יותר מ-5,000 שנה חיברו שני גלגלים עם מוט, וכך נולדה העגלה" |
| 64–70 | goodbye | the kids wave; the door glows in a palm tree | they run back through | push into the light | gold to white | — |
| 70–84 | home | back in the garden, they build a cart from a crate, a broom handle and round lids | it holds! they race it down the grassy slope | wide, then low tracking | late gold | — |
| 84–90 | end | the cart rolls to a stop, the kids laugh in a pile | title card | ease back | warm fade | "הגלגל: המצאה בת יותר מ-5,000 שנה" |

**The hook.** Frame 0 is already moving: a bright red ball bouncing toward the lens over green grass.

**The ending.** The four kids laughing beside their homemade cart, then a title card over the garden, fade out.

**Formats.** 16:9, 1920×1080. Text centred in the lower third, inside the 90% safe area, Hebrew right-to-left, a rounded kids' font
(Rubik or Varela Round) with a soft dark outline.

**History notes (checked before the build).** Wheeled carts appear around 3500 BCE; the oldest finds are solid wooden disc wheels.
Potter's wheels are as old or older. Rollers under heavy loads are a common teaching image of what came before, not a proven step to the
wheel, so the text says "once" rather than "this is how the wheel was invented". Where it began is debated, so the text names no country.

**Risks.**
- Characters drawn in code are simpler than a TV series. Each kid is a part-based rig (head, body, arms, legs) with an expressive face,
  checked at 1:1.
- Four kids in motion can crowd the frame: staging keeps them in a readable line or arc.
- Render time: 2,700 frames, supersampled, on a CPU-only machine. Drafts first at 1×.
- The soundtrack is generated, and I can't listen to it: I check its levels and timing by measurement only.

---

## Build notes (approved and built)

- **Status:** treatment approved; built as `index.html` (Canvas 2D, 1920×1080, 90 s, 30 fps). The script is assembled from
  `part1.html` + `scene.part.js` + `audio.part.js` + `tail.part.js` (`cat` them in that order into `index.html`).
- **Font:** Rubik (800) kept locally in `fonts/` so the render needs no network.
- **Changes from the treatment:**
  - The door in the ancient village is in an old fig-like tree, not a palm: a palm trunk is too thin for a door.
  - The rollers scene: the log that drops out behind the sledge is *rolled* to the front by two of the kids instead of carried.
    This also reinforces the idea of rolling.
  - The potter and the carpenter stand further apart along the path, so the workers don't crowd the potter's shot.
- **Sound:** generated in Web Audio (`__film.wav()`), exported with `page_audio.mjs` to `mix.wav`, mastered with loudnorm to
  `mix-master.wav` (−16 LUFS, true peak −1.5 dBTP). Per-10-s loudness dips at 20–30 s (the mystery at the door), as planned.
  Not listened to: levels and timing are checked by measurement only.
- **Checks:** `verify.mjs` passes (seek(t) is pure); contact sheets and full-size stills reviewed at the key beats.
