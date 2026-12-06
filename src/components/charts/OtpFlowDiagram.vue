<script setup>
const boxes = [
  { x: 10, label: 'Plaintext\nM' },
  { x: 250, label: 'Ciphertext\nC = M ⊕ K' },
  { x: 490, label: 'Plaintext\nM = C ⊕ K' },
]
const boxW = 160
const boxH = 56
const y = 40
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">One function, both directions</p>

    <svg viewBox="0 0 660 140" role="img" aria-labelledby="otp-flow-desc" class="mt-4 w-full">
      <desc id="otp-flow-desc">
        Flow diagram: plaintext M is XORed with key K to produce ciphertext C;
        ciphertext C is XORed with the same key K to recover plaintext M. The same
        XOR operation performs both encryption and decryption because XOR is its
        own inverse.
      </desc>

      <defs>
        <marker id="otp-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#8b8b92" />
        </marker>
      </defs>

      <g v-for="b in boxes" :key="b.label">
        <rect :x="b.x" :y="y" :width="boxW" :height="boxH" rx="6" fill="#111113" stroke="#232326" stroke-width="1.5" />
        <text
          v-for="(line, li) in b.label.split('\n')" :key="li"
          :x="b.x + boxW / 2" :y="y + boxH / 2 - 4 + li * 16" text-anchor="middle"
          class="fill-paper font-mono" font-size="12"
        >{{ line }}</text>
      </g>

      <line :x1="10 + boxW" :x2="250" :y1="y + boxH / 2" :y2="y + boxH / 2" stroke="#8b8b92" stroke-width="1.5" marker-end="url(#otp-arrow)" />
      <text :x="170 + boxW / 2 - 20" :y="y - 10" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="10">
        encrypt: XOR with K
      </text>

      <line :x1="250 + boxW" :x2="490" :y1="y + boxH / 2" :y2="y + boxH / 2" stroke="#8b8b92" stroke-width="1.5" marker-end="url(#otp-arrow)" />
      <text :x="410 + boxW / 2 - 20" :y="y - 10" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="10">
        decrypt: XOR with K
      </text>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      Decrypt(Encrypt(M, K), K) = (M⊕K)⊕K = M⊕(K⊕K) = M⊕0 = M. Encryption and
      decryption are the same loop over the same bytes — <code>otp_xor()</code>
      is called by both the encrypt and decrypt CLI subcommands with no change
      in logic.
    </p>
  </figure>
</template>
