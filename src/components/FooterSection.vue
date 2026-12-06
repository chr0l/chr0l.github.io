<script setup>
import SectionHeader from './SectionHeader.vue'
import Icon from './Icon.vue'

const links = [
  { label: 'GitHub', icon: 'github', href: 'https://github.com/chr0l' },
  { label: 'X', icon: 'x', href: 'https://x.com/chr0l_' },
  { label: 'dev.to', icon: 'devto', href: 'https://dev.to/chr0l' },
  { label: 'Medium', icon: 'medium', href: 'https://medium.com/@chr0l' },
]
</script>

<template>
  <footer id="contact" class="mx-auto max-w-3xl scroll-mt-20 border-t border-line px-6 py-16">
    <SectionHeader index="04" label="Contact" />

    <p class="mt-8 max-w-md text-sm text-paper-dim">
      Open to authorized engagements and collaborative research.
    </p>

    <div class="mt-6 flex items-center gap-5">
      <a
        v-for="link in links"
        :key="link.label"
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="link.label"
        class="group flex cursor-pointer items-center gap-2 text-paper-dim transition-colors hover:text-crimson-bright"
      >
        <Icon :name="link.icon" />
        <span class="font-mono text-xs opacity-0 transition-opacity group-hover:opacity-100">
          {{ link.label }}
        </span>
      </a>
    </div>

    <p class="mt-14 font-mono text-xs text-paper-dim/60">No analytics. No cookies. No third-party tracking.</p>
    <p class="mt-2 font-mono text-xs text-paper-dim/60">&copy; 2026 Chr0l</p>
  </footer>
</template>
