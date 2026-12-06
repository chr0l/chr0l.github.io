<script setup>
import SpiderWeb from './components/SpiderWeb.vue'
import WalkingSpider from './components/WalkingSpider.vue'
</script>

<template>
  <div class="min-h-screen bg-ink text-paper">
    <SpiderWeb />
    <RouterView />
    <WalkingSpider />
  </div>
</template>
