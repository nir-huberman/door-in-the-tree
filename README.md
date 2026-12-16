# The Door in the Tree · הדלת שבעץ

A 90-second animated film for kids, made entirely in JavaScript.
Four friends chase a ball behind the old tree in their garden, find a small wooden door,
and step into a riverside village more than 5,000 years ago.
There they see how rolling logs and a potter's wheel led to the first wheels on a cart.
Back home, they build a cart of their own.

<p align="center"><img src="docs/preview.gif" width="560" alt="Moments from the film: the kids running after a ball, opening the door in the tree, rolling a log under a heavy stone, pushing the first cart, and racing their homemade cart down the garden"></p>

**▶ Watch it in the browser:** https://nir-huberman.github.io/door-in-the-tree/ (once GitHub Pages is on, see below).
Click the picture to start it with sound.
**Download the MP4:** from the [Releases](../../releases) page.

## What's here

| Path | What it is |
|---|---|
| `film/index.html` | The film. Every frame is a pure function of time, drawn into one canvas. The music and sound effects are generated in Web Audio. |
| `film/FILM.md` | The approved treatment, scene by scene, and the build notes. |
| `film/*.part.js`, `film/part1.html` | The source of `index.html`, in four parts. |
| `film/mix-master.wav` | The soundtrack, mastered to −16 LUFS. |
| `film/fonts/` | Rubik, kept locally so the film renders offline. |
| `docs/` | The preview GIF and a poster frame. |

## Editing and rendering

`index.html` is built from the parts:

```bash
cd film
grep -v 'src="audio.js"' part1.html > index.html && cat scene.part.js audio.part.js tail.part.js >> index.html
```

Rendering uses the [opus-js-animations](https://github.com/klsoen/opus-js-animations) skill's scripts
(Node 22+, ffmpeg, Chrome):

```bash
S=~/.claude/skills/opus-js-animations/scripts
node $S/verify.mjs film/index.html                                   # every frame is pure
node $S/page_audio.mjs film/index.html --out film/mix.wav            # export the generated soundtrack
ffmpeg -i film/mix.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 film/mix-master.wav
node $S/render.mjs film/index.html --fps 30 --audio film/mix-master.wav --out film/film.mp4 --workers 4 --ss 2
```

## History notes

Wheeled carts appear around 3500 BCE, and the oldest finds are solid wooden disc wheels.
Potter's wheels are at least as old.
Rollers under heavy loads are shown as something people did "once", not as the proven path to the wheel.
Where the wheel was first made is debated, so the film names no country.
