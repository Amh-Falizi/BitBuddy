# BitBuddy

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![PowerShell](https://img.shields.io/badge/PowerShell-5391FE?style=flat-square)
![Bash](https://img.shields.io/badge/Bash-4EAA25?style=flat-square)
![Zsh](https://img.shields.io/badge/Zsh-000000?style=flat-square)


**A zero-dependency pixel pet studio that lives in your terminal.**  
Design, evolve, or draw your own companion in the browser, then export it straight into **PowerShell**, **Bash**, or **Zsh**—permanently, with nothing to install.

👉 **[Try BitBuddy Live](https://amh-falizi.github.io/BitBuddy/)** · Or download [`BitBuddy.html`](BitBuddy.html) and open it locally in any browser.

<p align="center">
  <img width="808" alt="Mochi the cat reacting in a Bash terminal as a test fails, gets fixed, passes and is committed" src="pictures/terminal-demo.gif" />
</p>

## Why BitBuddy?

* **No setup or runtime bloat:** Exports a plain, readable shell script for **PowerShell**, **Bash** (including macOS Bash 3.2), and **Zsh**. No `npm`, Python, background daemon, or account required.
* **Reacts to your real workflow:** Your buddy sits at the right edge of the terminal, talks in a speech bubble (small, medium or large), and responds to command success/errors, slow commands, streaks, `git commit`s, test runs, and returning after time away. What it says depends on its personality and species, with over 300 lines between them.
* **Full creative studio:** Pick from **30 built-in species** (or draw your own in Pixel or ASCII mode), customize colors, personalities, hats, capes, and accessories, and animate frames.
* **Evolutions & two-way care:** Feed, pet, and play with your buddy in the terminal, sync XP back into the browser app, and unlock **Stage 2 (Lv 6)** and **Stage 3 (Lv 14)** evolutions.
* **GIF & picture export:** Save transparent, light, or dark animated GIFs and snapshots of your buddy.

<p align="center">Design your own, in pixel or ASCII:</p>

<p align="center">
  <img width="216" height="168" alt="A pixel dog in a party hat" src="https://github.com/user-attachments/assets/0f7cbc0c-43fa-47ef-bca8-01b193c4ea78" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img width="216" height="168" alt="An ASCII coffee cup" src="https://github.com/user-attachments/assets/cd3c44cd-a2c6-4d2f-963e-2659659bdd61" />
</p>

---

## Quick Start

1. Open **[BitBuddy](https://amh-falizi.github.io/BitBuddy/)** (or open `BitBuddy.html` locally).
2. Customize a buddy—or draw and animate your own.
3. Click **Export buddy** (or **Copy PowerShell companion** / **Bash & Zsh**) and follow **How to run** to add it to your shell profile.
4. *(Optional)* Use **Import XP** in the web app later to sync terminal care and command progress into your buddy's level and evolutions.

> **Privacy & storage:** Everything runs locally in your browser and shell. Saved buddies live in your browser's local storage (use **Back up all** / **Import buddy** to move them between `BitBuddy.html` and the web URL), and terminal progress stays in a local progress file on your machine.

---

## Making changes

Edit the files in `src/`, not `BitBuddy.html`. Then rebuild the page (this needs Node.js, and nothing else):

```sh
node build.js
```

`node build.js --check` tells you whether the page matches the source without changing it.

## What is where

| Path | What it holds |
| --- | --- |
| `src/page.html` | Page layout, windows and buttons |
| `src/styles.css` | Colors and layout |
| `src/start-theme.js` | Sets light or dark mode before the page appears |
| `src/art/` | Buddies, faces, items, evolved looks, pixel drawing and ASCII drawing |
| `src/app/` | Drawing studio, care and achievements, editor, saves, sharing, pictures, export and closing pop-ups |
| `src/terminal/` | The PowerShell companion, the Bash and Zsh companion, and the animation scripts |
| `tests/` | Quick checks and real terminal sessions |

`src/terminal/companion.template.ps1` is a template, not a script to run. The page fills in each `${...}`. Avoid backslashes and backticks in it, because it ends up inside a JavaScript string.

`src/terminal/companion.template.sh` is the same companion for Bash and Zsh. The page fills in each `@NAME@`, and backslashes and backticks are fine there. Keep it working in Bash 3.2, the version on Macs: no associative arrays, `mapfile` or `${name,,}`. Both companions read and write the same progress files, so change the format in both or in neither.

The scripts share one scope and load in the order listed at the top of `build.js`. Add new script files to that list.

## Tests

GitHub runs every test on Linux, Mac and Windows for each pull request. The site is published only after the Linux and Windows tests pass again on `main`. To run them yourself:

```sh
# Quick checks, with only Node.js
node --test tests/quick.test.js

# Real terminal sessions, in temporary home folders
node tests/export.js buddies
python3 tests/shell.py buddies /bin/bash
python3 tests/shell.py buddies /bin/zsh
powershell -NoProfile -File tests/powershell.ps1 buddies
```

The Bash and Zsh tests need Linux, a Mac or WSL. Add test names at the end to run only those, such as `reactions`.

## Adding a buddy

Each new buddy is one file in `src/art/pets/`. Add it to the end of the pets in `build.js`, after `art/pets.js`. Never reorder or remove buddies once they are released: their position is the number stored in people's saves.

Give the buddy something of its own to say in `src/terminal/lines.js`: three lines for a success and one for an error. The lines for each personality are in the same file.

## License

Copyright (c) 2026 Amh-Falizi. BitBuddy is free for personal and other noncommercial use under the [PolyForm Strict License 1.0.0](LICENSE.md). You may not sell it, change it or share copies without permission.

**You can share your buddies.** Buddy files, pictures, GIFs and exported terminal scripts may be passed on freely for noncommercial use. This does not include the BitBuddy app itself. The exact wording is at the top of the license.
