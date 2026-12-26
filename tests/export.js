// Exports sample buddies for the terminal tests:  node tests/export.js <folder>
const fs = require('fs')
const path = require('path')
const { loadApp } = require('./app.js')

const folder = process.argv[2]
if (!folder) throw Error('Name a folder for the exported buddies.')
fs.mkdirSync(folder, { recursive: true })
const app = loadApp()
app("stats.id='11111111-2222-3333-4444-555555555555';stats.energy=70;stats.happiness=60;stats.updated=Date.now();terminalSize='medium'")
function save(name, pet, { ascii = false, xp = 0, nickname = 'Mochi' } = {}) {
  app(`state=[${pet},0,0,natural[${pet}]];asciiMode=${ascii};stats.xp=${xp};nickname.value=${JSON.stringify(nickname)}`)
  fs.writeFileSync(path.join(folder, name + '.sh'), app('shellCompanion()'))
  fs.writeFileSync(path.join(folder, name + '.ps1'), app('companionScript()'))
}
save('cat', 0)
save('phoenix', 26, { xp: 1400 })
save('ascii', 0, { ascii: true })
// A name full of characters that shells treat as commands.
save('name', 4, { nickname: `$(touch BAD)\`'"\\;&` })
for (const pet of app('petNumbers()')) save('all-' + pet, pet, { xp: pet % 3 * 700 })
fs.writeFileSync(path.join(folder, 'lines.json'), app('state=[0,0,0,0];JSON.stringify(voiceLines())'))
fs.writeFileSync(path.join(folder, 'animation.sh'), app('shellAnimation()'))
fs.writeFileSync(path.join(folder, 'animation.ps1'), app('script()'))
