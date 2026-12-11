<script setup>
const boxes = [
  { x: 10, label: 'Plaintext\nm' },
  { x: 250, label: 'Ciphertext\nc = mᵉ mod n' },
  { x: 490, label: 'Plaintext\nm = cᵈ mod n' },
]
const boxW = 160
const boxH = 56
const y = 40
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">Encrypt / decrypt</p>

    <svg viewBox="0 0 660 140" role="img" aria-labelledby="flow-desc" class="mt-4 w-full">
      <desc id="flow-desc">
        Flow diagram: plaintext m is encrypted with the public key to ciphertext c
        using c equals m to the e mod n; ciphertext c is decrypted with the private
        key back to plaintext m using m equals c to the d mod n.
      </desc>

      <defs>
        <marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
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

      <line :x1="10 + boxW" :x2="250" :y1="y + boxH / 2" :y2="y + boxH / 2" stroke="#8b8b92" stroke-width="1.5" marker-end="url(#flow-arrow)" />
      <text :x="170 + boxW / 2 - 30" :y="y - 10" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="10">
        encrypt with public key
      </text>

      <line :x1="250 + boxW" :x2="490" :y1="y + boxH / 2" :y2="y + boxH / 2" stroke="#8b8b92" stroke-width="1.5" marker-end="url(#flow-arrow)" />
      <text :x="410 + boxW / 2 - 30" :y="y - 10" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="10">
        decrypt with private key
      </text>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      Encryption only needs the public key (n, e); only the holder of the private key
      d can reverse it. Breaking RSA without d means either factoring n to recover d,
      or solving an equally hard related problem &mdash; there is no known shortcut.
    </p>
  </figure>
</template>
