<script setup>
import SectionHeader from './SectionHeader.vue'

const stats = [
  { label: 'Codename', value: 'Chr0l' },
  { label: 'License No', value: '0' },
  { label: 'Class', value: 'Specialist' },
  { label: 'Focus', value: 'Offensive Security Research' },
]
</script>

<template>
  <section class="mx-auto max-w-3xl border-t border-line px-6 py-16">
    <SectionHeader index="01" label="Profile" />

    <div class="mt-8 grid gap-10 sm:grid-cols-[minmax(0,14rem)_1fr]">
      <dl class="space-y-3">
        <div v-for="stat in stats" :key="stat.label">
          <dt class="font-mono text-[0.65rem] uppercase tracking-widest text-paper-dim">
            {{ stat.label }}
          </dt>
          <dd class="mt-0.5 text-sm text-paper">{{ stat.value }}</dd>
        </div>
      </dl>

      <div class="border-l border-line pl-8">
        <p class="leading-relaxed text-paper-dim">
          I investigate how systems fail, how data escapes, and how trust can be
          broken or preserved &mdash; reverse engineering, exploit development,
          and authorized penetration testing, with a bias toward clear,
          reproducible write-ups over noise.
        </p>
      </div>
    </div>
  </section>
</template>
