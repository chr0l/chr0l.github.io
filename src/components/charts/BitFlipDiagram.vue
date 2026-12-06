<script setup>
// Real worked example from the repo (README §30):
// C = 6a309d33649228, K = 3a71c40955a218, delta = 18 (applied to byte 0 only)
const boxes = [
  { x: 10, title: 'Ciphertext C', sub: '6a309d33649228' },
  { x: 250, title: "Attacker's C'", sub: "72309d33649228  (C ⊕ Δ, Δ=18)" },
  { x: 490, title: "Receiver decrypts", sub: '"HAY:100"  (M ⊕ Δ, not M)' },
]
const boxW = 160
const boxH = 56
const y = 40
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">
      No key reuse required: bit-flipping
    </p>

    <svg viewBox="0 0 660 150" role="img" aria-labelledby="bitflip-desc" class="mt-4 w-full">
      <desc id="bitflip-desc">
        Flow diagram: an attacker intercepts a single ciphertext C in transit,
        XORs it with a chosen value delta to produce a tampered ciphertext C
        prime, without ever knowing the key or plaintext. The receiver decrypts
        C prime normally, trusting it, and gets a plaintext that differs from
        the real message by exactly delta — a real worked example from the
        repository turning "PAY:100" into "HAY:100" with a single byte change.
      </desc>

      <defs>
        <marker id="bf-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#8b8b92" />
        </marker>
      </defs>

      <g v-for="b in boxes" :key="b.title">
        <rect :x="b.x" :y="y" :width="boxW" :height="boxH" rx="6" fill="#111113" stroke="#232326" stroke-width="1.5" />
        <text :x="b.x + boxW / 2" :y="y + 23" text-anchor="middle" class="fill-paper font-mono" font-size="11" font-weight="700">{{ b.title }}</text>
        <text :x="b.x + boxW / 2" :y="y + 42" text-anchor="middle" class="fill-paper-dim font-mono" font-size="9">{{ b.sub }}</text>
      </g>

      <line :x1="10 + boxW" :x2="250" :y1="y + boxH / 2" :y2="y + boxH / 2" stroke="#ef4444" stroke-width="1.5" marker-end="url(#bf-arrow)" />
      <text :x="130 + boxW / 2 - 15" :y="y - 10" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="10">attacker: no key needed</text>

      <line :x1="250 + boxW" :x2="490" :y1="y + boxH / 2" :y2="y + boxH / 2" stroke="#8b8b92" stroke-width="1.5" marker-end="url(#bf-arrow)" />
      <text :x="370 + boxW / 2 - 15" :y="y - 10" text-anchor="middle" class="fill-paper-dim font-mono" font-size="10">receiver: decrypts, trusts it</text>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      The attacker never learns the key or either plaintext — they only choose
      <code>Δ</code> and get a predictable, equal-and-opposite change in whatever
      the receiver decrypts. There is no check inside <code>otp_xor()</code> that
      could ever detect this; XOR has no concept of a malformed ciphertext.
    </p>
  </figure>
</template>
