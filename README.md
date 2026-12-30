# BitBuddy

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![PowerShell](https://img.shields.io/badge/PowerShell-5391FE?style=flat-square)
![Bash](https://img.shields.io/badge/Bash-4EAA25?style=flat-square)
![Zsh](https://img.shields.io/badge/Zsh-000000?style=flat-square)


**A zero-dependency pixel pet studio that lives in your terminal.**  
Design, evolve, or draw your own companion in the browser, then export it straight into **PowerShell**, **Bash**, or **Zsh**. There is nothing extra to install, and one command [removes it](#removing-it).

👉 **[Try BitBuddy Live](https://amh-falizi.github.io/BitBuddy/)** · Or download [`BitBuddy.html`](BitBuddy.html) and open it locally in any browser.

<p align="center">
  <img width="808" alt="Mochi the cat in a Bash terminal: it cries when a test fails, jumps when the test passes, cheers a commit and enjoys being petted" src="pictures/terminal-demo.gif" />
</p>

## Why BitBuddy?

* **No setup or runtime bloat:** Exports a plain, readable shell script for **PowerShell**, **Bash** (including macOS Bash 3.2), and **Zsh**. No `npm`, Python, background daemon, or account required.
* **Reacts to your real workflow:** Your buddy sits at the right edge of the terminal, talks in a speech bubble (small, medium or large), and responds to command success/errors, slow commands, streaks, `git commit`s, test runs, and returning after time away. What it says depends on its personality and species, with over 300 lines between them. There is only ever one: the old buddy goes when you enter the next command. (macOS Bash 3.2 cannot do that, so there each command keeps its own.)
* **Full creative studio:** Pick from **30 built-in species** (or draw your own in Pixel or ASCII mode), customize colors, personalities, hats, capes, and accessories, and animate frames.
* **Alive on the page:** Click your buddy to poke it or hold to pet it. Left alone, it makes random moves that fit its personality, sometimes plays a special scene of its own, and falls asleep after a minute.
* **Evolutions & two-way care:** Feed, pet, and play with your buddy in the terminal, sync XP back into the browser app, and unlock **Stage 2 (Lv 6)** and **Stage 3 (Lv 14)** evolutions.
* **GIF & picture export:** Save transparent, light, or dark animated GIFs and snapshots of your buddy.

<p align="center">Every buddy has its own special scene on the page:</p>

<p align="center">
  <img width="648" alt="Six pixel buddies playing their scenes: a cat chases yarn, a frog catches a fly, a ghost vanishes, a dragon toasts a marshmallow, an octopus juggles and an axolotl blows bubbles" src="pictures/special-scenes.gif" />
</p>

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

### Removing it

| Terminal | Remove your buddy | Then delete its saved progress too (optional) |
| --- | --- | --- |
| PowerShell | `Uninstall-BitBuddy` | `Remove-Item "$HOME/.bitbuddy" -Recurse` |
| Bash and Zsh | `buddy uninstall` | `rm -r ~/.bitbuddy` |

Installing adds one small marked block to your shell's startup file. Uninstalling takes out that block and leaves the rest of the file as it was. Your buddy stays in windows that are already open until you close them, so delete the progress from a new window after closing the others. Deleting it also removes any XP you have not imported.

If you only want a break, `Stop-BitBuddy` or `buddy stop` stops your buddy in the current window.

---

## Contributing

New buddies, voice lines and fixes are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to build the page, add a buddy and run the tests. Found a security problem? Please report it privately, as described in [SECURITY.md](SECURITY.md).

## License

Copyright (c) 2026 Amh-Falizi. BitBuddy is open source under the [MIT License](LICENSE.md). You may use, change, share and sell it, including at work, as long as you keep the copyright and license notice.

The same goes for the buddies you export. Share them freely, and leave the credit line at the top of the scripts.
