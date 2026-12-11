<script setup>
defineProps({
  index: { type: String, required: true },
  label: { type: String, required: true },
  title: { type: String, default: '' },
})
</script>

<template>
  <div>
    <div class="flex items-baseline gap-3">
      <span class="font-mono text-xs text-crimson-bright">{{ index }}</span>
      <p class="font-mono text-xs uppercase tracking-[0.2em] text-paper-dim">{{ label }}</p>
    </div>
    <h2 v-if="title" class="mt-3 font-display text-4xl leading-tight tracking-wide text-paper sm:text-5xl">{{ title }}</h2>
  </div>
</template>
