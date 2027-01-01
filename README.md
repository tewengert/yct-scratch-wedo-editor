# You Can Tech WeDo 2.0 Editor

This is a modified Scratch editor for the **LEGO WeDo 2.0** robot, made by
[YouCanTech](https://www.youcantech.org) for young learners.

## Features

- **Motor and Sensors categories:** the WeDo 2.0 motor and sensor blocks are in two simple groups.
- **Output category:** the robot's light, sounds and backdrops are together in one category. The light goes back to
  the blue it shows on connect when the program stops, so you can still see the robot is connected.
- **Pictures and Sounds:** kids pick backdrops (including Mars) and sounds in the Pictures and Sounds tabs, then use
  them with the Output blocks. A small stage shows the backdrop.
- **Picture blocks:** most blocks show icons instead of words.
- **Readings below the stage:** live distance and tilt readings while the robot is connected, and the value of every
  variable.
- **Connect Robot button:** one big button in the menu bar connects the robot and shows its name once connected.
- **Fits small tablets:** the editor fits screens down to 960 px wide without scrolling. Below 1024 px the stage
  stays small.
- **No Scratch Link needed:** the robot connects over Bluetooth right in the browser (Chrome or Edge).

## Where things live

The block pictures, the lists of which blocks appear, the sound library's categories and this editor's own backdrops
are in [`yct/`](yct/README.md) at the top of the repository, so they can be changed without touching code.

The editor is split across two packages: `packages/scratch-gui` (what you see) and `packages/scratch-vm` (what runs
the blocks and talks to the robot).

| What | File |
| - | - |
| Bluetooth connection in the browser | `scratch-gui/src/lib/web-bluetooth-link-socket.js` |
| Turning that connection on at startup, auto-loading WeDo 2.0 | `scratch-gui/src/lib/vm-manager-hoc.jsx` |
| Connect Robot button | `scratch-gui/src/containers/robot-connect-button.jsx`, `scratch-gui/src/components/robot-connect-button/` |
| Connection window and its error messages | `scratch-gui/src/containers/connection-modal.jsx`, `scratch-gui/src/components/connection-modal/` |
| Motor and Sensors categories, and moving the light block to Output | `scratch-gui/src/lib/split-wedo2-category.js` |
| Output's colour (sound blocks take the Looks purple) | `scratch-gui/src/lib/settings/color-mode/index.js` |
| Block pictures; which blocks and categories are shown | `yct/icons/`, `yct/blocks.json` (see [yct/README.md](yct/README.md)) |
| Building the palette from `yct/blocks.json` | `scratch-gui/src/lib/make-toolbox-xml.js` |
| Which picture each flag, broadcast, wait, repeat, if and stop block shows | `scratch-gui/src/lib/icon-blocks.js` |
| WeDo 2.0 blocks (and setting the light back to blue when the program stops), and which picture each shows | `scratch-vm/src/extensions/scratch3_wedo2/index.js`, `scratch-vm/src/extensions/scratch3_wedo2/icons.js` |
| Bluetooth discovery and connection timeout | `scratch-vm/src/io/ble.js` |
| About window (licence, source link for the running version, credits) | `scratch-gui/src/components/about-modal/`, `scratch-gui/src/lib/source-info.js`, `scratch-gui/webpack.config.js` |
| Menu bar (logo, green flag, Connect Robot) | `scratch-gui/src/components/menu-bar/menu-bar.jsx` |
| Sensor readings and variable values below the stage | `scratch-gui/src/containers/readings-panel.jsx`, `scratch-gui/src/components/readings-panel/` |
| Editor layout (Code, Pictures and Sounds tabs, small stage, no sprite pane) | `scratch-gui/src/components/gui/gui.jsx` |
| Editing the stage: code, backdrops and sounds belong to it; old projects' sprite code moves onto it | `scratch-gui/src/lib/edit-stage.js` |
| Default project (only the stage, no cat) | `scratch-gui/src/lib/default-project/` |
| Sound and backdrop libraries, trimmed and with the Mars backdrops | `scratch-gui/src/lib/libraries/yct-libraries.js` |
| Serving the Mars backdrops with the editor | `scratch-gui/src/lib/legacy-storage.ts` |
| No recording of sounds | `scratch-gui/src/containers/sound-tab.jsx` |

Messages written for this editor use ids that start with `yct.`, so Scratch's own translations don't replace them.

## Credits and license

This editor is built on [scratch-editor](https://github.com/scratchfoundation/scratch-editor) by the
[Scratch Foundation](https://www.scratchfoundation.org). Thank you to the Scratch Team and its open-source
contributors.

The Mars backdrops are made from NASA's "Global Color Views of Mars" (PIA00407), courtesy NASA/JPL/USGS. Each
backdrop's source and licence are listed in [`yct/backdrops/backdrops.json`](yct/backdrops/backdrops.json).

Like the original, this code is licensed under the [GNU Affero General Public License v3.0](LICENSE). If you run a
modified version for others to use, the AGPL requires you to make its source code available to them.

This project is not affiliated with, sponsored by, or endorsed by the Scratch Foundation or the LEGO Group. Scratch is
a trademark of the Scratch Foundation (see [TRADEMARK](TRADEMARK)). LEGO and WeDo are trademarks of the LEGO Group.
