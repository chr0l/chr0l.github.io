<script setup>
import { writeups } from '../data/writeups.js'
import WriteupCard from './WriteupCard.vue'
import SectionHeader from './SectionHeader.vue'
</script>

<template>
  <section id="writeups" class="scroll-mt-20 border-t border-line">
    <div class="mx-auto max-w-5xl px-6 py-24">
      <div class="flex items-end justify-between gap-6">
        <SectionHeader index="03" label="Writing" title="Research notes" />
        <a href="https://dev.to/chr0l" target="_blank" rel="noopener noreferrer" class="hidden cursor-pointer font-mono text-xs text-crimson-bright underline underline-offset-4 hover:text-paper sm:block">All on dev.to &rarr;</a>
      </div>

      <div class="mt-10 divide-y divide-line border-y border-line">
        <WriteupCard v-for="w in writeups" :key="w.title" v-bind="w" />
      </div>
    </div>
  </section>
</template>
