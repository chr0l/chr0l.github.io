<script setup>
const boxW = 280
const boxH = 56
const gapY = 20
const ys = [20, boxH + gapY + 20, 2 * (boxH + gapY) + 20, 3 * (boxH + gapY) + 20]
// 20, 96, 172, 248

const left = {
  x: 20,
  title: 'RC4-HMAC (etype 23)',
  steps: ['Password', 'UTF-16LE encode', 'MD4 hash — one pass', 'Long-term key (RC4)'],
  slowIndex: -1,
}
const right = {
  x: 340,
  title: 'AES (RFC 3962 / RFC 8009)',
  steps: ['Password + realm/name salt', 'PBKDF2-HMAC-SHA1/SHA2 × 4,096 or 32,768', "DK(tkey, 'kerberos')", 'Long-term key (AES)'],
  slowIndex: 1,
}
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">
      Why one hash is cheap and the other isn't
    </p>

    <svg viewBox="0 0 640 340" role="img" aria-labelledby="kdf-desc" class="mt-4 w-full">
      <desc id="kdf-desc">
        Two parallel derivation chains from a password to a Kerberos long-term key.
        RC4-HMAC: password, UTF-16LE encode, one MD4 hash, key. AES: password plus
        salt, PBKDF2 with thousands of iterations, a key-derivation function, key.
        The PBKDF2 step is the costly one and is highlighted.
      </desc>

      <defs>
        <marker id="kdf-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#8b8b92" />
        </marker>
      </defs>

      <g v-for="col in [left, right]" :key="col.title">
        <text :x="col.x + boxW / 2" :y="10" text-anchor="middle" class="fill-paper-dim font-mono" font-size="11" font-weight="700">
          {{ col.title }}
        </text>

        <template v-for="(step, i) in col.steps" :key="step">
          <rect
            :x="col.x" :y="ys[i]" :width="boxW" :height="boxH" rx="6"
            fill="#111113"
            :stroke="i === col.slowIndex ? '#ef4444' : '#232326'"
            :stroke-width="i === col.slowIndex ? 2 : 1.5"
          />
          <text
            :x="col.x + boxW / 2" :y="ys[i] + boxH / 2 + 4" text-anchor="middle"
            :class="i === col.slowIndex ? 'fill-crimson-bright' : 'fill-paper'"
            class="font-mono" :font-size="i === col.slowIndex ? 11 : 11" :font-weight="i === col.slowIndex ? 700 : 400"
          >
            {{ step }}
          </text>

          <line
            v-if="i < col.steps.length - 1"
            :x1="col.x + boxW / 2" :x2="col.x + boxW / 2"
            :y1="ys[i] + boxH" :y2="ys[i + 1]"
            stroke="#8b8b92" stroke-width="1.5" marker-end="url(#kdf-arrow)"
          />
        </template>
      </g>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      Same input, same goal — a symmetric key. The RC4 chain is three cheap steps;
      the AES chain forces thousands of expensive rounds through the same chain,
      which is exactly what an offline password-guessing attack has to redo for
      every single guess.
    </p>
  </figure>
</template>
