<script setup>
// A procedurally animated spider.
//
// Each of the 8 legs has a foot planted in page space. When the body moves
// far enough that a foot falls behind its natural position, that leg lifts
// and swings forward to a new spot slightly ahead of the body, the way real
// spiders walk. Legs move in two alternating groups of four (the "alternating
// tetrapod" gait real spiders use), drawn with two-bone inverse kinematics so
// each leg bends at the knee. The body moves in short bursts with pauses and
// scurries away from the cursor.
import { ref, onMounted, onBeforeUnmount } from 'vue'

const canvas = ref(null)

// ---- tuning -------------------------------------------------------------
const MARGIN = 50
const TURN_RATE = 5.5 // rad/s
const ACCEL = 420 // px/s^2
const FLEE_RADIUS = 120
const FLEE_SPEED = 300

// Legs, front to back. Angle is measured from the forward direction, reach is
// the distance from hip to resting foot, hip is the attachment point on the
// cephalothorax (body frame: +x forward, +y right).
const LEG_DEFS = [
  { hipX: 4, hipY: 3.5, angle: 0.62, reach: 40 },
  { hipX: 1.5, hipY: 5, angle: 1.15, reach: 34 },
  { hipX: -1.5, hipY: 5, angle: 1.95, reach: 32 },
  { hipX: -4, hipY: 3.5, angle: 2.55, reach: 40 },
]

function rand(a, b) {
  return a + Math.random() * (b - a)
}
function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v))
}
function angleDiff(a, b) {
  let d = b - a
  while (d > Math.PI) d -= Math.PI * 2
  while (d < -Math.PI) d += Math.PI * 2
  return d
}

// ---- state --------------------------------------------------------------
const spider = {
  x: 0,
  y: 0,
  heading: 0,
  speed: 0,
  maxSpeed: 100,
  mode: 'rest', // 'walk' | 'rest'
  target: null,
  restUntil: 0,
  flee: false,
  t: 0,
}

const legs = []
for (let side of [-1, 1]) {
  LEG_DEFS.forEach((d, i) => {
    legs.push({
      side,
      index: i,
      // alternating tetrapod: L1 R2 L3 R4 vs R1 L2 R3 L4
      group: (i + (side === 1 ? 1 : 0)) % 2,
      hip: { x: d.hipX, y: d.hipY * side },
      rest: {
        x: d.hipX + Math.cos(d.angle) * d.reach,
        y: (d.hipY + Math.sin(d.angle) * d.reach) * side,
      },
      len: d.reach * 0.6, // femur and tibia length (equal)
      foot: { x: 0, y: 0 },
      from: null,
      to: null,
      stepT: 0,
      stepDur: 0.1,
      stepping: false,
    })
  })
}

const mouse = { x: -9999, y: -9999 }
let raf = 0
let last = 0
let ctx = null
let dpr = 1
let reduced = false

function toWorld(p) {
  const c = Math.cos(spider.heading)
  const s = Math.sin(spider.heading)
  return { x: spider.x + p.x * c - p.y * s, y: spider.y + p.x * s + p.y * c }
}

function pickTarget() {
  const w = window.innerWidth
  const h = window.innerHeight
  // Short bursts, like a real spider: mostly 80-380px away.
  for (let i = 0; i < 12; i++) {
    const a = rand(0, Math.PI * 2)
    const r = rand(80, 380)
    const x = spider.x + Math.cos(a) * r
    const y = spider.y + Math.sin(a) * r
    if (x > MARGIN && x < w - MARGIN && y > MARGIN && y < h - MARGIN) return { x, y }
  }
  return { x: rand(MARGIN, w - MARGIN), y: rand(MARGIN, h - MARGIN) }
}

function startWalk(target, speed, flee = false) {
  spider.target = target
  spider.maxSpeed = speed
  spider.mode = 'walk'
  spider.flee = flee
}

function resize() {
  const c = canvas.value
  if (!c) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  c.width = Math.floor(window.innerWidth * dpr)
  c.height = Math.floor(window.innerHeight * dpr)
  c.style.width = window.innerWidth + 'px'
  c.style.height = window.innerHeight + 'px'
  ctx = c.getContext('2d')
  spider.x = clamp(spider.x, MARGIN, window.innerWidth - MARGIN)
  spider.y = clamp(spider.y, MARGIN, window.innerHeight - MARGIN)
}

