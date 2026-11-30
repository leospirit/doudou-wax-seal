const $ = id => document.getElementById(id)
const NS = 'http://www.w3.org/2000/svg'
const CX = 300, CY = 370, R = 150, RIM = .84, REC = 112
const WAXES = [
  { name: 'Royal', c: '#2A4BD7' },
  { name: 'Sealing red', c: '#B3261E' },
  { name: 'Burgundy', c: '#7A1F3D' },
  { name: 'Forest', c: '#1F5B3F' },
  { name: 'Gold', c: '#C9962B' },
  { name: 'Ink', c: '#262629' },
  { name: 'Ivory', c: '#E6DCC6' },
  { name: 'Blush', c: '#E1A3A6' },
]

function heartTable() {
  const pts = []
  for (let i = 0; i < 2000; i++) {
    const t = i / 2000 * Math.PI * 2
    pts.push([16 * Math.pow(Math.sin(t), 3), -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))])
  }
  const ys = pts.map(p => p[1])
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  const table = new Array(720).fill(0)
  for (const [x, y] of pts) {
    const k = Math.round(((Math.atan2(y - cy, x) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 720) % 720
    table[k] = Math.max(table[k], Math.hypot(x, y - cy))
  }
  for (let k = 0; k < 720; k++) if (!table[k]) { let a = k, b = k; while (!table[a]) a = (a + 719) % 720; while (!table[b]) b = (b + 1) % 720; table[k] = (table[a] + table[b]) / 2 }
  const m = Math.max(...table)
  return table.map(v => v / m)
}
const HEART = heartTable()

const BASES = {
  round: () => 1,
  oval: t => 1 / Math.hypot(Math.cos(t) / .88, Math.sin(t) / 1.1),
  heart: t => { const k = ((t % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); const f = k / (Math.PI * 2) * 720; const i = Math.floor(f), u = f - i; return 1.06 * ((1 - u) * HEART[i % 720] + u * HEART[(i + 1) % 720]) },
  square: t => { const r = 1 / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))); return .92 * (Math.min(r, 1.25) * .7 + .3) },
  hex: t => { const s = Math.PI / 3; const a = ((t + Math.PI / 2) % s + s) % s - s / 2; return .97 * (Math.cos(s / 2) / Math.cos(a) * .8 + .2) },
}

const FAMILIES = [
  { id: 'classic', name: 'Classic', base: 'round', lobes: [7, 7], amp: [.08, .15], width: [2.2, 3.8], rimFollows: true },
  { id: 'round', name: 'Round', base: 'round', lobes: [7, 9], amp: [.025, .055], width: [1.2, 2] },
  { id: 'oval', name: 'Oval', base: 'oval', lobes: [7, 9], amp: [.03, .06], width: [1.2, 2.2], mix: .15 },
  { id: 'heart', name: 'Heart', base: 'heart', lobes: [8, 10], amp: [.025, .05], width: [1.4, 2.4], mix: .88 },
  { id: 'hex', name: 'Hexagon', base: 'hex', lobes: [6, 8], amp: [.025, .05], width: [1.2, 2], mix: .78 },
  { id: 'square', name: 'Square', base: 'square', lobes: [6, 8], amp: [.025, .05], width: [1.2, 2], mix: .7 },
  { id: 'spill', name: 'Spill', base: 'round', lobes: [7, 9], amp: [.025, .055], width: [1.2, 2], spill: true },
]
const MOTIFS = [
  { id: 'feral', name: 'FeralUI mark', href: '#motifFeral' },
  { id: 'flower', name: 'Flower', href: '#motifFlower' },
  { id: 'tree', name: 'Tree', href: '#motifSprig' },
]
const LAMP_Z = 520, LAMP_HOME = [300 + Math.cos(Math.PI * 1.25) * 520 / Math.tan(Math.PI * 40 / 180), 370 + Math.sin(Math.PI * 1.25) * 520 / Math.tan(Math.PI * 40 / 180)]
const state = { wax: 2, paper: 3, x: 300, y: 370, scale: .685, lampX: LAMP_HOME[0], lampY: LAMP_HOME[1], soft: 60, warm: 0, family: 0, seed: 11, depth: 50, gloss: 40, emblemSize: 50, raised: true, mode: 'logo', motif: 2, logo: null }

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const lerp = (a, b, t) => a + (b - a) * t

function pour(f, seed) {
  const rnd = mulberry(f.id === 'classic' ? seed : seed * 31 + FAMILIES.indexOf(f))
  const range = ([a, b]) => a === b ? a : lerp(a, b, rnd())
  const lobes = Math.round(range(f.lobes))
  const phase = rnd() * Math.PI * 2
  const bumps = []
  for (let k = 0; k < lobes; k++) {
    const c = phase + (k + (rnd() - .5) * .38) * Math.PI * 2 / lobes
    const a = range(f.amp)
    bumps.push({ c, a, kappa: range(f.width) * lobes * .36 })
  }
  const d2 = rnd() * Math.PI * 2, d3 = rnd() * Math.PI * 2
  const drift = f.base === 'round' ? [.018, .012] : [.01, .008]
  const spill = f.spill ? { c: rnd() * Math.PI * 2, a: .16 + rnd() * .1, kappa: 1.6 + rnd() * 1, drops: 1 + Math.round(rnd()) } : null
  const drops = []
  if (spill) for (let i = 0; i < spill.drops; i++) {
    const ang = spill.c + (rnd() - .5) * .7, dist = R * (1.3 + rnd() * .12 + i * .12), r = 4 + rnd() * 5
    drops.push({ x: CX + Math.cos(ang) * dist, y: CY + Math.sin(ang) * dist, r })
  }
  return { f, bumps, d2, d3, drift, spill, drops }
}

