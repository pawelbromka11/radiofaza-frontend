<script setup lang="ts">
import { computed } from 'vue';
import { countLabel, formatWhen, stationHue, type Play, type StationNames } from '../../../shared/radio';

const props = defineProps<{
  caption: string;
  stations: StationNames;
  loading: boolean;
  error: string | null;
  plays: Play[];
}>();

const rows = computed(() => props.plays.map((play) => ({ ...play, when: formatWhen(play.started_at) })));
</script>

<template>
  <div class="caption">
    <strong>{{ caption }}</strong>
    <span aria-live="polite">{{ countLabel(plays.length) }}</span>
  </div>
  <section class="results" :aria-busy="loading">
    <div v-if="loading" class="skeleton">
      <span class="sr-only">Ładowanie…</span>
      <i v-for="n in 5" :key="n" />
    </div>
    <p v-else-if="error" class="message error" role="alert">{{ error }}</p>
    <p v-else-if="rows.length === 0" class="message">Nic nie znaleziono.</p>
    <table v-else>
      <thead>
        <tr>
          <th>Kiedy</th>
          <th>Stacja</th>
          <th>Artysta</th>
          <th>Tytuł</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(play, index) in rows" :key="`${play.station}-${play.started_at}-${index}`">
          <td class="when">
            <b>{{ play.when.time }}</b>
            <small>{{ play.when.day }}</small>
          </td>
          <td class="station">
            <span class="chip" :style="{ '--hue': stationHue(play.station) }">
              {{ stations[play.station] ?? play.station }}
            </span>
          </td>
          <td class="artist">{{ play.artist }}</td>
          <td>{{ play.title }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
