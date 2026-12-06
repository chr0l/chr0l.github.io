<script setup>
import Icon from './Icon.vue'

const links = [
  { label: 'GitHub', icon: 'github', href: 'https://github.com/chr0l' },
  { label: 'X', icon: 'x', href: 'https://x.com/chr0l_' },
  { label: 'dev.to', icon: 'devto', href: 'https://dev.to/chr0l' },
  { label: 'Medium', icon: 'medium', href: 'https://medium.com/@chr0l' },
]
</script>

<template>
  <section id="profile" class="relative mx-auto max-w-3xl scroll-mt-20 px-6 pb-20 pt-24">
    <div class="relative">
      <p class="font-mono text-xs tracking-[0.2em] text-crimson-bright">
        HUNTER LICENSE N&deg;0 &mdash; SPECIALIST CLASS
      </p>

      <h1 class="mt-4 font-display text-5xl tracking-wide text-paper sm:text-6xl">
        Chr0l
      </h1>

      <p class="mt-4 max-w-md text-base text-paper-dim">
        Red Teamer <span class="text-paper-dim/40">/</span> Bug Bounty Hunter
        <span class="text-paper-dim/40">/</span> Reverse Engineer
      </p>

      <p class="mt-6 max-w-lg text-[0.95rem] leading-relaxed text-paper-dim">
        I research vulnerabilities across web applications, binaries, and AI
        systems &mdash; reverse engineering, exploit development, and authorized
        penetration testing, written up with a bias toward clarity over noise.
      </p>

      <div class="mt-9 flex items-center gap-5">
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
    </div>
  </section>
</template>