function path(pts) {
  const N = pts.length
  let d = ''
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += (i === 0 ? `M${p1[0].toFixed(2)} ${p1[1].toFixed(2)}` : '') + `C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }
  return d + 'Z'
}

function skirt(p, scale) {
  const base = BASES[p.f.base], N = 144, pts = []
  for (let i = 0; i < N; i++) {
    const t = i / N * Math.PI * 2
    let r = lerp(base(t), 1, p.f.mix || 0)
    r += p.drift[0] * Math.cos(2 * t + p.d2) + p.drift[1] * Math.cos(3 * t + p.d3)
    for (const b of p.bumps) r += b.a * Math.exp(b.kappa * (Math.cos(t - b.c) - 1))
    if (p.spill) r += p.spill.a * Math.exp(p.spill.kappa * (Math.cos(t - p.spill.c) - 1))
    pts.push([CX + Math.cos(t) * R * r * scale, CY + Math.sin(t) * R * r * scale])
  }
  return path(pts)
}

function die(p, radius) {
  const base = BASES[p.f.base], N = 144, pts = []
  for (let i = 0; i < N; i++) {
    const t = i / N * Math.PI * 2
    pts.push([CX + Math.cos(t) * radius * base(t), CY + Math.sin(t) * radius * base(t)])
  }
  return path(pts)
}

function envImage(azimuth, blur = 22) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480"><defs><filter id="b"><feGaussianBlur stdDeviation="${blur}"/></filter></defs><rect width="480" height="480" fill="#000"/><g transform="rotate(${azimuth + 90} 240 240)" filter="url(#b)"><rect x="60" y="20" width="360" height="70" rx="35" fill="#fff"/><rect x="120" y="120" width="240" height="26" rx="13" fill="#fff" opacity=".45"/></g></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

function buildMotifs() {
  const flower = $('motifFlower')
  for (let k = 0; k < 6; k++) {
    const p = document.createElementNS(NS, 'path')
    p.setAttribute('d', 'M50 50 C 39 40 36 20 50 9 C 64 20 61 40 50 50 Z')
    p.setAttribute('transform', `rotate(${k * 60} 50 50)`)
    flower.appendChild(p)
  }
  const core = document.createElementNS(NS, 'path')
  core.setAttribute('fill-rule', 'evenodd')
  core.setAttribute('d', 'M50 40 a10 10 0 1 0 0.01 0 Z M50 46 a4 4 0 1 0 0.01 0 Z')
  flower.appendChild(core)
  const sprig = $('motifSprig')
  const stem = document.createElementNS(NS, 'path')
  stem.setAttribute('d', 'M52 92 C 46 72 48 46 50 8')
  stem.setAttribute('fill', 'none'); stem.setAttribute('stroke', 'currentColor'); stem.setAttribute('stroke-width', '4.2'); stem.setAttribute('stroke-linecap', 'round')
  sprig.appendChild(stem)
  ;[[49.6, 72, -1], [48.3, 60, 1], [48.2, 48, -1], [48.6, 36, 1], [49.2, 24, -1]].forEach(([x, y, dir], i) => {
    const len = 25 - i * 2.2, w = 12.5 - i
    const p = document.createElementNS(NS, 'path')
    p.setAttribute('d', `M${x} ${y} C ${x + dir * len * .35} ${y - w * 1.1} ${x + dir * len * .8} ${y - w * 1.2} ${x + dir * len} ${y - len * .55} C ${x + dir * len * .7} ${y - w * .1} ${x + dir * len * .3} ${y + w * .1} ${x} ${y} Z`)
    sprig.appendChild(p)
  })
  const tip = document.createElementNS(NS, 'path')
  tip.setAttribute('d', 'M50 8 C 46 10 45 15 50 19 C 55 15 54 10 50 8 Z')
  sprig.appendChild(tip)
}

let renderScale = 1, stageScale = 1
function measure() {
  const w = $('stage').getBoundingClientRect().width
  stageScale = (w / 600) * (window.devicePixelRatio || 1)
  renderScale = stageScale
  $('world').style.setProperty('--k', (w / 600).toFixed(4) + 'px')
  document.querySelectorAll('[data-relief]').forEach(el => el.setAttribute('surfaceScale', (+el.dataset.relief * stageScale).toFixed(2)))
}

const HOME = [300, 370], SIZE_MIN = .55, SIZE_MAX = 1.45
const sizeToSlider = k => Math.round((k - SIZE_MIN) / (SIZE_MAX - SIZE_MIN) * 100)
function clampPlace() {
  const r = R * state.scale * .45
  state.x = Math.min(600 - r, Math.max(r, state.x))
  state.y = Math.min(750 - r, Math.max(r, state.y))
}
const placed = { x: 300, y: 370, scale: 1 }
function placeGrab() {
  const g = $('grab'), d = R * 2.3 * state.scale
  g.style.left = (state.x / 6) + '%'
  g.style.top = (state.y / 7.5) + '%'
  g.style.width = (d / 6) + '%'
  $('sealSize').value = sizeToSlider(state.scale)
  $('sealSize').nextElementSibling.value = sizeToSlider(state.scale)
}
function previewPlace() {
  clampPlace()
  const seal = $('seal')
  seal.style.transformOrigin = `${placed.x / 6}% ${placed.y / 7.5}%`
  seal.style.transform = `translate(${(state.x - placed.x) / 6}%, ${(state.y - placed.y) / 7.5}%) scale(${state.scale / placed.scale})`
  placeGrab()
}
function applyPlace() {
  clampPlace()
  const home = state.scale === 1 && state.x === HOME[0] && state.y === HOME[1]
  if (home) $('placeG').removeAttribute('transform')
  else $('placeG').setAttribute('transform', `translate(${state.x.toFixed(2)} ${state.y.toFixed(2)}) scale(${state.scale.toFixed(4)}) translate(-300 -370)`)
  $('seal').style.transform = ''
  Object.assign(placed, { x: state.x, y: state.y, scale: state.scale })
  placeGrab()
  applyLight()
  placeUnsealHit()
}
function setScale(k, commit = true) {
  state.scale = Math.min(SIZE_MAX, Math.max(SIZE_MIN, k))
  if (commit) applyPlace(); else previewPlace()
}

const PAPERS = [
  { name: 'Ivory', c: '#EFE8DC', flecks: 0 },
  { name: 'Cotton white', c: '#F4F2EE', flecks: 0 },
  { name: 'Kraft', c: '#B8936A', flecks: .32 },
  { name: 'Blush', c: '#E8D2CA', flecks: 0 },
  { name: 'Dusty blue', c: '#A9BED2', flecks: 0 },
  { name: 'Sage', c: '#A7B19C', flecks: 0 },
  { name: 'Terracotta', c: '#B5694F', flecks: .08 },
  { name: 'Burgundy', c: '#5E1F27', flecks: 0 },
  { name: 'Forest', c: '#2F4A3B', flecks: 0 },
  { name: 'Navy', c: '#24334C', flecks: 0 },
]

function paperFilter(id, seed) {
  return `<filter id="${id}" x="-24" y="-24" width="648" height="798" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="${seed}" result="tooth"/>
    <feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="3" seed="${seed + 1}" result="felt"/>
    <feComposite in="tooth" in2="felt" operator="arithmetic" k2=".55" k3=".45" result="surface"/>
    <feDiffuseLighting data-relief=".55" in="surface" surfaceScale="1.1" diffuseConstant="1" lighting-color="#fff" result="toothLit">
      <feDistantLight class="paperLight" azimuth="225" elevation="58"/>
    </feDiffuseLighting>
    <feComposite in="toothLit" in2="SourceGraphic" operator="arithmetic" k1=".24" k3=".815" result="toothed"/>
    <feTurbulence type="fractalNoise" baseFrequency=".0026 .0032" numOctaves="2" seed="${seed + 2}" result="wave"/>
    <feColorMatrix in="wave" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="waveG"/>
    <feOffset in="waveG" dx="9" dy="9" result="waveL"/>
    <feComposite in="waveG" in2="waveL" operator="arithmetic" k2=".7" k3="-.7" k4=".5" result="waveShade"/>
    <feComposite in="waveShade" in2="toothed" operator="arithmetic" k1=".5" k3=".75" result="formed"/>
    <feTurbulence type="fractalNoise" baseFrequency=".09 .6" numOctaves="2" seed="${seed + 4}" result="fleck"/>
    <feColorMatrix in="fleck" type="luminanceToAlpha" result="fleckA"/>
    <feComponentTransfer in="fleckA" result="fleckDots"><feFuncA type="table" tableValues="0 0 0 0 0 .15 .7 1"/></feComponentTransfer>
    <feFlood class="fleckInk" flood-color="#3A2614" flood-opacity="0" result="fleckInk"/>
    <feComposite in="fleckInk" in2="fleckDots" operator="in" result="flecks"/>
    <feComposite in="flecks" in2="formed" operator="over" result="inked"/>
    <feComposite in="inked" in2="SourceAlpha" operator="in"/>
  </filter>`
}

function liftPath(a, b, lift, spread) {
  const N = 24, top = [], bottom = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t
    const l = lift * (.45 + .55 * Math.sin(Math.PI * t)) * Math.pow(1 - t, .5)
    top.push([x, y])
    bottom.push([x + l * .38 * spread, y + l * .92 * spread])
  }
  return 'M' + top.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'L' + bottom.reverse().map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'
}

function buildPaper() {
  $('paperDefs').insertAdjacentHTML('beforeend', paperFilter('fPaperA', 12) + paperFilter('fPaperB', 40) + paperFilter('fPaperC', 70))
  const tip = [300, 404]
  $('liftSoft').setAttribute('d', liftPath([-20, 196], tip, 14, 1.6) + liftPath([620, 196], tip, 18, 1.6))
  $('liftCore').setAttribute('d', liftPath([-20, 196], tip, 5, 1) + liftPath([620, 196], tip, 7, 1))
}

function applyPaper() {
  const p = PAPERS[state.paper]
  document.querySelectorAll('#letter .sheet').forEach(el => el.setAttribute('fill', p.c))
  document.querySelectorAll('#letter .fleckInk').forEach(el => el.setAttribute('flood-opacity', p.flecks))
  applyGround()
}

const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const hexOf = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
function applyGround() {
  const paper = rgb(PAPERS[state.paper].c), wax = rgb(WAXES[state.wax].c)
  $('shadow').setAttribute('fill', hexOf(paper.map(v => v * .32)))
  $('contact').setAttribute('fill', hexOf(paper.map((v, i) => (v * .55 + wax[i] * .45) * .3)))
  $('hug').setAttribute('fill', hexOf(wax.map(v => v * .18)))
  $('farLift').setAttribute('stroke', WAXES[state.wax].c)
  queueBake()
}

const code = () => `${state.family + 1}${String(state.seed).padStart(4, '0')}`
let current = null
function applyShape() {
  const p = pour(FAMILIES[state.family], state.seed)
  current = p
  let full = skirt(p, 1)
  for (const o of p.drops) full += `M${(o.x - o.r).toFixed(1)} ${o.y.toFixed(1)}a${o.r} ${o.r} 0 1 0 ${o.r * 2} 0a${o.r} ${o.r} 0 1 0 ${-o.r * 2} 0Z`
  for (const id of ['clipPath', 'dome', 'shadow', 'contact', 'hug']) $(id).setAttribute('d', full)
  document.querySelectorAll('.edgeLine').forEach(el => el.setAttribute('d', full))
  $('rim').setAttribute('d', p.f.rimFollows ? skirt(p, RIM) : die(p, R * RIM))
  const round = p.f.base === 'round'
  $('recessCircle').setAttribute('display', round ? 'inline' : 'none')
  $('recess').setAttribute('display', round ? 'none' : 'inline')
  if (!round) $('recess').setAttribute('d', die(p, REC))
  $('seed').value = code()
  $('chip').classList.remove('copied'); $('chipLabel').textContent = 'Seed'
  $('tGrain').setAttribute('seed', state.seed - 4 + state.family * 7919)
  $('tLump').setAttribute('seed', state.seed - 8 + state.family * 7919)
  applyEmblem()
}

const round2 = v => Math.round(v * 100) / 100
function lampFrom(x, y) {
  const dx = state.lampX - x, dy = state.lampY - y
  const az = round2(((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360)
  const el = round2(Math.min(82, Math.max(12, Math.atan2(LAMP_Z, Math.hypot(dx, dy)) * 180 / Math.PI)))
  return { az, el }
}
function applyLight() {
  const { az, el } = lampFrom(state.x, state.y)
  const soft = state.soft / 100 - .35
  for (const id of ['dl1', 'dl2']) { $(id).setAttribute('azimuth', az); $(id).setAttribute('elevation', el) }
  const rad = az * Math.PI / 180
  $('pl').setAttribute('x', CX + Math.cos(rad) * 150)
  $('pl').setAttribute('y', CY + Math.sin(rad) * 150)
  $('pl').setAttribute('z', 220 + el * 2)
  const env = envImage(az, 22 * (1 + soft * 1.5))
  if ($('env').getAttribute('href') !== env) $('env').setAttribute('href', env)
  const reach = Math.min(2.5, Math.max(.3, Math.tan(40 * Math.PI / 180) / Math.tan(el * Math.PI / 180)))
  const sx = (Math.cos(rad) * 8 * reach).toFixed(1), sy = (Math.sin(rad) * 8 * reach).toFixed(1)
  $('shadow').setAttribute('transform', `translate(${-sx} ${-sy + 8})`)
  $('shadowBlur').setAttribute('stdDeviation', (18 * (1 + soft * 1.4)).toFixed(2))
  $('contactBlur').setAttribute('stdDeviation', (4 * (1 + soft)).toFixed(2))
  $('hugBlur').setAttribute('stdDeviation', (3 * (1 + soft * .8)).toFixed(2))
  $('contact').setAttribute('transform', `translate(${(-Math.cos(rad) * 2.4 * reach).toFixed(2)} ${(-Math.sin(rad) * 2.4 * reach).toFixed(2)})`)
  $('shadow').setAttribute('opacity', (.16 * (1 - soft * .5)).toFixed(3))
  const ambient = .22 + soft * .5
  $('cShade').setAttribute('k1', (1 - ambient).toFixed(3))
  $('cShade').setAttribute('k3', ambient.toFixed(3))
  const gx = Math.cos(rad) * 150, gy = Math.sin(rad) * 150
  for (const id of ['farSide']) {
    $(id).setAttribute('x1', (CX + gx).toFixed(1)); $(id).setAttribute('y1', (CY + gy).toFixed(1))
    $(id).setAttribute('x2', (CX - gx).toFixed(1)); $(id).setAttribute('y2', (CY - gy).toFixed(1))
  }
  $('farLift').setAttribute('opacity', (.24 + soft * .3).toFixed(3))
  $('hug').setAttribute('transform', `translate(${(-Math.cos(rad) * 1.4 * reach).toFixed(2)} ${(-Math.sin(rad) * 1.4 * reach).toFixed(2)})`)
  drawPad(az, el)

}
function applyPaperLight() {
  const { az, el, dx, dy } = paperLamp()
  document.querySelectorAll('#letter .paperLight').forEach(l => { l.setAttribute('azimuth', az); l.setAttribute('elevation', el) })
  $('falloff').setAttribute('cx', ((300 + dx * .5) / 6).toFixed(1) + '%')
  $('falloff').setAttribute('cy', ((375 + dy * .5) / 7.5).toFixed(1) + '%')
}
const COMPASS = ['the right', 'the lower right', 'below', 'the lower left', 'the left', 'the upper left', 'above', 'the upper right']
const LAMP_REACH = 1.6
function lampMargin() { return 32 * 600 / ($('stage').getBoundingClientRect().width || 600) }
function drawPad(az, el) {
  const m = lampMargin()
  const hx = Math.min(600 - m, Math.max(m, HOME[0] + (state.lampX - HOME[0]) / LAMP_REACH))
  const hy = Math.min(750 - m, Math.max(m, HOME[1] + (state.lampY - HOME[1]) / LAMP_REACH))
  $('lamp').style.left = (hx / 6) + '%'
  $('lamp').style.top = (hy / 7.5) + '%'
  const tip = $('lampTip'), right = hx < 300
  tip.style.top = (hy / 7.5) + '%'
  tip.style.left = right ? `calc(${hx / 6}% + 36px)` : ''
  tip.style.right = right ? '' : `calc(${(600 - hx) / 6}% + 36px)`
  const cx = state.x, cy = state.y, r = R * state.scale * 1.02
  const dx = cx - hx, dy = cy - hy, d = Math.hypot(dx, dy)
  const th = Math.atan2(dy, dx)
  $('lampNeedle').style.setProperty('--a', (th * 180 / Math.PI).toFixed(1) + 'deg')
  const ux = dx / d, uy = dy / d
  if (d > r + 30) {
    const a = Math.asin(r / d), t = Math.sqrt(d * d - r * r)
    const p1 = [hx + t * Math.cos(th - a), hy + t * Math.sin(th - a)], p2 = [hx + t * Math.cos(th + a), hy + t * Math.sin(th + a)]
    $('beamPath').setAttribute('d', `M${hx.toFixed(1)} ${hy.toFixed(1)}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}Z`)
    const g = $('beamGrad')
    g.setAttribute('x1', hx); g.setAttribute('y1', hy); g.setAttribute('x2', cx - ux * r); g.setAttribute('y2', cy - uy * r)
    const dots = $('beamDots')
    dots.setAttribute('x1', (hx + ux * 38).toFixed(1)); dots.setAttribute('y1', (hy + uy * 38).toFixed(1))
    dots.setAttribute('x2', (cx - ux * (r + 10)).toFixed(1)); dots.setAttribute('y2', (cy - uy * (r + 10)).toFixed(1))
    $('beam').style.visibility = ''
  } else $('beam').style.visibility = 'hidden'
  const pc = rgb(PAPERS[state.paper].c)
  const light = (pc[0] * .2126 + pc[1] * .7152 + pc[2] * .0722) / 255 > .5
  $('beamDots').setAttribute('stroke', light ? 'rgba(38,28,16,.42)' : 'rgba(255,236,200,.62)')
  $('beamPath').style.mixBlendMode = light ? 'normal' : 'screen'
  $('beamS0').setAttribute('stop-color', light ? '#FFFDF6' : '#FFE7AE'); $('beamS0').setAttribute('stop-opacity', light ? '.9' : '.7')
  $('beamS1').setAttribute('stop-color', light ? '#FFFDF6' : '#FFF3D4'); $('beamS1').setAttribute('stop-opacity', light ? '.34' : '.22')
  const height = el < 30 ? 'low' : el < 55 ? 'mid height' : 'high'
  $('lamp').setAttribute('aria-valuetext', `Light from ${COMPASS[Math.round(az / 45) % 8]}, ${height}`)
}

function applySurface() {
  const g = state.gloss / 100, soft = state.soft / 100 - .35
  const gloss = 90 * g, shine = Math.min(100, 140 * g), refl = 80 * g
  const s = lerp(5, 24, state.depth / 100) * renderScale
  for (const id of ['diff', 'spec', 'spec2']) $(id).setAttribute('surfaceScale', s.toFixed(2))
  $('spec').setAttribute('specularExponent', (lerp(8, 90, gloss / 100) * (1 - soft * .9)).toFixed(1))
  $('spec').setAttribute('specularConstant', (lerp(.15, 1.6, shine / 100) * (1 - soft * .6)).toFixed(2))
  $('spec2').setAttribute('specularConstant', (lerp(0, 1.1, shine / 100) * Math.max(0, 1 - soft * 1.2)).toFixed(2))
  $('cRefl').setAttribute('k3', lerp(0, 1.4, refl / 100).toFixed(2))
  $('disp').setAttribute('scale', (140 * stageScale / (window.devicePixelRatio || 1)).toFixed(0))
  $('wax').setAttribute('flood-color', WAXES[state.wax].c)
  applyWarm()
}

function fitScale(box, margin) {
  const base = BASES[current.f.base]
  const inside = (x, y) => Math.hypot(x, y) <= margin * REC * base(Math.atan2(y, x))
  const pts = [[0, 0], [1, 0], [0, 1], [1, 1], [.5, 0], [.5, 1], [0, .5], [1, .5]].map(([a, b]) => [box.x + a * box.width - CX, box.y + b * box.height - CY])
  if (pts.every(([x, y]) => inside(x, y))) return { s: 1, dy: 0 }
  let best = { s: 0, dy: 0 }
  for (const dy of [0, 4, 8, 12, 16, 20, 24, -4, -8]) {
    let lo = 0, hi = 1
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (pts.every(([x, y]) => inside(m * x, dy + m * y))) lo = m; else hi = m }
    if (lo > best.s * 1.02 || (dy === 0 && lo >= best.s)) best = { s: lo, dy }
  }
  return best
}

function applyEmblem() {
  if (!current) return
  const t = $('initials'), mark = $('mark'), img = $('logo')
  const size = lerp(60, 170, state.emblemSize / 100)
  const ink = state.raised ? '#fff' : '#000'
  $('emblem').setAttribute('opacity', state.raised ? '.42' : '.55')
  t.setAttribute('display', 'none'); mark.setAttribute('display', 'none'); img.setAttribute('display', 'none')
  if (state.mode === 'text') {
    const [fam, wt] = $('font').value.split('|')
    t.setAttribute('font-family', `"${fam}"`)
    t.setAttribute('font-weight', wt)
    const n = Math.max(1, $('text').value.trim().length)
    const fs = size * (n === 1 ? 1.25 : n === 2 ? 1 : .8)
    t.textContent = $('text').value.trim().toUpperCase() || 'S'
    t.setAttribute('fill', ink)
    t.setAttribute('x', CX); t.setAttribute('y', CY)
    t.setAttribute('font-size', fs.toFixed(1))
    t.removeAttribute('display')
    const { s, dy } = fitScale(t.getBBox(), .92)
    t.setAttribute('font-size', (fs * s).toFixed(1))
    t.setAttribute('y', CY + dy)
  } else {
    const node = state.logo ? img : mark
    const d0 = size * 1.45
    if (state.logo) {
      img.setAttribute('href', state.logo)
      img.setAttribute('filter', state.raised ? 'url(#fLogoMask)' : 'url(#fLogoMaskDark)')
    } else {
      mark.setAttribute('href', MOTIFS[state.motif].href)
      mark.setAttribute('fill', ink); mark.setAttribute('color', ink)
    }
    const place = (d, dy) => { node.setAttribute('x', CX - d / 2); node.setAttribute('y', CY + dy - d / 2); node.setAttribute('width', d); node.setAttribute('height', d) }
    node.removeAttribute('display')
    const { s, dy } = fitScale({ x: CX - d0 * .42, y: CY - d0 * .42, width: d0 * .84, height: d0 * .84 }, .92)
    /* 位图印章（校徽这类圆形徽记）再收一点，避免椭圆形蜡把外环挤到蜡边高光里 */
    const fitK = state.logo ? (window.DOUDOU_BEAN && state.logo === window.DOUDOU_BEAN ? .92 : .82) : 1
    place(d0 * s * fitK, dy)
  }
  $('textFields').hidden = state.mode !== 'text'
  $('text').hidden = state.mode !== 'text'
  $('logoTiles').hidden = state.mode !== 'logo'
  document.querySelectorAll('#logoTiles .tile').forEach((x, i) => x.setAttribute('aria-pressed', String(state.logo ? i === MOTIFS.length : i === state.motif)))
}

function renderAll() { measure(); applyPaper(); applyPaperLight(); applySurface(); applyShape(); applyPlace() }

function setTiles() { document.querySelectorAll('#tiles .tile').forEach((x, i) => x.setAttribute('aria-pressed', String(i === state.family))) }

for (const w of WAXES) {
  const b = document.createElement('button')
  b.className = 'sw'; b.style.setProperty('--c', w.c); b.setAttribute('aria-label', w.name)
  b.setAttribute('aria-pressed', String(WAXES.indexOf(w) === state.wax))
  b.innerHTML = '<i></i>'
  b.onclick = () => { state.wax = WAXES.indexOf(w); document.querySelectorAll('#swatches .sw').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); applySurface(); applyGround(); applyLight(); names() }
  $('swatches').appendChild(b)
}

for (const pp of PAPERS) {
  const b = document.createElement('button')
  b.className = 'sw'; b.style.setProperty('--c', pp.c); b.setAttribute('aria-label', pp.name); b.title = pp.name
  b.setAttribute('aria-pressed', String(PAPERS.indexOf(pp) === state.paper))
  b.innerHTML = '<i></i>'
  b.onclick = () => { state.paper = PAPERS.indexOf(pp); document.querySelectorAll('#papers .sw').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); applyPaper(); applyLight(); names() }
  $('papers').appendChild(b)
}
buildPaper()

FAMILIES.forEach((f, i) => {
  const b = document.createElement('button')
  b.className = 'tile'; b.setAttribute('aria-label', f.name); b.title = f.name
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('viewBox', '80 150 440 440')
  const p = pour(f, f.id === 'classic' ? 11 : 1368)
  const body = document.createElementNS(NS, 'path')
  body.setAttribute('d', skirt(p, 1)); body.setAttribute('fill', 'currentColor')
  const ring = document.createElementNS(NS, 'path')
  ring.setAttribute('d', die(p, REC + 4)); ring.setAttribute('fill', 'none'); ring.setAttribute('stroke', 'var(--fill)'); ring.setAttribute('stroke-width', '7')
  svg.appendChild(body); svg.appendChild(ring)
  b.appendChild(svg)
  b.onclick = () => { state.family = i; setTiles(); press(false) }
  $('tiles').appendChild(b)
})
setTiles()

buildMotifs()
MOTIFS.forEach((m, i) => {
  const b = document.createElement('button')
  b.className = 'tile'; b.setAttribute('aria-label', m.name); b.title = m.name
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('viewBox', '0 0 100 100')
  const u = document.createElementNS(NS, 'use')
  u.setAttribute('href', m.href); u.setAttribute('x', 12); u.setAttribute('y', 12); u.setAttribute('width', 76); u.setAttribute('height', 76)
  u.setAttribute('fill', 'currentColor'); u.setAttribute('color', 'currentColor')
  svg.appendChild(u); b.appendChild(svg)
  b.onclick = () => { state.motif = i; state.logo = null; $('logoFile').value = ''; applyEmblem() }
  $('logoTiles').appendChild(b)
})
{
  const b = document.createElement('label')
  b.className = 'tile'; b.title = 'Upload a logo'; b.setAttribute('aria-label', 'Upload a logo')
  b.innerHTML = '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 30V14M15 21l7-7 7 7M12 32h20"/></svg><input type="file" id="logoFile" accept=".svg,.png,image/svg+xml,image/png">'
  $('logoTiles').appendChild(b)
}

$('emblemSize').oninput = () => { state.emblemSize = +$('emblemSize').value; $('emblemSize').nextElementSibling.value = state.emblemSize; applyEmblem() }

const FONT_TILES = [...$('font').options].map(o => ({ value: o.value, name: o.textContent }))
FONT_TILES.forEach(f => {
  const b = document.createElement('button')
  const [fam, wt] = f.value.split('|')
  b.className = 'tile font'; b.title = f.name; b.setAttribute('aria-label', f.name)
  b.style.fontFamily = `"${fam}"`; b.style.fontWeight = wt
  b.onclick = () => { $('font').value = f.value; markFonts(); applyEmblem() }
  $('textFields').appendChild(b)
})
function markFonts() {
  const t = $('text').value.trim().toUpperCase() || 'S'
  document.querySelectorAll('#textFields .font').forEach((b, i) => { b.textContent = t; b.setAttribute('aria-pressed', String(FONT_TILES[i].value === $('font').value)) })
}
markFonts()
$('text').oninput = () => { markFonts(); applyEmblem() }

const LIGHTS = [
  { name: 'Soft', soft: 60, ball: { hs: '0%', he: '55%', sx: '3px', sy: '5px', sb: '10px' } },
  { name: 'Studio', soft: 35, ball: { hs: '0%', he: '42%', sx: '3px', sy: '4px', sb: '5px' } },
  { name: 'Hard', soft: 5, ball: { hs: '0%', he: '30%', sx: '3px', sy: '4px', sb: '1px' } },
]
const FINISHES = [
  { name: 'Matte', gloss: 15, depth: 50, ball: { hi: '#B4B4BA', hs: '0%', he: '60%' } },
  { name: 'Satin', gloss: 40, depth: 50, ball: { hi: '#E6E6EA', hs: '0%', he: '40%' } },
  { name: 'Glossy', gloss: 85, depth: 56, ball: { hi: '#FFFFFF', hs: '14%', he: '26%' } },
]
function presetTile(item, onPick) {
  const b = document.createElement('button')
  b.className = 'tile preset'; b.setAttribute('aria-label', item.name)
  const ball = document.createElement('i'); ball.className = 'ball'
  const v = { hi: '#FFFFFF', hs: '0%', he: '40%', sx: '3px', sy: '4px', sb: '4px', ...item.ball }
  for (const [k, val] of Object.entries(v)) ball.style.setProperty('--' + k, val)
  b.appendChild(ball); b.appendChild(document.createTextNode(item.name))
  b.onclick = onPick
  return b
}
function syncDials() {
  const set = (id, v) => { $(id).value = v; $(id).nextElementSibling.value = Math.round(v) }
  set('dSoft', state.soft); set('dGloss', state.gloss); set('dDepth', state.depth); set('dWarm', state.warm + 50)
}
function lampColour() {
  const w = state.warm / 50
  const to = w >= 0 ? [255, 214, 160] : [222, 232, 255]
  return hexOf([255, 255, 255].map((v, i) => v + (to[i] - v) * Math.abs(w)))
}
function applyWarm() {
  const c = state.warm === 0 ? '#fff' : lampColour()
  for (const id of ['diff', 'spec', 'spec2']) $(id).setAttribute('lighting-color', c)
}
function seedLight() {
  if (state.family === 0 && state.seed === 11) Object.assign(state, { lampX: LAMP_HOME[0], lampY: LAMP_HOME[1], soft: 60, gloss: 40, depth: 50, warm: 0 })
  else {
    const rnd = mulberry(state.seed * 131 + state.family * 977 + 5)
    const az = (205 + rnd() * 130) * Math.PI / 180
    const el = 30 + rnd() * 26
    const dist = LAMP_Z / Math.tan(el * Math.PI / 180)
    state.lampX = HOME[0] + Math.cos(az) * dist
    state.lampY = HOME[1] + Math.sin(az) * dist
    state.soft = Math.round(40 + rnd() * 35)
    state.gloss = Math.round(25 + rnd() * 35)
    state.depth = Math.round(42 + rnd() * 22)
    state.warm = Math.round((rnd() - .4) * 50)
  }
  markPresets(); applySurface(); applyLight(); applyPaperLight()
}
function markPresets() {
  syncDials()
  document.querySelectorAll('#lightTiles .tile').forEach((b, i) => b.setAttribute('aria-pressed', String(LIGHTS[i].soft === state.soft)))
  document.querySelectorAll('#finishTiles .tile').forEach((b, i) => b.setAttribute('aria-pressed', String(FINISHES[i].gloss === state.gloss && FINISHES[i].depth === state.depth)))
}
LIGHTS.forEach(l => $('lightTiles').appendChild(presetTile(l, () => { state.soft = l.soft; markPresets(); applySurface(); applyLight() })))
FINISHES.forEach(f => $('finishTiles').appendChild(presetTile(f, () => { state.gloss = f.gloss; state.depth = f.depth; markPresets(); applySurface() })))
$('dSoft').oninput = () => { state.soft = +$('dSoft').value; markPresets(); applySurface(); applyLight() }
$('dGloss').oninput = () => { state.gloss = +$('dGloss').value; markPresets(); applySurface() }
$('dDepth').oninput = () => { state.depth = +$('dDepth').value; markPresets(); applySurface() }
$('dWarm').oninput = () => { state.warm = +$('dWarm').value - 50; markPresets(); applyWarm() }
markPresets()
function setSeg(a, b, on) { $(a).setAttribute('aria-pressed', String(on)); $(b).setAttribute('aria-pressed', String(!on)) }
$('modeText').onclick = () => { state.mode = 'text'; setSeg('modeText', 'modeLogo', true); applyEmblem() }
$('modeLogo').onclick = () => { state.mode = 'logo'; setSeg('modeText', 'modeLogo', false); applyEmblem() }
$('raised').onclick = () => { state.raised = true; setSeg('raised', 'recessed', true); applyEmblem() }
$('recessed').onclick = () => { state.raised = false; setSeg('raised', 'recessed', false); applyEmblem() }
$('logoFile').onchange = e => {
  const f = e.target.files[0]
  if (!f) return
  const rd = new FileReader()
  rd.onload = () => { state.logo = rd.result; applyEmblem() }
  rd.onerror = () => { state.logo = null; applyEmblem() }
  rd.readAsDataURL(f)
}

function useSeed(v) {
  const s = String(v).replace(/\D/g, '')
  if (!s) return
  if (s.length === 5) { const fam = +s[0] - 1; if (fam >= 0 && fam < FAMILIES.length) state.family = fam; state.seed = +s.slice(1) }
  else state.seed = +s.slice(-4)
  setTiles(); press(false)
}
$('seed').onchange = () => useSeed($('seed').value)
$('seed').onkeydown = e => { if (e.key === 'Enter') { useSeed($('seed').value); $('seed').blur() } }

const BRASS = ['#E7C47A', '#FFF0C2', '#C99A45', '#8A6224', '#5C3E12']
const GRAPHITE = ['#5C5C62', '#8E8E95', '#3E3E43', '#232326', '#18181A']
const STEEL = ['#9A9AA0', '#D4D4D8', '#7C7C82', '#4E4E54', '#38383C']
const STAMPS = [
  { name: 'Porcelain', body: ['#FFFFFF', '#FFFFFF', '#F4F4F2', '#DCDCD9', '#C9C9C6'], base: STEEL, foot: GRAPHITE, top: ['#FFFFFF', '#F0F0EE'], mark: '#C2C2BC' },
  { name: 'Sand', body: ['#F4EEE4', '#FBF7F0', '#E8DFD1', '#CBBFAE', '#B4A794'], base: BRASS, foot: GRAPHITE, top: ['#F6F0E6', '#E8DFD1'], mark: '#B4A794' },
  { name: 'Graphite', body: ['#5C5C62', '#8E8E95', '#45454A', '#2C2C30', '#1E1E21'], base: BRASS, foot: ['#2C2C30', '#4A4A50', '#1E1E21', '#121214', '#0A0A0B'], top: ['#4A4A50', '#36363B'], mark: '#202024' },
]
state.stamp = 0
const fillet = (z0, r0, rad, steps) => [...Array(steps + 1)].map((_, i) => { const a = i / steps * Math.PI / 2; return [z0 + rad * Math.sin(a), r0 - rad + rad * Math.cos(a), 'b'] })
const arc = (zc, rc, rad, a0, a1, n, m) => [...Array(n + 1)].map((_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [zc + rad * Math.sin(a), rc + rad * Math.cos(a), m] })
const PROFILE = [[0, 78, 'i'], [2, 80, 'i'], [3.4, 80, 'i'], [3.6, 80, 'g'], [14, 80, 'g'], [16, 77, 'g'], [17, 70, 'd'], [19, 70, 'd'], [20, 80, 'k'], [23, 84, 'k'], [40, 86, 'k'], [44, 84, 'k'], [46, 80, 'd'], [47, 92, 'd'], ...arc(66, 96, 19, -90, 0, 9, 'b'), [112, 115, 'b'], ...arc(112, 93, 22, 0, 90, 12, 'b')]
const TOPR = 91, TOPZ = 134
const SLICES = (() => {
  const out = []
  for (let k = 0; k < PROFILE.length - 1; k++) {
    const [z0, r0] = PROFILE[k], [z1, r1, m] = PROFILE[k + 1]
    const n = Math.max(1, Math.round(Math.abs(z1 - z0) / 4))
    for (let i = (k === 0 ? 0 : 1); i <= n; i++) { const u = i / n; out.push([z0 + (z1 - z0) * u, r0 + (r1 - r0) * u, m]) }
  }
  return out
})()
const CAM_FLAT = { th: 0, d: 6000, k: 1, cx: null, cy: null }
const CAM_POV = { th: 46, d: 1500, k: document.documentElement.dataset.layout === 'desk' ? 1.75 : 1.3, cx: 300, cy: document.documentElement.dataset.layout === 'desk' ? 520 : 535 }
let cam = null
const settle3 = x => 1 - (1 - x) ** 3 * (1 + 3 * x), sine = x => .5 - .5 * Math.cos(Math.PI * x), glide = x => .5 * settle3(x) + .5 * x * x * (3 - 2 * x)
function camAt(e, se = e) {
  const d = Math.exp(Math.log(CAM_FLAT.d) + (Math.log(CAM_POV.d) - Math.log(CAM_FLAT.d)) * e)
  const k = CAM_FLAT.k + (CAM_POV.k - CAM_FLAT.k) * e
  return { th: CAM_POV.th * se * Math.PI / 180, d, F: k * d, Tx: state.x, Ty: state.y, cx: state.x + (CAM_POV.cx - state.x) * e, cy: state.y + (CAM_POV.cy - state.y) * e }
}
function project(c, x, y, z) {
  const Y = y - c.Ty, D = c.d - Y * Math.sin(c.th) - z * Math.cos(c.th)
  return [c.cx + c.F * (x - c.Tx) / D, c.cy + c.F * (Y * Math.cos(c.th) - z * Math.sin(c.th)) / D, c.F / D]
}
function applyCamera(c) {
  const w = $('stage').getBoundingClientRect().width, sc = 600 / w
  const sn = Math.sin(c.th), cs = Math.cos(c.th), W0 = c.d + c.Ty * sn
  const h11 = c.F, h12 = -c.cx * sn, h13 = c.cx * W0 - c.F * c.Tx
  const h21 = 0, h22 = -c.cy * sn + c.F * cs, h23 = c.cy * W0 - c.F * cs * c.Ty
  const h31 = 0, h32 = -sn, h33 = W0
  const m = [h11 / h33, h21 / h33, 0, h31 * sc / h33, h12 / h33, h22 / h33, 0, h32 * sc / h33, 0, 0, 1, 0, h13 / sc / h33, h23 / sc / h33, 0, 1]
  $('world').style.transform = `matrix3d(${m.map(v => +v.toFixed(8)).join(',')})`
}
function ring(c, bx, by, z, r, n = r > 60 ? 96 : 56) {
  let d = ''
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const [px, py] = project(c, bx + Math.cos(a) * r, by + Math.sin(a) * r, z); d += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1) }
  return d + 'Z'
}
function paint(id, cols, a, b) {
  const g = $(id)
  g.setAttribute('x1', a[0].toFixed(1)); g.setAttribute('y1', a[1].toFixed(1)); g.setAttribute('x2', b[0].toFixed(1)); g.setAttribute('y2', b[1].toFixed(1))
  ;[...g.children].forEach((st, i) => st.setAttribute('stop-color', cols[i]))
}
function drawStamper(c, h, off = [0, 0], squash = 0, cling = 0) {
  const st = STAMPS[state.stamp], ks = state.scale / .685
  const az = 225, el = 40
  const inkCol = hexOf(rgb(WAXES[state.wax].c).map(v => v * .82))
  const rad = az * Math.PI / 180, L = [Math.cos(rad), Math.sin(rad)]
  const reach = .5 / Math.tan(Math.max(16, el) * Math.PI / 180)
  const bx = state.x + off[0], by = state.y + off[1], zk = 1 - squash * .07, rk = 1 + squash * .035
  const A = project(c, bx + L[0] * 115 * ks, by + L[1] * 115 * ks, 92 * ks + h), B = project(c, bx - L[0] * 115 * ks, by - L[1] * 115 * ks, 92 * ks + h)
  paint('gBody', st.body, A, B)
  const A2 = project(c, bx + L[0] * 86 * ks, by + L[1] * 86 * ks, 24 * ks + h), B2 = project(c, bx - L[0] * 86 * ks, by - L[1] * 86 * ks, 24 * ks + h)
  paint('gBase', st.base, A2, B2)
  paint('gFoot', st.foot, A2, B2)
  let body = '', shadow = ''
  if (cling > .05) {
    const wax = rgb(WAXES[state.wax].c), pinch = Math.min(1, cling / 4)
    paint('gNeck', [1.0, .74, .56, .4, .34].map(k => hexOf(wax.map(v => v * k))), A2, B2)
    for (let n = 0; n <= 8; n++) {
      const q = n / 8, r = (80 + 6 * (1 - q) ** 2.5 - 1.2 * pinch * Math.sin(Math.PI * q)) * ks * rk, d = ring(c, bx, by, cling * q, r)
      body += `<path d="${d}" fill="url(#gNeck)"/><path d="${d}" fill="#000" opacity="${(.1 + .3 * q).toFixed(3)}"/>`
    }
  }
  for (let i = 0; i < SLICES.length; i++) {
    const [z0, r0, m] = SLICES[i], z = z0 * ks * zk + h, r = r0 * ks * rk
    const fill = m === 'b' ? 'url(#gBody)' : m === 'g' ? 'url(#gBase)' : m === 'k' ? 'url(#gFoot)' : m === 'i' ? inkCol : '#0E0E10'
    const dPath = ring(c, bx, by, z, r)
    body += `<path d="${dPath}" fill="${fill}"/>`
    const nx = SLICES[i + 1]
    if (nx && m !== 'd') {
      const slope = (r0 - nx[1]) / Math.max(.5, nx[0] - z0)
      if (slope > .05) body += `<path d="${dPath}" fill="${m === 'g' ? st.base[1] : '#fff'}" opacity="${Math.min(m === 'g' ? .55 : .3, slope * (m === 'g' ? .2 : .2)).toFixed(3)}"/>`
      else if (slope < -.05 && m === 'b') body += `<path d="${dPath}" fill="#000" opacity="${Math.min(.18, -slope * .12).toFixed(3)}"/>`
    }
    if (i % 3 === 0) {
      const sx = bx - L[0] * z * reach, sy = by - L[1] * z * reach
      shadow += `<path d="${ring(c, sx, sy, 0, r, 28)}"/>`
    }
  }
  placeFace(c, bx, by, TOPZ * ks * zk + h, TOPR * ks * rk)
  $('stBody').innerHTML = body
  $('stShadow').innerHTML = shadow
  $('stShadow').setAttribute('opacity', (DESK && h > 400 ? Math.max(0, .14 * (1 - (h - 400) / 450)) : h > 400 ? .14 : Math.max(.1, .34 - h * .0006)).toFixed(3))
  $('stBlur').setAttribute('stdDeviation', Math.min(40, 4 + h * .05).toFixed(2))
  const near = Math.max(0, 1 - h / 30)
  $('stAO').innerHTML = near > 0 ? `<path d="${ring(c, bx, by, 0, 84 * ks * rk, 40)}" fill="#1A0E08"/>` : ''
  $('stAO').setAttribute('opacity', (near * .5).toFixed(3))
}
function placeFace(c, bx, by, Z, R) {
  const face = $('face'), w = $('stage').getBoundingClientRect().width, sc = 600 / w
  const sn = Math.sin(c.th), cs = Math.cos(c.th), W0 = c.d + c.Ty * sn - Z * cs
  if (!faceSize) {
    const c0 = camAt(0), z0 = TOPZ * (state.scale / .685) + SET_H
    faceSize = 2 * R * (c0.F / (c0.d - z0)) / sc
    face.style.width = face.style.height = faceSize.toFixed(2) + 'px'
    face.style.setProperty('--u', (faceSize / 100).toFixed(3) + 'px')
    face.style.setProperty('--cell', (faceSize * .22).toFixed(2) + 'px')
  }
  const L0 = faceSize, q = 2 * R / L0
  const x0 = bx - R, y0 = by - R
  const Xu = c.F * q, Xv = -c.cx * sn * q, Xc = c.F * x0 - c.cx * sn * y0 + c.cx * W0 - c.F * c.Tx
  const k2 = -c.cy * sn + c.F * cs
  const Yu = 0, Yv = k2 * q, Yc = k2 * y0 + c.cy * W0 - c.F * cs * c.Ty - c.F * Z * sn
  const Wu = 0, Wv = -sn * q * sc, Wc = (-sn * y0 + W0) * sc
  const m = [Xu, Yu, 0, Wu, Xv, Yv, 0, Wv, 0, 0, 1, 0, Xc, Yc, 0, Wc].map(v => v / Wc)
  face.style.transform = `matrix3d(${m.map(v => +v.toFixed(8)).join(',')})`
}
function setPool(on) {
  for (const id of ['rim', 'recessCircle', 'recess', 'emblem']) $(id).style.display = on ? 'none' : ''
  const t = on ? 'translate(300px, 370px) scale(.8) translate(-300px, -370px)' : ''
  $('sealG').style.transform = t
  $('shadowG').style.transform = t
}
const DESK = document.documentElement.dataset.layout === 'desk'
const ICON_SVG = (name, inv) => `<svg class="ic" aria-hidden="true"><use href="#${inv ? 'iv' : 'i'}-${name}"/></svg>`
function setText(btn, text) { const ic = btn.querySelector('svg.ic'); btn.textContent = text; if (ic) btn.prepend(ic) }
function iconFor(text) { return /fold/i.test(text) ? 'fold' : /hold|seal it/i.test(text) ? 'stamp' : /seal/i.test(text) ? 'seal' : /next|read/i.test(text) ? 'read' : '' }
function setIcon(btn, name, inv) { const ic = btn.querySelector('svg.ic'); if (!name) { if (ic) ic.remove(); return } if (!ic) btn.insertAdjacentHTML('afterbegin', ICON_SVG(name, inv)); else ic.firstElementChild.setAttribute('href', `#${inv ? 'iv' : 'i'}-${name}`) }
if (DESK) { PAPERS[3].c = '#F5ECE7'; WAXES[2].c = '#68142A'; state.scale = .58; WAXES[0] = { name: 'Ocean', c: '#24466B' }; WAXES[1] = { name: 'Rust', c: '#9C3A22' }; WAXES[3] = { name: 'Forest', c: '#25523D' }; WAXES[4] = { name: 'Old gold', c: '#B88A2F' }; WAXES[7] = { name: 'Rose', c: '#C98F8F' } }
const setHeight = () => DESK ? 3400 : innerWidth <= 700 ? 2750 : 2100
let SET_H = setHeight()
let faceSize = 0
const T = { tilt: 760, approach: 140, press: 220, hold: 260, rise: 850 }
const RELEASE = (() => {
  const wh = 2 * Math.PI * 3.2, k = wh * wh, ch = 2 * .42 * wh, V = 52, Tr = .09, L = 820, Tl = .85, dt = .00025
  const hand = (t, tb) => {
    let p = t < Tr ? V * t * t / (2 * Tr) : V * (t - Tr / 2), v = t < Tr ? V * t / Tr : V
    if (tb !== null && t > tb) { const s = t - tb; p += L * (s / Tl) ** 3; v += 3 * L * s * s / Tl ** 3 }
    return [p, v]
  }
  const ys = new Float32Array(2601)
  let y = 0, v = 0, K = 2600, stage = 0, tb = null
  for (let n = 0; n <= 2600 * 4; n++) {
    const t = n * dt, [p, pv] = hand(t, tb)
    let F = k * (p - y) + ch * (pv - v)
    if (stage < 2) F -= K * y + 2 * 1.15 * Math.sqrt(K + k) * v
    v += F * dt; y += v * dt
    if (y < 0) { y = 0; v = Math.max(0, v) }
    if (stage === 0 && y >= 2.2) { stage = 1; K = 1100 }
    if (stage === 1 && y >= 5.6) { stage = 2; tb = t }
    if (n % 4 === 0) ys[n / 4] = y
  }
  return { ys, tb: tb * 1000 }
})()
const releaseAt = ms => { const i = Math.min(2599, Math.floor(ms)), f = Math.min(1, ms - i); return RELEASE.ys[i] + (RELEASE.ys[i + 1] - RELEASE.ys[i]) * f }
let pressing = false, pressAnim = null
function frameAt(t) {
  const a = T.tilt, b = a + T.approach, c = b + T.press, d = c + T.hold, tb = RELEASE.tb, g = d + tb + 260 + T.rise
  const smooth = x => x * x * (3 - 2 * x)
  let u = 1, p = 1, h, off = [0, 0], push = 0, spread = 0, cling = 0
  if (t < b) { const y = Math.min(1, t / a); u = glide(y); p = sine(y); const x = t / b, L = 4.5, eL = Math.exp(-L); h = 10 + (SET_H - 10) * (Math.exp(-L * x) - eL) / (1 - eL) + ((SET_H - 10) * L * eL / (1 - eL) - 30 * b / T.press) * (x ** 3 - x ** 2) }
  else if (t < c) { const v = (t - b) / T.press; h = 10 * (1 - v) ** 3; spread = 1 - h / 10; push = smooth(v) }
  else if (t < d) { h = 0; spread = 1; push = 1 }
  else {
    const s = t - d
    h = s < 2600 ? releaseAt(s) : 4000; spread = 1
    cling = s < tb ? h : 0
    off = [0, -640 * Math.pow(Math.min(h, 4000) / 790, 4 / 3)]
    push = 1 - smooth(Math.min(1, s / (tb + 200)))
    const r = Math.max(0, Math.min(1, (s - tb - 260) / T.rise))
    u = 1 - settle3(r); p = 1 - sine(r)
  }
  return { u, p, h, off, squash: 0, push, spread, cling, contact: t >= b, done: t >= g }
}
const setLabel = () => DESK ? 'Hold to seal' : TOUCH ? 'Press and hold to seal' : 'Seal the letter'
const deskLine = mode => mode === 'start' ? '' : mode === 'write' ? writeLine() : document.body.dataset.recipient ? 'A letter, sealed for you\nSomeone sealed it for you.' : mode === 'done' ? 'Sealed.' : mode === 'set' ? '' : mode === 'letter' && !afterNote() ? `${CONTENT ? CONTENT.credit : 'William Adelman to his wife, the Pacific, 1944'}\n${letterLine()}` : letterLine()
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches
let skipFn = null, skipDown = 0
function armSkip(fn) { if (!DESK) return; skipFn = fn; document.body.dataset.skip = '1' }
function disarmSkip() { skipFn = null; delete document.body.dataset.skip }
function doSkip() { if (!skipFn) return; const fn = skipFn; disarmSkip(); fn(); document.getElementById('stage').animate([{ opacity: .35 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }) }
document.addEventListener('pointerdown', e => { if (!skipFn || e.target.closest('#skipIt')) return; if (e.timeStamp - skipDown < 400) doSkip(); skipDown = e.timeStamp }, true)
let dockAnim = null
function dockMorph(apply) {
  const col = document.querySelector('.col')
  if (!DESK || !col || REDUCED) { apply(); return }
  const shown = () => getComputedStyle(col).display !== 'none'
  const flat = el => el.id === 'share' || getComputedStyle(el).display === 'contents' ? [...el.children].flatMap(flat) : [el]
  const rows = () => [...col.children].flatMap(flat).filter(el => el.getClientRects().length)
  const primary = () => [$('copyIt'), $('sealIt')].find(el => el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
  const was = shown(), r0 = was ? col.getBoundingClientRect() : null, prim0 = was ? primary() : null, w0 = prim0 ? prim0.getBoundingClientRect().width : 0, word0 = prim0 ? prim0.textContent : '', vis0 = new Map(was ? rows().map(el => [el, el.textContent]) : [])
  let ghost = null, ghostPill = null
  if (was) {
    ghost = col.cloneNode(true)
    const a = [col, ...col.querySelectorAll('*')], b = [ghost, ...ghost.querySelectorAll('*')]
    a.forEach((s, i) => { const cs = getComputedStyle(s); b[i].style.display = cs.display; b[i].style.opacity = cs.opacity; b[i].style.visibility = cs.visibility; b[i].style.textAlign = cs.textAlign; b[i].style.padding = cs.padding; b[i].style.transition = 'none'; if (s === prim0) { ghostPill = b[i]; b[i].style.width = cs.width; b[i].style.flex = 'none' } if (b[i].id) b[i].removeAttribute('id') })
    ghost.classList.add('dock-ghost'); ghost.style.width = r0.width + 'px'; ghost.style.height = r0.height + 'px'; ghost.style.minWidth = '0'
    document.body.appendChild(ghost)
  }
  apply()
  if (!shown()) { if (ghost) ghost.remove(); return }
  if (!was) return
  const r1 = col.getBoundingClientRect(), prim1 = primary(), solid = !!(prim0 && prim1), ease = 'cubic-bezier(.22,1,.36,1)', anims = []
  if (dockAnim) dockAnim.cancel()
  if (Math.abs(r0.width - r1.width) > 1 || Math.abs(r0.height - r1.height) > 1) {
    col.classList.add('morphing')
    const a = dockAnim = col.animate([{ width: r0.width + 'px', height: r0.height + 'px' }, { width: r1.width + 'px', height: r1.height + 'px' }], { duration: 560, easing: ease })
    a.onfinish = a.oncancel = () => { if (dockAnim === a) { col.classList.remove('morphing'); dockAnim = null } }
    anims.push(a)
  }
  const clipX = Math.max(0, (r0.width - r1.width) / 2), clipY = Math.max(0, r0.height - r1.height)
  if (clipX || clipY) anims.push(ghost.animate([{ clipPath: 'inset(0 0 0 0 round 36px)' }, { clipPath: `inset(${clipY}px ${clipX}px 0 ${clipX}px round 36px)` }], { duration: 560, easing: ease, fill: 'forwards' }))
  const out = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' })
  out.onfinish = () => ghost.remove()
  anims.push(out)
  for (const el of ghost.children) anims.push(el.animate([{ transform: 'none', filter: 'blur(0)' }, { transform: 'scale(.94)', filter: 'blur(3px)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' }))
  if (solid) {
    if (ghostPill) { ghostPill.style.background = 'none'; ghostPill.style.boxShadow = 'none'; ghostPill.style.setProperty('--p', '0%') }
    const w1 = prim1.getBoundingClientRect().width
    if (Math.abs(w0 - w1) > 1) anims.push(prim1.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: 560, easing: ease }))
    if (prim1.textContent !== word0) anims.push(prim1.animate({ color: ['rgba(255,255,255,0)', getComputedStyle(prim1).color] }, { duration: 240, delay: 100, easing: 'ease-out', fill: 'backwards' }))
  }
  let i = 0
  for (const el of rows()) { if ((solid && el === prim1) || vis0.get(el) === el.textContent) continue; anims.push(el.animate([{ opacity: 0, transform: 'scale(.92)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 420, delay: 110 + i++ * 26, easing: ease, fill: 'backwards' })) }
  anims.forEach(a => a.pause())
  const held = dockAnim ? [col, ...anims.filter(a => a.effect.target !== col && a.effect.target !== ghost && a.effect.target.parentElement !== ghost).map(a => a.effect.target)] : []
  if (dockAnim) { col.style.width = r0.width + 'px'; col.style.height = r0.height + 'px' }
  held.slice(1).forEach(el => { if (el !== prim1) el.style.opacity = '0' })
  const release = () => { col.style.width = col.style.height = ''; held.slice(1).forEach(el => { el.style.opacity = '' }) }
  let last = performance.now(), calm = 0
  const t0 = last, wait = now => { calm = now - last < 40 ? calm + 1 : 0; last = now; if (calm >= 2 || now - t0 > 700) { anims.forEach(a => a.playState === 'paused' && a.play()); Promise.all(anims.map(a => a.ready)).then(release, release) } else requestAnimationFrame(wait) }
  requestAnimationFrame(wait)
}
function setMode(mode) { dockMorph(() => setModeRaw(mode)) }
function setModeRaw(mode) {
  $('stage').dataset.mode = mode
  document.body.dataset.step = mode
  document.body.toggleAttribute('data-after', mode === 'letter' && !!afterNote())
  $('stepLine').textContent = DESK ? deskLine(mode) : document.body.dataset.recipient ? 'Someone sealed this letter for you.' : mode === 'done' ? 'Sealed. Send it to someone you love.' : mode === 'set' ? (TOUCH ? 'Swipe to choose, then press and hold.' : 'Swipe the stamp to choose its die, then seal the letter.') : letterLine()
  setText($('sealIt'), mode === 'done' ? 'Seal your own' : mode === 'set' ? setLabel() : mode === 'write' || (mode === 'intro' && write.from === 'write') ? 'Seal the letter' : mode === 'letter' && moreToRead() ? 'Next page' : 'Fold the letter')
  if (DESK) setIcon($('sealIt'), iconFor($('sealIt').textContent), true)
  $('sealIt').disabled = mode === 'intro' || (mode === 'write' && !writeHasWords())
  $('sealHint').textContent = mode === 'done' ? (document.body.dataset.recipient ? 'Tap the seal to break it open' : 'or tap the seal to pour it again') : 'or press Enter'
  if (mode === 'set') { $('stage').classList.add('cine'); $('world').style.transform = ''; drawStamper(camAt(0), SET_H); $('stage').classList.remove('cine'); $('stage').classList.add('holding') }
  else $('stage').classList.remove('holding')
  summary()
  placeUnsealHit()
}
const PAGE_QUERY = new URLSearchParams(location.search)
const b64u = s => btoa(String.fromCharCode.apply(null, new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64u = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))
let shareBase = '', startOver = () => { location.href = location.pathname }
/* embed:start */
const EMBED = PAGE_QUERY.has('embed') && window.parent !== window
const tellLibrary = msg => { if (EMBED) window.parent.postMessage({ loveLetter: true, ...msg }, location.origin) }
if (EMBED) { shareBase = '/library/love-letter'; startOver = () => { tellLibrary({ ask: 'clean' }); location.href = location.pathname + '?embed' } }
/* embed:end */
const TOUCH = matchMedia('(pointer:coarse)').matches
const PHONE = matchMedia('(max-width:700px),(pointer:coarse) and (max-height:500px)').matches
const LITE = PAGE_QUERY.has('lite') ? PAGE_QUERY.get('lite') !== '0' : true
const renderDpr = () => Math.min(window.devicePixelRatio || 1, LITE ? 2 : 3)
const FEEL = { tap: 20, fold: 24, flap: 36, wind: 14, contact: 38, seat: 72, beat: [22, 120, 34], strain: 16, free: 64, settle: 18, sealed: [26, 80, 42], refuse: [22, 70, 22] }
const buzz = (() => {
  let label = null
  const tick = () => {
    if (!label) {
      label = document.createElement('label')
      label.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;opacity:0'
      label.innerHTML = '<input type="checkbox" switch>'
      document.body.appendChild(label)
    }
    label.click()
  }
  return p => {
    try {
      if (navigator.vibrate) { navigator.vibrate(p); return }
      if (!Array.isArray(p)) { tick(); return }
      let at = 0
      p.forEach((v, i) => { if (i % 2 === 0) setTimeout(tick, at); at += v })
    } catch (e) {}
  }
})()
function svgSnapshot(canvas, svg, w, h, keepBlend = false) {
  const clone = svg.cloneNode(true), q = w / 600
  clone.setAttribute('width', w); clone.setAttribute('height', h)
  clone.style.visibility = ''; clone.style.opacity = ''; clone.style.display = ''
  clone.querySelectorAll('[data-relief]').forEach(el => el.setAttribute('surfaceScale', (+el.dataset.relief * q).toFixed(2)))
  if (!keepBlend) clone.querySelectorAll('[style]').forEach(el => { el.style.mixBlendMode = '' })
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone))
  return new Promise(res => {
    const img = new Image()
    img.onload = () => {
      try {
        canvas.width = w; canvas.height = h
        const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h)
        res(true)
      } catch (e) { res(false) }
    }
    img.onerror = () => res(false)
    img.src = url
  })
}
function snapshot(canvas) {
  const r = $('stage').getBoundingClientRect(), dpr = DESK ? 600 * DESK_BAKE / r.width : renderDpr()
  return svgSnapshot(canvas, $('seal'), Math.round(r.width * dpr), Math.round(r.height * dpr))
}
let snapsReady = null
function prepareSnaps() {
  if (state.mode === 'text') { snapsReady = Promise.resolve(false); return snapsReady }
  for (const g of ['sealG', 'shadowG']) $(g).style.visibility = ''
  const vis = $('seal').style.visibility
  setPool(true)
  const pool = snapshot($('snapPool'))
  setPool(false)
  const done = snapshot($('snapSeal'))
  if ($('stage').dataset.mode === 'set') for (const g of ['sealG', 'shadowG']) $(g).style.visibility = 'hidden'
  snapsReady = Promise.all([pool, done]).then(r => r[0] && r[1])
  return snapsReady
}
function showSnap(which) {
  $('snapPool').style.display = which === 'pool' ? 'block' : 'none'
  $('snapSeal').style.display = which === 'seal' ? 'block' : 'none'
  $('seal').style.visibility = which ? 'hidden' : ''
}
async function seal() {
  if (pressing) return
  if ($('stage').dataset.mode === 'start') return
  if ($('stage').dataset.mode === 'write') return commitWrite()
  if ($('stage').dataset.mode === 'letter') return advanceLetter()
  if ($('stage').dataset.mode === 'intro') return
  if (document.body.dataset.recipient) { startOver(); return }
  if ($('stage').dataset.mode === 'done') return bringStamp()
  pressing = true
  document.body.dataset.pressing = '1'
  $('stepLine').textContent = 'Pressing the seal into the warm wax.'
  const stage = $('stage')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) { for (const g of ['sealG', 'shadowG']) $(g).style.visibility = ''; setPool(false); stage.classList.remove('holding'); pressing = false; delete document.body.dataset.pressing; setMode('done'); afterSeal(); return }
  const needsHold = (TOUCH || DESK) && fingerDown
  const useSnaps = await (snapsReady || prepareSnaps())
  snapsReady = null
  for (const g of ['sealG', 'shadowG']) $(g).style.visibility = ''
  setPool(true)
  if (useSnaps) showSnap('pool')
  const drop = useSnaps ? [$('snapPool')] : ['sealG', 'shadowG'].map(g => $(g))
  const pours = drop.map(el => el.animate(useSnaps
    ? [{ opacity: 0, transform: 'scale(.56)' }, { opacity: 1, transform: 'scale(1)' }]
    : [{ opacity: 0, transform: 'translate(300px, 370px) scale(.45) translate(-300px, -370px)' }, { opacity: 1, transform: 'translate(300px, 370px) scale(.8) translate(-300px, -370px)' }],
    { duration: 640, delay: 120, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' }))
  stage.classList.add('cine'); stage.classList.remove('holding')
  const seatAt = T.tilt + T.approach + T.press, pullAt = seatAt + T.hold, total = pullAt + RELEASE.tb + 260 + T.rise
  const btn = $('sealIt'), wax = rgb(WAXES[state.wax].c)
  btn.style.setProperty('--fill-wax', WAXES[state.wax].c)
  btn.style.setProperty('--fill-ink', (.299 * wax[0] + .587 * wax[1] + .114 * wax[2]) > 160 ? '#111113' : '#FFFFFF')
  const windAt = [200, 380, 530, 650, 750, 830], strainAt = [.12, .34, .54, .7, .84].map(v => pullAt + v * RELEASE.tb)
  let skipped = false, t0 = 0, contact = false, held = 0, seated = false, freed = false, settled = false, back = false, backFrom = 0, backAt = 0, beatAt = 0, wound = 0, strained = 0
  const step = now => {
    if (!t0) { t0 = now; requestAnimationFrame(step); return }
    let t = now - t0 - held
    if (!back && !fingerDown && !(needsHold && !contact)) { if (!skipFn && !skipped) armSkip(() => { skipped = true }) } else if (skipFn) disarmSkip()
    if (skipped) t = total + 1
    if (needsHold && !fingerDown && !contact && !back) {
      back = true; backFrom = t; backAt = now
      for (const a of pours) { a.playbackRate = -2.2; a.play() }
      buzz(FEEL.refuse)
    }
    if (back) {
      t = backFrom - (now - backAt) * 2.2
      if (t <= 0) { cancelPress(pours); return }
    } else if (fingerDown && t > pullAt && held < 8000) { held += t - pullAt; t = pullAt }
    if (!back) {
      while (wound < windAt.length && t >= windAt[wound]) { if (!contact) buzz(FEEL.wind); wound++ }
      if (!seated && t >= seatAt) { seated = true; beatAt = now + 900; buzz(FEEL.seat) }
      else if (seated && fingerDown && t >= pullAt && now >= beatAt && held < 8000) { beatAt = now + 1100; buzz(FEEL.beat) }
      while (strained < strainAt.length && t >= strainAt[strained]) { buzz(FEEL.strain); strained++ }
      if (!freed && t >= pullAt + RELEASE.tb) { freed = true; buzz(FEEL.free) }
      if (!settled && t >= pullAt + RELEASE.tb + 220) { settled = true; buzz(FEEL.settle) }
    }
    const word = back ? setLabel() : t > pullAt || !fingerDown ? 'Sealing' : seated ? 'Let go to lift' : 'Keep holding'
    if (btn.textContent !== word) { setText(btn, word); if (DESK) btn.animate([{ color: 'rgba(255,255,255,0)' }, { color: '#FFFFFF' }], { duration: 180, easing: 'ease-out' }) }
    if (btn.dataset.word !== word) btn.dataset.word = word
    const fill = t <= seatAt ? t / seatAt : t <= pullAt ? 1 : 1 - (t - pullAt) / (total - pullAt)
    btn.style.setProperty('--p', `${(Math.max(0, fill) * 100).toFixed(1)}%`)
    const f = frameAt(t)
    const c = camAt(f.u, f.p)
    if (f.push) { c.F *= 1 + .01 * f.push }
    if (f.done) {
      $('world').style.transform = ''
      stage.classList.remove('cine')
      setPool(false)
      $('snapSeal').style.transform = ''
      if (LITE && useSnaps) showSnap('seal')
      else { showSnap(null); const sv = $('seal'); sv.style.display = 'none'; void sv.getBoundingClientRect(); sv.style.display = '' }
      $('stBody').innerHTML = ''; $('stShadow').innerHTML = ''; $('stAO').innerHTML = ''
      disarmSkip()
      pressing = false
      btn.style.setProperty('--p', '0%')
      btn.classList.remove('held')
      buzz(FEEL.sealed)
      dockMorph(() => { delete document.body.dataset.pressing; setModeRaw('done') })
      afterSeal()
      return
    }
    applyCamera(c)
    if (f.contact && !contact) {
      contact = true
      buzz(FEEL.contact)
      if (useSnaps) showSnap('seal'); else setPool(false)
    }
    if (contact) {
      const k = .82 + .18 * f.spread
      if (useSnaps) $('snapSeal').style.transform = `scale(${k.toFixed(4)})`
      else for (const g of ['sealG', 'shadowG']) $(g).style.transform = `translate(300px, 370px) scale(${k.toFixed(4)}) translate(-300px, -370px)`
    }
    drawStamper(c, f.h, f.off, f.squash, f.cling)
    requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
function cancelPress(pours) {
  disarmSkip()
  for (const a of pours) a.cancel()
  showSnap(null)
  setPool(false)
  for (const g of ['sealG', 'shadowG']) $(g).style.visibility = 'hidden'
  $('sealIt').style.setProperty('--p', '0%')
  $('sealIt').classList.remove('held')
  pressing = false
  delete document.body.dataset.pressing
  setModeRaw('set')
  $('stepLine').textContent = 'Keep holding until the stamp touches the wax.'
  if (DESK) flashLabel($('sealIt'), 'Hold it longer')
  syncWheels()
  queueSnaps()
}
function syncWheels() {
  wheelHold = performance.now() + 400
  setWheel($('wEmblem'), emblemIndex(), false); setWheel($('wShape'), state.family, false)
  requestAnimationFrame(() => { setWheel($('wEmblem'), emblemIndex(), false); setWheel($('wShape'), state.family, false); blurCells($('wEmblem')); blurCells($('wShape')) })
}
function bringStamp() {
  showSnap(null)
  state.seed = Math.floor(Math.random() * 9000) + 1000
  applyShape(); seedLight()
  setMode('set')
  syncWheels()
  queueSnaps()
  for (const el of [$('stBody'), $('stShadow'), $('face')]) el.animate([{ opacity: 0, transform: el.id === 'face' ? el.style.transform + ' translate(0, -18px)' : 'translateY(-18px)' }, { opacity: 1, transform: el.id === 'face' ? el.style.transform : 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' })
}
function press(reseed = true) {
  if ($('stage').dataset.mode === 'done') { bringStamp(); return }
  if ($('stage').dataset.mode === 'set') { if (reseed) { state.seed = Math.floor(Math.random() * 9000) + 1000; applyShape(); seedLight(); drawStamper(camAt(0), SET_H) } return }
}
const grab = $('grab')
const pointers = new Map()
let drag = null
function stageUnits() { return 600 / $('stage').getBoundingClientRect().width }
grab.addEventListener('pointerdown', e => {
  grab.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, [e.clientX, e.clientY])
  if (pointers.size === 1) drag = { x0: e.clientX, y0: e.clientY, sx: state.x, sy: state.y, moved: false }
  else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]
    drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), k0: state.scale, moved: true }
  }
})
grab.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId) || !drag) return
  pointers.set(e.pointerId, [e.clientX, e.clientY])
  if (drag.pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()]
    setScale(drag.k0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / drag.pinch, false)
    return
  }
  const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0
  if (!drag.moved && Math.hypot(dx, dy) < 6) return
  drag.moved = true
  grab.classList.add('dragging')
  const u = stageUnits()
  state.x = drag.sx + dx * u
  state.y = drag.sy + dy * u
  previewPlace()
})
function release(e) {
  if (!pointers.has(e.pointerId)) return
  pointers.delete(e.pointerId)
  if (pointers.size) return
  grab.classList.remove('dragging')
  if (drag && !drag.moved && e.type === 'pointerup') press(true)
  else {
    if (Math.hypot(state.x - HOME[0], state.y - HOME[1]) < 16 * state.scale) { state.x = HOME[0]; state.y = HOME[1] }
    applyPlace()
  }
  drag = null
}
grab.addEventListener('pointerup', release)
grab.addEventListener('pointercancel', release)
let wheelCommit = 0
grab.addEventListener('wheel', e => {
  if (!e.ctrlKey) return
  e.preventDefault()
  setScale(state.scale * Math.exp(-e.deltaY * .01), false)
  clearTimeout(wheelCommit)
  wheelCommit = setTimeout(applyPlace, 160)
}, { passive: false })
grab.addEventListener('keydown', e => {
  const step = e.shiftKey ? 20 : 4
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
  if (moves[e.key]) { e.preventDefault(); state.x += moves[e.key][0]; state.y += moves[e.key][1]; applyPlace() }
  else if (e.key === '+' || e.key === '=') { e.preventDefault(); setScale(state.scale + .05) }
  else if (e.key === '-') { e.preventDefault(); setScale(state.scale - .05) }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(true) }
})
$('sealSize').oninput = () => setScale(SIZE_MIN + (SIZE_MAX - SIZE_MIN) * $('sealSize').value / 100, false)
$('sealSize').onchange = () => applyPlace()
$('press').onclick = e => { e.preventDefault(); press(true) }
$('copySeed').onclick = async () => {
  const v = $('seed').value
  try { await navigator.clipboard.writeText(v) } catch { $('seed').select(); document.execCommand('copy'); $('seed').blur() }
  $('chip').classList.add('copied'); $('chipLabel').textContent = 'Copied'
  clearTimeout(copySeed.t); copySeed.t = setTimeout(() => { $('chip').classList.remove('copied'); $('chipLabel').textContent = 'Seed' }, 1400)
}
const copySeed = {}
$('seed').onfocus = () => $('seed').select()

