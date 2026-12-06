<script setup>
import { writeups } from '../data/writeups.js'
import WriteupCard from './WriteupCard.vue'
import SectionHeader from './SectionHeader.vue'

function pad(i) {
  return String(i).padStart(2, '0')
}
</script>

<template>
  <section id="writeups" class="mx-auto max-w-3xl scroll-mt-20 border-t border-line px-6 py-16">
    <SectionHeader index="02" label="Writeups" />

    <div v-if="writeups.length" class="mt-6 divide-y divide-line">
      <WriteupCard v-for="(w, i) in writeups" :key="w.title" :index="pad(i)" v-bind="w" />
    </div>

    <div v-else class="mt-8 border-l-2 border-line py-5 pl-4">
      <p class="font-mono text-xs text-paper-dim">00</p>
      <p class="mt-2 text-sm text-paper-dim">
        First writeup in progress. Mirrored to
        <a href="https://dev.to/chr0l" target="_blank" rel="noopener noreferrer" class="cursor-pointer text-paper hover:text-crimson-bright hover:underline">dev.to</a>
        and
        <a href="https://medium.com/@chr0l" target="_blank" rel="noopener noreferrer" class="cursor-pointer text-paper hover:text-crimson-bright hover:underline">Medium</a>
        once published.
      </p>
    </div>
  </section>
</template>
