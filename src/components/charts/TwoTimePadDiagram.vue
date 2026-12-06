<script setup>
// Real worked example from the repo (README §23 / tests/test_attacks.cpp):
// M1 = "PAY:100", M2 = "PAY:900", K = 3a71c40955a218 (reused across both).
const boxW = 150
const boxH = 56

const rows = [
  { y: 20, mLabel: 'M1', mSub: '"PAY:100"', cLabel: 'C1', cSub: '6a309d33649228' },
  { y: 140, mLabel: 'M2', mSub: '"PAY:900"', cLabel: 'C2', cSub: '6a309d336c9228' },
]
const mergeX = 140
const mergeW = 300
const mergeY = 260
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">
      Reusing the key: the two-time pad
    </p>

    <svg viewBox="0 0 460 330" role="img" aria-labelledby="ttp-desc" class="mt-4 w-full">
      <desc id="ttp-desc">
        Diagram: plaintext M1 is XORed with key K to produce ciphertext C1;
        plaintext M2 is XORed with the same key K to produce ciphertext C2.
        Because both ciphertexts share a key, XORing C1 with C2 cancels the key
        entirely, leaving M1 XOR M2 — a real worked example from the repository
        using the key 3a71c40955a218.
      </desc>

      <defs>
        <marker id="ttp-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#8b8b92" />
        </marker>
      </defs>

      <g v-for="row in rows" :key="row.mLabel">
        <rect :x="10" :y="row.y" :width="boxW" :height="boxH" rx="6" fill="#111113" stroke="#232326" stroke-width="1.5" />
        <text :x="10 + boxW / 2" :y="row.y + 23" text-anchor="middle" class="fill-paper font-mono" font-size="13" font-weight="700">{{ row.mLabel }}</text>
        <text :x="10 + boxW / 2" :y="row.y + 42" text-anchor="middle" class="fill-paper-dim font-mono" font-size="10">{{ row.mSub }}</text>

        <line :x1="160" :x2="280" :y1="row.y + boxH / 2" :y2="row.y + boxH / 2" stroke="#8b8b92" stroke-width="1.5" marker-end="url(#ttp-arrow)" />
        <text :x="220" :y="row.y - 8" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="10">⊕ K (reused)</text>

        <rect :x="280" :y="row.y" :width="boxW" :height="boxH" rx="6" fill="#111113" stroke="#232326" stroke-width="1.5" />
        <text :x="280 + boxW / 2" :y="row.y + 23" text-anchor="middle" class="fill-paper font-mono" font-size="13" font-weight="700">{{ row.cLabel }}</text>
        <text :x="280 + boxW / 2" :y="row.y + 42" text-anchor="middle" class="fill-paper-dim font-mono" font-size="10">{{ row.cSub }}</text>
      </g>

      <line x1="355" y1="76" x2="290" y2="260" stroke="#ef4444" stroke-width="1.5" marker-end="url(#ttp-arrow)" />
      <line x1="355" y1="196" x2="290" y2="260" stroke="#ef4444" stroke-width="1.5" marker-end="url(#ttp-arrow)" />

      <rect :x="mergeX" :y="mergeY" :width="mergeW" :height="boxH" rx="6" fill="#111113" stroke="#ef4444" stroke-width="2" />
      <text :x="mergeX + mergeW / 2" :y="mergeY + 23" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="13" font-weight="700">C1 ⊕ C2 = M1 ⊕ M2</text>
      <text :x="mergeX + mergeW / 2" :y="mergeY + 42" text-anchor="middle" class="fill-paper-dim font-mono" font-size="10">key cancels — no key needed to compute this</text>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      Only byte index 4 differs between C1 and C2 here — exactly the one byte
      where "PAY:<strong>1</strong>00" and "PAY:<strong>9</strong>00" differ.
      Everywhere the plaintexts agree, C1 and C2 agree too, because the same key
      byte was applied to the same plaintext byte.
    </p>
  </figure>
</template>
