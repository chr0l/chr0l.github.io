<script setup>
import { ref } from 'vue'
import Icon from './Icon.vue'
import { identity, socials } from '../data/site.js'

const services = [
  { title: 'Private audits', text: 'Smart contract security reviews before launch.' },
  { title: 'Web app pentesting', text: 'Authorized testing of web apps and APIs.' },
  { title: 'Code review', text: 'Secure code review for logic and authorization flaws.' },
]

const copied = ref(false)
async function copyHandle() {
  try {
    await navigator.clipboard.writeText('@pwvuxsec')
    copied.value = true
    setTimeout(() => (copied.value = false), 1600)
  } catch {
    /* clipboard unavailable: ignore */
  }
}
</script>

<template>
  <footer id="contact" class="scroll-mt-20 border-t border-line bg-gradient-to-b from-ink to-[#120707]">
    <div class="mx-auto max-w-5xl px-6 py-24">
      <p class="font-mono text-xs uppercase tracking-[0.2em] text-crimson-bright">05 &mdash; Contact</p>
      <h2 class="mt-3 font-display text-5xl tracking-wide text-paper sm:text-6xl">Available for hire.</h2>
      <p class="mt-6 max-w-xl text-lg leading-relaxed text-paper-dim">
        Open to engagements in three areas. Reach me on X.
      </p>

      <ul class="mt-8 grid max-w-3xl gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-3">
        <li v-for="s in services" :key="s.title" class="bg-ink p-5">
          <p class="font-mono text-xs uppercase tracking-widest text-crimson-bright">{{ s.title }}</p>
          <p class="mt-2 text-sm text-paper-dim">{{ s.text }}</p>
        </li>
      </ul>

      <div class="mt-8 flex flex-wrap items-center gap-3">
        <a href="https://x.com/pwvuxsec" target="_blank" rel="noopener noreferrer"
           class="cursor-pointer rounded-sm bg-crimson px-5 py-3 font-mono text-sm text-white transition-colors hover:bg-crimson-bright">
          @pwvuxsec
        </a>
        <button type="button" @click="copyHandle"
                class="cursor-pointer rounded-sm border border-line px-5 py-3 font-mono text-sm text-paper transition-colors hover:border-crimson-bright hover:text-crimson-bright">
          {{ copied ? 'Copied' : 'Copy handle' }}
        </button>
      </div>

      <div class="mt-16 flex items-center gap-5 border-t border-line pt-8">
        <a v-for="link in socials" :key="link.label" :href="link.href" target="_blank" rel="noopener noreferrer"
           :aria-label="link.label" class="cursor-pointer text-paper-dim transition-colors hover:text-crimson-bright">
          <Icon :name="link.icon" />
        </a>
      </div>

      <p class="mt-8 font-mono text-xs text-paper-dim/60">
        &copy; 2026 {{ identity.name }} &middot; {{ identity.motto }} &middot; No analytics. No cookies.
      </p>
    </div>
  </footer>
</template>
