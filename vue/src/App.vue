<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  createRadioApi,
  emptySlot,
  MIN_QUERY,
  stationNames,
  todayISO,
  viewCaption,
  type RadioApi,
  type Slot,
  type StationNames,
  type ViewState,
} from '../../shared/radio';
import AppHeader from './components/AppHeader.vue';
import PlaysTable from './components/PlaysTable.vue';
import SearchForm from './components/SearchForm.vue';
import SlotFilters from './components/SlotFilters.vue';
import { usePlays } from './composables/usePlays';
import { useViewState } from './composables/useViewState';

const props = withDefaults(defineProps<{ api?: RadioApi }>(), { api: () => createRadioApi() });

const { view, navigate } = useViewState();
const result = usePlays(props.api, view);

const names = ref<StationNames>({});
props.api.stations().then(
  (list) => (names.value = stationNames(list)),
  () => {}, // the filter just stays on "all"; the results show the real error
);

const slotOf = (v: ViewState): Slot =>
  v.mode === 'slot' ? { station: v.station, date: v.date, from: v.from, to: v.to } : emptySlot();

const query = ref(view.value.mode === 'search' ? view.value.q : '');
const slot = ref<Slot>(slotOf(view.value));

// Form drafts follow the view when it changes (back button, shared link).
watch(view, (v) => {
  if (v.mode === 'search') query.value = v.q;
  if (v.mode === 'slot') slot.value = slotOf(v);
});

const caption = computed(() => viewCaption(view.value, names.value));

function search() {
  const q = query.value.trim();
  if (q.length >= MIN_QUERY) navigate({ mode: 'search', q });
}

function showSlot(next: Slot) {
  const complete = { ...next, date: next.date || todayISO() };
  slot.value = complete;
  navigate({ mode: 'slot', ...complete });
}

function showRecent() {
  query.value = '';
  slot.value = emptySlot();
  navigate({ mode: 'recent' });
}
</script>

<template>
  <div class="wrap">
    <AppHeader current="vue" />
    <main>
      <SearchForm v-model="query" @submit="search" />
      <SlotFilters :slot-value="slot" :stations="names" @change="showSlot" @reset="showRecent" />
      <PlaysTable
        :caption="caption"
        :stations="names"
        :loading="result.loading"
        :error="result.error"
        :plays="result.plays"
      />
    </main>
    <footer>wersja Vue · dane z mikroserwisu Radiofaza w Go · <a href="/">oryginalna strona</a></footer>
  </div>
</template>
