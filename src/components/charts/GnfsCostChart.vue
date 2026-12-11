<script setup>
import { computed } from 'vue'

// Relative GNFS cost, modeled from the sub-exponential complexity formula
// L_N[1/3, c], c = (64/9)^(1/3), normalized to the real RSA-250 record (2020).
// Source for the formula: standard GNFS heuristic complexity (see article text).
const data = [
  { bits: 829, label: 'RSA-250', sub: '2020 · CPU', ratio: 1, measured: true },
  { bits: 862, label: 'RSA-260', sub: '2026 · GPU + AI', ratio: 2.57, measured: true },
  { bits: 896, label: 'RSA-896', sub: '2026 · GPU + AI', ratio: 6.67, measured: true },
  { bits: 1024, label: 'RSA-1024', sub: 'modeled', ratio: 200, measured: false },
  { bits: 2048, label: 'RSA-2048', sub: 'modeled', ratio: 2.33e11, measured: false },
]

const width = 640
const height = 300
const padLeft = 56
const padBottom = 56
const padTop = 28
const padRight = 16

const plotW = width - padLeft - padRight
const plotH = height - padTop - padBottom

const logMax = Math.log10(data[data.length - 1].ratio)
const logMin = 0 // log10(1)

function yFor(ratio) {
  const t = (Math.log10(ratio) - logMin) / (logMax - logMin)
  return padTop + plotH * (1 - t)
}

const barW = 44
const gap = (plotW - barW * data.length) / (data.length - 1)

const bars = computed(() =>
  data.map((d, i) => {
    const x = padLeft + i * (barW + gap)
    const yTop = yFor(d.ratio)
    const h = padTop + plotH - yTop
    return { ...d, x, yTop, h }
  })
)

const ticks = [1, 1e3, 1e6, 1e9, 2.33e11]
const tickLines = computed(() =>
  ticks.map((v) => ({ v, y: yFor(v) }))
)

function fmtRatio(r) {
  if (r < 10) return `${r.toFixed(1)}×`
  if (r < 1e6) return `${Math.round(r).toLocaleString()}×`
  if (r < 1e9) return `${(r / 1e6).toFixed(0)}M×`
  return `${(r / 1e9).toFixed(0)}B×`
}
function fmtTick(v) {
  if (v === 1) return '1×'
  if (v < 1e6) return `${(v / 1e3).toFixed(0)}K×`
  if (v < 1e9) return `${(v / 1e6).toFixed(0)}M×`
  return `${(v / 1e9).toFixed(0)}B×`
}
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">
      Relative GNFS factoring cost by key size (log scale)
    </p>

    <svg
      :viewBox="`0 0 ${width} ${height}`"
      role="img"
      aria-labelledby="gnfs-chart-desc"
      class="mt-4 w-full"
    >
      <desc id="gnfs-chart-desc">
        Bar chart, log scale. Relative GNFS factoring cost normalized to the RSA-250 record (1×):
        RSA-250 1×, RSA-260 2.6×, RSA-896 6.7×, RSA-1024 roughly 200×, RSA-2048 roughly 233 billion×.
      </desc>

      <!-- gridlines -->
      <g>
        <template v-for="t in tickLines" :key="t.v">
          <line
            :x1="padLeft" :x2="width - padRight"
            :y1="t.y" :y2="t.y"
            stroke="#262629" stroke-width="1"
          />
          <text :x="padLeft - 10" :y="t.y + 4" text-anchor="end" class="fill-paper-dim font-mono" font-size="10">
            {{ fmtTick(t.v) }}
          </text>
        </template>
      </g>

      <!-- baseline -->
      <line :x1="padLeft" :x2="width - padRight" :y1="padTop + plotH" :y2="padTop + plotH" stroke="#474747" stroke-width="1" />

      <!-- bars -->
      <g v-for="b in bars" :key="b.bits">
        <rect
          :x="b.x" :y="b.yTop" :width="barW" :height="Math.max(b.h, 2)"
          :fill="b.measured ? '#ef4444' : '#7f1d1d'"
          rx="4"
          tabindex="0"
          role="img"
          :aria-label="`${b.label}, ${b.bits} bits, ${fmtRatio(b.ratio)} the cost of RSA-250, ${b.measured ? 'measured record' : 'modeled estimate'}`"
          class="transition-opacity hover:opacity-80 focus:opacity-80 focus:outline-none"
        >
          <title>{{ b.label }} ({{ b.bits }}-bit) — {{ fmtRatio(b.ratio) }} RSA-250's cost · {{ b.measured ? 'measured' : 'modeled' }}</title>
        </rect>

        <text :x="b.x + barW / 2" :y="b.yTop - 8" text-anchor="middle" class="fill-paper font-mono" font-size="11">
          {{ fmtRatio(b.ratio) }}
        </text>

        <text :x="b.x + barW / 2" :y="height - padBottom + 16" text-anchor="middle" class="fill-paper font-mono" font-size="11">
          {{ b.label }}
        </text>
        <text :x="b.x + barW / 2" :y="height - padBottom + 30" text-anchor="middle" class="fill-paper-dim font-mono" font-size="9">
          {{ b.sub }}
        </text>
      </g>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      Bright bars are measured factoring records; dark bars are modeled from the GNFS
      complexity formula, not measured. Normalized so RSA-250 (2020) = 1×.
    </p>

    <table class="sr-only">
      <caption>Relative GNFS factoring cost by RSA key size, normalized to the RSA-250 record</caption>
      <thead>
        <tr><th>Key</th><th>Bits</th><th>Relative cost</th><th>Status</th></tr>
      </thead>
      <tbody>
        <tr v-for="d in data" :key="d.bits">
          <td>{{ d.label }}</td>
          <td>{{ d.bits }}</td>
          <td>{{ fmtRatio(d.ratio) }}</td>
          <td>{{ d.measured ? 'Measured record' : 'Modeled estimate' }}</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>
