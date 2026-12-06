<script setup>
import SectionHeader from './SectionHeader.vue'

const groups = [
  { label: 'Languages', items: 'C, C++, Rust, Python, PHP, JavaScript, Go, Assembly' },
  { label: 'Tools', items: 'Linux, Docker, Caido, Burp Suite, Ghidra, IDA Free, Frida, Nmap, Wireshark, Metasploit' },
  { label: 'AI red teaming', items: 'PyRIT, garak, Promptfoo' },
]
</script>

<template>
  <section id="arsenal" class="mx-auto max-w-3xl scroll-mt-20 border-t border-line px-6 py-16">
    <SectionHeader index="03" label="Arsenal" />

    <dl class="mt-8 divide-y divide-line">
      <div v-for="group in groups" :key="group.label" class="flex flex-col gap-1 py-4 first:pt-0 sm:flex-row sm:gap-6">
        <dt class="w-36 shrink-0 font-mono text-xs uppercase tracking-widest text-crimson-bright">
          {{ group.label }}
        </dt>
        <dd class="text-sm text-paper-dim">{{ group.items }}</dd>
      </div>
    </dl>
  </section>
</template>
