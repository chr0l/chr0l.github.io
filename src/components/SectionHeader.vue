<script setup>
defineProps({
  index: { type: String, required: true },
  label: { type: String, required: true },
})
</script>

<template>
  <div class="flex items-baseline gap-3">
    <span class="font-mono text-xs text-crimson-bright">{{ index }}</span>
    <h2 class="font-mono text-xs uppercase tracking-[0.2em] text-paper-dim">{{ label }}</h2>
  </div>
</template>
