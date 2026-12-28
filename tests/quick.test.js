// Quick checks that need only Node.js:  node --test tests/quick.test.js
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('path')
const { execFileSync } = require('child_process')
const { loadApp, personalities } = require('./app.js')

// Released buddies, by the number stored in people's saves. Only ever add to the end.
const released = ['Cat', 'Bunny', 'Frog', 'Bear', 'Ghost', 'Penguin', 'Dragon', 'Slime', 'Robot', 'Mushroom', 'Octopus',
  'Bat', 'Coffee Cup', 'Fox', 'Dog', 'Axolotl', 'Cactus', 'Jellyfish', 'Custom drawing', 'Rubber Duck', 'Owl', 'Turtle',
  'Unicorn', 'Pumpkin', 'Boba Tea', 'Capybara', 'Phoenix', 'Retro Computer', 'Astronaut', 'Sunflower', 'Sushi']
// Values from the page belong to another context, so compare them as plain data.
const plain = value => JSON.parse(JSON.stringify(value))

test('BitBuddy.html matches the source files', () => {
  execFileSync(process.execPath, [path.join(__dirname, '..', 'build.js'), '--check'])
})

test('released buddies keep their numbers', () => {
  assert.deepEqual(plain(loadApp()('parts[0]')).slice(0, released.length), released)
})

test('every personality and species has lines that fit a bubble', () => {
  const app = loadApp()
  const responses = plain(app('responses')), species = plain(app('speciesLines')), traits = plain(app('traits'))
  assert.deepEqual(Object.keys(responses), personalities)
  for (const [name, groups] of Object.entries(responses)) {
    assert.equal(groups.length, 8, name)
    for (const lines of groups) assert.ok(lines.length >= 4, name + ' needs at least four lines for each reaction')
  }
  const names = plain(app('petNumbers().map(i=>parts[0][i])'))
  assert.deepEqual(Object.keys(species).sort(), names.sort())
  for (const [name, [wins, errors]] of Object.entries(species)) assert.ok(wins.length >= 3 && errors.length >= 1, name)
  const said = [...Object.values(responses).flat(2), ...Object.values(species).flat(2)]
  for (const line of [...said, ...traits.flatMap(trait => trait.lines)]) assert.match(line, /^[ -~]{1,40}$/)
  assert.equal(new Set(said).size, said.length, 'a line is used twice')
})

