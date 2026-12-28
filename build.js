// Joins the files in src/ into one BitBuddy.html.
//   node build.js          build the page
//   node build.js --check  only report whether BitBuddy.html is up to date
const fs = require('fs')
const path = require('path')
const vm = require('vm')

// The scripts share one scope and run in this order, so the order matters.
const scripts = [
  'app/setup.js',
  'art/items.js',
  'art/faces.js',
  'art/drawing.js',
  'art/evolutions.js',
  'art/ascii.js',
  'art/pets.js',
  // Buddies added later. Only add to the end: the order sets the numbers used in saves.
  'art/pets/rubber-duck.js',
  'art/pets/owl.js',
  'art/pets/turtle.js',
  'art/pets/unicorn.js',
  'art/pets/pumpkin.js',
  'art/pets/boba-tea.js',
  'art/pets/capybara.js',
  'art/pets/phoenix.js',
  'art/pets/retro-computer.js',
  'art/pets/astronaut.js',
  'art/pets/sunflower.js',
  'art/pets/sushi.js',
  'art/specials.js',
  'app/studio.js',
  'app/care.js',
  'app/idle.js',
  'app/editor.js',
  'app/poke.js',
  'app/saves.js',
  'app/sharing.js',
  'app/playback.js',
  'terminal/animation.js',
  'terminal/small.js',
  'terminal/lines.js',
  'terminal/companion.js',
  'terminal/shell.js',
  'app/pictures.js',
  'app/export.js',
  'app/dialogs.js'
]
const output = path.join(__dirname, 'BitBuddy.html')

function read(name) {
  return fs.readFileSync(path.join(__dirname, 'src', name), 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '')
}
// {{file}} on a page or script is replaced by that file's contents. Shell scripts become JavaScript strings.
function include(text) {
  return text.replace(/\{\{([\w./-]+\.(?:css|js|ps1|sh))\}\}/g, (_, name) =>
    name.endsWith('.sh') ? JSON.stringify(read(name) + '\n').replaceAll('</', '<\\/') : read(name))
}

const code = include(scripts.map(read).join('\n'))
new vm.Script(code, { filename: 'BitBuddy scripts' }) // stop on a syntax error
const page = include(read('page.html')).replace('{{scripts}}', () => code) + '\n'

if (process.argv.includes('--check')) {
  const current = fs.existsSync(output) && fs.readFileSync(output, 'utf8') === page
  console.log(current ? 'BitBuddy.html is up to date.' : 'BitBuddy.html is out of date. Run: node build.js')
  process.exitCode = current ? 0 : 1
} else {
  fs.writeFileSync(output, page)
  console.log('Built BitBuddy.html (' + Math.round(page.length / 1024) + ' KB)')
}
