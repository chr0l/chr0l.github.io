<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const SIZE = 112 // rendered spider size, px
const MARGIN = 70 // keep this far from viewport edges
const SPEED = 46 // px/second while walking
const MIN_PAUSE = 1400 // ms standing still before moving again
const MAX_PAUSE = 4600
const GAIT_DUR = '0.78s'
const LEG_WIDTHS = [9, 6.2, 3.4, 1] // hip -> knee -> ankle -> foot

// A tapered, filled leg blade with two joints (hip-knee-ankle-foot), so it
// reads as an articulated leg rather than a single bent stick. `bend1`/
// `bend2` nudge the two joints away from the straight hip-foot line (real
// legs bend one way at the femur-patella joint and partly back at the
// tibia-metatarsus joint); width shrinks from LEG_WIDTHS[0] at the hip to
// near zero at the foot.
function legPath(hip, foot, bend1, bend2) {
  const dx = foot.x - hip.x
  const dy = foot.y - hip.y
  const len = Math.hypot(dx, dy)
  const px = -dy / len
  const py = dx / len
  const at = (frac, bend) => ({ x: hip.x + dx * frac, y: hip.y + dy * frac + bend })
  const pts = [hip, at(0.42, bend1), at(0.74, bend2), foot]
  const side = (sign) =>
    pts.map((p, i) => ({ x: p.x + sign * px * (LEG_WIDTHS[i] / 2), y: p.y + sign * py * (LEG_WIDTHS[i] / 2) }))
  const f = (v) => v.toFixed(1)
  const toStr = (arr) => arr.map((p) => `${f(p.x)} ${f(p.y)}`).join(' L ')
  return `M ${toStr(side(1))} L ${toStr(side(-1).reverse())} Z`
}

// Legs drawn for a spider facing +x (rightward) at rest, so the rotation
// angle computed from the travel vector can be applied directly with no
// offset. `pivot` is the hip attachment point, used as the SMIL rotation
// center so the whole tapered blade swings as one piece.
const legSpecs = [
  { hip: { x: 115, y: 90 }, foot: { x: 145, y: 35 }, bend1: -10, bend2: 4, phase: '0s' },
  { hip: { x: 105, y: 90 }, foot: { x: 115, y: 25 }, bend1: -10, bend2: 4, phase: '0.39s' },
  { hip: { x: 92, y: 90 }, foot: { x: 82, y: 25 }, bend1: -10, bend2: 4, phase: '0s' },
  { hip: { x: 82, y: 90 }, foot: { x: 52, y: 35 }, bend1: -10, bend2: 4, phase: '0.39s' },
  { hip: { x: 115, y: 110 }, foot: { x: 145, y: 165 }, bend1: 10, bend2: -4, phase: '0.39s' },
  { hip: { x: 105, y: 110 }, foot: { x: 115, y: 175 }, bend1: 10, bend2: -4, phase: '0s' },
  { hip: { x: 92, y: 110 }, foot: { x: 82, y: 175 }, bend1: 10, bend2: -4, phase: '0.39s' },
  { hip: { x: 82, y: 110 }, foot: { x: 52, y: 165 }, bend1: 10, bend2: -4, phase: '0s' },
]

const legs = legSpecs.map((s) => ({
  d: legPath(s.hip, s.foot, s.bend1, s.bend2),
  pivot: `${s.hip.x} ${s.hip.y}`,
  phase: s.phase,
}))

// Short pedipalps near the front, and a rear spinneret point on the
// abdomen — small anatomical details a real spider silhouette needs.
const pedipalps = [legPath({ x: 122, y: 94 }, { x: 137, y: 83 }, -4, 1), legPath({ x: 122, y: 106 }, { x: 137, y: 117 }, 4, -1)]
const rearPoint = 'M 70 93 L 58 100 L 70 107 Z'
const fangs = ['M 136 96 L 143 98.5 L 136 100 Z', 'M 136 104 L 143 101.5 L 136 100 Z']

// Dorsal chevron markings — the classic orb-weaver "folium" pattern,
// front-to-back along the abdomen's midline. Each mark shrinks toward the
// rear so it stays inside the abdomen's ellipse instead of poking past it.
const chevronSpecs = [
  { cx: 96, halfY: 8, back: 6, front: 4 },
  { cx: 86, halfY: 7, back: 5, front: 4 },
  { cx: 76, halfY: 6, back: 3, front: 3 },
]
const chevrons = chevronSpecs.map((c) => `M ${c.cx - c.back} ${100 - c.halfY} L ${c.cx + c.front} 100 L ${c.cx - c.back} ${100 + c.halfY}`)

