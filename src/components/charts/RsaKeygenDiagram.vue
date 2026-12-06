<script setup>
const steps = [
  { x: 10, label: 'Pick two large\nprimes p, q' },
  { x: 170, label: 'n = p·q\n(the modulus)' },
  { x: 330, label: 'φ(n) =\n(p−1)(q−1)' },
  { x: 490, label: 'Choose e,\ncoprime to φ(n)' },
]
const boxW = 130
const boxH = 64
const rowY = 20
const centerY = rowY + boxH / 2

function centerX(s) {
  return s.x + boxW / 2
}

const dBox = { x: 425, y: 120, w: 260, h: 48 }
const pubBox = { x: 20, y: 190, w: 220, h: 34 }
const privBox = { x: 440, y: 190, w: 220, h: 34 }
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">Key generation</p>

    <svg viewBox="0 0 700 240" role="img" aria-labelledby="keygen-desc" class="mt-4 w-full">
      <desc id="keygen-desc">
        Flow diagram: pick primes p and q, multiply to get modulus n, compute Euler's
        totient of n, choose public exponent e, then derive private exponent d as the
        modular inverse of e mod phi(n). Output is a public key (n, e) and a private key (n, d).
      </desc>

      <defs>
        <marker id="kg-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#8b8b92" />
        </marker>
      </defs>

      <!-- row 1 -->
      <g v-for="(s, i) in steps" :key="s.label">
        <rect :x="s.x" :y="rowY" :width="boxW" :height="boxH" rx="6" fill="#111113" stroke="#232326" stroke-width="1.5" />
        <text
          v-for="(line, li) in s.label.split('\n')" :key="li"
          :x="centerX(s)" :y="centerY - 4 + li * 16" text-anchor="middle"
          class="fill-paper font-mono" font-size="11"
        >{{ line }}</text>

        <line
          v-if="i < steps.length - 1"
          :x1="s.x + boxW" :x2="steps[i + 1].x"
          :y1="centerY" :y2="centerY"
          stroke="#8b8b92" stroke-width="1.5" marker-end="url(#kg-arrow)"
        />
      </g>

      <!-- e -> d -->
      <line
        :x1="centerX(steps[3])" :y1="rowY + boxH"
        :x2="centerX(steps[3])" :y2="dBox.y"
        stroke="#8b8b92" stroke-width="1.5" marker-end="url(#kg-arrow)"
      />

      <rect :x="dBox.x" :y="dBox.y" :width="dBox.w" :height="dBox.h" rx="6" fill="#111113" stroke="#ef4444" stroke-width="1.5" />
      <text :x="dBox.x + dBox.w / 2" :y="dBox.y + dBox.h / 2 + 4" text-anchor="middle" class="fill-paper font-mono" font-size="12">
        d = e⁻¹ mod φ(n)
      </text>

      <!-- n -> public key (elbow) -->
      <polyline
        :points="`${centerX(steps[1])},${rowY + boxH} ${centerX(steps[1])},160 ${pubBox.x + pubBox.w / 2},160 ${pubBox.x + pubBox.w / 2},${pubBox.y}`"
        fill="none" stroke="#8b8b92" stroke-width="1.5" marker-end="url(#kg-arrow)"
      />

      <!-- d -> private key -->
      <line
        :x1="dBox.x + dBox.w / 2" :y1="dBox.y + dBox.h"
        :x2="privBox.x + privBox.w / 2" :y2="privBox.y"
        stroke="#8b8b92" stroke-width="1.5" marker-end="url(#kg-arrow)"
      />

      <rect :x="pubBox.x" :y="pubBox.y" :width="pubBox.w" :height="pubBox.h" rx="6" fill="#111113" stroke="#ef4444" stroke-width="1.5" />
      <text :x="pubBox.x + pubBox.w / 2" :y="pubBox.y + pubBox.h / 2 + 4" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="11">
        Public key: (n, e)
      </text>

      <rect :x="privBox.x" :y="privBox.y" :width="privBox.w" :height="privBox.h" rx="6" fill="#111113" stroke="#ef4444" stroke-width="1.5" />
      <text :x="privBox.x + privBox.w / 2" :y="privBox.y + privBox.h / 2 + 4" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="11">
        Private key: (n, d)
      </text>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      p and q are discarded (or destroyed) after generation. Their product n is public;
      the primes themselves are the secret that factoring would have to recover.
    </p>
  </figure>
</template>
