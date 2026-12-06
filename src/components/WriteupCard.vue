<script setup>
import { computed } from 'vue'

const props = defineProps({
  index: { type: String, required: true },
  title: { type: String, required: true },
  tag: { type: String, required: true },
  summary: { type: String, required: true },
  date: { type: String, default: '' },
  href: { type: String, default: '' },
})

const isInternal = computed(() => props.href.startsWith('/'))
</script>

<template>
  <component
    :is="isInternal ? 'router-link' : 'a'"
    :to="isInternal ? href : undefined"
    :href="!isInternal ? (href || undefined) : undefined"
    :target="!isInternal ? '_blank' : undefined"
    :rel="!isInternal ? 'noopener noreferrer' : undefined"
    class="group flex cursor-pointer gap-5 border-l-2 border-transparent py-5 pl-4 transition-colors first:pt-0 hover:border-crimson-bright"
  >
    <span class="shrink-0 font-mono text-xs text-paper-dim">{{ index }}</span>

    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 class="font-medium text-paper transition-colors group-hover:text-crimson-bright">
          {{ title }}
        </h3>
        <time v-if="date" class="shrink-0 font-mono text-xs text-paper-dim">{{ date }}</time>
      </div>
      <p class="mt-1 text-sm text-paper-dim">{{ summary }}</p>
      <p class="mt-2 font-mono text-[0.7rem] uppercase tracking-wide text-paper-dim/70">
        {{ tag }}
      </p>
    </div>

    <span
      class="shrink-0 self-center text-crimson-bright opacity-0 transition-opacity group-hover:opacity-100"
      aria-hidden="true"
    >
      &rarr;
    </span>
  </component>
</template>
