<script setup lang="ts">
import { MIN_QUERY } from '../../../shared/radio';

const query = defineModel<string>({ required: true });
defineEmits<{ submit: [] }>();
</script>

<template>
  <section class="panel">
    <form class="search" role="search" @submit.prevent="$emit('submit')">
      <input
        v-model="query"
        type="search"
        aria-label="Artysta lub tytuł"
        placeholder="Szukaj artysty lub tytułu, np. zamilska"
        autocomplete="off"
        :minlength="MIN_QUERY"
      />
      <button type="submit">Szukaj</button>
    </form>
  </section>
</template>
