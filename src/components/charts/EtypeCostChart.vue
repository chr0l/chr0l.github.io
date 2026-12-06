<script setup>
import { computed } from 'vue'

// Minimum per-guess key-derivation cost multiplier when cracking a captured
// Kerberos ticket offline, relative to RC4-HMAC's single unsalted MD4 hash.
// Source: RFC 3962 (AES, PBKDF2-HMAC-SHA1, default 4096 iterations) and
// RFC 8009 (AES + SHA-2, PBKDF2-HMAC-SHA2, default 32768 iterations).
// This is the key-derivation cost only — it ignores that AES itself is also
// more expensive per operation than RC4, so real-world gaps are larger.
const data = [
  { etype: 'etype 23', label: 'RC4-HMAC', mult: 1, rfc: 'MS-KILE (MD4, unsalted)' },
  { etype: 'etype 17/18', label: 'AES-SHA1', mult: 4096, rfc: 'RFC 3962' },
  { etype: 'etype 19/20', label: 'AES-SHA2', mult: 32768, rfc: 'RFC 8009' },
]

const width = 560
const height = 280
const padLeft = 56
const padBottom = 56
const padTop = 28
const padRight = 16
const plotW = width - padLeft - padRight
const plotH = height - padTop - padBottom

const logMax = Math.log10(32768)
function yFor(mult) {
  const t = Math.log10(mult) / logMax
  return padTop + plotH * (1 - t)
}

const barW = 72
const gap = (plotW - barW * data.length) / (data.length - 1)
const bars = computed(() =>
  data.map((d, i) => {
    const x = padLeft + i * (barW + gap)
    const yTop = yFor(d.mult)
    const h = padTop + plotH - yTop
    return { ...d, x, yTop, h }
  })
)

const ticks = [1, 10, 100, 1000, 10000, 32768]
function fmtMult(v) {
  return v === 1 ? '1×' : `${v.toLocaleString()}×`
}
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">
      Minimum key-derivation cost by Kerberos encryption type (log scale)
    </p>

    <svg :viewBox="`0 0 ${width} ${height}`" role="img" aria-labelledby="etype-chart-desc" class="mt-4 w-full">
      <desc id="etype-chart-desc">
        Bar chart, log scale. Per-guess key derivation cost multiplier relative to
        RC4-HMAC: RC4-HMAC 1x, AES-SHA1 (RFC 3962) 4096x, AES-SHA2 (RFC 8009) 32768x.
      </desc>

      <g>
        <template v-for="t in ticks" :key="t">
          <line :x1="padLeft" :x2="width - padRight" :y1="yFor(t)" :y2="yFor(t)" stroke="#262629" stroke-width="1" />
          <text :x="padLeft - 10" :y="yFor(t) + 4" text-anchor="end" class="fill-paper-dim font-mono" font-size="10">
            {{ t >= 1000 ? `${t / 1000}K×` : `${t}×` }}
          </text>
        </template>
      </g>

      <line :x1="padLeft" :x2="width - padRight" :y1="padTop + plotH" :y2="padTop + plotH" stroke="#474747" stroke-width="1" />

      <g v-for="b in bars" :key="b.etype">
        <rect
          :x="b.x" :y="b.yTop" :width="barW" :height="Math.max(b.h, 2)"
          fill="#ef4444" rx="4"
          tabindex="0" role="img"
          :aria-label="`${b.label}, ${b.etype}, ${fmtMult(b.mult)} the key-derivation cost of RC4-HMAC, per ${b.rfc}`"
          class="transition-opacity hover:opacity-80 focus:opacity-80 focus:outline-none"
        >
          <title>{{ b.label }} ({{ b.etype }}) — {{ fmtMult(b.mult) }} RC4-HMAC's cost · {{ b.rfc }}</title>
        </rect>

        <text :x="b.x + barW / 2" :y="b.yTop - 8" text-anchor="middle" class="fill-paper font-mono" font-size="11">
          {{ fmtMult(b.mult) }}
        </text>
        <text :x="b.x + barW / 2" :y="height - padBottom + 16" text-anchor="middle" class="fill-paper font-mono" font-size="11">
          {{ b.label }}
        </text>
        <text :x="b.x + barW / 2" :y="height - padBottom + 30" text-anchor="middle" class="fill-paper-dim font-mono" font-size="9">
          {{ b.etype }}
        </text>
      </g>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      Key-derivation cost only (PBKDF2 iteration count per RFC). Excludes AES being
      more expensive per operation than RC4, and excludes GPU throughput differences
      — both widen the real gap further.
    </p>

    <table class="sr-only">
      <caption>Minimum key-derivation cost multiplier by Kerberos encryption type, relative to RC4-HMAC</caption>
      <thead><tr><th>Encryption type</th><th>Etype</th><th>Multiplier</th><th>Source</th></tr></thead>
      <tbody>
        <tr v-for="d in data" :key="d.etype">
          <td>{{ d.label }}</td><td>{{ d.etype }}</td><td>{{ fmtMult(d.mult) }}</td><td>{{ d.rfc }}</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>
