<script setup>
import { computed } from 'vue'
import SectionHeader from './SectionHeader.vue'
import SevChip from './SevChip.vue'
import { findings, severityBySource, standing, contests } from '../data/site.js'

const total = computed(() => severityBySource.reduce((n, r) => n + r.cells.length, 0))
const count = (cells, s) => cells.filter((c) => c === s).length
const allCells = computed(() => severityBySource.flatMap((r) => r.cells))
const sevCols = ['M']
const sevName = { H: 'High', M: 'Medium', V: 'Valid' }
</script>

<template>
  <section id="record" class="mx-auto max-w-5xl scroll-mt-20 px-6 py-24">
    <SectionHeader index="01" label="Track record" :title="`${total} valid findings, by source`" />

    <!-- Severity strip -->
    <div class="mt-10 space-y-4">
      <div v-for="row in severityBySource" :key="row.source" class="grid items-center gap-3 sm:grid-cols-[14rem_1fr]">
        <p class="text-sm text-paper-dim">
          {{ row.source }} <span class="ml-1 font-mono text-paper">{{ row.cells.length }}</span>
        </p>
        <div class="flex flex-wrap gap-1.5">
          <SevChip v-for="(c, i) in row.cells" :key="i" :sev="c" />
        </div>
      </div>
    </div>

    <!-- Source × severity table -->
    <div class="mt-10 overflow-x-auto">
      <table class="w-full min-w-[28rem] border-collapse text-sm">
        <thead>
          <tr class="border-b border-line font-mono text-[0.65rem] uppercase tracking-widest text-paper-dim">
            <th scope="col" class="py-3 text-left font-normal">Source</th>
            <th v-for="s in sevCols" :key="s" scope="col" class="py-3 text-right font-normal">{{ sevName[s] }}</th>
            <th scope="col" class="py-3 text-right font-normal">Total</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="row in severityBySource" :key="row.source">
            <th scope="row" class="py-3 text-left font-normal text-paper">{{ row.source }}</th>
            <td v-for="s in sevCols" :key="s" class="py-3 text-right font-mono text-paper-dim">{{ count(row.cells, s) }}</td>
            <td class="py-3 text-right font-mono text-paper">{{ row.cells.length }}</td>
          </tr>
          <tr class="border-t border-line">
            <th scope="row" class="py-3 text-left font-mono font-normal text-crimson-bright">All</th>
            <td v-for="s in sevCols" :key="s" class="py-3 text-right font-mono text-crimson-bright">{{ count(allCells, s) }}</td>
            <td class="py-3 text-right font-mono text-crimson-bright">{{ total }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Selected findings -->
    <h3 class="mt-20 font-display text-3xl tracking-wide text-paper">Selected findings</h3>
    <ul class="mt-6 divide-y divide-line border-y border-line">
      <li v-for="f in findings" :key="f.title">
        <a
          :href="f.href"
          target="_blank"
          rel="noopener noreferrer"
          class="group grid cursor-pointer gap-2 py-5 transition-colors sm:grid-cols-[6rem_1fr_auto] sm:items-baseline sm:gap-6"
        >
          <span
            class="w-fit rounded-sm border px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider"
            :class="f.severity.startsWith('Medium') ? 'border-sev-m/50 text-sev-m' : 'border-line text-paper-dim'"
          >{{ f.severity }}</span>
          <div>
            <p class="font-medium text-paper transition-colors group-hover:text-crimson-bright">{{ f.title }}</p>
            <p class="mt-1 font-mono text-[0.7rem] uppercase tracking-wide text-paper-dim">{{ f.target }} &middot; {{ f.cls }}</p>
          </div>
          <span class="hidden font-mono text-xs text-paper-dim transition-colors group-hover:text-crimson-bright sm:block">Report &nearr;</span>
        </a>
      </li>
    </ul>

    <!-- Standing -->
    <h3 class="mt-20 font-display text-3xl tracking-wide text-paper">Standing</h3>
    <div class="mt-6 grid gap-12 md:grid-cols-2">
      <div v-for="p in standing" :key="p.platform">
        <div class="flex items-baseline justify-between border-b border-line pb-3">
          <p class="text-lg font-medium text-paper">{{ p.platform }}</p>
          <p class="font-mono text-xs text-paper-dim">{{ p.handle }}</p>
        </div>
        <dl class="divide-y divide-line border-b border-line text-sm">
          <div v-for="[k, v] in p.rows" :key="k" class="flex justify-between gap-4 py-3">
            <dt class="text-paper-dim">{{ k }}</dt>
            <dd class="text-right text-paper">{{ v }}</dd>
          </div>
        </dl>
        <a
          :href="p.href"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-4 inline-block cursor-pointer font-mono text-xs text-crimson-bright underline underline-offset-4 hover:text-paper"
        >See the {{ p.platform }} profile &rarr;</a>
      </div>
    </div>

    <!-- Where the findings landed -->
    <h3 class="mt-20 font-display text-3xl tracking-wide text-paper">Where the work landed</h3>
    <ul class="mt-6 divide-y divide-line border-y border-line">
      <li v-for="c in contests" :key="c.name" class="grid gap-1 py-4 sm:grid-cols-[12rem_1fr_auto] sm:items-baseline sm:gap-6">
        <p class="font-medium text-paper">{{ c.name }}</p>
        <p class="text-sm text-paper-dim">
          {{ c.what }}
          <span :class="c.strong ? 'font-semibold text-paper' : ''">{{ c.note }}</span>
        </p>
        <p class="font-mono text-[0.65rem] uppercase tracking-widest text-paper-dim">{{ c.platform }}</p>
      </li>
    </ul>
  </section>
</template>
