<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  tag: { type: String, required: true },
  summary: { type: String, required: true },
  date: { type: String, default: '' },
  href: { type: String, default: '' },
})

const isInternal = computed(() => props.href.startsWith('/'))
const nice = computed(() => {
  if (!props.date) return ''
  const d = new Date(props.date + 'T00:00:00Z')
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
})
const kind = computed(() => props.tag.split('·')[0].trim())
</script>

<template>
  <component
    :is="isInternal ? 'router-link' : 'a'"
    :to="isInternal ? href : undefined"
    :href="!isInternal ? (href || undefined) : undefined"
    :target="!isInternal ? '_blank' : undefined"
    :rel="!isInternal ? 'noopener noreferrer' : undefined"
    class="group grid cursor-pointer gap-2 py-7 sm:grid-cols-[10rem_1fr] sm:gap-8"
  >
    <div>
      <time v-if="date" :datetime="date" class="font-mono text-xs text-paper-dim">{{ nice }}</time>
      <p class="mt-1 font-mono text-[0.65rem] uppercase tracking-widest text-crimson-bright">{{ kind }}</p>
    </div>
    <div class="max-w-2xl">
      <h3 class="text-lg font-medium leading-snug text-paper transition-colors group-hover:text-crimson-bright">{{ title }}</h3>
      <p class="mt-2 leading-relaxed text-paper-dim">{{ summary }}</p>
    </div>
  </component>
</template>
