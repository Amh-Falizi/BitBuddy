# Contributing to BitBuddy

Thanks for helping! New buddies, voice lines, fixes and ideas are all welcome.

- **Found a bug or have an idea?** [Open an issue](https://github.com/Amh-Falizi/BitBuddy/issues). For a terminal problem, say which shell, terminal app and system you use.
- **Small fix?** Send a pull request.
- **Something bigger, such as a new buddy or feature?** Open an issue first, so you don't draw something that is already on its way.
- **Security problem?** Please report it privately. See [SECURITY.md](SECURITY.md).

## Making changes

You need [Node.js](https://nodejs.org) and nothing else.

1. Fork the repository and make a branch.
2. Edit the files in `src/`, not `BitBuddy.html`.
3. Rebuild the page with `node build.js`, then open `BitBuddy.html` to try it.
4. Run the quick checks with `node --test tests/quick.test.js`.
5. Open a pull request with both your source changes and the rebuilt `BitBuddy.html`. Add a picture if something looks different.

`node build.js --check` tells you whether the page matches the source without changing it.

## Adding a buddy

1. Make one new file in `src/art/pets/`. An existing buddy such as `sushi.js` is a good one to copy. It needs a pixel body, six faces (four more are made from them), a signature move, two evolved looks, an ASCII version and the small terminal version. A short scene of its own in `src/art/specials.js` is a nice extra.
2. Add the file to the end of the pets in `build.js`. Never reorder or remove released buddies: their position is the number stored in people's saves.
3. Give it something of its own to say in `src/terminal/lines.js`: at least three lines for a success and one for an error.
4. Add its name to the end of the `released` list in `tests/quick.test.js`.
5. Look at it in every motion, with a few hats, capes and other accessories, and in all three stages.

Please draw your own art. Don't copy characters that belong to someone else.

## Writing lines

The lines for each personality are in `src/terminal/lines.js` too. Use plain letters, at most 40 characters, and never the same line twice. The quick checks look for all of this.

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

## License

BitBuddy uses the [MIT License](LICENSE.md). By sending a change, you agree that it can be shared under the same license.
