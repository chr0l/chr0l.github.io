<script setup>
import NavBar from './NavBar.vue'
import FooterSection from './FooterSection.vue'

defineProps({
  title: { type: String, required: true },
  tag: { type: String, default: '' },
  date: { type: String, default: '' },
})
</script>

<template>
  <div>
    <NavBar />

    <article class="mx-auto max-w-2xl px-6 py-16">
      <RouterLink to="/#writeups" class="cursor-pointer font-mono text-xs text-paper-dim hover:text-crimson-bright hover:underline">
        &larr; Writeups
      </RouterLink>

      <p v-if="tag" class="mt-6 font-mono text-xs uppercase tracking-widest text-crimson-bright">
        {{ tag }}
      </p>
      <h1 class="mt-3 font-display text-3xl tracking-wide text-paper sm:text-4xl">
        {{ title }}
      </h1>
      <time v-if="date" class="mt-3 block font-mono text-xs text-paper-dim">{{ date }}</time>

      <div class="prose-article mt-10">
        <slot />
      </div>
    </article>

    <FooterSection />
  </div>
</template>

<style scoped>
.prose-article :deep(p) {
  margin-top: 1.1rem;
  line-height: 1.75;
  color: var(--color-paper-dim);
}
.prose-article :deep(h2) {
  margin-top: 2.75rem;
  font-size: 1.35rem;
  font-weight: 600;
  color: var(--color-paper);
  border-top: 1px solid var(--color-line);
  padding-top: 2rem;
}
.prose-article :deep(h3) {
  margin-top: 2rem;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--color-paper);
}
.prose-article :deep(a) {
  cursor: pointer;
  color: var(--color-paper);
  text-decoration: underline;
  text-decoration-color: var(--color-line);
}
.prose-article :deep(a:hover) {
  color: var(--color-crimson-bright);
}
.prose-article :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.85em;
  background: #111113;
  border: 1px solid var(--color-line);
  border-radius: 4px;
  padding: 0.1em 0.4em;
  color: var(--color-paper);
}
.prose-article :deep(pre) {
  margin-top: 1.25rem;
  padding: 1rem 1.1rem;
  background: #111113;
  border: 1px solid var(--color-line);
  border-radius: 6px;
  overflow-x: auto;
}
.prose-article :deep(pre code) {
  border: none;
  background: none;
  padding: 0;
  font-size: 0.8em;
  line-height: 1.6;
  color: var(--color-paper-dim);
  white-space: pre;
}
.prose-article :deep(ul) {
  margin-top: 1rem;
  padding-left: 1.25rem;
  list-style: disc;
  color: var(--color-paper-dim);
}
.prose-article :deep(li) {
  margin-top: 0.4rem;
  line-height: 1.7;
}
.prose-article :deep(blockquote) {
  margin-top: 1.5rem;
  padding-left: 1rem;
  border-left: 2px solid var(--color-crimson);
  font-style: italic;
  color: var(--color-paper-dim);
}
.prose-article :deep(strong) {
  color: var(--color-paper);
  font-weight: 600;
}
.prose-article :deep(.refs) {
  margin-top: 1rem;
  font-size: 0.85rem;
}
.prose-article :deep(.refs li) {
  margin-top: 0.5rem;
}
.prose-article :deep(.callout) {
  margin-top: 1.5rem;
  padding: 1.1rem 1.25rem;
  background: rgba(239, 68, 68, 0.06);
  border: 1px solid var(--color-crimson);
  border-radius: 8px;
}
.prose-article :deep(.callout p) {
  margin-top: 0.6rem;
  color: var(--color-paper);
}
.prose-article :deep(.callout p.callout-label) {
  margin-top: 0;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--color-crimson-bright);
  font-weight: 700;
}
</style>