const lamp = $('lamp')
let lampRaf = 0, lampDown = false
function lampTo(e) {
  const r = $('stage').getBoundingClientRect()
  const m = lampMargin()
  const hx = Math.min(600 - m, Math.max(m, (e.clientX - r.left) / r.width * 600))
  const hy = Math.min(750 - m, Math.max(m, (e.clientY - r.top) / r.height * 750))
  state.lampX = HOME[0] + (hx - HOME[0]) * LAMP_REACH
  state.lampY = HOME[1] + (hy - HOME[1]) * LAMP_REACH
  if (!lampRaf) lampRaf = requestAnimationFrame(() => { lampRaf = 0; applyLight() })
}
lamp.addEventListener('pointerdown', e => { lampDown = true; lamp.classList.add('dragging'); lamp.setPointerCapture(e.pointerId); $('stage').classList.add('lamp-used') })
lamp.addEventListener('pointermove', e => { if (lampDown) lampTo(e) })
const lampUp = () => { if (!lampDown) return; lampDown = false; lamp.classList.remove('dragging'); applyPaperLight() }
lamp.addEventListener('pointerup', lampUp)
lamp.addEventListener('pointercancel', lampUp)
lamp.addEventListener('keydown', e => {
  const step = (e.shiftKey ? 80 : 20) * LAMP_REACH
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
  if (!moves[e.key]) return
  e.preventDefault()
  state.lampX = Math.min(HOME[0] + 280 * LAMP_REACH, Math.max(HOME[0] - 280 * LAMP_REACH, state.lampX + moves[e.key][0]))
  state.lampY = Math.min(HOME[1] + 360 * LAMP_REACH, Math.max(HOME[1] - 350 * LAMP_REACH, state.lampY + moves[e.key][1]))
  applyLight(); applyPaperLight()
})