// ---- simulation ---------------------------------------------------------
function update(dt, now) {
  spider.t += dt

  // Scurry away from the cursor.
  const md = Math.hypot(mouse.x - spider.x, mouse.y - spider.y)
  if (md < FLEE_RADIUS && !spider.flee) {
    const a = Math.atan2(spider.y - mouse.y, spider.x - mouse.x) + rand(-0.5, 0.5)
    const w = window.innerWidth
    const h = window.innerHeight
    startWalk(
      {
        x: clamp(spider.x + Math.cos(a) * 260, MARGIN, w - MARGIN),
        y: clamp(spider.y + Math.sin(a) * 260, MARGIN, h - MARGIN),
      },
      FLEE_SPEED,
      true,
    )
  }

  if (spider.mode === 'rest') {
    spider.speed = Math.max(0, spider.speed - ACCEL * 2 * dt)
    if (now > spider.restUntil) {
      startWalk(pickTarget(), rand(70, 150))
    }
  } else {
    const dx = spider.target.x - spider.x
    const dy = spider.target.y - spider.y
    const dist = Math.hypot(dx, dy)
    const want = Math.atan2(dy, dx)
    const diff = angleDiff(spider.heading, want)
    const maxTurn = TURN_RATE * dt
    spider.heading += clamp(diff, -maxTurn, maxTurn)

    // Turn mostly in place when facing away, slow down near the target.
    const facing = Math.max(0, Math.cos(diff))
    const brake = clamp(dist / 60, 0.25, 1)
    const desired = spider.maxSpeed * facing * facing * brake
    if (spider.speed < desired) spider.speed = Math.min(desired, spider.speed + ACCEL * dt)
    else spider.speed = Math.max(desired, spider.speed - ACCEL * 1.5 * dt)

    if (dist < 6) {
      spider.mode = 'rest'
      spider.flee = false
      // Real spiders freeze, sometimes for a while.
      spider.restUntil = now + rand(0.7, 4.2)
    }
  }

  spider.x += Math.cos(spider.heading) * spider.speed * dt
  spider.y += Math.sin(spider.heading) * spider.speed * dt

  // Legs.
  const moving = spider.speed > 5
  const stepDur = clamp(9 / (spider.speed + 40), 0.06, 0.16)
  const vx = Math.cos(spider.heading) * spider.speed
  const vy = Math.sin(spider.heading) * spider.speed

  for (const leg of legs) {
    if (leg.stepping) {
      leg.stepT += dt / leg.stepDur
      // Keep re-aiming the landing spot so the foot lands ahead of the body.
      const ideal = toWorld(leg.rest)
      leg.to = { x: ideal.x + vx * leg.stepDur * 0.9, y: ideal.y + vy * leg.stepDur * 0.9 }
      if (leg.stepT >= 1) {
        leg.stepping = false
        leg.foot = { ...leg.to }
      } else {
        const e = leg.stepT * leg.stepT * (3 - 2 * leg.stepT)
        leg.foot = {
          x: leg.from.x + (leg.to.x - leg.from.x) * e,
          y: leg.from.y + (leg.to.y - leg.from.y) * e,
        }
      }
    }
  }

  for (const leg of legs) {
    if (leg.stepping) continue
    const ideal = toWorld(leg.rest)
    const off = Math.hypot(leg.foot.x - ideal.x, leg.foot.y - ideal.y)
    const threshold = moving ? LEG_DEFS[leg.index].reach * 0.26 : 3
    if (off < threshold) continue
    // Only one tetrapod group in the air at a time.
    const otherInAir = legs.some((l) => l.stepping && l.group !== leg.group)
    if (otherInAir) continue
    leg.stepping = true
    leg.stepT = 0
    leg.stepDur = moving ? stepDur : 0.14
    leg.from = { ...leg.foot }
    leg.to = { ...ideal }
  }
}

// ---- rendering ----------------------------------------------------------
function knee(hip, foot, len, side, lift) {
  const dx = foot.x - hip.x
  const dy = foot.y - hip.y
  const d = Math.min(Math.hypot(dx, dy), len * 1.98)
  const mx = (hip.x + foot.x) / 2
  const my = (hip.y + foot.y) / 2
  // Seen from above, the raised knee shows as a bend outward from the body.
  const h = Math.sqrt(Math.max(0, len * len - (d / 2) * (d / 2)))
  const n = Math.hypot(dx, dy) || 1
  let px = -dy / n
  let py = dx / n
  // Point the bend away from the body's center line.
  const cx = spider.x
  const cy = spider.y
  if ((mx + px - cx) ** 2 + (my + py - cy) ** 2 < (mx - px - cx) ** 2 + (my - py - cy) ** 2) {
    px = -px
    py = -py
  }
  const k = 0.55 + lift * 0.5
  return { x: mx + px * h * k, y: my + py * h * k }
}

function drawLeg(leg) {
  const hip = toWorld(leg.hip)
  const lift = leg.stepping ? Math.sin(Math.PI * leg.stepT) : 0
  const k = knee(hip, leg.foot, leg.len, leg.side, lift)

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // shadow
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 3.2
  ctx.beginPath()
  ctx.moveTo(hip.x + 2, hip.y + 3)
  ctx.lineTo(k.x + 2 + lift * 3, k.y + 3 + lift * 4)
  ctx.lineTo(leg.foot.x + 2 + lift * 4, leg.foot.y + 3 + lift * 6)
  ctx.stroke()

  // femur
  ctx.strokeStyle = '#3d0909'
  ctx.lineWidth = 3.4
  ctx.beginPath()
  ctx.moveTo(hip.x, hip.y)
  ctx.lineTo(k.x, k.y)
  ctx.stroke()
  // tibia + tarsus
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(k.x, k.y)
  ctx.lineTo(leg.foot.x, leg.foot.y)
  ctx.stroke()

  // highlight
  ctx.strokeStyle = 'rgba(200,60,50,0.45)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(hip.x, hip.y)
  ctx.lineTo(k.x, k.y)
  ctx.lineTo(leg.foot.x, leg.foot.y)
  ctx.stroke()

  // knee joint
  ctx.fillStyle = '#5a1010'
  ctx.beginPath()
  ctx.arc(k.x, k.y, 1.9, 0, Math.PI * 2)
  ctx.fill()
}

