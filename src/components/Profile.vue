<script setup>
import SectionHeader from './SectionHeader.vue'
import { expertise, methodology } from '../data/site.js'
</script>

<template>
  <section id="method" class="scroll-mt-20 border-t border-line">
    <div class="mx-auto max-w-5xl px-6 py-24">
      <SectionHeader index="02" label="Method" title="Where tools stop, I start." />

      <p class="mt-6 max-w-2xl text-lg leading-relaxed text-paper-dim">
        Scanners and AI catch patterns. I focus on the gap between how a system is
        <em class="text-paper">designed</em> to behave and how it <em class="text-paper">actually</em>
        behaves: wrong assumptions, missing checks, broken invariants. I have built the kind of
        systems I now break, and it shapes how I read code and model state.
      </p>

      <div class="mt-14 grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-3">
        <div v-for="e in expertise" :key="e.label" class="bg-ink p-6">
          <h3 class="font-mono text-xs uppercase tracking-widest text-crimson-bright">{{ e.label }}</h3>
          <ul class="mt-5 space-y-2.5 text-sm text-paper-dim">
            <li v-for="item in e.items" :key="item" class="flex gap-2">
              <span class="text-crimson-bright/70" aria-hidden="true">&rsaquo;</span>
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>

      <ol class="mt-16 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="(m, i) in methodology" :key="m.step" class="border-t border-line pt-5">
          <p class="font-mono text-xs text-crimson-bright">{{ String(i + 1).padStart(2, '0') }}</p>
          <p class="mt-2 text-lg font-medium text-paper">{{ m.step }}</p>
          <p class="mt-1 text-sm leading-relaxed text-paper-dim">{{ m.text }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>