function showTab(name) {
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)))
  document.querySelectorAll('.tray').forEach(t => { t.hidden = t.dataset.tray !== name })
  $('stage').dataset.tab = name
  if (name === 'light') {
    lamp.classList.remove('intro'); void lamp.offsetWidth; lamp.classList.add('intro')
    clearTimeout(showTab.t); showTab.t = setTimeout(() => lamp.classList.remove('intro'), 2700)
  }
}
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab))
document.querySelector('.tabs').addEventListener('keydown', e => {
  const tabs = [...document.querySelectorAll('.tabs button')]
  const i = tabs.findIndex(b => b.getAttribute('aria-selected') === 'true')
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!d) return
  e.preventDefault()
  const n = tabs[(i + d + tabs.length) % tabs.length]
  showTab(n.dataset.tab); n.focus()
})
function names() {
  $('stampName').textContent = STAMPS[state.stamp].name
  $('waxName').textContent = WAXES[state.wax].name
  $('paperName').textContent = PAPERS[state.paper].name
}
STAMPS.forEach((st, i) => {
  const b = document.createElement('button')
  b.className = 'tile'; b.title = st.name; b.setAttribute('aria-label', st.name + ' stamp')
  b.innerHTML = `<svg viewBox="0 0 44 44"><defs><linearGradient id="ti${i}" x1="0" x2="1"><stop offset="0" stop-color="${st.body[1]}"/><stop offset=".35" stop-color="${st.body[2]}"/><stop offset="1" stop-color="${st.body[4]}"/></linearGradient><linearGradient id="tb${i}" x1="0" x2="1"><stop offset="0" stop-color="${st.base[1]}"/><stop offset="1" stop-color="${st.base[4]}"/></linearGradient></defs><path d="M13 34V16a9 9 0 0 1 9-9a9 9 0 0 1 9 9v18z" fill="url(#ti${i})"/><rect x="12" y="33" width="20" height="4" rx="1" fill="url(#tb${i})"/></svg>`
  b.onclick = () => { state.stamp = i; markStamps(); names() }
  $('stampTiles').appendChild(b)
})
function markStamps() { document.querySelectorAll('#stampTiles .tile').forEach((b, i) => b.setAttribute('aria-pressed', String(i === state.stamp))) }
markStamps()
showTab('wax')
const EMBLEMS = [{ name: 'Flower', motif: 1 }, { name: 'Tree', motif: 2 }, { name: 'Initials' }, ...(DESK ? [{ name: 'Logo', own: true }] : []), { name: '豆豆 · 环', logo: window.DOUDOU_RING }, { name: '豆豆 · 芯', logo: window.DOUDOU_BEAN }]
const SHAPE_NAMES = ['classic', 'round', 'oval', 'heart', 'hexagon', 'square', 'spill']
const SET_PAPERS = DESK ? [3, 0, 1, 2, 6, 5, 4, 8] : [3, 0, 1, 2], SET_WAXES = DESK ? [2, 1, 4, 3, 0, 5, 7, 6] : [2, 3, 0, 1, 4, 5]
const pickTone = (c, k) => hexOf(rgb(c).map(v => v * k))
const pickRing = c => { const [r, g, b] = rgb(c); return .299 * r + .587 * g + .114 * b > 165 ? pickTone(c, .62) : c }
function envelopeSwatch(c) { const light = rgb(c).reduce((a, v) => a + v, 0) > 240, edge = light ? pickTone(c, .78) : hexOf(rgb(c).map(v => v + (255 - v) * .32)); return `<svg width="32" height="24" viewBox="0 0 32 24"><rect class="ring" x="0" y="0" width="32" height="24" rx="7" fill="none" stroke="${pickRing(c)}" stroke-width="2"/><g class="body"><rect x=".5" y=".5" width="31" height="23" rx="4" fill="${c}" stroke="${light ? edge : c}"/><path d="M1.5 2.5L16 13L30.5 2.5" fill="none" stroke="${edge}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></g></svg>` }
function paperTabIcon(c) { const [r, g, b] = rgb(c), lum = .299 * r + .587 * g + .114 * b, edge = lum > 165 ? pickTone(c, .66) : pickTone(c, .72), fold = lum > 165 ? pickTone(c, .74) : hexOf(rgb(c).map(v => v + (255 - v) * .3)); return `<svg class="ic tabic" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="tgP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient></defs><rect x="1.5" y="4.5" width="21" height="15" rx="3" fill="${c}"/><rect x="1.5" y="4.5" width="21" height="15" rx="3" fill="url(#tgP)"/><path d="M3.2 6.4L12 12.6L20.8 6.4" fill="none" stroke="${fold}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="1.5" y="4.5" width="21" height="15" rx="3" fill="none" stroke="${edge}" stroke-opacity="${lum > 165 ? 1 : .55}"/></svg>` }
function waxTabIcon(c) { const [r, g, b] = rgb(c), lum = .299 * r + .587 * g + .114 * b, d = 'M12 2.6C12 2.6 4.8 10.6 4.8 15.4A7.2 7.2 0 0 0 19.2 15.4C19.2 10.6 12 2.6 12 2.6Z'; return `<svg class="ic tabic" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="tgW" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs><path d="${d}" fill="${c}"/><path d="${d}" fill="url(#tgW)"/><path d="M8.6 14.2C8.9 12.6 9.9 11 10.9 9.8" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>${lum > 165 ? `<path d="${d}" fill="none" stroke="${pickTone(c, .66)}"/>` : ''}</svg>` }
function emblemTabIcon() {
  const disc = '<defs><radialGradient id="tgE" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#55555A"/><stop offset="1" stop-color="#141416"/></radialGradient><clipPath id="tgEc"><circle cx="12" cy="12" r="10.5"/></clipPath></defs>'
  if (wantLogo) return `<svg class="ic tabic" viewBox="0 0 24 24" aria-hidden="true">${disc}<circle cx="12" cy="12" r="10.5" fill="url(#tgE)"/><use href="#i-save" x="6" y="6" width="12" height="12" fill="#FFFFFF" color="#FFFFFF"/></svg>`
  if (state.mode === 'logo' && state.logo) return `<svg class="ic tabic" viewBox="0 0 24 24" aria-hidden="true">${disc}<circle cx="12" cy="12" r="10.5" fill="#FFFFFF" stroke="#C7C7CC"/><image href="${state.logo}" x="5" y="5" width="14" height="14" preserveAspectRatio="xMidYMid meet" clip-path="url(#tgEc)"/></svg>`
  if (state.mode === 'logo') return `<svg class="ic tabic" viewBox="0 0 24 24" aria-hidden="true">${disc}<circle cx="12" cy="12" r="10.5" fill="url(#tgE)"/><use href="${MOTIFS[state.motif].href}" x="5.5" y="5.5" width="13" height="13" fill="#FFFFFF" color="#FFFFFF"/></svg>`
  const t = embEsc(($('text').value.trim() || 'S').toUpperCase()), [fam, wt] = $('font').value.split('|'), fs = t.length === 1 ? 13 : t.length === 2 ? 10 : 7.6
  return `<svg class="ic tabic" viewBox="0 0 24 24" aria-hidden="true">${disc}<circle cx="12" cy="12" r="10.5" fill="url(#tgE)"/><text x="12" y="12.6" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="${fam}" font-weight="${wt}" font-size="${fs}" letter-spacing=".04em">${t}</text></svg>`
}
function syncTabIcons() { const p = $('pickPaper'), w = $('pickWax'), e = $('pickEmblem'); if (!p || !w) return; p.querySelector('.ic').outerHTML = paperTabIcon(PAPERS[state.paper].c); w.querySelector('.ic').outerHTML = waxTabIcon(WAXES[state.wax].c); if (e) e.querySelector('.ic').outerHTML = emblemTabIcon() }
function embEsc(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;') }
let ownLogo = null
const EMB_FONTS = [['Cormorant Garamond|600', 'Cormorant'], ['Cinzel|500', 'Cinzel'], ['Playfair Display|500', 'Playfair'], ['Pinyon Script|400', 'Script']]
let wantLogo = false
const embKind = () => wantLogo || (state.mode === 'logo' && state.logo) ? 'logo' : state.mode === 'text' ? 'text' : 'symbol'
function emblemCellHtml(e) {
  if (e.own) return ownLogo ? `<img class="emb-own" src="${ownLogo}" alt="">` : `<svg class="emb-up" viewBox="0 0 24 24"><use href="#i-save"/></svg>`
  if (e.logo) return `<img class="emb-own emb-stamp" style="width:calc(var(--cell) * .56);height:calc(var(--cell) * .56);object-fit:contain;display:block;filter:invert(1) brightness(.35)" src="${e.logo}" alt="">`
  if (e.motif === undefined) { const [fam, wt] = $('font').value.split('|'); return `<b style="font-family:'${fam}';font-weight:${wt}">${embEsc($('text').value.trim().toUpperCase() || 'SN')}</b>` }
  return `<svg viewBox="0 0 100 100"><use href="${MOTIFS[e.motif].href}" fill="currentColor" color="currentColor"/></svg>`
}
function syncEmblemUI() {
  if (!DESK || !$('embSeg')) return
  const inText = state.mode === 'text', kind = embKind(), seg = $('embSeg')
  if (seg.dataset.kind !== kind) { if (seg.dataset.kind && $('stage').dataset.mode === 'set' && document.querySelector('.ctl').dataset.pick === 'emblem') dockMorph(() => { seg.dataset.kind = kind }); else seg.dataset.kind = kind }
  document.querySelectorAll('.emb-font').forEach(b => b.setAttribute('aria-pressed', String(inText && b.dataset.f === $('font').value)))
  document.querySelectorAll('.emb-sym').forEach(b => b.setAttribute('aria-pressed', String(kind === 'symbol' && +b.dataset.m === state.motif)))
  const lg = $('embLogo')
  lg.dataset.name = 'SVG or PNG'
  lg.querySelector('.slot').innerHTML = ownLogo ? `<img src="${ownLogo}" alt="">` : ICON_SVG('save')
  lg.querySelector('.word').textContent = ownLogo ? 'Replace logo' : 'Upload logo'
  const [fam, wt] = $('font').value.split('|'); $('embText').style.fontFamily = `"${fam}"`; $('embText').style.fontWeight = wt
  syncTabIcons()
}
function emblemChanged(rebuild) {
  const el = $('wEmblem')
  el.querySelectorAll('.cell').forEach((c, i) => { const e = EMBLEMS[i]; if (e && (e.own ? rebuild : e.motif === undefined)) c.innerHTML = emblemCellHtml(e) })
  wheelHold = performance.now() + 400; setWheel(el, emblemIndex(), !rebuild); blurCells(el)
  if ($('stage').dataset.mode === 'set') { drawStamper(camAt(0), SET_H); queueSnaps() }
  summary(); syncEmblemUI()
}
function waxSwatch(c, i) { const pts = [], N = 48, p1 = i * 1.7, p2 = i * 2.9; for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2, r = 13.5 + .34 * Math.cos(3 * a + p1) + .22 * Math.cos(5 * a + p2); pts.push((k ? 'L' : 'M') + (15 + Math.cos(a) * r).toFixed(2) + ' ' + (15 + Math.sin(a) * r).toFixed(2)) } const d = pts.join('') + 'Z'; return `<svg width="30" height="30" viewBox="0 0 30 30"><path class="ring" d="${d}" fill="none" stroke="${pickRing(c)}" stroke-width="2"/><path class="body" d="${d}" fill="${c}"/></svg>` }
function wheelItems(el, items) {
  el.innerHTML = '<div class="strip-pad"></div>' + items.map((html, i) => `<div class="cell" data-i="${i}">${html}</div>`).join('') + '<div class="strip-pad"></div>'
}
function shapeGlyph(i) {
  const f = FAMILIES[i], p = pour(f, f.id === 'classic' ? 11 : 1368)
  return `<svg viewBox="96 166 408 408"><path d="${skirt(p, 1)}" fill="currentColor" opacity=".16"/><path d="${skirt(p, 1)}" fill="none" stroke="currentColor" stroke-width="20"/><path d="${die(p, REC + 6)}" fill="none" stroke="currentColor" stroke-width="12" opacity=".6"/></svg>`
}
wheelItems($('wEmblem'), EMBLEMS.map(e => emblemCellHtml(e)))
wheelItems($('wShape'), FAMILIES.map((f, i) => shapeGlyph(i)))
function rowH() { return faceSize * .22 }
function wheelIndex(el) { return Math.round(el.scrollLeft / rowH()) }
function blurCells(el) {
  const r = el.getBoundingClientRect(), mid = r.left + r.width / 2, cw = rowH() * (r.width / el.clientWidth || 1)
  el.querySelectorAll('.cell').forEach(it => {
    const b = it.getBoundingClientRect(), d = Math.min(2.2, Math.abs(b.left + b.width / 2 - mid) / cw)
    it.style.filter = d < .08 ? '' : `blur(${(Math.pow(d, 1.4) * faceSize * .006).toFixed(2)}px)`
    it.style.opacity = (1 - Math.min(.55, d * .28)).toFixed(3)
  })
}
function markWheel(el, idx) {
  el.querySelectorAll('.cell').forEach((it, i) => it.classList.toggle('on', i === idx))
  const name = el.id === 'wEmblem' ? EMBLEMS[idx]?.name : FAMILIES[idx]?.name
  el.setAttribute('aria-valuetext', name)
  const cap = DESK && name && el.parentElement.querySelector('.rowcap')
  if (cap && cap.textContent !== name.toUpperCase()) { cap.textContent = name.toUpperCase(); if (!REDUCED) cap.animate([{ opacity: .35, transform: 'translateY(2px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' }) }
}
function setWheel(el, idx, smooth) { el.scrollTo({ left: idx * rowH(), behavior: smooth ? 'smooth' : 'instant' }); markWheel(el, idx) }
function emblemIndex() { if (wantLogo || (state.mode === 'logo' && state.logo && state.logo === ownLogo)) return EMBLEMS.findIndex(e => e.own); if (state.mode === 'logo' && state.logo) { const li = EMBLEMS.findIndex(e => e.logo === state.logo); if (li >= 0) return li } return state.mode === 'text' ? EMBLEMS.findIndex(e => e.motif === undefined && !e.own && !e.logo) : Math.max(0, EMBLEMS.findIndex(e => e.motif === state.motif && !e.own)) }
let wheelHold = 0
let snapTimer = 0
function queueSnaps() { snapsReady = null; clearTimeout(snapTimer); snapTimer = setTimeout(() => { if (dockAnim) { queueSnaps(); return } if (!pressing && $('stage').dataset.mode === 'set') (window.requestIdleCallback || setTimeout)(() => { if (!pressing) prepareSnaps() }) }, 350) }
function wheelChanged(el) {
  if (performance.now() < wheelHold || $('stage').dataset.mode !== 'set') return
  const idx = Math.max(0, Math.min(el.querySelectorAll('.cell').length - 1, wheelIndex(el)))
  markWheel(el, idx)
  if (el.id === 'wEmblem') {
    const e = EMBLEMS[idx]
    if (e.own) { wantLogo = !ownLogo; if (ownLogo && (state.mode !== 'logo' || state.logo !== ownLogo)) { state.mode = 'logo'; state.logo = ownLogo; applyEmblem() } }
    else if (e.logo) {
      wantLogo = false
      if (state.mode !== 'logo' || state.logo !== e.logo) { state.mode = 'logo'; state.logo = e.logo; applyEmblem() }
    }
    else {
      wantLogo = false
      const mode = e.motif === undefined ? 'text' : 'logo'
      if (mode !== state.mode || state.logo || (mode === 'logo' && state.motif !== e.motif)) { state.mode = mode; if (e.motif !== undefined) state.motif = e.motif; state.logo = null; applyEmblem() }
    }
    if (DESK) { if (window.pickTabFn) pickTabFn('emblem'); syncEmblemUI() }
  } else if (idx !== state.family) { state.family = idx; applyShape(); seedLight() }
  if ($('stage').dataset.mode === 'set') { drawStamper(camAt(0), SET_H); queueSnaps() }
  summary()
}
for (const el of [$('wEmblem'), $('wShape')]) {
  if (DESK) {
    let acc = 0, gate = 0
    el.addEventListener('wheel', e => {
      if ($('stage').dataset.mode !== 'set' || pressing) return
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      e.preventDefault()
      acc += d
      if (Math.abs(acc) < 40 || e.timeStamp < gate) return
      const n = el.querySelectorAll('.cell').length, next = Math.max(0, Math.min(n - 1, wheelIndex(el) + Math.sign(acc)))
      acc = 0; gate = e.timeStamp + 170
      setWheel(el, next, true)
    }, { passive: false })
  }
  let tm = 0
  let br = 0
  el.addEventListener('scroll', () => { if (!br) br = requestAnimationFrame(() => { br = 0; blurCells(el) }); if (performance.now() < wheelHold) return; markWheel(el, wheelIndex(el)); clearTimeout(tm); tm = setTimeout(() => wheelChanged(el), 110) })
  el.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = el.querySelectorAll('.cell').length
    setWheel(el, Math.max(0, Math.min(n - 1, wheelIndex(el) + d)), true)
  })
  let drag = null
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0) return
    drag = { y: e.clientX, top: el.scrollLeft, moved: false, v: 0, t: e.timeStamp, last: e.clientX }
    el.setPointerCapture(e.pointerId); el.classList.add('dragging'); e.preventDefault()
  })
  el.addEventListener('pointermove', e => {
    if (!drag) return
    const dy = e.clientX - drag.y
    if (Math.abs(dy) > 3) drag.moved = true
    el.scrollLeft = drag.top - dy
    const dt = Math.max(1, e.timeStamp - drag.t)
    drag.v = drag.v * .6 + ((e.clientX - drag.last) / dt) * .4
    drag.t = e.timeStamp; drag.last = e.clientX
  })
  const end = e => {
    if (!drag) return
    const n = el.querySelectorAll('.cell').length
    el.classList.remove('dragging')
    let idx
    if (!drag.moved) { const it = document.elementFromPoint(e.clientX, e.clientY)?.closest('.cell'); idx = it ? +it.dataset.i : wheelIndex(el) }
    else { const fresh = e.timeStamp - drag.t < 60, v = Math.max(-1.1, Math.min(1.1, drag.v)); idx = Math.round((el.scrollLeft - (fresh ? v * 110 : 0)) / rowH()) }
    drag = null
    setWheel(el, Math.max(0, Math.min(n - 1, idx)), true)
  }
  el.addEventListener('pointerup', end)
  el.addEventListener('pointercancel', end)
}
SET_PAPERS.forEach(pi => {
  const b = document.createElement('button')
  b.textContent = PAPERS[pi].name.replace('Cotton white', 'Cotton'); b.dataset.p = pi; b.title = b.textContent; b.style.setProperty('--c', PAPERS[pi].c)
  if (DESK) { b.setAttribute('aria-label', b.textContent); b.removeAttribute('title'); b.dataset.name = b.textContent; b.className = 'pick'; b.innerHTML = envelopeSwatch(PAPERS[pi].c) }
  b.onclick = () => { state.paper = pi; if (DESK) paintPaperNow(); applyPaper(); applyLight(); markSet(); queueSnaps() }
  $('paperSeg').appendChild(b)
})
SET_WAXES.forEach(wi => {
  const b = document.createElement('button')
  b.className = 'dot'; b.style.setProperty('--c', WAXES[wi].c); b.setAttribute('aria-label', WAXES[wi].name); b.title = WAXES[wi].name; b.dataset.w = wi; if (WAXES[wi].name === 'Ink') b.classList.add('dark'); if (DESK) { b.removeAttribute('title'); b.dataset.name = WAXES[wi].name; b.classList.add('pick'); b.innerHTML = waxSwatch(WAXES[wi].c, wi) }
  b.onclick = () => { state.wax = wi; applySurface(); applyGround(); applyLight(); markSet(); queueSnaps() }
  $('waxDots').appendChild(b)
})
function markSet() {
  document.querySelectorAll('#paperSeg button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.p === state.paper)))
  document.querySelectorAll('#waxDots .dot').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.w === state.wax)))
  if (DESK) { const [r, g, bl] = rgb(WAXES[state.wax].c).map(v => v / 255), mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), d = mx - mn, l = (mx + mn) / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : mx === r ? ((g - bl) / d + 6) % 6 : mx === g ? (bl - r) / d + 2 : (r - g) / d + 4; document.documentElement.style.setProperty('--wax-step', `hsl(${Math.round(h * 60)} ${Math.round(Math.min(s, .62) * 100)}% ${Math.round(Math.max(l, .62) * 100)}%)`) }
  if (DESK) syncTabIcons()
  $('faceLabel').textContent = WAXES[state.wax].name.toUpperCase()
  $('face').style.setProperty('--wax', WAXES[state.wax].c)
  summary()
}
function summary() {
  const e = state.mode === 'text' ? ($('text').value.trim().toUpperCase() || 'S') : MOTIFS[state.motif].name.replace('FeralUI mark', 'the FeralUI mark').toLowerCase().replace('the feralui mark', 'the FeralUI mark')
  const what = state.mode === 'text' ? e : (e.startsWith('the') ? e : 'a ' + e)
  const mode = $('stage').dataset.mode, done = mode === 'done'
  if (mode === 'letter' || mode === 'intro') { $('summary').textContent = CONTENT ? CONTENT.credit : 'William Adelman to his wife, the Pacific, 1944'; return }
  if (document.body.dataset.recipient) { $('summary').textContent = 'A letter, sealed for you'; return }
  $('summary').textContent = `${done ? 'Sealed with' : ''} ${what}, ${SHAPE_NAMES[state.family]} seal, ${WAXES[state.wax].name.toLowerCase()} on ${PAPERS[state.paper].name.toLowerCase()}`.trim().replace(/^./, c => c.toUpperCase())
}
const LETTER = PHONE ? { x: -284, y: -2700, w: 1168, h: 1800, fold: 600 } : { x: -284, y: -2600, w: 1168, h: 1500, fold: 500 }
$('world').style.setProperty('--sheetX', LETTER.x)
$('world').style.setProperty('--sheetY', LETTER.y)
const ENV = DESK ? { x0: -352, x1: 952, y0: -133, y1: 797, tip: 372, apex: 112, vee: 100 } : { x0: -352, x1: 952, y0: -20, y1: 910, tip: 404, apex: 370, vee: 358 }
const FLAP_H = ENV.tip - ENV.y0
let CAM_LETTER = { x: 300, y: -1400, s: .45263 }, CAM_ENV = { x: 300, y: 233, s: .423 }
const CAM_HOME = { x: 300, y: 375, s: 1 }
const IT = DESK ? { fold2: [0, 700], fold0: [600, 1300], slide: [1260, 2560], flap: [2480, 3140], lift: [3030, 3230], dolly: [2930, 3830], arrive: [3580, 4280] } : { fold2: [0, 520], fold0: [400, 920], slide: [880, 1980], flap: [1900, 2560], lift: [2450, 2650], dolly: [2350, 3250], arrive: [3000, 3700] }
const PACK_DY = (DESK ? (ENV.y0 + ENV.y1) / 2 : 430) - (LETTER.y + LETTER.h / 2)
const ARRIVE_OFF = 560, ARRIVE_LIFT = 220
let deskDock = 72, CAM_START = { x: 300, y: 375, s: 1 }
let ZOOM_FIX = (CAM_HOME.s * CAM_HOME.y - CAM_ENV.s * CAM_ENV.y) / (CAM_HOME.s - CAM_ENV.s), ZOOM_FIX_X = 300
function safeBottom() {
  const d = document.createElement('div')
  d.style.cssText = 'position:fixed;height:env(safe-area-inset-bottom);width:0'
  document.body.appendChild(d)
  const h = d.getBoundingClientRect().height
  d.remove()
  return h
}
function deskFrame() {
  const vw = innerWidth, vh = innerHeight, stage = $('stage'), bar = vh < 700 ? 0 : 72
  const W = Math.max(150, Math.round(600 * Math.min((vh - bar - 200) / (ENV.y1 - ENV.y0), (vw - 48) / (ENV.x1 - ENV.x0)))), k = W / 600
  const top = (bar + vh - 100) / 2 - (ENV.y0 + ENV.y1) / 2 * k, left = (vw - W) / 2
  stage.style.width = `${W}px`; stage.style.left = `${left}px`; stage.style.top = `${top.toFixed(1)}px`
  if (['letter', 'write'].includes(document.body.dataset.step)) deskDock = document.querySelector('.col').offsetHeight || deskDock
  const sheetTop = bar ? 92 : 28, H = vh - sheetTop - 56 - deskDock, midY = LETTER.y + LETTER.h / 2
  const u = Math.min(H / LETTER.h, (vw - 48) / LETTER.w)
  CAM_LETTER = { x: 300, y: midY - (sheetTop + LETTER.h * u / 2 - top - 375 * k) / u, s: u / k }
  const flapTop = ENV.y0 - (ENV.tip - ENV.y0), envMid = (flapTop + ENV.y1) / 2, uE = Math.min((vh - bar - 124) / (ENV.y1 - flapTop), (vw - 48) / (ENV.x1 - ENV.x0), k * .92)
  CAM_ENV = { x: 300, y: envMid - ((bar + vh - 100) / 2 - top - 375 * k) / uE, s: uE / k }
  ZOOM_FIX = (CAM_HOME.y - CAM_ENV.s * CAM_ENV.y) / (1 - CAM_ENV.s)
  ZOOM_FIX_X = 300
  const box = $('envBox').getBoundingClientRect(), sH = box.width / (ENV.x1 - ENV.x0) / k
  CAM_START = { x: 300, y: ENV.y0 + (top + 375 * k - box.top) / (sH * k), s: sH }
}
const DESK_BAKE = PAGE_QUERY.has('bake') && +PAGE_QUERY.get('bakescale') > 0 ? Math.min(4, +PAGE_QUERY.get('bakescale')) : 1.25
function frameScene() {
  if (DESK) return deskFrame()
  const root = $('stage').parentElement, vw = root.clientWidth, vh = root.clientHeight, k = vw / 600, safe = safeBottom()
  const availSet = vh - 214 - safe, envTop = ENV.y0 * k, envBot = ENV.y1 * k
  const top = envBot - envTop <= availSet - 16 ? (availSet - envBot - envTop) / 2 : availSet / 2 - 370 * k
  $('stage').style.top = `${top.toFixed(1)}px`
  const availLetter = vh - 148 - safe, target = availLetter / 2
  const camY = (worldY, sc) => worldY - (target - top - 375 * k) / (sc * k)
  const sL = Math.min((vw - 24) / (LETTER.w * k), (availLetter - 24) / (LETTER.h * k))
  CAM_LETTER = { x: 300, y: camY(LETTER.y + LETTER.h / 2, sL), s: sL }
  CAM_ENV = { x: 300, y: camY((2 * ENV.y0 - ENV.tip + ENV.y1) / 2, .423), s: .423 }
  ZOOM_FIX = (CAM_HOME.s * CAM_HOME.y - CAM_ENV.s * CAM_ENV.y) / (CAM_HOME.s - CAM_ENV.s)
}
const LAYERS = {
  sheet: { box: [0, 0, LETTER.w, LETTER.h], res: .62, tiles: [1, 2], set: 'wide', uses: '', after: publishSheet },
  inside: { box: [-470, -560, 1540, 1590], res: .7, tiles: [2, 2], set: 'wide', calm: true, uses: 'pw' },
  flapIn: { box: [-352, -444, 1304, 424], res: .8, tiles: [2, 1], set: 'wide', calm: true, uses: 'pw' },
  lift: { box: [-40, 180, 680, 260], res: 1, set: 'wide', uses: '' },
  liftWide: { box: [-372, -40, 1344, 480], res: .5, set: 'wide', uses: DESK ? 'p' : '' },
  backWide: { box: [-372, -40, 1344, 970], res: .5, tiles: [2, 1], set: 'wide', calm: true, of: 'back', uses: 'p' },
  flapOutWide: { box: [-352, -20, 1304, 424], res: .5, set: 'wide', calm: true, of: 'flapOut', uses: 'p' },
  back: { box: [-372, -40, 1344, 970], res: .7, tiles: [2, 2], set: 'full', uses: 'p' },
  flapOut: { box: [-352, -20, 1304, 424], res: .7, tiles: [2, 1], set: 'full', uses: 'p' },
}
if (LITE) {
  delete LAYERS.backWide; delete LAYERS.flapOutWide
  Object.assign(LAYERS.back, { res: 1, tiles: DESK ? [2, 2] : [1, 1], set: 'wide', calm: true })
  Object.assign(LAYERS.flapOut, { res: 1, tiles: DESK ? [2, 1] : [1, 1], set: 'wide', calm: true })
  if (DESK) { LAYERS.liftWide.res = 1 } else LAYERS.inside.tiles = LAYERS.flapIn.tiles = LAYERS.sheet.tiles = [1, 1]
}
if (DESK) {
  const d = ENV.tip - ENV.y0
  LAYERS.back.box = [-372, ENV.y0 - 20, 1344, 970]
  LAYERS.flapOut.box = [-352, ENV.y0, 1304, d]
  LAYERS.flapIn.box = [-352, ENV.y0 - d, 1304, d]
  LAYERS.liftWide.box = [-372, ENV.y0 - 20, 1344, d + 60]
  LAYERS.inside.box = [-470, ENV.y0 - 100, 1540, 1150]
}
function publishSheet(cv) {
  cv.toBlob(b => { $('world').style.setProperty('--sheet', `url(${URL.createObjectURL(b)})`) }, 'image/jpeg', .94)
}

