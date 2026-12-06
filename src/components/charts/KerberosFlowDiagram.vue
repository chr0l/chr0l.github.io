<script setup>
const lanes = [
  { x: 80, title: 'Client', sub: 'key: derived from password' },
  { x: 380, title: 'KDC (AS + TGS)', sub: 'keys: krbtgt + every principal' },
  { x: 630, title: 'Application Server', sub: "key: service account's key" },
]
const boxW = 160
const boxH = 56
const boxY = 10
const laneBottom = 360

const messages = [
  { y: 100, from: 80, to: 380, label: 'AS-REQ' },
  { y: 150, from: 380, to: 80, label: 'AS-REP (TGT + session key)' },
  { y: 200, from: 80, to: 380, label: 'TGS-REQ (presents TGT)' },
  { y: 250, from: 380, to: 80, label: 'TGS-REP (service ticket + session key)' },
  { y: 300, from: 80, to: 630, label: 'AP-REQ (presents service ticket)' },
  { y: 340, from: 630, to: 80, label: 'AP-REP (optional mutual auth)', dashed: true },
]
</script>

<template>
  <figure class="not-prose my-8">
    <p class="font-mono text-xs uppercase tracking-widest text-paper-dim">
      The three Kerberos exchanges
    </p>

    <svg viewBox="0 0 720 380" role="img" aria-labelledby="krb-flow-desc" class="mt-4 w-full">
      <desc id="krb-flow-desc">
        Sequence diagram. Client sends AS-REQ to the KDC and receives an AS-REP
        containing a ticket-granting ticket and session key. Client sends TGS-REQ
        presenting that ticket and receives a TGS-REP containing a service ticket
        and new session key. Client sends AP-REQ presenting the service ticket to
        the application server, which optionally replies with AP-REP for mutual
        authentication.
      </desc>

      <defs>
        <marker id="krb-arrow-r" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#8b8b92" />
        </marker>
        <marker id="krb-arrow-l" markerWidth="8" markerHeight="8" refX="2" refY="4" orient="auto">
          <path d="M8,0 L0,4 L8,8 Z" fill="#8b8b92" />
        </marker>
      </defs>

      <!-- lifelines -->
      <g v-for="lane in lanes" :key="lane.title">
        <line :x1="lane.x" :x2="lane.x" :y1="boxY + boxH" :y2="laneBottom" stroke="#232326" stroke-width="1" stroke-dasharray="3 4" />
        <rect :x="lane.x - boxW / 2" :y="boxY" :width="boxW" :height="boxH" rx="6" fill="#111113" stroke="#232326" stroke-width="1.5" />
        <text :x="lane.x" :y="boxY + 23" text-anchor="middle" class="fill-paper font-mono" font-size="12" font-weight="700">
          {{ lane.title }}
        </text>
        <text :x="lane.x" :y="boxY + 42" text-anchor="middle" class="fill-paper-dim font-mono" font-size="9">
          {{ lane.sub }}
        </text>
      </g>

      <!-- messages -->
      <g v-for="(m, i) in messages" :key="i">
        <text :x="(m.from + m.to) / 2" :y="m.y - 8" text-anchor="middle" class="fill-crimson-bright font-mono" font-size="10">
          {{ m.label }}
        </text>
        <line
          :x1="m.from" :x2="m.to" :y1="m.y" :y2="m.y"
          stroke="#8b8b92" stroke-width="1.5"
          :stroke-dasharray="m.dashed ? '4 3' : undefined"
          :marker-end="m.to > m.from ? 'url(#krb-arrow-r)' : undefined"
          :marker-start="m.to < m.from ? 'url(#krb-arrow-l)' : undefined"
        />
      </g>
    </svg>

    <p class="mt-3 text-xs text-paper-dim">
      Every arrow carries ciphertext, never a plaintext password. The AS and TGS are
      the same Key Distribution Center process; they're split here only to show the
      two separate exchanges.
    </p>
  </figure>
</template>
