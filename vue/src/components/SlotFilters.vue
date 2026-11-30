<script setup lang="ts">
import { FROM_HOURS, TO_HOURS, type Slot, type StationNames } from '../../../shared/radio';

const props = defineProps<{ slotValue: Slot; stations: StationNames }>();
const emit = defineEmits<{ change: [slot: Slot]; reset: [] }>();

// Any change reloads straight away, no need to press the button.
function set(key: keyof Slot, event: Event) {
  const { value } = event.target as HTMLInputElement | HTMLSelectElement;
  emit('change', { ...props.slotValue, [key]: value });
}
</script>

<template>
  <section class="panel">
    <form class="filters" @submit.prevent="emit('change', slotValue)">
      <label class="field">
        <span>Stacja</span>
        <select :value="slotValue.station" @change="set('station', $event)">
          <option value="">wszystkie</option>
          <option v-for="(name, slug) in stations" :key="slug" :value="slug">{{ name }}</option>
        </select>
      </label>
      <label class="field">
        <span>Dzień</span>
        <input type="date" :value="slotValue.date" @change="set('date', $event)" />
      </label>
      <label class="field">
        <span>Od godz.</span>
        <select :value="slotValue.from" @change="set('from', $event)">
          <option v-for="hour in FROM_HOURS" :key="hour.label" :value="hour.value">{{ hour.label }}</option>
        </select>
      </label>
      <label class="field">
        <span>Do godz.</span>
        <select :value="slotValue.to" @change="set('to', $event)">
          <option v-for="hour in TO_HOURS" :key="hour.label" :value="hour.value">{{ hour.label }}</option>
        </select>
      </label>
      <div class="actions">
        <button type="submit">Pokaż</button>
        <button type="button" class="ghost" @click="emit('reset')">Ostatnie</button>
      </div>
    </form>
  </section>
</template>