let shareBlob = null, shareBuilding = null
function shareUrl() {
  const u = new URL(shareBase || location.pathname, location.href)
  u.searchParams.set('seal', code()); u.searchParams.set('wax', state.wax); u.searchParams.set('paper', state.paper); u.searchParams.set('e', emblemIndex())
  if (write.from === 'write' && CONTENT && CONTENT.body) { try { u.searchParams.set('msg', b64u(JSON.stringify(CONTENT))) } catch (e) {} }
  if (state.mode === 'text') { u.searchParams.set('text', $('text').value.trim().toUpperCase().slice(0, 3)); const fi = [...$('font').options].findIndex(o => o.value === $('font').value); if (fi > 0) u.searchParams.set('f', fi) }
  return u.href
}
async function buildShareImage() {
  shareBlob = null
  if (state.mode === 'text') return null
  const W = LITE && !DESK ? 810 : 1080, H = Math.round(W * 1.25), cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const cx = cv.getContext('2d'), q = W / 600
  cx.fillStyle = PAPERS[state.paper].c; cx.fillRect(0, 0, W, H)
  if (LITE) for (const n of ['back', 'lift', 'flapOut']) { const [x, y, w, h] = LAYERS[n].box; cx.drawImage($('i_' + n), x * q, y * q, w * q, h * q) }
  else { const a = document.createElement('canvas'); if (await svgSnapshot(a, $('letter'), W, H, true)) cx.drawImage(a, 0, 0) }
  const b = document.createElement('canvas')
  if (await svgSnapshot(b, $('seal'), W, H)) cx.drawImage(b, 0, 0)
  return new Promise(res => cv.toBlob(blob => { shareBlob = blob; res(blob) }, 'image/jpeg', .93))
}
function afterSeal() {
  shareBuilding = new Promise(res => (window.requestIdleCallback || (fn => setTimeout(fn, 200)))(() => buildShareImage().then(res, () => res(null)), { timeout: 900 }))
}
function flashLabel(el, text) {
  const was = el.dataset.label || el.textContent
  el.dataset.label = was
  setText(el, text)
  clearTimeout(el._t)
  el._t = setTimeout(() => { setText(el, was) }, 1600)
}
async function copyLink(el) {
  const url = shareUrl()
  let ok = false
  try { await navigator.clipboard.writeText(url); ok = true } catch (e) {
    const t = document.createElement('textarea')
    t.value = url; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'
    document.body.appendChild(t); t.select(); t.setSelectionRange(0, url.length)
    try { ok = document.execCommand('copy') } catch (e2) {}
    t.remove()
  }
  flashLabel(el, ok ? 'Copied' : 'Could not copy')
}
async function shareLetter() {
  const url = shareUrl(), text = 'I sealed this letter for you.', title = 'A sealed letter'
  if (!navigator.share) { copyLink($('shareIt')); return }
  const file = shareBlob && new File([shareBlob], 'sealed-letter.jpg', { type: 'image/jpeg' })
  try {
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title, text: `${text} ${url}` })
    else await navigator.share({ title, text, url })
  } catch (e) {
    if (e.name !== 'AbortError') copyLink($('shareIt'))
  }
}
async function saveImage(el) {
  if (!shareBlob && shareBuilding) await shareBuilding
  if (!shareBlob) { flashLabel(el, 'Could not save'); return }
  const u = URL.createObjectURL(shareBlob), a = document.createElement('a')
  a.href = u; a.download = 'sealed-letter.jpg'; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(u), 4000)
  flashLabel(el, 'Saved')
}
function readShared() {
  if (!PAGE_QUERY.has('seal')) return false
  const num = (k, max) => { const v = +PAGE_QUERY.get(k); return Number.isInteger(v) && v >= 0 && v < max ? v : null }
  const c = (PAGE_QUERY.get('seal') || '').replace(/\D/g, '')
  if (c.length === 5) { const fam = +c[0] - 1; if (fam >= 0 && fam < FAMILIES.length) state.family = fam; state.seed = +c.slice(1) }
  const w = num('wax', WAXES.length), pp = num('paper', PAPERS.length), e = num('e', EMBLEMS.length)
  if (w !== null) state.wax = w
  if (pp !== null) state.paper = pp
  if (e !== null) {
    const em = EMBLEMS[e]
    if (em.own) {}
    else if (em.logo) { state.mode = 'logo'; state.logo = em.logo }
    else if (em.motif === undefined) { state.mode = 'text'; $('text').value = (PAGE_QUERY.get('text') || 'SN').replace(/[^\p{L}\p{N}]/gu, '').slice(0, 3).toUpperCase(); const fi = num('f', $('font').options.length); if (fi !== null) $('font').selectedIndex = fi }
    else { state.mode = 'logo'; state.motif = em.motif }
  }
  const msg = PAGE_QUERY.get('msg')
  if (msg) { try { const o = JSON.parse(unb64u(msg)); if (o && typeof o.body === 'string') CONTENT = { ...o } } catch (e) {} }
  document.body.dataset.recipient = '1'
  return true
}
function paperLamp() {
  const dx = LAMP_HOME[0] - 300, dy = LAMP_HOME[1] - 375
  const az = round2(((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360)
  const el = Math.round(Math.min(75, Math.max(30, Math.atan2(LAMP_Z, Math.hypot(dx, dy)) * 180 / Math.PI + 18)))
  return { az, el, dx, dy }
}
function lampVector() {
  const { az, el } = paperLamp(), a = az * Math.PI / 180, e = el * Math.PI / 180
  return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]
}
const stageK = () => $('stage').clientWidth / 600

function noFlecks(f) {
  return f.slice(0, f.indexOf('    <feTurbulence type="fractalNoise" baseFrequency=".09 .6"')) + '    <feComposite in="formed" in2="SourceAlpha" operator="in"/>\n  </filter>'
}
function bakeDefs(scale, box, calm) {
  const { az, el, dx, dy } = paperLamp(), p = PAPERS[state.paper], [bx, by, bw, bh] = box
  const tune = (f, [rx, ry, rw, rh] = [bx - 20, by - 20, bw + 40, bh + 40]) => f.replace(/x="-24" y="-24" width="648" height="798"/, `x="${rx}" y="${ry}" width="${rw}" height="${rh}"`)
    .replace('surfaceScale="1.1"', `surfaceScale="${((calm ? .9 : .55) * scale).toFixed(3)}"`)
    .replace('baseFrequency="1.15"', `baseFrequency="${Math.min(1.15, .42 * scale).toFixed(3)}"`)
    .replace('azimuth="225" elevation="58"', `azimuth="${az}" elevation="${el}"`)
    .replace('flood-opacity="0" result="fleckInk"', `flood-opacity="${p.flecks}" result="fleckInk"`)
    .replace('k2=".7" k3="-.7"', calm ? 'k2="0" k3="0"' : 'k2=".7" k3="-.7"')
    .replace('k2=".55" k3=".45"', DESK ? 'k2="1" k3="0"' : 'k2=".55" k3=".45"')
  const full = (id, seed) => p.flecks ? paperFilter(id, seed) : noFlecks(paperFilter(id, seed))
  const cx = 300 + dx * .5, cy = 375 + dy * .5
  const sheetPaper = paperFilter('bS', 83).replace('flood-color="#3A2614" flood-opacity="0"', 'flood-color="#7A6E5C" flood-opacity=".05"').replace('k2=".7" k3="-.7"', 'k2="0" k3="0"')
  const linerIn = [ENV.x0 - 20, ENV.y0 - 20, ENV.x1 - ENV.x0 + 40, ENV.vee - ENV.y0 + 60], linerOut = [ENV.x0 - 20, 2 * ENV.y0 - ENV.tip - 20, ENV.x1 - ENV.x0 + 40, ENV.tip - ENV.y0 + 40]
  return tune(noFlecks(paperFilter('bLi', 140)), linerIn) + tune(noFlecks(paperFilter('bLo', 140)), linerOut) + tune(sheetPaper) + tune(full('bA', 12)) + tune(full('bB', 40), [ENV.x0 - 20, ENV.apex - 20, ENV.x1 - ENV.x0 + 40, ENV.y1 - ENV.apex + 40]) + tune(full('bC', 70)) +
    `<radialGradient id="bFall" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(600 750)"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#808080" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></radialGradient>` +
    `<linearGradient id="bFallWide" gradientUnits="userSpaceOnUse" x1="${ENV.x0}" y1="${ENV.y0 - 300}" x2="${ENV.x1}" y2="${ENV.y1}"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".55" stop-color="#808080" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>` +
    `<pattern id="bLaid" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="1.8" fill="#6B5B43" opacity=".03"/></pattern>` +
    `<linearGradient id="bTone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".035"/></linearGradient>` +
    `<radialGradient id="bSheetLight" gradientUnits="userSpaceOnUse" cx="170" cy="120" r="1500"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".6" stop-color="#808080" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></radialGradient>` +
    `<filter id="bSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>` +
    `<filter id="bContact" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>` +
    `<filter id="bFold" filterUnits="userSpaceOnUse" x="${bx - 40}" y="${by - 40}" width="${bw + 80}" height="${bh + 80}"><feGaussianBlur stdDeviation="5"/></filter>` +
    `<filter id="bEdge" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.4"/></filter>` +
    `<filter id="bEdgeSoft" filterUnits="userSpaceOnUse" x="${bx - 40}" y="${by - 40}" width="${bw + 80}" height="${bh + 80}"><feGaussianBlur stdDeviation="6"/></filter>` +
    `<filter id="bAO" filterUnits="userSpaceOnUse" x="${bx - 40}" y="${by - 40}" width="${bw + 80}" height="${bh + 80}"><feGaussianBlur stdDeviation="10"/></filter>`
}
function linerPalette() {
  const [r, g, b] = rgb(WAXES[state.wax].c).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn
  let h = 350
  if (mx && d / mx > .18) h = mx === r ? 60 * (((g - b) / d + 6) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4)
  if (h > 300) h += (362 - h) * .7
  const hsl = (sat, l) => {
    const a = sat * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) }
    return hexOf([f(0), f(8), f(4)])
  }
  return { ground: hsl(.62, .93), petal: hsl(.56, .74), deep: hsl(.5, .6), rule: hsl(.44, .68), heart: WAXES[state.wax].c }
}
const LINER = { inset: 73, tip: 2 * ENV.y0 - ENV.tip + 52 }
LINER.wreath = [300, LINER.tip + 106]
const LINER_ITEMS = (() => {
  let seed = 19440
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const L = ENV.x0 + LINER.inset, R = ENV.x1 - LINER.inset, T = ENV.y0, run = 300 - L, rise = T - LINER.tip, hyp = Math.hypot(run, rise)
  const fromEdge = (x, y) => (y >= T ? 1e4 : ((Math.abs(x - 300) - run) * -rise + (y - T) * run) / hyp * -1 * -1)
  const items = []
  let row = 0
  for (let y = LINER.tip + 20; y < ENV.vee + 40; y += 54, row++) for (let x = L + (row % 2 ? 36 : 0); x < R; x += 72) {
    const px = x + (rnd() - .5) * 32, py = y + (rnd() - .5) * 26, pick = rnd(), a = rnd() * 360, wob = rnd()
    const kind = pick < .24 ? 'big' : pick < .5 ? 'small' : pick < .84 ? 'sprig' : 'dots', reach = kind === 'big' ? 20 : kind === 'small' ? 12 : kind === 'sprig' ? 30 : 10
    if (px < L + reach || px > R - reach) continue
    if (py < T && (Math.abs(px - 300) - run) * rise / hyp + (py - T) * run / hyp * -1 + 0 > 0) continue
    const d = py >= T ? 1e4 : Math.abs(((px < 300 ? px - L : R - px) * rise - (T - py) * run)) / hyp
    if (py < T && ((px < 300 ? px - L : R - px) * rise < (T - py) * run || d < 22 + reach)) continue
    if (Math.hypot(px - LINER.wreath[0], py - LINER.wreath[1]) < 76 + reach) continue
    items.push({ kind, x: +px.toFixed(1), y: +py.toFixed(1), a: +a.toFixed(0), wob, seedA: rnd(), seedB: rnd() })
  }
  return items
})()
function linerArt(pal) {
  const blossom = (x, y, r, a, wob) => {
    let out = `<g transform="translate(${x} ${y}) rotate(${a})">`
    for (let i = 0; i < 5; i++) { const t = i * 72 * Math.PI / 180, k = 1 + Math.sin(wob * 40 + i * 2.4) * .09; out += `<circle cx="${(Math.sin(t) * r * .56).toFixed(2)}" cy="${(-Math.cos(t) * r * .56).toFixed(2)}" r="${(r * .47 * k).toFixed(2)}" fill="${pal.petal}"/>` }
    for (let i = 0; i < 5; i++) { const t = i * 72 * Math.PI / 180; out += `<path d="M${(Math.sin(t) * r * .24).toFixed(2)} ${(-Math.cos(t) * r * .24).toFixed(2)}L${(Math.sin(t) * r * .62).toFixed(2)} ${(-Math.cos(t) * r * .62).toFixed(2)}" stroke="${pal.deep}" stroke-width="${(r * .07).toFixed(2)}" stroke-linecap="round" opacity=".7"/>` }
    return out + `<circle r="${(r * .25).toFixed(2)}" fill="#F3D692"/><circle r="${(r * .09).toFixed(2)}" fill="#C7964A"/></g>`
  }
  const leaf = (x, y, a, k = 1, c = '#9DB39B') => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 0 C 4 -6 11 -7 16 -2 C 11 2 5 3 0 0 Z" fill="${c}"/>`
  const sprig = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a}) translate(-18 8)"><path d="M0 0 C 9 -6 20 -9 34 -9" fill="none" stroke="#86A086" stroke-width="1.5" stroke-linecap="round"/>${leaf(9, -4, -50)}${leaf(11, -5, 30, .9, '#86A086')}${leaf(22, -8, -42, .85, '#86A086')}${leaf(24, -8, 34, .8)}<circle cx="37" cy="-9" r="3.2" fill="${pal.petal}"/></g>`
  const dots = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="2.6" fill="${pal.rule}" opacity=".75"/><circle cx="9" cy="5" r="1.8" fill="${pal.rule}" opacity=".6"/></g>`
  return LINER_ITEMS.map(q => q.kind === 'big' ? blossom(q.x, q.y, 14 + q.seedA * 4, q.a, q.wob) : q.kind === 'small' ? blossom(q.x, q.y, 8 + q.seedA * 3, q.a, q.wob) : q.kind === 'sprig' ? sprig(q.x, q.y, q.a) : dots(q.x, q.y, q.a)).join('')
}
function linerWreath(pal) {
  const [cx, cy] = LINER.wreath, R = 47
  const leaf = (x, y, a, k, c) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${k})" d="M0 0 C 4 -6 11 -7 16 -2 C 11 2 5 3 0 0 Z" fill="${c}"/>`
  const flower = (x, y, r, a) => {
    let out = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})">`
    for (let i = 0; i < 5; i++) { const t = i * 72 * Math.PI / 180; out += `<circle cx="${(Math.sin(t) * r * .56).toFixed(2)}" cy="${(-Math.cos(t) * r * .56).toFixed(2)}" r="${(r * .47).toFixed(2)}" fill="${pal.petal}"/>` }
    return out + `<circle r="${(r * .25).toFixed(2)}" fill="#F3D692"/></g>`
  }
  let leaves = '', blooms = ''
  for (let i = 0; i < 18; i++) {
    const t = i * 20 * Math.PI / 180, x = cx + Math.cos(t) * R, y = cy + Math.sin(t) * R, tan = i * 20 + 90
    leaves += leaf(x, y, tan + (i % 2 ? -34 : 34) + (i % 2 ? 0 : 180), i % 3 ? .82 : .95, i % 2 ? '#9DB39B' : '#86A086')
  }
  for (const [deg, r] of [[-90, 11], [-18, 8.5], [54, 11], [126, 8.5], [198, 11]]) {
    const t = deg * Math.PI / 180
    blooms += flower(cx + Math.cos(t) * R, cy + Math.sin(t) * R, r, deg)
  }
  return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#86A086" stroke-width="1.2" opacity=".6"/>${leaves}${blooms}
    <g transform="translate(${cx} ${cy - 3})">
      <path d="M0 -8 C -6 -19 -22 -17 -22 -3 C -22 9 -8 16 0 25 C 8 16 22 9 22 -3 C 22 -17 6 -19 0 -8 Z" fill="${pal.heart}"/>
      <path d="M-14 -7 C -13 -11 -9 -12 -7 -11" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>
    </g>`
}
function scallops(ax, ay, bx, by, step) {
  const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(len / step)), r = (len / n / 2 * 1.02).toFixed(2), pts = []
  let d = ''
  for (let i = 1; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n
    d += `A${r} ${r} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`
    pts.push([ax + (bx - ax) * (i - .5) / n, ay + (by - ay) * (i - .5) / n])
  }
  return { d, pts }
}
function layerMarkup(layer) {
  const name = LAYERS[layer].of || layer, calm = LAYERS[layer].calm
  const c = PAPERS[state.paper].c, tone = k => hexOf(rgb(c).map(v => v * k))
  const E = ENV, L = E.x0, R = E.x1, T = E.y0, B = E.y1, W = R - L, H = B - T
  const m = (B - E.apex) / (300 - L), ay = E.apex + 14 * m
  const fm = (E.tip - T) / (300 - L), tx = 21.8, ty = E.tip - tx * fm
  const back = `M${L} ${T} L300 ${E.vee} L${R} ${T} L${R} ${B} L${L} ${B} Z`
  const bottom = `M${L} ${B} L286 ${ay} Q300 ${E.apex} 314 ${ay} L${R} ${B} Z`
  const flap = `M${L} ${T} L${R} ${T} L${300 + tx} ${ty} Q300 ${E.tip} ${300 - tx} ${ty} Z`
  const open = `M${L} ${T} L${R} ${T} L${300 + tx} ${2 * T - ty} Q300 ${2 * T - E.tip} ${300 - tx} ${2 * T - ty} Z`
  const pal = linerPalette()
  const inset = LINER.inset, lTip = LINER.tip
  const edgeL = scallops(L + inset, T, 300, lTip, 27), edgeR = scallops(300, lTip, R - inset, T, 27)
  const linerFlap = `M${L + inset} ${T} ${edgeL.d} ${edgeR.d} Z`
  const nx = (T - lTip) / Math.hypot(300 - L - inset, T - lTip), ny = (300 - L - inset) / Math.hypot(300 - L - inset, T - lTip)
  const eyelets = [...edgeL.pts.map(q => [q[0] + nx * 3, q[1] + ny * 3]), ...edgeR.pts.map(q => [q[0] - nx * 3, q[1] + ny * 3])].map(q => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.3" fill="${pal.rule}"/>`).join('')
  const ruleIn = 15 / ny
  const fall = (y, h) => `<rect x="${L - 60}" y="${y - 60}" width="${W + 120}" height="${h + 120}" fill="url(#${calm ? 'bFallWide' : 'bFall'})" style="mix-blend-mode:soft-light"/>`
  if (name === 'sheet') return `<rect x="${DESK ? -60 : 0}" y="${DESK ? -60 : 0}" width="${DESK ? 1288 : 1168}" height="${DESK ? LETTER.h + 120 : LETTER.h}" fill="#F3EBDC" filter="url(#bS)"/>
    <rect width="1168" height="${LETTER.h}" fill="url(#bLaid)"/>
    <path d="${Array.from({ length: 9 }, (_, n) => `M${64 + n * 130} 0V${LETTER.h}`).join('')}" fill="none" stroke="#6B5B43" stroke-width="1.6" opacity=".03"/>
    <rect width="1168" height="${LETTER.h}" fill="url(#bSheetLight)" style="mix-blend-mode:soft-light"/>
    <path d="M1168 0 V${LETTER.h} H0" fill="none" stroke="#000" stroke-width="16" opacity=".05" filter="url(#bFold)"/>
    <path d="M0 ${LETTER.h} V0 H1168" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>
    <path d="M1168 0 V${LETTER.h} H0" fill="none" stroke="#000" stroke-width="2.4" opacity=".12"/>`
  if (name === 'inside') return `${DESK ? '' : `<rect x="${L + 18}" y="${T + 30}" width="${W}" height="${H}" fill="#000" opacity=".6" filter="url(#bSoft)"/>
    <rect x="${L + 3}" y="${T + 5}" width="${W}" height="${H}" fill="#000" opacity=".7" filter="url(#bContact)"/>`}
    <linearGradient id="bInGrad" gradientUnits="userSpaceOnUse" x1="0" y1="${T}" x2="0" y2="${E.vee}"><stop offset="0" stop-color="#5A3A33" stop-opacity=".1"/><stop offset=".22" stop-color="#5A3A33" stop-opacity=".02"/><stop offset="1" stop-color="#5A3A33" stop-opacity=".16"/></linearGradient>
    <rect x="${L}" y="${T}" width="${W}" height="${H}" fill="${tone(.9)}"/>
    <clipPath id="bClipThroat"><rect x="${L + inset}" y="${T}" width="${W - 2 * inset}" height="${E.vee - T + 20}"/></clipPath>
    <g filter="url(#bLi)"><rect x="${L + inset}" y="${T}" width="${W - 2 * inset}" height="${E.vee - T + 20}" fill="${pal.ground}"/><g clip-path="url(#bClipThroat)">${linerArt(pal)}</g></g>
    <rect x="${L}" y="${T}" width="${W}" height="${H}" fill="url(#bInGrad)"/>`
  const lum = rgb(c).reduce((a, v, i) => a + v * [.299, .587, .114][i], 0), glow = Math.max(.3, Math.min(1, (lum - 60) / 150))
  const bottomEdge = `M${L} ${B} L286 ${ay} Q300 ${E.apex} 314 ${ay} L${R} ${B}`, flapEdge = `M${L} ${T} L${300 - tx} ${ty} Q300 ${E.tip} ${300 + tx} ${ty} L${R} ${T}`
  if (name === 'back' && DESK) return `<clipPath id="bClipBack"><path d="${back}"/></clipPath><clipPath id="bClipBottom"><path d="${bottom}"/></clipPath><clipPath id="bClipMouth"><path d="M${L} ${T} L${R} ${T} L300 ${E.vee} Z"/></clipPath>
    <linearGradient id="bLamp" gradientUnits="userSpaceOnUse" x1="0" y1="${T}" x2="0" y2="${B}"><stop offset="0" stop-color="#FFFFFF" stop-opacity="${(.12 * glow).toFixed(3)}"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".05"/></linearGradient>
    <radialGradient id="bPool" gradientUnits="userSpaceOnUse" cx="300" cy="${T + H * .32}" r="${W * .72}"><stop offset="0" stop-color="#FFFFFF" stop-opacity="${(.09 * glow).toFixed(3)}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    <g clip-path="url(#bClipBack)">
      <path d="${back}" fill="${tone(.963)}"/>
      <path d="${bottomEdge}" fill="none" stroke="${tone(.4)}" stroke-width="16" opacity=".09" filter="url(#bEdgeSoft)"/>
      <path d="${bottom}" fill="${tone(.99)}"/>
      <g clip-path="url(#bClipBottom)"><path d="${bottomEdge}" fill="none" stroke="#FFFFFF" stroke-width="2.6" opacity="${(.5 * glow).toFixed(3)}"/></g>
      <path d="${bottomEdge}" fill="none" stroke="${tone(.5)}" stroke-width=".9" opacity=".3"/>
      <rect x="${L}" y="${T}" width="${W}" height="${H}" fill="url(#bLamp)"/>
      <rect x="${L}" y="${T}" width="${W}" height="${H}" fill="url(#bPool)"/>
      <path d="${back}" fill="none" stroke="${tone(.5)}" stroke-width="2" opacity=".2"/>
    </g>
    <path d="M${L} ${T} L300 ${E.vee} L${R} ${T}" fill="none" stroke="${tone(.4)}" stroke-width="18" opacity=".1" filter="url(#bEdgeSoft)" clip-path="url(#bClipMouth)"/>
    <path d="M${L} ${T} L300 ${E.vee} L${R} ${T}" fill="none" stroke="${tone(.5)}" stroke-width=".9" opacity=".3"/>`
  if (name === 'back') return `<clipPath id="bClipBack"><path d="${back}"/></clipPath><clipPath id="bClipMouth"><path d="M${L} ${T} L${R} ${T} L300 ${E.vee} Z"/></clipPath>
    <g clip-path="url(#bClipBack)">
      <path d="${back}" fill="${c}" filter="url(#bA)"/>
      ${calm ? `<path d="${bottom}" fill="#fff" opacity=".035"/>` : `<path d="${bottom}" fill="${c}" filter="url(#bB)"/>`}
      <path d="M${L} ${B} L286 ${ay}" fill="none" stroke="#000" stroke-width="${calm ? 2.4 : 1.2}" opacity="${calm ? .12 : .07}" transform="translate(.6 1.4)"/>
      <path d="M314 ${ay} L${R} ${B}" fill="none" stroke="#000" stroke-width="${calm ? 2.4 : 1.2}" opacity="${calm ? .16 : .1}" transform="translate(-.4 1.4)"/>
      <path d="M${L} ${B} L286 ${ay}" fill="none" stroke="#fff" stroke-width="${calm ? 2.6 : 1.3}" opacity=".34"/>
      <path d="M314 ${ay} L${R} ${B}" fill="none" stroke="#fff" stroke-width="${calm ? 2.6 : 1.3}" opacity=".16"/>
      ${fall(T, H)}
      <path d="M${L} ${T} V${B}" fill="none" stroke="#fff" stroke-width="12" opacity=".3" filter="url(#bFold)"/>
      <path d="M${R} ${T} V${B} H${L}" fill="none" stroke="#000" stroke-width="16" opacity=".14" filter="url(#bFold)"/>
      <path d="M${L + .6} ${T} V${B}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".55"/>
      <path d="M${R - .6} ${T} V${B - .6} H${L}" fill="none" stroke="#000" stroke-width="1.6" opacity=".2"/>
    </g>
    <path d="M${L} ${T} L300 ${E.vee} L${R} ${T}" fill="none" stroke="#5A3A33" stroke-width="26" opacity=".2" filter="url(#bAO)" clip-path="url(#bClipMouth)"/>
    <path d="M${L} ${T} L300 ${E.vee}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".32"/>
    <path d="M300 ${E.vee} L${R} ${T}" fill="none" stroke="#fff" stroke-width="1.8" opacity=".62"/>`
  if (name === 'flapOut' && DESK) return `<clipPath id="bClipFlap"><path d="${flap}"/></clipPath>
    <linearGradient id="bFlapTone" gradientUnits="userSpaceOnUse" x1="0" y1="${T}" x2="0" y2="${E.tip}"><stop offset="0" stop-color="#FFFFFF" stop-opacity="${(.2 * glow).toFixed(3)}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="${(.04 * glow).toFixed(3)}"/></linearGradient>
    <g clip-path="url(#bClipFlap)">
      <path d="${flap}" fill="${c}"/>
      <path d="${flap}" fill="url(#bFlapTone)"/>
      <path d="${flapEdge}" fill="none" stroke="#FFFFFF" stroke-width="2.6" opacity="${(.55 * glow).toFixed(3)}"/>
      <path d="M${L} ${T + 1} H${R}" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="${(.3 * glow).toFixed(3)}"/>
    </g>
    <path d="${flapEdge}" fill="none" stroke="${tone(.5)}" stroke-width=".9" opacity=".32"/>`
  if (name === 'flapOut') return `<clipPath id="bClipFlap"><path d="${flap}"/></clipPath>
    <g clip-path="url(#bClipFlap)">
      <path d="${flap}" fill="${c}" filter="url(#bC)"/>
      <path d="${flap}" fill="url(#bTone)"/>
      <path d="M${L} ${T} L${300 - tx} ${ty} Q${300 - tx / 2} ${ty + 7.1} 300 ${ty + 7.1}" fill="none" stroke="#fff" stroke-width="2.2" opacity=".7" transform="translate(0 -.4)"/>
      <path d="M300 ${ty + 7.1} Q${300 + tx / 2} ${ty + 7.1} ${300 + tx} ${ty} L${R} ${T}" fill="none" stroke="#fff" stroke-width="2.2" opacity=".32" transform="translate(0 -.4)"/>
      <path d="M${L} ${T} H${R}" fill="none" stroke="#fff" stroke-width="14" opacity=".14" filter="url(#bEdgeSoft)"/>
      <path d="M${L} ${T + 1} H${R}" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>
      ${fall(T, E.tip - T)}
    </g>`
  if (name === 'flapIn') return `<clipPath id="bClipOpen"><path d="${open}"/></clipPath><clipPath id="bClipLiner"><path d="${linerFlap}"/></clipPath>
    <linearGradient id="bCrease" gradientUnits="userSpaceOnUse" x1="0" y1="${T}" x2="0" y2="${T - 40}"><stop offset="0" stop-color="#5A3A33" stop-opacity=".2"/><stop offset=".35" stop-color="#5A3A33" stop-opacity=".06"/><stop offset="1" stop-color="#5A3A33" stop-opacity="0"/></linearGradient>
    <g clip-path="url(#bClipOpen)">
      <path d="${open}" fill="${tone(.985)}" filter="url(#bC)"/>
      <path d="${open}" fill="none" stroke="${tone(.92)}" stroke-width="44" stroke-linejoin="round" opacity=".55"/>
      <path d="${open}" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>
      <path d="${linerFlap}" fill="#5A3A33" opacity=".22" filter="url(#bEdge)" transform="translate(.8 1.8)"/>
      <g filter="url(#bLo)">
        <path d="${linerFlap}" fill="${pal.ground}"/>
        <g clip-path="url(#bClipLiner)">${linerArt(pal)}${linerWreath(pal)}
          <path d="M${L + inset + ruleIn} ${T} L300 ${lTip + ruleIn / (300 - L - inset) * (T - lTip)} L${R - inset - ruleIn} ${T}" fill="none" stroke="${pal.rule}" stroke-width="1.5" opacity=".8"/>
        </g>
        ${eyelets}
        <path d="${linerFlap}" fill="none" stroke="${pal.rule}" stroke-width="1.3" opacity=".55"/>
      </g>
      <rect x="${L}" y="${T - 60}" width="${W}" height="60" fill="url(#bCrease)"/>
      ${fall(T - (E.tip - T), E.tip - T)}
    </g>`
  if (name === 'liftWide' && DESK) return `<path d="${flapEdge}" fill="none" stroke="${tone(.36)}" stroke-width="26" opacity=".1" filter="url(#bAO)" transform="translate(0 12)"/>
    <path d="${flapEdge}" fill="none" stroke="${tone(.36)}" stroke-width="8" opacity=".14" filter="url(#bEdgeSoft)" transform="translate(0 4)"/>
    <path d="${flapEdge}" fill="none" stroke="${tone(.36)}" stroke-width="2.2" opacity=".28" filter="url(#bEdge)" transform="translate(0 1.4)"/>`
  if (name === 'liftWide') { const edge = `M${L} ${T} L${300 - tx} ${ty} Q300 ${E.tip} ${300 + tx} ${ty} L${R} ${T}`; return `<path d="${edge}" fill="none" stroke="#000" stroke-width="14" opacity=".2" filter="url(#bEdgeSoft)" transform="translate(4 9)"/>
    <path d="${edge}" fill="none" stroke="#000" stroke-width="3" opacity=".3" filter="url(#bEdge)" transform="translate(1 2.5)"/>` }
  if (name === 'lift') return `<path d="${liftPath([-20, 196], [300, 404], 14, 1.6) + liftPath([620, 196], [300, 404], 18, 1.6)}" fill="#000" opacity=".09" filter="url(#bEdgeSoft)"/>
    <path d="${liftPath([-20, 196], [300, 404], 5, 1) + liftPath([620, 196], [300, 404], 7, 1)}" fill="#000" opacity=".2" filter="url(#bEdge)"/>`
  return ''
}
let toothTile = null
function applyTooth(cv, cx) {
  if (!toothTile) {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S
    const x = c.getContext('2d'), img = x.createImageData(S, S), h = new Float32Array(S * S)
    let seed = 1944
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    for (let i = 0; i < h.length; i++) h[i] = rnd()
    for (let y = 0; y < S; y++) for (let k = 0; k < S; k++) {
      const a = h[y * S + k], b = h[((y + 1) % S) * S + ((k + 1) % S)], c2 = h[y * S + (k + 1) % S], v = 128 + (a - b) * 26 + (a - c2) * 12, i = (y * S + k) * 4
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255
    }
    x.putImageData(img, 0, 0)
    toothTile = c
  }
  const copy = document.createElement('canvas'); copy.width = cv.width; copy.height = cv.height
  copy.getContext('2d').drawImage(cv, 0, 0)
  cx.globalCompositeOperation = 'overlay'; cx.fillStyle = cx.createPattern(toothTile, 'repeat'); cx.fillRect(0, 0, cv.width, cv.height)
  cx.globalCompositeOperation = 'destination-in'; cx.drawImage(copy, 0, 0)
  cx.globalCompositeOperation = 'source-over'
}
function envShadow(cx, scale, box) {
  const x = (ENV.x0 - box[0]) * scale, y = (ENV.y0 - box[1]) * scale, w = (ENV.x1 - ENV.x0) * scale, h = (ENV.y1 - ENV.y0) * scale, far = 1e5
  cx.save(); cx.globalCompositeOperation = 'destination-over'; cx.fillStyle = '#000'; cx.shadowOffsetX = far
  for (const [dx, dy, blur, a] of [[0, 1.5, 5, .2], [0, 14, 44, .3]]) { cx.shadowColor = `rgba(0,0,0,${a})`; cx.shadowBlur = blur * scale; cx.shadowOffsetY = dy * scale; cx.fillRect(x + dx * scale - far, y, w, h) }
  cx.restore()
}
async function applyGrain(cv, cx) {
  const img = await stockImage('grain')
  if (!img) return
  const copy = document.createElement('canvas'); copy.width = cv.width; copy.height = cv.height
  copy.getContext('2d').drawImage(cv, 0, 0)
  const pat = cx.createPattern(img, 'repeat'), gk = DESK_BAKE / 1.25
  if (gk !== 1) pat.setTransform(new DOMMatrix().scale(gk))
  cx.globalCompositeOperation = 'hard-light'; cx.fillStyle = pat; cx.fillRect(0, 0, cv.width, cv.height)
  cx.globalCompositeOperation = 'destination-in'; cx.drawImage(copy, 0, 0)
  cx.globalCompositeOperation = 'source-over'
}
const idleSlot = () => new Promise(r => (window.requestIdleCallback || (f => setTimeout(f, 16)))(r, { timeout: 300 }))
let bakeGen = 0, bakeKey = '', bakeTimer = 0, bakeHold = null, stampWarm = false
const bakeDone = { wide: null, full: null }, bakeReady = { wide: false, full: false }
function holdBake(on) {
  if (on && !bakeHold) { let release; bakeHold = new Promise(r => { release = r }); bakeHold.release = release }
  if (!on && bakeHold) { bakeHold.release(); bakeHold = null }
}
async function bakeSlot(gen, set) {
  await idleSlot()
  while (bakeHold && set === 'full') await bakeHold
  return gen === bakeGen
}
function bakeTile(layer, cx, scale, px, py, pw, ph, gen) {
  const [x, y] = LAYERS[layer].box, vb = [x + px / scale, y + py / scale, pw / scale, ph / scale]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${vb.map(v => v.toFixed(4)).join(' ')}"><defs>${bakeDefs(scale, vb, LAYERS[layer].calm)}</defs>${LITE ? layerMarkup(layer).replace(/ filter="url\(#b(?:A|B|C|S|Li|Lo)\)"/g, '') : layerMarkup(layer)}</svg>`
  return new Promise(res => {
    const img = new Image()
    img.onload = () => {
      if (gen !== bakeGen) { res(false); return }
      try { cx.drawImage(img, px, py, pw, ph); cx.getImageData(px, py, 1, 1) } catch (e) {}
      res(true)
    }
    img.onerror = () => res(false)
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  })
}
const USE_STOCK = DESK && !PAGE_QUERY.has('bake')
const isStockPaper = () => USE_STOCK && state.paper === 3 && state.wax === 2
const isStockSeal = () => isStockPaper() && state.seed === 11 && state.family === 0 && state.motif === 2 && state.mode === 'logo' && !state.logo
const stockImages = {}
function stockImage(name) {
  if (!stockImages[name]) stockImages[name] = new Promise(res => {
    const img = new Image()
    img.onload = () => img.decode().then(() => res(img), () => res(img))
    img.onerror = () => res(null)
    img.src = `desk/${name}.webp`
  })
  return stockImages[name]
}
const PAPER_LAYERS = ['back', 'flapOut', 'liftWide'], hasPaperStock = (i, layer) => USE_STOCK && PAPER_LAYERS.includes(layer) && SET_PAPERS.includes(i)
function preloadPapers() { if (USE_STOCK) SET_PAPERS.forEach(i => PAPER_LAYERS.forEach(l => stockImage(`paper/${i}-${l}`))) }
function paintPaperNow() {
  const i = state.paper
  for (const layer of PAPER_LAYERS) if (hasPaperStock(i, layer)) stockImage(`paper/${i}-${layer}`).then(img => {
    if (!img || state.paper !== i) return
    const cv = $('i_' + layer); cv.width = img.naturalWidth; cv.height = img.naturalHeight; cv.getContext('2d').drawImage(img, 0, 0); cv.dataset.dep = layerDep(layer)
  })
}
async function paintStock(name, cv) {
  const img = await stockImage(name)
  if (!img) return false
  cv.width = img.naturalWidth; cv.height = img.naturalHeight
  cv.getContext('2d').drawImage(img, 0, 0)
  return true
}
function layerDep(layer) {
  const { res, uses } = LAYERS[layer], scale = (DESK ? DESK_BAKE : stageK() * renderDpr()) * res
  return `${scale.toFixed(3)}|${uses.includes('p') ? state.paper : ''}|${uses.includes('w') ? state.wax : ''}`
}
async function bakeLayer(layer, gen) {
  const { box, res, tiles = [1, 1], set, uses, after } = LAYERS[layer], scale = (DESK ? DESK_BAKE : stageK() * renderDpr()) * res, cv = $('i_' + layer)
  const dep = layerDep(layer)
  if (cv.dataset.dep === dep) return true
  if (hasPaperStock(state.paper, layer)) { const i = state.paper, img = await stockImage(`paper/${i}-${layer}`); if (img && state.paper === i) { cv.width = img.naturalWidth; cv.height = img.naturalHeight; cv.getContext('2d').drawImage(img, 0, 0); cv.dataset.dep = dep; return true } }
  if (isStockPaper() && await paintStock(layer, cv)) {
    cv.dataset.dep = dep
    if (after) $('world').style.setProperty('--sheet', 'url(desk/sheet.webp)')
    return true
  }
  if (!(await bakeSlot(gen, set))) return false
  const W = Math.round(box[2] * scale), H = Math.round(box[3] * scale)
  const off = document.createElement('canvas')
  off.width = W; off.height = H
  const cx = off.getContext('2d')
  const xs = Array.from({ length: tiles[0] + 1 }, (_, i) => Math.round(W * i / tiles[0])), ys = Array.from({ length: tiles[1] + 1 }, (_, i) => Math.round(H * i / tiles[1]))
  for (let a = 0; a < tiles[0]; a++) for (let b = 0; b < tiles[1]; b++) {
    if ((a || b) && !(await bakeSlot(gen, set))) return false
    if (!(await bakeTile(layer, cx, scale, xs[a], ys[b], xs[a + 1] - xs[a], ys[b + 1] - ys[b], gen))) return false
  }
  if (LITE && !layer.startsWith('lift')) { try { if (DESK) await applyGrain(off, cx); else applyTooth(off, cx) } catch (e) {} }
  if (DESK && layer === 'inside') envShadow(cx, scale, box)
  cv.width = W; cv.height = H
  cv.getContext('2d').drawImage(off, 0, 0)
  cv.dataset.dep = dep
  if (after) after(cv)
  return true
}
function bakeIntro() {
  const key = DESK ? `${state.paper}|${state.wax}` : `${state.paper}|${state.wax}|${stageK().toFixed(4)}|${window.devicePixelRatio || 1}`
  if (key === bakeKey && bakeDone.wide) return bakeDone.wide
  bakeKey = key
  const gen = ++bakeGen
  bakeReady.wide = bakeReady.full = false
  const run = set => Object.keys(LAYERS).filter(n => LAYERS[n].set === set).reduce((p, n) => p.then(ok => ok && bakeLayer(n, gen)), Promise.resolve(true))
    .then(ok => { if (ok && gen === bakeGen) bakeReady[set] = true; return ok })
  bakeDone.wide = run('wide')
  bakeDone.full = bakeDone.wide.then(ok => ok && run('full'))
  bakeDone.wide.then(ok => { if (ok && gen === bakeGen) { $('stage').classList.add('baked'); document.body.dataset.baked = '1' } })
  bakeDone.wide.then(ok => { if (ok && gen === bakeGen && !stampWarm && ['letter', 'write'].includes($('stage').dataset.mode)) idleSlot().then(() => { if (!stampWarm && ['letter', 'write'].includes($('stage').dataset.mode)) { warmArrival(); if (!DESK) idleSlot().then(() => { if (['letter', 'write'].includes($('stage').dataset.mode) && !snapsReady) prepareSnaps() }) } }) })
  return bakeDone.wide
}
function queueBake() {
  clearTimeout(bakeTimer)
  bakeTimer = 0
  if (!['letter', 'intro', 'write', 'start', ...(DESK ? ['set'] : [])].includes($('stage').dataset.mode)) return
  bakeTimer = setTimeout(() => { bakeTimer = 0; bakeIntro() }, DESK && $('stage').dataset.mode === 'set' ? 900 : 250)
}
function placeLayers() {
  for (const [name, { box }] of Object.entries(LAYERS)) {
    const cv = $('i_' + name), [x, y, w, h] = box
    if (name.startsWith('flap') || name === 'sheet') continue
    Object.assign(cv.style, { left: `calc(${x} * var(--k))`, top: `calc(${y} * var(--k))`, width: `calc(${w} * var(--k))`, height: `calc(${h} * var(--k))` })
  }
}

function introAt(t) {
  const ph = ([a, b]) => Math.max(0, Math.min(1, (t - a) / (b - a)))
  const smooth = x => x * x * (3 - 2 * x)
  const mix = (a, b, x) => a + (b - a) * x
  let cam
  if (t < IT.dolly[0]) {
    const p = DESK ? smooth(Math.max(0, (ph(IT.slide) - .06) / .94)) : smooth(ph(IT.slide))
    cam = { x: mix(CAM_LETTER.x, CAM_ENV.x, p), y: mix(CAM_LETTER.y, CAM_ENV.y, p), s: Math.exp(mix(Math.log(CAM_LETTER.s), Math.log(CAM_ENV.s), p)) }
  } else {
    const s = Math.exp(mix(Math.log(CAM_ENV.s), Math.log(CAM_HOME.s), glide(ph(IT.dolly))))
    cam = { x: ZOOM_FIX_X + (CAM_ENV.x - ZOOM_FIX_X) * CAM_ENV.s / s, y: ZOOM_FIX + (CAM_ENV.y - ZOOM_FIX) * CAM_ENV.s / s, s }
  }
  const arrive = ph(IT.arrive), q = ph(IT.slide)
  return {
    cam, q,
    ox: cam.x,
    dx: 0,
    fold2: 180 * sine(ph(IT.fold2)), fold0: 180 * sine(ph(IT.fold0)),
    dy: PACK_DY * glide(q),
    flap: 180 * (1 - sine(ph(IT.flap))), flapTop: t >= IT.flap[0],
    lift: ph(IT.lift), full: ph([IT.dolly[0] + 300, IT.dolly[1] - 60]),
    stampH: SET_H + ARRIVE_LIFT * (1 - settle3(arrive)), stampOff: ARRIVE_OFF * (1 - settle3(arrive)), arriving: t >= IT.arrive[0],
    done: t >= IT.arrive[1],
  }
}
function lit(n, L) { return Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / L[2] }
function shadeFace(el, r) {
  const dark = DESK ? .1 : .42
  el.querySelector('.sh').style.opacity = Math.min(dark, Math.max(0, (1 - r) * dark)).toFixed(3)
  el.querySelector('.hl').style.opacity = Math.min(.12, Math.max(0, (r - 1) * .6)).toFixed(3)
}
function quad(hy, fy, z) {
  const sx = DESK ? 0 : .442 * z, sy = fy + (DESK ? .16 : .442) * z
  return `M0 ${hy}L${LETTER.w} ${hy}L${(LETTER.w + sx).toFixed(1)} ${sy.toFixed(1)}L${sx.toFixed(1)} ${sy.toFixed(1)}Z`
}
function drawIntro(f, useFull = bakeReady.full) {
  const k = stageK(), L = lampVector(), F = LETTER.fold
  $('world').style.transform = `translate(${(300 * k - f.cam.s * f.cam.x * k).toFixed(2)}px, ${(375 * k - f.cam.s * f.cam.y * k).toFixed(2)}px) scale(${f.cam.s.toFixed(5)})`
  $('intro').style.perspectiveOrigin = `${(f.ox * k).toFixed(1)}px ${(f.cam.y * k).toFixed(1)}px`
  $('iSheet').style.transform = `translate3d(${(f.dx * k).toFixed(2)}px, ${(f.dy * k).toFixed(2)}px, 0)`
  $('iDeskShade').setAttribute('opacity', (DESK ? .14 - .08 * f.q : .72 - .5 * Math.min(1, f.dy / PACK_DY)).toFixed(3))
  $('iP2').style.transform = `translateZ(${(.5 * k * Math.min(1, f.fold2 / 20)).toFixed(3)}px) rotateX(${f.fold2.toFixed(3)}deg)`
  $('iP0').style.transform = `translateZ(${(k * Math.min(1, f.fold0 / 20)).toFixed(3)}px) rotateX(${(-f.fold0).toFixed(3)}deg)`
  const a2 = f.fold2 * Math.PI / 180, a0 = f.fold0 * Math.PI / 180
  const cull = (front, back, deg) => { front.style.visibility = deg < 90 ? '' : 'hidden'; back.style.visibility = deg < 90 ? 'hidden' : '' }
  cull($('iP2').querySelector('.front'), $('iP2').querySelector('.back'), f.fold2)
  cull($('iP0').querySelector('.front'), $('iP0').querySelector('.back'), f.fold0)
  cull($('iFlapFront'), $('iFlapBack'), f.flap)
  const n2 = [0, -Math.sin(a2), Math.cos(a2)], n0 = [0, Math.sin(a0), Math.cos(a0)]
  shadeFace($('iP2').querySelector('.front'), lit(n2, L)); shadeFace($('iP2').querySelector('.back'), lit(n2.map(v => -v), L))
  shadeFace($('iP0').querySelector('.front'), lit(n0, L)); shadeFace($('iP0').querySelector('.back'), lit(n0.map(v => -v), L))
  const z2 = F * Math.sin(a2), y2 = 2 * F + F * Math.cos(a2), z0 = F * Math.sin(a0), y0 = F - F * Math.cos(a0)
  $('iDeskShade').setAttribute('d', `M0 ${F}H${LETTER.w}V${2 * F}H0Z` + (f.fold2 < 179.5 ? quad(2 * F, y2, z2) : '') + (f.fold0 < 179.5 ? quad(F, y0, z0) : ''))
  const over = f.fold0 > 0
  $('iOver').style.transform = `translateZ(${((over ? .75 : .25) * k).toFixed(2)}px)`
  $('iOverShade').setAttribute('d', over ? quad(F, y0, z0) : (f.fold2 > 90 ? quad(2 * F, y2, z2) : ''))
  $('iOverShade').setAttribute('opacity', ((DESK ? .55 : 1) * (over ? .24 * Math.sin(a0) : .2 * Math.sin(a2))).toFixed(3))
  const af = f.flap * Math.PI / 180, nf = [0, -Math.sin(af), Math.cos(af)]
  $('iFlap').style.transform = `rotateX(${f.flap.toFixed(3)}deg)`
  $('iFlap').style.zIndex = f.flapTop ? 7 : 2
  shadeFace($('iFlapFront'), lit(nf, L)); shadeFace($('iFlapBack'), lit(nf.map(v => -v), L))
  const zt = FLAP_H * Math.sin(af), yt = ENV.y0 + FLAP_H * Math.cos(af)
  $('iCastPath').setAttribute('d', `M${ENV.x0} ${ENV.y0}L${ENV.x1} ${ENV.y0}L${(300 + (DESK ? 0 : .442) * zt).toFixed(1)} ${(yt + (DESK ? .16 : .442) * zt).toFixed(1)}Z`)
  $('iCastPath').setAttribute('opacity', ((DESK ? .14 : .42) * (1 - .55 * Math.sin(af))).toFixed(3))
  $('iCastBlur').setAttribute('stdDeviation', (6 + 18 * Math.sin(af)).toFixed(1))
  $('iCast').style.zIndex = f.flapTop ? 6 : 1
  $('i_lift').style.opacity = DESK ? '0' : f.lift.toFixed(3)
  $('i_liftWide').style.opacity = (DESK ? f.lift : f.lift * (1 - f.full)).toFixed(3)
  $('i_back').style.opacity = $('i_flapOut').style.opacity = LITE ? '1' : (useFull ? f.full : 0).toFixed(3)
  if (!LITE) $('letter').style.opacity = '0'
}
function stampArrive(f) {
  if (!f.arriving) return
  drawStamper(camAt(0), f.stampH, [0, f.stampOff])
}
function resetIntro() {
  drawIntro(introAt(0))
}
function nudgeRows() {
  if (!TOUCH) return
  ;[['wEmblem', 180], ['wShape', 300]].forEach(([id, delay]) => $(id).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-14px)' }, { transform: 'translateX(0)' }], { duration: 620, delay, easing: 'cubic-bezier(.3,0,.2,1)' }))
}
function warmArrival() {
  const stage = $('stage')
  stampWarm = true
  stage.classList.add('arriving')
  syncWheels()
  drawStamper(camAt(0), SET_H)
  $('face').style.opacity = $('stamper').style.opacity = '.003'
  return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => {
    $('face').style.opacity = $('stamper').style.opacity = ''
    drawStamper(camAt(0), SET_H + ARRIVE_LIFT, [0, ARRIVE_OFF])
    r()
  })))
}
function endIntro() {
  const stage = $('stage'), sheet = $('letter')
  $('world').style.transform = ''
  stage.classList.remove('arriving')
  stampWarm = false
  holdBake(false)
  for (const g of ['sealG', 'shadowG']) $(g).style.visibility = 'hidden'
  if (LITE) {
    drawIntro(introAt(IT.dolly[1] + 1), true)
    $('iSheet').style.visibility = 'hidden'; $('iCast').style.display = 'none'
    $('world').style.transform = ''
    setMode('set'); syncWheels(); nudgeRows()
    ;(window.requestIdleCallback || (fn => setTimeout(fn, 300)))(queueSnaps, { timeout: 800 })
    if (DESK) setTimeout(() => (window.requestIdleCallback || setTimeout)(preloadPapers), 1600)
    return
  }
  stage.classList.add('handoff')
  setMode('set')
  syncWheels()
  nudgeRows()
  sheet.style.transition = 'opacity 280ms linear'
  requestAnimationFrame(() => { sheet.style.opacity = '1' })
  setTimeout(() => { sheet.style.transition = ''; sheet.style.opacity = ''; stage.classList.remove('handoff') }, 340)
  ;(window.requestIdleCallback || (fn => setTimeout(fn, 600)))(() => { warm(); queueSnaps() }, { timeout: 1200 })
}
async function foldLetter() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { endIntro(); return }
  if (bakeTimer) { clearTimeout(bakeTimer); bakeTimer = 0 }
  buzz(FEEL.tap)
  setMode('intro')
  const wide = bakeIntro(), useFull = bakeReady.full
  let wideOk = bakeReady.wide
  wide.then(() => { wideOk = true })
  holdBake(true)
  if (!stampWarm) await warmArrival()
  const ticks = [{ at: IT.fold2[1], ms: FEEL.fold }, { at: IT.fold0[1], ms: FEEL.fold }, { at: IT.flap[1], ms: FEEL.flap }]
  let t0 = 0, held = 0, last = 0, skipped = false
  armSkip(() => { skipped = true })
  const step = now => {
    if (skipped && wideOk) { disarmSkip(); endIntro(); return }
    if (!t0) { t0 = last = now; requestAnimationFrame(step); return }
    let t = now - t0 - held
    if (!wideOk && t > IT.slide[0]) { held += t - IT.slide[0]; t = IT.slide[0] }
    last = now
    const f = introAt(t)
    if (f.done) { disarmSkip(); endIntro(); return }
    for (let i = 0; i < ticks.length; i++) if (!ticks[i].hit && t >= ticks[i].at) { ticks[i].hit = true; buzz(ticks[i].ms) }
    drawIntro(f, useFull)
    stampArrive(f)
    requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
let CONTENT = window.LETTER_TEXT || null
let LETTER_PAGES = [''], pageAt = 0, turning = false, swipeFrom = null, swiped = false
const moreToRead = () => pageAt < LETTER_PAGES.length - 1
const afterNote = () => !moreToRead() && CONTENT && CONTENT.after
const letterLine = () => $('stage').dataset.mode === 'intro' ? 'Folding the letter into the envelope.' : afterNote() ? CONTENT.after : LETTER_PAGES.length < 2 ? 'Read his letter, then fold it into the envelope.' : moreToRead() ? `Page ${pageAt + 1} of ${LETTER_PAGES.length}` : `Page ${pageAt + 1} of ${LETTER_PAGES.length}. Now fold it into the envelope.`
function paginate() {
  const curl = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/(^|[\s(\u201C])'/g, '$1\u2018').replace(/'/g, '\u2019').replace(/(^|[\s(\u2018])"/g, '$1\u201C').replace(/"/g, '\u201D')
  const line = (cls, text) => `<p class="${cls}">${curl(text).replace(/\n/g, '<br>')}</p>`
  const blocks = [line('addr', CONTENT.date), line('dear', CONTENT.dear)]
  const paras = (CONTENT.body || '').split(/\n\s*\n/).map(v => (CONTENT.raw ? v : v.replace(/\s+/g, ' ')).trim()).filter(Boolean)
  $('world').classList.toggle('short-letter', !paras.length)
  const host = document.createElement('div')
  host.className = 'page'
  host.style.cssText = 'top:0;height:auto;visibility:hidden'
  $('world').appendChild(host)
  const pad = parseFloat(getComputedStyle(host).paddingTop), limit = stageK() * LETTER.h - (DESK ? pad * .35 : pad)
  const fits = html => { host.innerHTML = html; const last = host.lastElementChild; return !last || last.offsetTop + last.offsetHeight <= limit }
  const pages = []
  let cur = blocks.join('')
  for (const text of paras) {
    const whole = line('body', text)
    if (fits(cur + whole)) { cur += whole; continue }
    const words = text.split(' ')
    let lo = 0, hi = words.length
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (fits(cur + line('body', words.slice(0, mid).join(' ')))) lo = mid; else hi = mid - 1 }
    if (lo) cur += line('body', words.slice(0, lo).join(' '))
    pages.push(cur)
    cur = line('body', words.slice(lo).join(' '))
  }
  const end = cls => (CONTENT.close ? line(cls, CONTENT.close) : '') + line('sign', CONTENT.sign) + (CONTENT.ps ? line('ps', CONTENT.ps) : '')
  if (fits(cur + end('close'))) cur += end('close')
  else if (fits(cur + end('close tight'))) cur += end('close tight')
  else { pages.push(cur); cur = end('close top') }
  pages.push(cur)
  host.remove()
  return pages
}
function renderPage() {
  const html = LETTER_PAGES[pageAt]
  $('iFlat').firstElementChild.innerHTML = html
  for (const el of document.querySelectorAll('#iP0 .page,#iP1 .page,#iP2 .page')) el.innerHTML = html
}
function turnPage(dir) {
  const to = pageAt + dir
  if (turning || to < 0 || to >= LETTER_PAGES.length) return
  buzz(FEEL.tap)
  const fly = document.createElement('div')
  fly.className = 'fly'
  fly.innerHTML = `<div class="page" style="top:0">${LETTER_PAGES[dir > 0 ? pageAt : to]}</div>`
  $('iFlat').after(fly)
  pageAt = to
  if (dir > 0) renderPage()
  setMode('letter')
  turning = true
  const off = { transform: 'translate(-118%, -4%) rotate(-5deg)' }, on = { transform: 'none' }
  const end = () => { if (dir < 0) renderPage(); fly.remove(); turning = false }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { end(); return }
  fly.animate(dir > 0 ? [on, off] : [off, on], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'both' }).onfinish = end
}
function advanceLetter() {
  if (turning) return
  if (moreToRead()) turnPage(1)
  else foldLetter()
}
function buildLetter() {
  for (const id of ['iDesk', 'iOver']) $(id).setAttribute('viewBox', `0 0 ${LETTER.w} ${LETTER.h}`)
  const clip = $('iOverClip').firstElementChild
  clip.setAttribute('y', LETTER.fold); clip.setAttribute('height', LETTER.fold)
  LETTER_PAGES = CONTENT ? paginate() : [$('iPage').innerHTML]
  const page = LETTER_PAGES[0]
  for (const [id, i] of [['iP0', 0], ['iP1', 1], ['iP2', 2]]) {
    const front = $(id).querySelector('.front')
    front.insertAdjacentHTML('afterbegin', `<div class="page" style="top:calc(${-i * LETTER.fold} * var(--k))">${page}</div>`)
    const back = $(id).querySelector('.back')
    if (back) back.insertAdjacentHTML('afterbegin', `<div class="page ghost" style="top:calc(${-i * LETTER.fold} * var(--k));transform-origin:50% calc((${i} + .5) * ${LETTER.fold} * var(--k))">${page}</div>`)
  }
  $('iFlat').innerHTML = `<div class="page" style="top:0">${page}</div>`
  $('iPage').remove()
  placeLayers()
}

