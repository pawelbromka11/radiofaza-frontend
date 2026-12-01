<script setup lang="ts">
import { DEMOS, type DemoId } from '../../../shared/radio';

defineProps<{ current: DemoId }>();
</script>

<template>
  <header class="top">
    <div class="brand">
      <h1><a href="/">Radiofaza<span>.</span></a></h1>
      <p>co było grane w radiu</p>
    </div>
    <nav class="demos" aria-label="Wersje tej strony">
      <a
        v-for="demo in DEMOS"
        :key="demo.id"
        :href="`/${demo.id}/`"
        :aria-current="demo.id === current ? 'page' : undefined"
      >
        {{ demo.label }}
      </a>
    </nav>
  </header>
</template>
