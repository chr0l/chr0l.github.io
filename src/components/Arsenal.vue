<script setup>
import SectionHeader from './SectionHeader.vue'
import { arsenal } from '../data/site.js'
</script>

<template>
  <section id="arsenal" class="scroll-mt-20 border-t border-line">
   <div class="mx-auto max-w-5xl px-6 py-24">
    <SectionHeader index="04" label="Arsenal" title="Tools, and what they are for" />

    <!-- Desktop: real table -->
    <div class="mt-10 hidden overflow-hidden rounded-sm border border-line sm:block">
      <table class="w-full border-collapse text-left">
        <thead>
          <tr class="border-b border-line bg-white/[0.02]">
            <th scope="col" class="w-56 px-5 py-3 font-mono text-[0.65rem] font-normal uppercase tracking-widest text-paper-dim">Domain</th>
            <th scope="col" class="px-5 py-3 font-mono text-[0.65rem] font-normal uppercase tracking-widest text-paper-dim">Tooling</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr
            v-for="row in arsenal"
            :key="row.domain"
            class="group transition-colors hover:bg-crimson/[0.04]"
          >
            <th scope="row" class="relative px-5 py-4 align-top font-mono text-xs font-normal uppercase tracking-widest text-crimson-bright">
              <span class="absolute inset-y-0 left-0 w-0.5 bg-crimson-bright opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true"></span>
              {{ row.domain }}
            </th>
            <td class="px-5 py-4">
              <ul class="flex flex-wrap gap-1.5">
                <li
                  v-for="tool in row.tools"
                  :key="tool"
                  class="rounded-sm border border-line bg-ink px-2 py-0.5 font-mono text-xs text-paper transition-colors group-hover:border-crimson/50"
                >
                  {{ tool }}
                </li>
              </ul>
              <p class="mt-2 text-xs text-paper-dim">{{ row.use }}</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile: stacked rows -->
    <dl class="mt-8 divide-y divide-line rounded-sm border border-line sm:hidden">
      <div v-for="row in arsenal" :key="row.domain" class="px-4 py-4">
        <dt class="font-mono text-xs uppercase tracking-widest text-crimson-bright">{{ row.domain }}</dt>
        <dd class="mt-2">
          <ul class="flex flex-wrap gap-1.5">
            <li v-for="tool in row.tools" :key="tool" class="rounded-sm border border-line px-2 py-0.5 font-mono text-xs text-paper">
              {{ tool }}
            </li>
          </ul>
          <p class="mt-2 text-xs text-paper-dim">{{ row.use }}</p>
        </dd>
      </div>
    </dl>
   </div>
  </section>
</template>