let fingerDown = false, skipClick = false
$('sealIt').onclick = () => { if (skipClick) { skipClick = false; return } seal() }
$('sealIt').addEventListener('pointerdown', e => {
  skipClick = false
  if (e.button || $('stage').dataset.mode !== 'set' || pressing) return
  fingerDown = true
  skipClick = true
  try { $('sealIt').setPointerCapture(e.pointerId) } catch (err) {}
  $('sealIt').classList.add('held')
  buzz(FEEL.tap)
  seal()
})
for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, () => { fingerDown = false; $('sealIt').classList.remove('held') })
$('sealIt').addEventListener('contextmenu', e => e.preventDefault())
const surface = $('stage').parentElement
surface.addEventListener('pointerdown', e => { swiped = false; swipeFrom = $('stage').dataset.mode === 'letter' && LETTER_PAGES.length > 1 ? e.clientX : null })
surface.addEventListener('pointerup', e => { if (swipeFrom === null) return; const dx = e.clientX - swipeFrom; swipeFrom = null; if (Math.abs(dx) > 36) { swiped = true; turnPage(dx < 0 ? 1 : -1) } })
surface.addEventListener('click', () => { if (!DESK && $('stage').dataset.mode === 'letter' && !pressing && !swiped) advanceLetter() })
function repaginate() {
  if (!CONTENT || $('stage').dataset.mode !== 'letter' || turning) return
  const next = paginate()
  if (next.join() === LETTER_PAGES.join()) return
  LETTER_PAGES = next
  pageAt = Math.min(pageAt, next.length - 1)
  renderPage()
  setMode('letter')
}
if (CONTENT) document.fonts.addEventListener('loadingdone', repaginate)
$('shareIt').onclick = shareLetter
$('copyIt').onclick = () => copyLink($('copyIt'))
$('saveIt').onclick = () => saveImage($('saveIt'))
$('againIt').onclick = () => bringStamp()
if (!navigator.share) { if (DESK) $('shareIt').style.display = 'none'; else { setText($('shareIt'), 'Copy link'); $('copyIt').style.display = 'none' } }
if (DESK) {
  const put = (id, name, inv) => { const el = $(id); if (el) el.insertAdjacentHTML('afterbegin', ICON_SVG(name, inv)) }
  setText($('shareIt'), 'Share'); $('bar').appendChild($('againIt')); put('startRead', 'read', true); put('startWrite', 'write'); put('writeOwn', 'write'); put('goBack', 'back'); put('skipIt', 'skip'); put('shareIt', 'share'); put('copyIt', 'link', true); put('saveIt', 'save'); put('againIt', 'again')
  document.querySelectorAll('.steps [data-s]').forEach(s => s.insertAdjacentHTML('afterbegin', ICON_SVG({ write: 'pencil', seal: 'seal', send: 'send' }[s.dataset.s])))
  const ctl = document.querySelector('.ctl')
  ctl.dataset.pick = 'wax'
  ctl.insertAdjacentHTML('afterbegin', `<div class="pick-tabs" role="tablist" aria-label="Choose"><span class="pick-cap"></span><button type="button" role="tab" id="pickPaper" aria-pressed="false">${ICON_SVG('paper')}Paper</button><button type="button" role="tab" id="pickWax" aria-pressed="true">${ICON_SVG('wax')}Wax</button><button type="button" role="tab" id="pickEmblem" aria-pressed="false">${ICON_SVG('seal')}Emblem</button></div>`)
  ctl.insertAdjacentHTML('beforeend', `<div class="embseg" id="embSeg" role="group" aria-label="Emblem"><input class="emb-text" id="embText" type="text" maxlength="3" spellcheck="false" autocomplete="off" aria-label="Your initials" placeholder="SN"><div class="emb-syms">${EMBLEMS.filter(e => e.motif !== undefined).map(e => `<button type="button" class="pick emb-sym" data-m="${e.motif}" data-name="${e.name}" aria-label="${e.name}" aria-pressed="false"><svg viewBox="0 0 100 100"><use href="${MOTIFS[e.motif].href}" fill="currentColor" color="currentColor"/></svg></button>`).join('')}</div><div class="emb-fonts">${EMB_FONTS.map(([f, n]) => { const [fam, wt] = f.split('|'); return `<button type="button" class="pick emb-font" data-f="${f}" data-name="${n}" aria-label="${n}" aria-pressed="false" style="font-family:'${fam}';font-weight:${wt}"></button>` }).join('')}</div><label class="pick emb-logo" id="embLogo" aria-pressed="false"><span class="slot"></span><span class="word">Upload logo</span><input type="file" id="embFile" accept=".svg,.png,.jpg,.jpeg,.webp,image/svg+xml,image/png,image/jpeg,image/webp"></label></div>`)
  const embText = $('embText')
  embText.value = $('text').value
  const fontLetters = () => document.querySelectorAll('.emb-font').forEach(b => { b.textContent = ($('text').value.trim() || 'S')[0].toUpperCase() })
  const useInitials = () => { wantLogo = false; state.mode = 'text'; state.logo = null; markFonts(); applyEmblem(); fontLetters(); emblemChanged(false) }
  document.querySelectorAll('.emb-sym').forEach(b => { b.onclick = () => { wantLogo = false; state.mode = 'logo'; state.motif = +b.dataset.m; state.logo = null; applyEmblem(); emblemChanged(false) } })
  embText.addEventListener('focus', () => { if (state.mode !== 'text') useInitials() })
  embText.addEventListener('input', () => {
    const clean = embText.value.replace(/[^\p{L}\p{N}]/gu, '').toUpperCase().slice(0, 3)
    if (clean !== embText.value) embText.value = clean
    if (clean) { $('text').value = clean; useInitials() }
  })
  embText.addEventListener('blur', () => { if (!embText.value) embText.value = $('text').value })
  embText.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); embText.blur() } })
  document.querySelectorAll('.emb-font').forEach(b => { b.onclick = () => { $('font').value = b.dataset.f; useInitials() } })
  $('embFile').onchange = e => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f || f.size > 4e6) return
    const rd = new FileReader()
    rd.onload = () => { ownLogo = rd.result; wantLogo = false; EMBLEMS.find(x => x.own).name = 'Your logo'; state.mode = 'logo'; state.logo = ownLogo; applyEmblem(); emblemChanged(true) }
    rd.readAsDataURL(f)
  }
  fontLetters()
  const pickTab = name => {
    if (ctl.dataset.pick === name) return
    ctl.dataset.pick = name; $('pickPaper').setAttribute('aria-pressed', String(name === 'paper')); $('pickWax').setAttribute('aria-pressed', String(name === 'wax')); $('pickEmblem').setAttribute('aria-pressed', String(name === 'emblem'))
    if (!REDUCED) [...$(name === 'paper' ? 'paperSeg' : name === 'wax' ? 'waxDots' : 'embSeg').children].forEach((el, i) => el.animate([{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 16, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }))
  }
  $('pickPaper').onclick = () => pickTab('paper'); $('pickWax').onclick = () => pickTab('wax'); $('pickEmblem').onclick = () => pickTab('emblem')
  window.pickTabFn = pickTab
  $('pickPaper').addEventListener('pointerenter', preloadPapers, { once: true })
  syncEmblemUI()
}
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.target.closest('input, textarea, select, button, .wheel, [contenteditable]')) { e.preventDefault(); seal() }
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && $('stage').dataset.mode === 'letter') turnPage(e.key === 'ArrowRight' ? 1 : -1)
})
const HANDS = [['garamond', 'Garamond', 'italic 400 22px "EB Garamond",serif'], ['apple', 'Handwritten', '400 13px "Homemade Apple",cursive'], ['caveat', 'Casual', '400 24px Caveat,cursive'], ['courier', 'Typewriter', '400 18px "Courier Prime",monospace']]
const write = { hand: 'garamond', good: {}, caret: 0, timer: 0, from: 'letter' }
const WRITE_MAX = { wDear: 60, wBody: 1400, wSign: 40 }
const writeText = id => { const el = $(id); return el ? el.innerText.replace(/ /g, ' ').replace(/\n+$/, '') : '' }
function writeHasWords() { return !!writeText('wBody').trim() }
function writeRoom() {
  const page = $('iFlat').firstElementChild, pad = parseFloat(getComputedStyle(page).paddingTop), limit = stageK() * LETTER.h - pad * .35
  const sign = $('wSign'), pitch = parseFloat(getComputedStyle($('wBody')).lineHeight), bottom = sign.offsetTop + sign.offsetHeight
  return { fits: bottom <= limit, left: Math.max(0, Math.floor((limit - bottom) / pitch)) }
}
function writeLine() {
  if (!$('wBody')) return ''
  const n = writeRoom().left
  return n === 1 ? '1 line left' : `${n} lines left`
}
function refreshWrite() {
  if ($('stage').dataset.mode !== 'write' || write.timer) return
  $('stepLine').textContent = writeLine()
  $('sealIt').disabled = !writeHasWords()
}
function writeWarn(text) {
  clearTimeout(write.timer)
  $('stepLine').textContent = text
  write.timer = setTimeout(() => { write.timer = 0; refreshWrite() }, 1600)
}
function saveDraft() {
  try { sessionStorage.setItem('wax-seal-draft', JSON.stringify({ dear: writeText('wDear'), body: writeText('wBody'), sign: writeText('wSign'), hand: write.hand })) } catch (e) {}
}
function caretOffset(el) {
  const s = getSelection()
  if (!s.rangeCount || !el.contains(s.anchorNode)) return 0
  const r = s.getRangeAt(0), pre = document.createRange()
  pre.selectNodeContents(el); pre.setEnd(r.startContainer, r.startOffset)
  return pre.toString().length
}
function placeCaret(el, offset) {
  const n = el.firstChild
  if (!n) return
  const r = document.createRange(), s = getSelection()
  r.setStart(n, Math.min(offset, n.length)); r.collapse(true)
  s.removeAllRanges(); s.addRange(r)
}
function setHand(id) {
  const before = write.hand
  write.hand = id
  if (id === 'garamond') delete $('world').dataset.hand; else $('world').dataset.hand = id
  document.querySelectorAll('.hand').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hand === id)))
  if (!$('wBody')) return
  if (!writeRoom().fits && before !== id) { setHand(before); writeWarn('Too long for that hand'); return }
  saveDraft(); refreshWrite()
}
HANDS.forEach(([id, name, font]) => {
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'hand'; b.dataset.hand = id; b.textContent = 'Aa'; b.title = name; b.style.font = font
  b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', String(id === write.hand))
  b.onmousedown = e => e.preventDefault()
  b.onclick = () => setHand(id)
  $('hands').appendChild(b)
})
function buildEditor() {
  const today = todayLine()
  let draft = {}
  try { draft = JSON.parse(sessionStorage.getItem('wax-seal-draft')) || {} } catch (e) {}
  $('iFlat').innerHTML = '<div class="page" style="top:0"><p class="addr" id="wDate"></p><p class="dear" id="wDear" role="textbox" aria-label="Who it is for" data-ph="Dear ..."></p><p class="body" id="wBody" role="textbox" aria-multiline="true" aria-label="Your letter" data-ph="Write what you want to say."></p><p class="sign" id="wSign" role="textbox" aria-label="Your name" data-ph="Your name"></p></div>'
  $('wDate').textContent = today
  for (const [id, key] of [['wDear', 'dear'], ['wBody', 'body'], ['wSign', 'sign']]) {
    const el = $(id)
    el.contentEditable = 'plaintext-only'
    if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'
    el.spellcheck = true
    el.textContent = draft[key] || ''
    write.good[id] = el.textContent
    el.addEventListener('beforeinput', () => { write.caret = caretOffset(el) })
    el.addEventListener('input', () => onWriteInput(el))
    el.addEventListener('paste', e => {
      e.preventDefault()
      const text = e.clipboardData.getData('text/plain')
      document.execCommand('insertText', false, id === 'wBody' ? text : text.replace(/\s+/g, ' '))
    })
    el.addEventListener('drop', e => e.preventDefault())
    if (id !== 'wBody') el.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return
      e.preventDefault()
      if (id === 'wDear') $('wBody').focus({ preventScroll: true })
    })
  }
  if (draft.hand) setHand(draft.hand); else setHand(write.hand)
}
function onWriteInput(el) {
  if (!el.innerText.trim()) el.textContent = ''
  const tooLong = el.innerText.length > WRITE_MAX[el.id]
  if (tooLong || !writeRoom().fits) {
    el.textContent = write.good[el.id]
    placeCaret(el, write.caret)
    writeWarn(tooLong ? 'That is the limit' : 'Page is full')
    return
  }
  write.good[el.id] = el.textContent
  saveDraft(); refreshWrite()
}
function commitWrite() {
  const body = writeText('wBody').trim()
  if (!body) return
  clearTimeout(write.timer); write.timer = 0
  CONTENT = { date: $('wDate').textContent, dear: writeText('wDear').trim(), body, close: '', sign: writeText('wSign').trim(), ps: '', credit: '', after: '', raw: true }
  LETTER_PAGES = [paginate().join('')]
  pageAt = 0
  renderPage()
  write.from = 'write'
  foldLetter()
}
const SAMPLE = CONTENT ? { ...CONTENT } : null
const escHtml = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')
const todayLine = () => new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
function draftPage() {
  let d = {}
  try { d = JSON.parse(sessionStorage.getItem('wax-seal-draft')) || {} } catch (e) {}
  if (d.hand) setHand(d.hand)
  return `<p class="addr">${escHtml(todayLine())}</p><p class="dear">${escHtml(d.dear)}</p><p class="body">${escHtml(d.body)}</p><p class="sign">${escHtml(d.sign)}</p>`
}
function poseStart() {
  const f = introAt(IT.dolly[1] + 1)
  f.cam = CAM_START; f.ox = 300; f.full = 0
  drawIntro(f, true)
  $('iSheet').style.visibility = 'hidden'
}
let opening = false
function endOpen(target) {
  opening = false
  showSnap(null)
  if (target === 'write') buildEditor()
  setMode(target)
  frameScene(); measure()
  drawIntro(introAt(0))
  if (target === 'write') focusWrite()
  if (!stampWarm) idleSlot().then(() => { if (!stampWarm && ['letter', 'write'].includes($('stage').dataset.mode)) warmArrival() })
}
function focusWrite() {
  const el = writeText('wDear') ? $('wBody') : $('wDear')
  el.focus({ preventScroll: true }); placeCaret(el, el.textContent.length); refreshWrite()
}
let unsealHit = null
function placeUnsealHit() {
  /* done 模式（收信人）里 start 那张 hero 整块是隐藏的，.seal-hit 摸不到，
     所以在蜡封上现挂一块热区，位置/大小跟着蜡走 */
  const stage = $('stage')
  const active = document.body.dataset.recipient && stage.dataset.mode === 'done'
  if (!active) { if (unsealHit) { unsealHit.remove(); unsealHit = null } return }
  const wax = $('dome') || $('sealG')
  if (!wax) return
  if (!unsealHit) {
    unsealHit = document.createElement('button')
    unsealHit.id = 'unsealHit'
    unsealHit.type = 'button'
    unsealHit.setAttribute('aria-label', 'Break the seal and read the letter')
    unsealHit.style.cssText = 'position:absolute;transform:translate(-50%,-50%);border:0;padding:0;' +
      'border-radius:50%;background:none;cursor:pointer;z-index:7;outline-offset:6px'
    unsealHit.addEventListener('click', unseal)
    stage.appendChild(unsealHit)
  }
  const s2 = stage.getBoundingClientRect(), r = wax.getBoundingClientRect()
  const d = Math.max(56, Math.max(r.width, r.height) * 1.15)
  unsealHit.style.left = (r.left - s2.left + r.width / 2) + 'px'
  unsealHit.style.top = (r.top - s2.top + r.height / 2) + 'px'
  unsealHit.style.width = d + 'px'
  unsealHit.style.height = d + 'px'
}

