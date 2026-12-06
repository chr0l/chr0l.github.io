<script setup>
const boxes = [
  { x: 10, label: 'Any authenticated\nuser (no privilege\nneeded)' },
  { x: 230, label: 'TGS-REP service\nticket (enc. with the\nservice account key)' },
  { x: 450, label: 'Cracked offline\n→ service account\npassword' },
]
const boxW = 200
const boxH = 78
const y = 30
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">Kerberoasting, step by step</p>

    <svg viewBox="0 0 660 190" role="img" aria-labelledby="kerberoast-desc" class="mt-4 w-full">
      <desc id="kerberoast-desc">
        Flow diagram: any authenticated domain user requests a TGS-REP service
        ticket for an arbitrary service principal name, receiving a ticket
        encrypted with that service account's key. The attacker then cracks the
        ticket fully offline, with no further contact with the KDC, to recover
        the service account's password.
      </desc>

      <defs>
        <marker id="kb-arrow2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#8b8b92" />
        </marker>
      </defs>

      <g v-for="b in boxes" :key="b.label">
        <rect :x="b.x" :y="y" :width="boxW" :height="boxH" rx="6" fill="#111113" stroke="#232326" stroke-width="1.5" />
        <text
          v-for="(line, li) in b.label.split('\n')" :key="li"
          :x="b.x + boxW / 2" :y="y + boxH / 2 - 10 + li * 15" text-anchor="middle"
          class="fill-paper font-mono" font-size="11"
        >{{ line }}</text>
      </g>

      <line :x1="10 + boxW" :x2="230" :y1="y + boxH / 2" :y2="y + boxH / 2" stroke="#8b8b92" stroke-width="1.5" marker-end="url(#kb-arrow2)" />
      <text :x="120 + boxW / 2 - 25" :y="y - 8" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="10">
        requests TGS-REP for any SPN
      </text>

      <line :x1="230 + boxW" :x2="450" :y1="y + boxH / 2" :y2="y + boxH / 2" stroke="#8b8b92" stroke-width="1.5" marker-end="url(#kb-arrow2)" />
      <text :x="340 + boxW / 2 - 25" :y="y - 8" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="10">
        no further KDC contact
      </text>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      The only privileged step is the KDC's choice of encryption type on the way
      out. Everything after that line happens entirely on the attacker's own
      hardware, at whatever speed that etype allows.
    </p>
  </figure>
</template>
