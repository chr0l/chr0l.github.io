<script setup>
import { ref } from 'vue'
import { identity } from '../data/site.js'

const open = ref(false)

const links = [
  { label: 'Record', href: '/#record' },
  { label: 'Method', href: '/#method' },
  { label: 'Writing', href: '/#writeups' },
  { label: 'Arsenal', href: '/#arsenal' },
]

function close() {
  open.value = false
}
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-line bg-ink/85 backdrop-blur-md">
    <nav class="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
      <div class="flex items-center gap-8">
        <RouterLink to="/" class="cursor-pointer font-display text-2xl leading-none text-paper">
          {{ identity.name }}<span class="text-crimson-bright">.</span>
        </RouterLink>
        <ul class="hidden gap-6 font-mono text-xs uppercase tracking-widest text-paper-dim md:flex">
          <li v-for="link in links" :key="link.href">
            <RouterLink :to="link.href" class="cursor-pointer transition-colors hover:text-crimson-bright">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </div>

      <RouterLink
        to="/#contact"
        class="hidden cursor-pointer items-center gap-2 font-mono text-xs text-paper transition-colors hover:text-crimson-bright md:flex"
      >
        <span class="relative flex h-2 w-2">
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson-bright opacity-60"></span>
          <span class="relative inline-flex h-2 w-2 rounded-full bg-crimson-bright"></span>
        </span>
        Available for hire
      </RouterLink>

      <button
        type="button"
        class="flex h-11 w-11 cursor-pointer items-center justify-center text-paper md:hidden"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        aria-label="Toggle navigation menu"
        @click="open = !open"
      >
        <svg v-if="!open" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6h18M3 12h18M3 18h18" stroke-linecap="round" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M5 5l14 14M19 5L5 19" stroke-linecap="round" />
        </svg>
      </button>
    </nav>

    <ul
      v-if="open"
      id="mobile-menu"
      class="flex flex-col border-t border-line px-6 py-2 font-mono text-sm uppercase tracking-widest text-paper-dim md:hidden"
    >
      <li v-for="link in [...links, { label: 'Contact', href: '/#contact' }]" :key="link.href">
        <RouterLink :to="link.href" class="block cursor-pointer py-3 transition-colors hover:text-crimson-bright" @click="close">
          {{ link.label }}
        </RouterLink>
      </li>
    </ul>
  </header>
</template>