/* 收信人模式下，蜡封热区可能被 #world 盖住（elementFromPoint 落到 world），
   所以再在 stage 上做一次几何命中：点到蜡封圆圈内就算拆封 */
$('stage').addEventListener('click', e => {
  if (!document.body.dataset.recipient || $('stage').dataset.mode !== 'done') return
  const wax = ($('dome') || $('sealG'))
  if (!wax) return
  const r = wax.getBoundingClientRect()
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2
  const rad = Math.max(r.width, r.height) * .62
  if (Math.hypot(e.clientX - cx, e.clientY - cy) <= rad) { e.preventDefault(); unseal() }
}, true)

function unseal() {
  /* 收信人专用：点一下蜡封 → 蜡封裂开落下 → 展开信纸 */
  if ($('stage').dataset.mode !== 'done' || !document.body.dataset.recipient) return
  const g = $('sealG'), sh = $('shadowG'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const reveal = () => {
    for (const el of [g, sh]) if (el) el.style.visibility = 'hidden'
    setMode('letter')
  }
  if (reduce || !g || !g.animate) return reveal()
  try {
    g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-26px) scale(.86)' }],
      { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' })
    if (sh) sh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' })
  } catch (e) {}
  setTimeout(reveal, 420)
}

async function openFromStart(target) {
  if (opening || $('stage').dataset.mode !== 'start') return
  opening = true
  await bakeIntro()
  write.from = target
  if (target === 'letter') {
    delete $('world').dataset.hand
    CONTENT = SAMPLE ? { ...SAMPLE } : CONTENT
    if (CONTENT) { LETTER_PAGES = paginate(); pageAt = 0; renderPage() }
    deskDock = Math.max(72, 28 + 18 * ((CONTENT && CONTENT.after) || '').split('\n').length)
  } else {
    const html = draftPage()
    for (const el of document.querySelectorAll('#iP0 .page,#iP1 .page,#iP2 .page')) el.innerHTML = html
    deskDock = 72
  }
  frameScene(); measure()
  document.body.dataset.step = 'opening'
  $('stage').dataset.mode = 'intro'
  $('iSheet').style.visibility = ''; $('iCast').style.display = ''
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { endOpen(target); return }
  $('homeSeal').animate([{ opacity: 1, transform: 'translate(-50%, -50%)' }, { opacity: 0, transform: 'translate(-50%, calc(-50% - 46px)) scale(1.08)' }], { duration: 300, easing: 'cubic-bezier(.3,0,.5,1)' })
  const mixv = (a, b, x) => a + (b - a) * x, TE = IT.lift[1], PRE = 260, DUR = 2500
  let t0 = 0, skipped = false
  armSkip(() => { skipped = true })
  const step = now => {
    if (!t0) t0 = now
    const t = now - t0, x = Math.max(0, Math.min(1, (t - PRE) / (DUR - PRE))), e = .5 * x + .5 * x * x * (3 - 2 * x), ti = TE * (1 - e), f = introAt(ti)
    if (ti >= IT.slide[1]) {
      const c = 1 - (ti - IT.slide[1]) / (TE - IT.slide[1]), ez = c * c * (3 - 2 * c)
      f.cam = { x: 300, y: mixv(CAM_START.y, CAM_ENV.y, ez), s: Math.exp(mixv(Math.log(CAM_START.s), Math.log(CAM_ENV.s), ez)) }
      f.ox = 300
    }
    f.full = 0
    drawIntro(f, true)
    if (t < DUR && !skipped) requestAnimationFrame(step); else { disarmSkip(); endOpen(target) }
  }
  requestAnimationFrame(step)
}
function clearStamp() {
  const stage = $('stage')
  stage.classList.remove('holding', 'cine')
  $('stBody').innerHTML = ''; $('stShadow').innerHTML = ''; $('stAO').innerHTML = ''
  setPool(false)
  for (const g of ['sealG', 'shadowG']) $(g).style.visibility = 'hidden'
  $('iCast').style.display = ''
}
function crossfade(change) {
  const stage = $('stage'), out = stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease-out', fill: 'forwards' })
  out.onfinish = () => { change(); out.cancel(); stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }) }
}
function goHome() {
  crossfade(() => {
    clearStamp()
    if (document.body.dataset.recipient) { startOver(); return }
    setMode('start'); frameScene(); measure(); poseStart(); showSnap(null)
    $('homeEnv').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' })
  })
}
function backToLetter() {
  crossfade(() => {
    clearStamp(); showSnap(null)
    $('iSheet').style.visibility = ''
    if (write.from === 'write') buildEditor()
    setMode(write.from === 'write' ? 'write' : 'letter')
    frameScene(); measure(); drawIntro(introAt(0))
    if (write.from === 'write') focusWrite()
  })
}
function goBack() {
  const mode = $('stage').dataset.mode
  if (pressing || opening || mode === 'intro' || mode === 'start') return
  if (mode === 'set') backToLetter(); else goHome()
}
$('startWrite').onclick = () => openFromStart('write')
$('startRead').onclick = () => openFromStart('letter')
$('sealHit').onclick = () => (document.body.dataset.recipient && $('stage').dataset.mode === 'done') ? unseal() : openFromStart('letter')
$('goBack').onclick = goBack
$('skipIt').onclick = doSkip
$('writeOwn').onclick = () => {
  write.from = 'write'
  buildEditor(); setMode('write'); frameScene(); measure(); drawIntro(introAt(0)); focusWrite()
}
document.addEventListener('keydown', e => {
  if (!DESK) return
  const mode = $('stage').dataset.mode, plain = !e.metaKey && !e.ctrlKey && !e.altKey
  if (skipFn && !e.repeat && (e.key === 'Escape' || e.key === ' ')) { e.preventDefault(); doSkip(); return }
  if (e.key === 'Escape') { e.preventDefault(); goBack(); return }
  if (mode === 'start' && plain) {
    if ((e.key === 'Enter' && !e.target.closest('button')) || e.key === 'r' || e.key === 'R') { e.preventDefault(); openFromStart('letter') }
    if (e.key === 'w' || e.key === 'W') { e.preventDefault(); openFromStart('write') }
    return
  }
  if (mode === 'write' && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); commitWrite(); return }
  if (mode === 'set' && plain && !pressing && !e.target.closest('.strip, #grab, #lamp, .tabs, input, textarea, select')) {
    const moves = { ArrowLeft: ['wEmblem', -1], ArrowRight: ['wEmblem', 1], ArrowUp: ['wShape', -1], ArrowDown: ['wShape', 1] }[e.key]
    if (!moves) return
    e.preventDefault()
    const el = $(moves[0]), n = el.querySelectorAll('.cell').length
    setWheel(el, Math.max(0, Math.min(n - 1, wheelIndex(el) + moves[1])), true)
  }
})
markSet()
/* embed:start */
if (EMBED && DESK) {
  const end = document.createElement('div')
  end.className = 'bar-end'
  for (const id of ['writeOwn', 'skipIt', 'againIt']) if ($(id)) end.appendChild($(id))
  end.insertAdjacentHTML('beforeend', `<button class="getcode" id="getCode" type="button" data-state="idle">${ICON_SVG('code')}<span class="lbl">Get code</span><span class="code-note" id="codeNote" role="status"></span></button>`)
  $('bar').appendChild(end)
  let viaPointer = false
  $('getCode').addEventListener('pointerdown', () => { viaPointer = true })
  $('getCode').addEventListener('click', () => {
    const r = $('getCode').getBoundingClientRect()
    tellLibrary({ ask: 'get-code', rect: { x: r.left, y: r.top, width: r.width, height: r.height }, pointer: viaPointer })
    viaPointer = false
  })
  window.addEventListener('message', e => {
    if (e.source !== window.parent || e.origin !== location.origin || e.data?.loveLetter !== true || e.data.set !== 'code') return
    const st = e.data.state || 'idle'
    $('getCode').dataset.state = st
    $('getCode').querySelector('.lbl').textContent = st === 'busy' ? 'Preparing' : st === 'saved' ? 'Saved' : 'Get code'
    $('codeNote').textContent = e.data.note || ''
  })
}
if (EMBED) {
  const mark = document.querySelector('.mark')
  mark.href = '/library'
  mark.addEventListener('click', e => { e.preventDefault(); tellLibrary({ ask: 'key', key: 'Escape' }) })
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !skipFn && $('stage').dataset.mode === 'start' && !e.target.closest('input, textarea, [contenteditable]')) { e.preventDefault(); e.stopImmediatePropagation(); tellLibrary({ ask: 'key', key: 'Escape' }) } }, true)
  tellLibrary({ ask: 'ready' })
}
/* embed:end */
if (LITE) $('stage').classList.add('lite')
const SHARED = readShared()
if (!SHARED) for (const g of ['sealG', 'shadowG']) $(g).style.visibility = 'hidden'
buildLetter()
const STARTS = DESK && !SHARED && !PAGE_QUERY.has('letter')
setMode(SHARED ? 'done' : STARTS ? 'start' : 'letter')
/* demo hook: ?open 直接拆封（也方便截图/自测） */
if (PAGE_QUERY.has('open')) setTimeout(unseal, 500)
/* demo hook（仅此 fork）: ?dock 直接落到调戏台，方便看蜡封选项 */
if (PAGE_QUERY.has('dock')) setTimeout(() => {
  document.body.dataset.step = 'set'; $('stage').dataset.mode = 'set'
  if (PAGE_QUERY.get('tab')) showTab(PAGE_QUERY.get('tab'))
  const em = +PAGE_QUERY.get('emblem')
  if (Number.isInteger(em) && EMBLEMS[em] && EMBLEMS[em].logo) { state.mode = 'logo'; state.logo = EMBLEMS[em].logo; applyEmblem(); setWheel($('wEmblem'), em, false); markWheel($('wEmblem'), em) }
}, 400)
function warm() {
  if (pressing) return
  const g = $('sealG'), sh = $('shadowG')
  g.style.visibility = ''; g.style.opacity = '.004'; sh.style.opacity = '0'
  let n = 0
  const tick = () => {
    if (pressing) { g.style.opacity = ''; sh.style.opacity = ''; return }
    if (++n === 2) { setPool(true) }
    if (n < 5) { requestAnimationFrame(tick); return }
    setPool(false)
    g.style.opacity = ''; sh.style.opacity = ''
    if ($('stage').dataset.mode === 'set') { g.style.visibility = 'hidden'; sh.style.visibility = 'hidden' }
    warm3d()
  }
  requestAnimationFrame(tick)
}
function warm3d() {
  if (pressing) return
  const stage = $('stage'), steps = [.02, .5, .9, .98]
  let n = 0
  stage.classList.add('cine', 'warming')
  const tick = () => {
    if (pressing) { stage.classList.remove('warming'); return }
    if (n < steps.length) { const c = camAt(steps[n++]); c.F = c.d * (1 + (c.F / c.d - 1) * .0); c.th *= .0006; c.cx = c.Tx; c.cy = c.Ty; applyCamera(c); requestAnimationFrame(tick); return }
    $('world').style.transform = ''
    stage.classList.remove('cine', 'warming')
  }
  requestAnimationFrame(tick)
}
;(USE_STOCK ? f => setTimeout(f, 0) : window.requestIdleCallback || (f => setTimeout(f, 600)))(bakeIntro, { timeout: 1500 })
syncWheels()

