# Block pictures, block lists and libraries

This folder holds what you are most likely to change in the YouCanTech WeDo editor without touching code:

- `icons/`: the pictures shown on the blocks, one `.svg` file each.
- `blocks.json`: which blocks appear in each category of the block palette, and in what order.
- `libraries.json`: which categories of Scratch's sound library are offered.
- `backdrops/`: this editor's own backdrops (the Mars pictures), shown first in the backdrop library.

## Seeing a change

- **On the website:** commit and push to `develop`. Vercel rebuilds the site in about 4 minutes.
- **On your computer:** run `npm start` from the top of the repository and open <http://localhost:8601>.
  - A change to `blocks.json` or `libraries.json` shows up when the page reloads.
  - A change to a picture or a backdrop needs `npm start` to be stopped (Ctrl+C) and started again.

Saved projects never break: hiding a block only takes it out of the palette. Projects that use it still load and run.

## Changing a picture

Replace the file with a new one **of the same name**. To see which file a block uses, look at the table below.

Pictures are drawn on a canvas 24 high (usually 24 × 24) as lines, and the editor colours them to match the blocks:
white, or black in high-contrast mode. For that to work, the file must start with exactly this line (only the
width, the third number of `viewBox`, may change):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
```

Inside, draw with `currentColor` for anything that should follow the block colour, for example
`fill="currentColor"` for a solid shape. These pictures look black when you open them in a browser.

A file that starts any other way is shown with its own colours, as `stop-sign.svg` is.

| File | Shown on |
| - | - |
| `motor.svg` | every Motor block |
| `light.svg` | the light block |
| `sound.svg` | the robot's note block (hidden from the palette) |
| `distance.svg` | the distance sensor blocks |
| `tilt.svg` | the tilt sensor blocks |
| `on.svg`, `off.svg` | turn the motor on, turn the motor off |
| `power.svg` | set motor power (a level from 0 to 9) |
| `direction.svg` | set motor direction |
| `measure.svg` | the ↔ on the distance reporter |
| `angle.svg` | the angle on the tilt angle reporter |
| `stopwatch.svg` | "for N seconds", wait, broadcast and wait, wait until |
| `loop.svg` | repeat, forever, repeat until |
| `forever.svg` | the ∞ on forever |
| `if.svg` | if, if-else (34 wide) |
| `stop-sign.svg` | stop |
| `speaking-head.svg` | broadcast, broadcast and wait |
| `listening-ear.svg` | when I receive |

A new file is not shown anywhere until code uses it: in `packages/scratch-gui/src/lib/icon-blocks.js` for
Scratch blocks, or `packages/scratch-vm/src/extensions/scratch3_wedo2/icons.js` for robot blocks.

## Changing which blocks appear

Each category in `blocks.json` is a list of block names, top to bottom:

- **Hide a block:** delete its line.
- **Move a block:** move its line.
- **Add a gap** between groups of blocks: add a line `"---"`.
- **Show a block again:** add its name back. For Events, Output, Control and Operators, the names this
  editor knows are the ones in the list now, plus `looks_switchbackdroptoandwait` and the text blocks
  `operator_join`, `operator_letter_of`, `operator_length` and `operator_contains`. Any other name is skipped, with
  a warning in the browser console.
- `output` holds the robot's light, the sound blocks and the backdrop blocks. They work on the stage, which is all
  this editor edits: its pictures are backdrops. Sprite-only blocks (say, show, hide, size, motion) can't be used
  there.
- The robot's blocks (names starting with `wedo2_`) can be hidden or moved between `motor`, `sensors` and `output`.
  A new robot block needs code first.
- `variables` lists which variable and list blocks may appear. Their order and gaps are fixed by Scratch.
- `hiddenCategories` lists the Scratch categories this editor leaves out.

Keep the commas: every line in a list ends with one except the last.

## Choosing the sound library's categories

`libraries.json` lists the tags of Scratch's sound library to offer, such as `"animals"`. Only sounds with one of
them appear, with a filter button for each. The tags Scratch's library uses are `animals`, `effects`, `loops`,
`notes`, `percussion`, `space`, `sports`, `voice` and `wacky`.

## Adding a backdrop

1. Save the picture as a JPEG of **480 × 360** pixels (or 960 × 720 for a sharper one) in `backdrops/`. Keep it
   small: under about 100 KB.
2. Add an entry to `backdrops/backdrops.json` with the file name, the name shown in the library, its tags (for the
   library's filter buttons, such as `"space"`), and where the picture came from: its source, credit and licence.
   Only use pictures whose licence allows this, such as NASA's.

To remove a backdrop, delete its file and its entry. Projects that already use it keep their own copy.

## Files made from these

`npm run yct:generate` (also run by `npm start` and every build) writes:

- the pictures into `packages/scratch-gui/src/lib/yct-icons.js` and
  `packages/scratch-vm/src/extensions/scratch3_wedo2/yct-icons.js`;
- the backdrop list into `packages/scratch-gui/src/lib/yct-backdrops.js`, and copies the backdrops into
  `packages/scratch-gui/static/yct-backdrops/` (not committed).

Don't edit those by hand. Commit the three `.js` files along with your changes; a test fails if they are out of date.
