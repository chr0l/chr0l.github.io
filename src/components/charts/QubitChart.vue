<script setup>
import { computed } from 'vue'

// Physical-qubit estimates to break RSA-2048 with Shor's algorithm, over time.
// 2019 and 2025: Google Quantum AI preprints. 2026: independent preprint range (67K-102K),
// plotted at its midpoint with the range noted in the caption/table.
const data = [
  { year: 2019, label: '20M', value: 20_000_000, note: 'Google Quantum AI estimate' },
  { year: 2025, label: '1M', value: 1_000_000, note: 'Google Quantum AI, revised' },
  { year: 2026, label: '~85K', value: 85_000, note: 'independent preprint, range 67K–102K' },
]

const width = 560
const height = 260
const padLeft = 60
const padBottom = 40
const padTop = 28
const padRight = 40

const plotW = width - padLeft - padRight
const plotH = height - padTop - padBottom

const logMax = Math.log10(20_000_000)
const logMin = Math.log10(50_000)

function yFor(v) {
  const t = (Math.log10(v) - logMin) / (logMax - logMin)
  return padTop + plotH * (1 - t)
}
function xFor(i) {
  return padLeft + (plotW * i) / (data.length - 1)
}

const points = computed(() => data.map((d, i) => ({ ...d, x: xFor(i), y: yFor(d.value) })))

const pathD = computed(() =>
  points.value.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
)

const ticks = [20_000_000, 1_000_000, 100_000]
function fmtTick(v) {
  if (v >= 1_000_000) return `${v / 1_000_000}M`
  return `${v / 1000}K`
}
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">
      Estimated physical qubits needed to break RSA-2048 (log scale)
    </p>

    <svg
      :viewBox="`0 0 ${width} ${height}`"
      role="img"
      aria-labelledby="qubit-chart-desc"
      class="mt-4 w-full"
    >
      <desc id="qubit-chart-desc">
        Line chart, log scale, declining. 2019 estimate 20 million physical qubits,
        2025 estimate 1 million, 2026 estimate roughly 85 thousand (range 67 to 102 thousand).
      </desc>

      <g>
        <template v-for="t in ticks" :key="t">
          <line :x1="padLeft" :x2="width - padRight" :y1="yFor(t)" :y2="yFor(t)" stroke="#262629" stroke-width="1" />
          <text :x="padLeft - 10" :y="yFor(t) + 4" text-anchor="end" class="fill-paper-dim font-mono" font-size="10">
            {{ fmtTick(t) }}
          </text>
        </template>
      </g>

      <line :x1="padLeft" :x2="width - padRight" :y1="padTop + plotH" :y2="padTop + plotH" stroke="#474747" stroke-width="1" />

      <path :d="pathD" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" />

      <g v-for="p in points" :key="p.year">
        <circle
          :cx="p.x" :cy="p.y" r="5"
          fill="#ef4444" stroke="#0b0b0c" stroke-width="2"
          tabindex="0"
          role="img"
          :aria-label="`${p.year}: ${p.label} physical qubits, ${p.note}`"
          class="focus:outline-none"
        >
          <title>{{ p.year }} — {{ p.label }} qubits ({{ p.note }})</title>
        </circle>

        <text :x="p.x" :y="p.y - 14" text-anchor="middle" class="fill-paper font-mono" font-size="11">
          {{ p.label }}
        </text>

        <text :x="p.x" :y="height - padBottom + 20" text-anchor="middle" class="fill-paper font-mono" font-size="11">
          {{ p.year }}
        </text>
      </g>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      2026 figure is a preprint estimate (range 67K–102K qubits), not a built machine.
      Current hardware with usable error rates sits around 100–1,000 qubits.
    </p>

    <table class="sr-only">
      <caption>Estimated physical qubits needed to break RSA-2048, by year</caption>
      <thead>
        <tr><th>Year</th><th>Estimate</th><th>Source</th></tr>
      </thead>
      <tbody>
        <tr v-for="d in data" :key="d.year">
          <td>{{ d.year }}</td>
          <td>{{ d.label }}</td>
          <td>{{ d.note }}</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>