test('every buddy exports in every size, style and stage', () => {
  const app = loadApp()
  for (const pet of plain(app('petNumbers()'))) {
    for (const xp of [0, 600, 1400]) {
      for (const ascii of [false, true]) {
        const heights = []
        // Letters have no large size.
        for (const size of ascii ? ['small', 'medium'] : ['small', 'medium', 'large']) {
          app(`state=[${pet},0,0,natural[${pet}]];stats.xp=${xp};asciiMode=${ascii};terminalSize='${size}'`)
          const name = `${released[pet] ?? pet}, ${xp} XP, ${ascii ? 'ASCII' : 'pixel'}, ${size}`
          const shell = app('shellCompanion()'), power = app('companionScript()')
          assert.doesNotMatch(shell, /@[A-Z]+@|undefined|\bNaN\b/, name)
          assert.doesNotMatch(power.replace(/'[A-Za-z0-9+/=]{12,}'/g, ''), /\$\{(?!function:)[a-z]+[(.]|undefined|\bNaN\b/, name)
          const list = key => shell.match(new RegExp('^BITBUDDY_' + key + '=\\((.*)\\)', 'm'))[1].split(' ').map(Number)
          const rows = list('ROWS')
          assert.equal(list('TRACKS').length, 9, name)
          assert.ok(rows.every(value => value > 0 && value <= 21), name)
          assert.ok(list('WIDTH').every(value => value > 0 && value <= 54), name)
          heights.push(rows[0])
        }
        assert.ok(heights[0] <= 5, `${released[pet]} is ${heights[0]} lines tall in Small`)
        if (!ascii) assert.ok(heights[0] < heights[1] && heights[1] < heights[2], `${released[pet]} sizes: ${heights}`)
      }
    }
  }
})

test('every buddy has ten different faces', () => {
  const app = loadApp()
  assert.deepEqual(plain(app('parts[1]')), ['Happy', 'Sleepy', 'Curious', 'Joyful', 'Cool', 'Surprised', 'In love', 'Crying', 'Dizzy', 'Starry'])
  for (const pet of plain(app('petNumbers()'))) {
    const faces = plain(app(`asciiFaces[parts[0][${pet}]]`))
    assert.equal(new Set(faces).size, 10, released[pet])
    assert.ok(faces.every(face => face.length === 7), released[pet])
    for (const size of ['small', 'medium', 'large']) {
      const looks = plain(app(`terminalSize='${size}';asciiMode=false;parts[1].map((_,face)=>{state=[${pet},face,0,natural[${pet}]];return promptFrames([reactionFrame(0,currentPose(),terminalMode())]).frames[0]})`))
      assert.equal(new Set(looks.slice(5)).size, 5, `${released[pet]}, ${size}`)
    }
  }
})

test('every buddy moves for every reaction and ends in place', () => {
  const app = loadApp()
  for (const ascii of [false, true]) {
    for (const pet of plain(app('petNumbers()'))) {
      app(`state=[${pet},0,0,natural[${pet}]];asciiMode=${ascii};terminalSize='small'`)
      const tracks = plain(app('promptLoops().slice(1).map(loop=>{const {frames,moves}=promptFrames(loop);return {frames,moves}})'))
      tracks.forEach(({ frames, moves }, i) => {
        const steps = new Set(frames.map((frame, k) => frame + moves[k]))
        assert.ok(steps.size > 1, `${released[pet]}, ascii ${ascii}, reaction ${i} stands still`)
        assert.deepEqual(moves.at(-1), [0, 0])
      })
    }
  }
})

test('shell variables next to special characters have braces', () => {
  // Bash on a Mac reads the first byte of a character such as ╭ as part of the name before it.
  const app = loadApp()
  for (const script of [app('shellCompanion()'), app('shellAnimation()')]) assert.doesNotMatch(script, /\$\w+[^\x00-\x7f]/)
})

test('exported scripts carry the license notice', () => {
  const app = loadApp()
  for (const script of ['shellCompanion()', 'shellAnimation()', 'companionScript()', 'script()']) {
    assert.match(app(script).slice(0, 300), /# Made with BitBuddy\. Copyright .* MIT License: https:/, script)
  }
})

test('every hat fits the small size', () => {
  const app = loadApp()
  app("terminalSize='small';stats.xp=100000")
  for (let hat = 0; hat < app('wardrobe.Headwear.length'); hat++) {
    app(`state=[0,0,${hat},0]`)
    assert.ok(app('promptFrames(promptLoops()[0]).rows') <= 6, 'hat ' + hat)
  }
})

test('a shared buddy file opens as the same buddy', () => {
  const app = loadApp()
  app("state=[20,3,1,6];asciiMode=true;terminalSize='large';stats={...stats,xp:640,energy:41,happiness:77};nickname.value='Zoë 🐸'")
  const file = app('buddyFile({...JSON.parse(snapshot()),stats}).text')
  const { buddy } = JSON.parse(file)
  const opened = plain(app('readBuddyFile(' + JSON.stringify(file) + ')'))
  for (const key of ['name', 'personality', 'parts', 'ascii', 'motion', 'speed', 'look', 'size', 'outfit', 'dyes', 'loops'])
    assert.deepEqual(opened[key], buddy[key], key)
  assert.deepEqual([opened.stats.xp, opened.stats.energy, opened.stats.happiness], [640, 41, 77])
  assert.equal(buddy.stats.id, undefined, 'the private id must not be shared')
})

test('older buddy files without a size open as small', () => {
  const app = loadApp()
  const file = JSON.parse(app('buddyFile({...JSON.parse(snapshot()),stats}).text'))
  delete file.buddy.size
  assert.equal(app('readBuddyFile(' + JSON.stringify(JSON.stringify(file)) + ').size'), 'small')
})

test('damaged buddy files are refused', () => {
  const app = loadApp()
  const good = app('buddyFile({...JSON.parse(snapshot()),stats}).text')
  const damage = {
    'not JSON': () => 'hello',
    'another format': file => { file.format = 'Other' },
    'a newer version': file => { file.version = 2 },
    'an unknown buddy': file => { file.buddy.parts[0] = 999 },
    'an unknown personality': file => { file.buddy.personality = 'Evil' },
    'a control character in the name': file => { file.buddy.name = 'a\u001b[31m' },
    'negative XP': file => { file.buddy.stats.xp = -1 },
    'a locked hat': file => { file.buddy.parts[2] = 13; file.buddy.stats.xp = 0 },
    'a bad color': file => { file.buddy.dyes = { Sprout: 'red' } }
  }
  for (const [name, change] of Object.entries(damage)) {
    const file = JSON.parse(good)
    const text = change(file) ?? JSON.stringify(file)
    assert.throws(() => app('readBuddyFile(' + JSON.stringify(text) + ')'), name)
  }
})

test('terminal progress imports once', () => {
  const app = loadApp()
  const id = '11111111-2222-3333-4444-555555555555', now = Date.now()
  app(`stats={...stats,id:'${id}',xp:50,badges:[]}`)
  const send = code => app(`get('progressCode').value='${code}';get('importProgress').onclick();stats.xp`)
  const code = (steps, xp) => `BB9:${id}:${'a'.repeat(32)}:${steps}:${xp}:55:66:${now}:${now}:0:0:0:0:0:0:3`
  assert.equal(send(code(10, 30)), 80)
  assert.equal(send(code(10, 30)), 80, 'the same code twice adds nothing')
  assert.equal(send(code(12, 36)), 86, 'a later code adds only what is new')
  assert.equal(send(code(20, 60).replace(id, id.replace('1', '2'))), 86, 'a code for another buddy is refused')
  assert.equal(send(code(20, 60).slice(0, -6)), 86, 'a cut-off code is refused')
  assert.deepEqual(plain(app('[stats.energy,stats.happiness]')), [55, 66])
})