if (DESK) {
  for (const id of ['iDeskShade', 'iCastPath', 'iOverShade']) $(id).setAttribute('fill', '#4A3438')
  $('iDeskShade').setAttribute('transform', 'translate(0 14)')
  for (const id of ['iDeskF', 'iOverF']) $(id).firstElementChild.setAttribute('stdDeviation', 26)
}
renderAll()
names()
frameScene()
measure()
repaginate()
if ($('stage').dataset.mode === 'letter') drawIntro(introAt(0))
if (STARTS) poseStart()
if (SHARED) {
  if (LITE) {
    drawIntro(introAt(IT.dolly[1] + 1), true)
    $('world').style.transform = ''
    $('iSheet').style.visibility = 'hidden'; $('iCast').style.display = 'none'
    prepareSnaps().then(ok => { if (ok) showSnap('seal') })
  }
  summary()
}
setSeg('modeText', 'modeLogo', state.mode === 'text')
if (document.fonts) document.fonts.ready.then(applyEmblem)
window.addEventListener('orientationchange', () => setTimeout(() => window.dispatchEvent(new Event('resize')), 320))
window.addEventListener('resize', () => { if (matchMedia('(max-width:700px),(pointer:coarse) and (max-height:500px)').matches !== PHONE) { location.reload(); return } SET_H = setHeight(); frameScene(); measure(); applySurface(); applyPlace(); applyLight(); faceSize = 0; if ($('stage').dataset.mode === 'set') { drawStamper(camAt(0), SET_H); syncWheels() } if ($('stage').dataset.mode === 'letter') { repaginate(); drawIntro(introAt(0)); queueBake() } if ($('stage').dataset.mode === 'write') { drawIntro(introAt(0)); queueBake(); refreshWrite() } if ($('stage').dataset.mode === 'start') { poseStart(); queueBake() } })
window.__seal = { svgSnapshot, openFromStart, shareUrl, buildShareImage, get shareBlob() { return shareBlob }, LITE, bakeDone, bakeReady, introAt, drawIntro, stampArrive, warmArrival, bakeIntro, resetIntro, endIntro, foldLetter, IT, state, renderAll, press, seal, setMode, drawStamper, setPool, placeFace, prepareSnaps, showSnap, camAt, applyCamera, frameAt, seedLight, syncDials, showTab, markPresets, markFonts, applyLight, applyPaperLight, lampFrom, LAMP_HOME, applyPlace, previewPlace, setScale, applyPaper, PAPERS, applyShape, applySurface, applyEmblem, useSeed, FAMILIES, WAXES, MOTIFS }












