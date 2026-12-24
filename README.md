# BitBuddy

A terminal pet builder. Open `BitBuddy.html` in a browser to use it.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![PowerShell](https://img.shields.io/badge/PowerShell-5391FE?style=flat-square)
![Bash](https://img.shields.io/badge/Bash-4EAA25?style=flat-square)
![Zsh](https://img.shields.io/badge/Zsh-000000?style=flat-square)

## Making changes

Edit the files in `src/`, not `BitBuddy.html`. Then rebuild the page (this needs Node.js, and nothing else):

    node build.js

`node build.js --check` tells you whether the page matches the source without changing it.

## What is where

| Path | What it holds |
|---|---|
| `src/page.html` | Page layout, windows and buttons |
| `src/styles.css` | Colors and layout |
| `src/start-theme.js` | Sets light or dark mode before the page appears |
| `src/art/` | Buddies, faces, items, evolved looks, pixel drawing and ASCII drawing |
| `src/app/` | Drawing studio, care and achievements, editor, saves, sharing, pictures and export |
| `src/terminal/` | The PowerShell companion, the Bash and Zsh companion, and the animation scripts |

`src/terminal/companion.template.ps1` is a template, not a script to run. The page fills in each `${...}`.
Avoid backslashes and backticks in it, because it ends up inside a JavaScript string.

`src/terminal/companion.template.sh` is the same companion for Bash and Zsh. The page fills in each `@NAME@`, and backslashes
and backticks are fine there. Keep it working in Bash 3.2, the version on Macs: no associative arrays, `mapfile` or `${name,,}`.
Both companions read and write the same progress files, so change the format in both or in neither.

The scripts share one scope and load in the order listed at the top of `build.js`. Add new script files to that list.

## Adding a buddy

Each new buddy is one file in `src/art/pets/`. Add it to the end of the pets in `build.js`, after `art/pets.js`.
Never reorder or remove buddies once they are released: their position is the number stored in people's saves.

## License

Copyright (c) 2026 Amh-Falizi. BitBuddy is free for personal and other noncommercial use under the
[PolyForm Strict License 1.0.0](LICENSE.md). You may not sell it, change it or share copies without permission.

**You can share your buddies.** Buddy files, pictures, GIFs and exported terminal scripts may be passed on freely for
noncommercial use. This does not include the BitBuddy app itself. The exact wording is at the top of the license.