function drawBody() {
  const bob = spider.speed > 5 ? Math.sin(spider.t * 28) * 0.6 : Math.sin(spider.t * 2) * 0.25

  ctx.save()
  ctx.translate(spider.x, spider.y)
  ctx.rotate(spider.heading)

  // body shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  ctx.beginPath()
  ctx.ellipse(-10 + 3, 4, 16, 11, 0, 0, Math.PI * 2)
  ctx.fill()

  // abdomen
  const ag = ctx.createRadialGradient(-16, -4, 2, -13, 0, 16)
  ag.addColorStop(0, '#d23a2a')
  ag.addColorStop(0.55, '#8a1414')
  ag.addColorStop(1, '#2e0606')
  ctx.fillStyle = ag
  ctx.beginPath()
  ctx.ellipse(-14 + bob * 0.5, bob * 0.4, 13.5, 10.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#1f0404'
  ctx.lineWidth = 1
  ctx.stroke()

  // folium chevrons
  ctx.strokeStyle = 'rgba(25,4,4,0.55)'
  ctx.lineWidth = 1.1
  for (const [cx, hy] of [[-8, 6], [-13, 5.5], [-18, 4.5], [-22, 3]]) {
    ctx.beginPath()
    ctx.moveTo(cx - 3 + bob * 0.5, -hy)
    ctx.lineTo(cx + 2 + bob * 0.5, 0)
    ctx.lineTo(cx - 3 + bob * 0.5, hy)
    ctx.stroke()
  }

  // pedicel
  ctx.fillStyle = '#240505'
  ctx.beginPath()
  ctx.ellipse(-1.5, 0, 2.5, 2.2, 0, 0, Math.PI * 2)
  ctx.fill()

  // pedipalps
  ctx.strokeStyle = '#3d0909'
  ctx.lineWidth = 1.8
  for (const s of [-1, 1]) {
    const tw = Math.sin(spider.t * 6 + s) * 0.8
    ctx.beginPath()
    ctx.moveTo(6, 2.5 * s)
    ctx.lineTo(10, 4.5 * s + tw)
    ctx.lineTo(13, 3.5 * s + tw)
    ctx.stroke()
  }

  // cephalothorax
  const cg = ctx.createRadialGradient(3, -2, 1, 3, 0, 9)
  cg.addColorStop(0, '#c33222')
  cg.addColorStop(0.6, '#7a1111')
  cg.addColorStop(1, '#2a0505')
  ctx.fillStyle = cg
  ctx.beginPath()
  ctx.ellipse(3.5, 0, 7.5, 6.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#1f0404'
  ctx.stroke()

  // chelicerae
  ctx.fillStyle = '#1a0303'
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(10.2, 1.6 * s, 1.8, 1.3, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // eyes
  ctx.fillStyle = '#ff4b3b'
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.arc(8, 1.6 * s, 1.3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#c23030'
  for (const [ex, ey] of [[6.3, 3], [6.3, -3], [9.2, 3.2], [9.2, -3.2]]) {
    ctx.beginPath()
    ctx.arc(ex, ey, 0.75, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#ffd9d0'
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.arc(7.7, 1.6 * s - 0.4, 0.35, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  ctx.globalAlpha = reduced ? 0.25 : 0.95
  // back legs first so front legs overlap them
  const order = [...legs].sort((a, b) => b.index - a.index)
  for (const leg of order) drawLeg(leg)
  drawBody()
}

function frame(ts) {
  const now = ts / 1000
  const dt = Math.min(0.05, last ? now - last : 0.016)
  last = now
  update(dt, now)
  draw()
  raf = requestAnimationFrame(frame)
}

function onMouse(e) {
  mouse.x = e.clientX
  mouse.y = e.clientY
}
function onLeave() {
  mouse.x = -9999
  mouse.y = -9999
}

onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  resize()
  spider.x = rand(MARGIN * 2, window.innerWidth - MARGIN * 2)
  spider.y = rand(MARGIN * 2, window.innerHeight - MARGIN * 2)
  spider.heading = rand(0, Math.PI * 2)
  for (const leg of legs) leg.foot = toWorld(leg.rest)

  window.addEventListener('resize', resize)
  if (reduced) {
    draw()
    return
  }
  spider.restUntil = performance.now() / 1000 + rand(0.4, 1.5)
  window.addEventListener('mousemove', onMouse, { passive: true })
  document.addEventListener('mouseleave', onLeave)
  raf = requestAnimationFrame(frame)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', resize)
  window.removeEventListener('mousemove', onMouse)
  document.removeEventListener('mouseleave', onLeave)
})
</script>

<template>
  <canvas ref="canvas" class="pointer-events-none fixed left-0 top-0 z-30" aria-hidden="true"></canvas>
</template>
