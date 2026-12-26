// Runs the scripts from BitBuddy.html in Node, with a small stand-in for the browser.
//   const app = loadApp()
//   app('stats.xp=600')   runs code inside the page and returns the result
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const personalities = ['Curious', 'Sleepy', 'Chaotic', 'Grumpy', 'Affectionate']
const motions = ['Idle', 'Bounce', 'Dance', 'Sleep', 'Custom']
const speeds = ['.5', '1', '1.5', '2']
const reactions = ['Success', 'Error', 'Slow', 'Streak', 'Commit', 'Tests pass', 'Tests fail', 'Welcome back']

const packed = new Map()
// A color as one number, in the byte order that canvas pixels use.
function pack(color) {
  if (!packed.has(color)) {
    const digits = color.length === 4 ? [...color.slice(1)].map(x => x + x).join('') : color.slice(1)
    const [r, g, b] = [0, 2, 4].map(i => parseInt(digits.slice(i, i + 2), 16))
    packed.set(color, (255 << 24 | b << 16 | g << 8 | r) >>> 0)
  }
  return packed.get(color)
}
// Draws solid rectangles and copies same-size pictures, which is all that buddies need.
function painter(canvas) {
  let pixels, width, height
  const ready = () => {
    if (width === canvas.width && height === canvas.height) return pixels
    width = canvas.width
    height = canvas.height
    return pixels = new Uint32Array(width * height)
  }
  const fill = (x, y, w, h, value) => {
    ready()
    const from = Math.max(0, x), to = Math.min(width, x + w)
    for (let j = Math.max(0, y); from < to && j < Math.min(height, y + h); j++) pixels.fill(value, j * width + from, j * width + to)
  }
  return {
    canvas, fillStyle: '#000', ready,
    fillRect(x, y, w, h) { fill(x, y, w, h, pack(this.fillStyle)) },
    clearRect(x, y, w, h) { fill(x, y, w, h, 0) },
    getImageData() { return { data: new Uint8ClampedArray(ready().slice().buffer) } },
    putImageData(image) { ready().set(new Uint32Array(Uint8ClampedArray.from(image.data).buffer)) },
    fillText() {},
    drawImage(source, ...rest) {
      ready()
      if (rest.length !== 2 || source.width !== width || source.height !== height) return
      const from = source.getContext('2d').ready()
      for (let i = 0; i < from.length; i++) if (from[i] >>> 24) pixels[i] = from[i]
    }
  }
}
function element(text = '') {
  let context
  return {
    value: '', textContent: text, hidden: false, children: [], options: [], style: { setProperty() {} }, dataset: {},
    width: 54, height: 42, classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    getContext() { return context ??= painter(this) },
    append(...items) { this.children.push(...items) },
    prepend() {}, add() {}, setAttribute() {}, addEventListener() {}, insertAdjacentHTML() {},
    replaceChildren(...items) { this.children = items },
    querySelector: () => null, focus() {}, close() {}, showModal() {}, click() {}, scrollIntoView() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1, height: 1 })
  }
}

function loadApp() {
  const elements = {}
  const get = id => elements[id] ??= element()
  const choice = (id, values, value) => {
    Object.assign(get(id), { value, options: values.map(value => ({ value })) })
    Object.defineProperty(get(id), 'selectedIndex', {
      get() { return Math.max(0, values.indexOf(this.value)) },
      set(i) { this.value = values[i] }
    })
  }
  choice('motion', motions, 'Idle')
  choice('speed', speeds, '1')
  choice('personality', personalities, 'Curious')
  get('nickname').value = 'Mochi'
  get('examples').children = reactions.map(element)
  get('sizes').children = ['Small', 'Medium', 'Large'].map(element)
  const storage = Object.create({
    getItem(key) { return Object.hasOwn(this, key) ? this[key] : null },
    setItem(key, value) { this[key] = String(value) },
    removeItem(key) { delete this[key] }
  })
  const page = vm.createContext({
    document: {
      getElementById: get, documentElement: element(), addEventListener() {},
      querySelector: () => element(), createElement: () => element(),
      querySelectorAll: query => query === 'nav button' ? [element(), element(), element()] : []
    },
    localStorage: storage, crypto: globalThis.crypto ?? require('crypto').webcrypto, console, URL, TextEncoder, atob, btoa,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {}, setTimeout: () => 1, clearTimeout() {}, setInterval() {}, confirm: () => true, navigator: {},
    Option: function (text, value) { this.value = value ?? text },
    ImageData: class { constructor(data) { this.data = data } },
    Blob: class { constructor(parts) { this.parts = parts } },
    File: class { constructor(parts, name) { this.text = parts.join(''); this.name = name } }
  })
  const html = fs.readFileSync(path.join(__dirname, '..', 'BitBuddy.html'), 'utf8')
  const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1]
  vm.runInContext("const systemTheme=matchMedia('');let preference\n" + code, page, { filename: 'BitBuddy.html' })
  return code => vm.runInContext(code, page)
}
module.exports = { loadApp, personalities }
