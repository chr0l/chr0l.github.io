<script setup>
import { identity, platforms, socials, stats } from '../data/site.js'

const pills = [
  ...platforms.map((p) => ({ label: p.label, href: p.href })),
  ...socials.filter((s) => ['GitHub', 'X'].includes(s.label)).map((s) => ({ label: s.label, href: s.href })),
]
</script>

<template>
  <section id="top" class="relative">
    <div class="mx-auto grid max-w-5xl items-center gap-12 px-6 pb-16 pt-20 md:grid-cols-[1.25fr_1fr] md:pt-28">
      <div>
        <p class="font-mono text-xs uppercase tracking-[0.25em] text-crimson-bright">
          {{ identity.name }} &mdash; {{ identity.role }}
        </p>

        <h1 class="mt-6 font-display text-6xl leading-[1.05] tracking-wide text-paper sm:text-7xl">
          Trust God.<br />
          <span class="text-crimson-bright">Fuzz</span> code.
        </h1>

        <p class="mt-8 max-w-xl text-lg leading-relaxed text-paper-dim">
          I hunt logic vulnerabilities: the bugs scanners and AI miss. Across Sherlock and
          Code4rena that has meant <strong class="font-semibold text-paper">6 valid Medium findings</strong>
          in <strong class="font-semibold text-paper">10 paid contests</strong>, with a best finish of
          <strong class="font-semibold text-paper">#5</strong>.
        </p>

        <div class="mt-8 flex flex-wrap gap-2.5">
          <a
            v-for="p in pills"
            :key="p.label"
            :href="p.href"
            target="_blank"
            rel="noopener noreferrer"
            class="cursor-pointer rounded-sm border border-line px-4 py-2 font-mono text-xs text-paper transition-colors hover:border-crimson-bright hover:text-crimson-bright"
          >
            {{ p.label }}
          </a>
        </div>
      </div>

      <!-- Hunter license card -->
      <aside
        class="relative overflow-hidden rounded-md border border-line bg-gradient-to-br from-[#1a0a0a] via-ink to-ink p-6 shadow-[0_0_60px_-20px_rgba(185,28,28,0.45)]"
        aria-label="Hunter license"
      >
        <div class="flex items-center justify-between">
          <p class="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-crimson-bright">Hunter License</p>
          <p class="font-mono text-[0.65rem] text-paper-dim">No. 0001</p>
        </div>
        <div class="mt-6 flex items-center gap-5">
          <img
            src="/avatar.jpg"
            alt="pwvux avatar: Chrollo Lucilfer from Hunter x Hunter"
            width="96"
            height="96"
            class="h-24 w-24 shrink-0 rounded-sm border border-crimson/50 object-cover shadow-[0_0_24px_-6px_rgba(185,28,28,0.6)]"
          />
          <div>
            <p class="font-display text-5xl leading-none text-paper">{{ identity.name }}</p>
            <p class="mt-2 font-mono text-[0.65rem] uppercase tracking-widest text-paper-dim">@pwvuxsec</p>
          </div>
        </div>
        <dl class="mt-6 space-y-2.5 border-t border-line pt-5 text-sm">
          <div class="flex justify-between gap-4"><dt class="text-paper-dim">Class</dt><dd class="text-right text-paper">{{ identity.role }}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-paper-dim">Specialty</dt><dd class="text-right text-paper">Logic &amp; authorization bugs</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-paper-dim">Background</dt><dd class="text-paper">Senior backend engineer</dd></div>
        </dl>
        <p class="mt-6 border-t border-line pt-4 font-mono text-xs italic text-paper-dim">&ldquo;{{ identity.motto }}&rdquo;</p>
        <svg class="pointer-events-none absolute -right-10 -top-10 h-40 w-40 text-crimson/20" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="0.6" aria-hidden="true">
          <circle cx="50" cy="50" r="10" /><circle cx="50" cy="50" r="22" /><circle cx="50" cy="50" r="34" /><circle cx="50" cy="50" r="46" />
          <path d="M50 0V100M0 50H100M15 15L85 85M85 15L15 85" />
        </svg>
      </aside>
    </div>

    <!-- Stat band -->
    <div class="border-y border-line">
      <dl class="mx-auto grid max-w-5xl grid-cols-2 px-6 md:grid-cols-4">
        <div
          v-for="(s, i) in stats"
          :key="s.label"
          class="py-8 pr-4"
          :class="[i % 2 === 1 ? 'border-l border-line pl-6' : '', i >= 2 ? 'border-t border-line md:border-t-0' : '', i === 2 ? 'md:border-l md:pl-6' : '']"
        >
          <dt class="sr-only">{{ s.label }}</dt>
          <dd class="font-display text-5xl tracking-wide text-crimson-bright">{{ s.value }}</dd>
          <p class="mt-2 text-sm text-paper-dim" aria-hidden="true">{{ s.label }}</p>
        </div>
      </dl>
    </div>
  </section>
</template>
