<script setup>
const props = defineProps({ sev: { type: String, required: true } })
const cls = {
  C: 'bg-sev-c text-white',
  H: 'bg-sev-h text-white',
  M: 'bg-sev-m text-ink',
  L: 'bg-sev-l text-white',
  V: 'bg-sev-v text-paper',
}
const names = { C: 'Critical', H: 'High', M: 'Medium', L: 'Low', V: 'Valid' }
</script>

<template>
  <span
    :class="cls[props.sev]"
    class="inline-flex h-6 w-6 items-center justify-center rounded-[3px] font-mono text-[0.65rem] font-bold"
    :title="names[props.sev]"
    :aria-label="names[props.sev]"
  >{{ props.sev }}</span>
</template>
