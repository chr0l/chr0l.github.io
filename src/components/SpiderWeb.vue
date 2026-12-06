<script setup>
// A real orb-web layout: straight spokes radiating from a corner hub, plus
// concentric rings crossing those spokes at increasing radii — computed
// once, not a random scribble. Purely decorative background texture.
const HUB = { x: 380, y: 40 }
const SPOKE_COUNT = 8
const START_DEG = 90 // straight down from the hub
const END_DEG = 182 // just past straight left — never points back upward
const RING_FRACTIONS = [0.2, 0.4, 0.58, 0.76, 0.94]

const toRad = (deg) => (deg * Math.PI) / 180

const angles = Array.from({ length: SPOKE_COUNT }, (_, i) =>
  toRad(START_DEG + (i / (SPOKE_COUNT - 1)) * (END_DEG - START_DEG))
)
const lengths = angles.map((_, i) => 230 + Math.sin(i * 2.7) * 40)

const spokePaths = angles.map((a, i) => {
  const x = HUB.x + Math.cos(a) * lengths[i]
  const y = HUB.y + Math.sin(a) * lengths[i]
  return `M ${HUB.x} ${HUB.y} L ${x.toFixed(1)} ${y.toFixed(1)}`
})

const ringPaths = RING_FRACTIONS.map((frac) => {
  const pts = angles.map((a, i) => {
    const len = lengths[i] * frac
    const x = HUB.x + Math.cos(a) * len
    const y = HUB.y + Math.sin(a) * len
    return `${x.toFixed(1)} ${y.toFixed(1)}`
  })
  return `M ${pts.join(' L ')}`
})
</script>

<template>
  <svg
    viewBox="0 0 420 420"
    class="pointer-events-none fixed -right-6 -top-6 h-72 w-72 text-crimson opacity-[0.14] sm:h-96 sm:w-96"
    aria-hidden="true"
    fill="none"
  >
    <g stroke="currentColor" stroke-width="1">
      <path v-for="(d, i) in spokePaths" :key="`spoke-${i}`" :d="d" />
      <path v-for="(d, i) in ringPaths" :key="`ring-${i}`" :d="d" />
    </g>
  </svg>
</template>
