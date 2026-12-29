// Quick checks that need only Node.js:  node --test tests/quick.test.js
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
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

test('clicking a buddy never changes its progress', () => {
  const app = loadApp()
  app('preview=()=>{}')
  const before = app('JSON.stringify(stats)')
  for (const name of plain(app('traits.map(entry=>entry.name)'))) {
    const lines = plain(app(`pokeLines[${JSON.stringify(name)}]`))
    assert.ok([...lines.poke, lines.pet, lines.dizzy, lines.wake].every(line => line && line.length <= 40), name)
  }
  // Classic and newer buddies in both styles.
  for (const [pet, ascii] of [[0, false], [0, true], [13, false], [26, true]]) {
    app(`state=[${pet},0,0,natural[${pet}]];asciiMode=${ascii};interaction=null;pokes=[];poke()`)
    assert.ok(app('interaction.message&&!interaction.dizzy'))
    app('poke();poke();poke();poke()')
    assert.equal(app('interaction.face'), 8, 'five quick clicks should make it dizzy')
    app('poke()')
    assert.equal(app('interaction.face'), 8, 'a click ended the dizziness')
    app('startPetting()')
    assert.equal(app('interaction.face'), 6)
    app('stopPetting()')
  }
  app('interaction=null;lastTouch=0;wasAsleep=currentAction()===3;poke()')
  assert.equal(app('interaction.face'), 5, 'a sleeping buddy should wake up surprised')
  assert.equal(app('JSON.stringify(stats)'), before)
})

test('an idle buddy rests, sometimes moves and then falls asleep', () => {
  const app = loadApp()
  for (const name of plain(app('traits.map(entry=>entry.name)'))) {
    app(`trait=()=>traits.find(entry=>entry.name===${JSON.stringify(name)});motion.value='Idle';interaction=null;lastTouch=Date.now();idleTrait='';lastIdleMove=null`)
    // Ten minutes in steps of a tenth of a second, without a minute passing on the real clock.
    const { share, kinds, starts } = plain(app(`(()=>{let busy=0,starts=0,before=null;const kinds=new Set(),from=Date.now()
      for(let i=0;i<6000;i++){const move=idleNow(from+i*100);if(move){busy++;kinds.add(JSON.stringify(move));if(move!==before)starts++}before=move}
      return {share:busy/6000,kinds:[...kinds],starts}})()`))
    assert.ok(share > .08 && share < .45, `${name} moves ${Math.round(share * 100)}% of the time`)
    assert.ok(kinds.length >= 3 && starts >= 25, `${name}: ${kinds.length} kinds, ${starts} moves`)
  }
  app('lastTouch=Date.now()-61000;idleMove=null')
  assert.equal(app('currentAction()'), 3)
  app("motion.value='Bounce';motion.selectedIndex=1")
  assert.equal(app('currentAction()'), 1, 'a chosen animation should not fall asleep')
})

test('every buddy has a special scene that draws', () => {
  const app = loadApp()
  const colors = new Set([...plain(app('Object.keys(propColors)')), 'M', '.'])
  const names = new Set()
  for (const pet of plain(app('petNumbers()'))) {
    const { name, line, faces, props } = plain(app(`specialOf(${pet})`))
    names.add(name)
    assert.ok(line.length <= 40 && faces[0][0] === 0 && faces.every(([, face]) => face < 10), name)
    for (const [art, letters, color, path] of props) {
      for (const sprite of [art].flat()) {
        const rows = sprite.split('/')
        assert.ok(rows.every(row => row.length === rows[0].length && [...row].every(key => colors.has(key))), `${name}: ${sprite}`)
      }
      assert.ok(letters.length && /^[ -~]+$/.test(letters) && colors.has(color), name)
      assert.ok(path.length > 1 && path.every(([time], i) => time <= 1 && (!i || time > path[i - 1][0])), `${name} goes back in time`)
    }
    app(`state=[${pet},0,0,natural[${pet}]]`)
    for (const time of [0, .3, .6, .99]) {
      const rows = app(`asciiSpecial(asciiFrame(0,0,currentPose()),specialOf(${pet}),${time},'#ffffff').art`).split('\n')
      assert.ok(rows.length === 14 && rows.every(row => row.length === 25), name)
    }
    // Props may slide in from outside, but each must be in the picture for most of its time.
    const seen = plain(app(`specialOf(${pet}).props.map(prop=>{
      const path=prop[3],from=path[0][0],to=path[path.length-1][0];let inside=0
      for(let i=0;i<40;i++){
        const [[art,,,x,y]]=shownProps({props:[prop]},from+(to-from)*i/40),rows=art.split('/')
        if(27+x<54&&27+x+rows[0].length>0&&23+y<42&&23+y+rows.length>0)inside++
      }
      return inside/40})`))
    assert.ok(seen.every(share => share > .7), `${name}: a prop is hardly visible (${seen})`)
  }
  assert.equal(names.size, plain(app('petNumbers()')).length)
  assert.equal(app('specialOf(customBody)'), null)
})

test('a shared link has a picture and a description', () => {
  const page = fs.readFileSync(path.join(__dirname, '..', 'BitBuddy.html'), 'utf8')
  for (const tag of ['name="description"', 'property="og:title"', 'property="og:description"', 'property="og:image"']) assert.ok(page.includes(`<meta ${tag} content="`), tag)
  const picture = fs.readFileSync(path.join(__dirname, '..', 'pictures', 'link-preview.png'))
  assert.deepEqual([picture.readUInt32BE(16), picture.readUInt32BE(20)], [1200, 630])
  const publish = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'pages.yml'), 'utf8')
  assert.ok(publish.includes('cp pictures/link-preview.png _site/link-preview.png'), 'the picture is not published')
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
