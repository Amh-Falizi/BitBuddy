# BitBuddy improvement plan

Phases are built one at a time, each tested before the next.

## Phase 1: Protect people's work
- [x] Autosave unsaved edits to a draft and restore it on reopening. Saved buddies change only when you press Update.
- [x] Back up every saved buddy to one file. Restoring never overwrites an existing buddy.
- [x] Store pixel frames compactly. Old saves must still open.

Done when: a reload loses nothing, a backup restores into an empty browser, and frames take much less space.

## Phase 2: A terminal buddy that lasts
- [x] Keep terminal progress in a file so it survives closing PowerShell.
- [x] Optional install and uninstall commands for the PowerShell profile. Existing profile content is left alone.
- [x] Energy recovers over time, without counting the same rest twice when progress is imported.
- [x] One progress code covers all sessions.

Done when: closing and reopening PowerShell brings back the same buddy and stats, and uninstall leaves the profile as it was.

## Phase 3: Smarter reactions
- [x] React to git commits, passing and failing tests, and returning after a break.
- [x] Preview and edit these reactions like the current four.

Done when: each trigger works in a real session without noticeably slowing the prompt.

## Phase 4: Picture export
- [x] PNG of the current pose.
- [x] Animated GIF of the current loop, with a choice of size.

Done when: exported files open correctly outside BitBuddy.

## Phase 5: More reasons to level up
- [x] Achievements, such as a first commit or a 10-command streak (needs phase 3).
- [x] More unlocks between levels 2 and 20.
- [x] Split the source into separate files that build one page, before adding evolution art.
- [x] Evolutions for all 18 buddies at levels 6 and 14, in pixel and ASCII, with a choice to keep an earlier look.

Done when: there is something new to earn at least every few levels.

## Phase 6: A bigger roster (18 to 30 buddies)
Added in two batches of six, because the picker shows six per page.

### Step 1: Make room safely
- [x] Reserve number 18 for custom drawings for good, and number new buddies from 19. Saves keep the same format, so nothing needs converting.
- [x] Keep opening old saves, drafts, backups and shared files.
- [x] Keep each new buddy's details together in one place, so adding one does not mean editing several lists.
- [x] Add a family filter to the picker.

Done when: a drawing saved today still opens as a drawing after a test buddy is added.

### Step 2: First batch
- [x] All six are drawn, tested and in the app.
- [x] Evolved buddies stand out from the art behind them.

| Buddy | Family | Signature move | Stage 2 | Stage 3 |
|---|---|---|---|---|
| Rubber Duck | Tech | Squeak and bob | Debugging goggles | Golden duck on a wave |
| Owl | Animals | Head turn | Feather tufts and a book | Star-map wings |
| Turtle | Ocean | Tucks into its shell | Mossy shell | Island on its back |
| Unicorn | Fantasy | Horn glow | Braided mane | Rainbow mane and wings |
| Pumpkin | Spooky | Candle flicker | Vines and leaves | Haunted lantern crown |
| Boba Tea | Food | Bouncing pearls | Fruit and foam | Parasol and glowing pearls |

### Step 3: Second batch
- [x] All six are drawn, tested and in the app.
- [x] Every evolved look was checked up close, and the ones that still blended in were redrawn.

| Buddy | Family | Signature move | Stage 2 | Stage 3 |
|---|---|---|---|---|
| Capybara | Animals | Balances an orange | Hot spring towel | Steaming spring and lanterns |
| Phoenix | Fantasy | Flame burst | Longer tail feathers | Blazing wings |
| Retro Computer | Tech | Types on screen | Floppy disks and cables | Glowing hologram |
| Astronaut | Space | Floats | Jetpack | Orbiting planets |
| Sunflower | Nature | Follows the sun | Second bloom | Sunburst petals |
| Sushi | Food | Soy sauce dip | Roe topping | Wooden boat |

### Every new buddy needs
- Pixel body, six faces and a signature move.
- ASCII head, six faces and body, plus the small terminal version.
- Two evolved looks in both styles.
- Placement checks for every accessory, in every motion.

Order: step 1, then samples of two buddies to agree on the look, then the rest of batch one, then batch two.

Done when: all 30 pass the same checks as the first 18, and old saves and files still open correctly.

## Phase 7: Bash and Zsh
- [x] Bring the finished terminal buddy to Bash and Zsh. Last, so the features are only ported once.
- [x] Checked in Bash 5.3, Bash 3.2 (the version on Macs) and Zsh 5.9, all on Linux.
- [ ] Try it on a real Mac.

Done when: it works in Bash and Zsh with the same progress codes.