// Small eye cluster near the front of the cephalothorax — two larger main
// eyes plus four smaller ones, the way real jumping-spider portraits read.
const mainEyes = [{ x: 124, y: 95, r: 2.8 }, { x: 124, y: 105, r: 2.8 }]
const minorEyes = [
  { x: 129, y: 91, r: 1.8 },
  { x: 129, y: 109, r: 1.8 },
  { x: 133, y: 97, r: 1.5 },
  { x: 133, y: 103, r: 1.5 },
]

const x = ref(0)
const y = ref(0)
const angle = ref(0)
const duration = ref(0)
const isWalking = ref(false)
const reducedMotion = ref(false)
const ready = ref(false)

let timer = null

function rand(min, max) {
  return Math.random() * (max - min) + min
}

function pickTarget() {
  const w = window.innerWidth
  const h = window.innerHeight
  return {
    x: rand(MARGIN, Math.max(MARGIN + 1, w - MARGIN)),
    y: rand(MARGIN, Math.max(MARGIN + 1, h - MARGIN)),
  }
}

function step() {
  const t = pickTarget()
  const dx = t.x - x.value
  const dy = t.y - y.value
  const dist = Math.hypot(dx, dy)

  angle.value = Math.atan2(dy, dx) * (180 / Math.PI)
  duration.value = Math.max(dist / SPEED, 0.5)
  isWalking.value = true
  x.value = t.x
  y.value = t.y

  timer = setTimeout(() => {
    isWalking.value = false
    timer = setTimeout(step, rand(MIN_PAUSE, MAX_PAUSE))
  }, duration.value * 1000)
}

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reducedMotion.value) {
    x.value = MARGIN
    y.value = MARGIN
    ready.value = true
    return
  }

  const start = pickTarget()
  x.value = start.x
  y.value = start.y
  ready.value = true
  timer = setTimeout(step, rand(300, 1200))
})

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <div
    v-if="ready"
    class="pointer-events-none fixed left-0 top-0 z-30"
    aria-hidden="true"
    :style="{
      width: SIZE + 'px',
      height: SIZE + 'px',
      opacity: reducedMotion ? 0.1 : 0.92,
      transform: `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px) rotate(${angle}deg)`,
      transition: reducedMotion ? 'none' : `transform ${duration}s linear`,
    }"
  >
    <svg viewBox="0 0 200 200" class="h-full w-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="spiderBody" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stop-color="#d13a28" />
          <stop offset="55%" stop-color="#8a1414" />
          <stop offset="100%" stop-color="#330707" />
        </radialGradient>
      </defs>

      <g>
        <path v-for="(leg, i) in legs" :key="i" :d="leg.d" fill="#4a0d0d" stroke="#240505" stroke-width="1">
          <animateTransform
            v-if="isWalking && !reducedMotion"
            attributeName="transform"
            type="rotate"
            :values="`-9 ${leg.pivot}; 9 ${leg.pivot}; -9 ${leg.pivot}`"
            :dur="GAIT_DUR"
            :begin="leg.phase"
            repeatCount="indefinite"
          />
        </path>
      </g>

      <path :d="rearPoint" fill="#5a0e0e" stroke="#240505" stroke-width="1" />
      <ellipse cx="88" cy="100" rx="20" ry="16" fill="url(#spiderBody)" stroke="#240505" stroke-width="1.5" />

      <path v-for="(d, i) in chevrons" :key="`chev-${i}`" :d="d" fill="none" stroke="#240505" stroke-width="1.2" opacity="0.4" />

      <ellipse cx="103" cy="100" rx="4.5" ry="5" fill="#2a0606" />

      <path v-for="(d, i) in pedipalps" :key="`palp-${i}`" :d="d" fill="#4a0d0d" stroke="#240505" stroke-width="1" />
      <ellipse cx="114" cy="100" rx="10" ry="9" fill="url(#spiderBody)" stroke="#240505" stroke-width="1.5" />
      <path v-for="(d, i) in fangs" :key="`fang-${i}`" :d="d" fill="#1a0404" />

      <circle v-for="(eye, i) in minorEyes" :key="`minor-${i}`" :cx="eye.x" :cy="eye.y" :r="eye.r" fill="#c23030" />
      <circle v-for="(eye, i) in mainEyes" :key="`main-${i}`" :cx="eye.x" :cy="eye.y" :r="eye.r" fill="#ff4b3b" />
      <circle v-for="(eye, i) in mainEyes" :key="`glint-${i}`" :cx="eye.x - 0.8" :cy="eye.y - 0.8" :r="0.7" fill="#ffd9d0" />
    </svg>
  </div>
</template>
