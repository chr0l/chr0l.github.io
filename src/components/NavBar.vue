<script setup>
import { ref } from 'vue'

const open = ref(false)

const links = [
  { label: 'Profile', href: '/#profile' },
  { label: 'Writeups', href: '/#writeups' },
  { label: 'Arsenal', href: '/#arsenal' },
  { label: 'Contact', href: '/#contact' },
]

function close() {
  open.value = false
}
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-line bg-ink/90 backdrop-blur-sm">
    <nav class="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
      <RouterLink to="/" class="cursor-pointer font-mono text-sm font-bold tracking-tight text-paper">
        CHR0L<span class="text-crimson-bright">.</span>
      </RouterLink>

      <ul class="hidden gap-6 font-mono text-xs uppercase tracking-widest text-paper-dim sm:flex">
        <li v-for="link in links" :key="link.href">
          <RouterLink :to="link.href" class="cursor-pointer transition-colors hover:text-crimson-bright">
            {{ link.label }}
          </RouterLink>
        </li>
      </ul>

      <button
        type="button"
        class="flex h-11 w-11 cursor-pointer items-center justify-center text-paper sm:hidden"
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
      class="flex flex-col border-t border-line px-6 py-2 font-mono text-sm uppercase tracking-widest text-paper-dim sm:hidden"
    >
      <li v-for="link in links" :key="link.href">
        <RouterLink
          :to="link.href"
          class="block cursor-pointer py-3 transition-colors hover:text-crimson-bright"
          @click="close"
        >
          {{ link.label }}
        </RouterLink>
      </li>
    </ul>
  </header>
</template>
