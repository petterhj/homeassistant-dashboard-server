<script setup>
import { computed } from 'vue';
import { differenceInMinutes, parseISO } from 'date-fns';
import { useI18n } from 'vue-i18n';
import { useHomeAssistant } from '@/stores/homeassistant';
import { useCard } from '@/composables/card';
import { BASE_CARD_PROPS } from '@/util/card';
import BaseCard from '@/components/generic/BaseCard.vue';

const { t } = useI18n();
const { getEntity } = useHomeAssistant();

const props = defineProps({
  ...BASE_CARD_PROPS,
  // Switch (or other on/off entity) controlling the heater
  entity: {
    type: String,
    required: true,
  },
  // Optional temperature sensor, shown next to the heater state
  temperatureEntity: {
    type: String,
    required: false,
    default: null,
  },
  // Label above the temperature, `false` to hide it
  temperatureName: {
    type: [String, Boolean],
    required: false,
    default: null,
  },
});

const card = useCard(props, {
  title: t('heater.heater'),
  icon: 'radiator',
});

const [heater, temperature] = await Promise.all([
  getEntity(props.entity),
  props.temperatureEntity ? getEntity(props.temperatureEntity) : null,
]);

const isOn = computed(() => heater?.state === 'on');
const isOff = computed(() => heater?.state === 'off');

const stateLabel = computed(() => {
  if (isOn.value) {
    return t('heater.on');
  }
  if (isOff.value) {
    return t('heater.off');
  }
  return heater?.state ?? '?';
});

// How long the heater has been on, e.g. "25 min" or "1 t 10 min"
const onDuration = computed(() => {
  if (!isOn.value || !heater?.lastChanged) {
    return null;
  }
  const minutes = Math.max(
    differenceInMinutes(new Date(), parseISO(heater.lastChanged)),
    0
  );
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours
    ? `${hours} ${t('datetime.hoursShort')} ${rest} ${t('datetime.minutesShort')}`
    : `${rest} ${t('datetime.minutesShort')}`;
});

const temperatureValue = computed(() => {
  const value = parseFloat(temperature?.state);
  return isNaN(value) ? '–' : value.toFixed(1);
});

const temperatureLabel = computed(() => {
  if (props.temperatureName === false) {
    return null;
  }
  return typeof props.temperatureName === 'string'
    ? props.temperatureName
    : t('heater.temperature');
});
</script>

<template>
  <BaseCard v-bind="card">
    <div class="flex items-end justify-between gap-4">
      <div v-if="temperatureEntity" class="flex flex-col tabular-nums">
        <span v-if="temperatureLabel" class="text-sm font-semibold text-light">
          {{ temperatureLabel }}
        </span>
        <div class="h-11 whitespace-nowrap">
          <span class="text-4xl font-bold tracking-tight">{{ temperatureValue }}</span>
          <span class="text-3xl font-bold">°</span>
        </div>
      </div>

      <div
        :class="[
          'flex items-center gap-2 mb-1 px-3 py-1.5 rounded-full whitespace-nowrap',
          isOn
            ? 'state-on font-bold'
            : 'border-2 border-lightest font-semibold text-light',
        ]"
      >
        <span
          class="mdi text-xl leading-6"
          :class="isOn ? 'mdi-radiator' : 'mdi-radiator-off'"
        />
        <span class="text-base leading-6">
          {{ stateLabel }}
          <template v-if="onDuration">· {{ onDuration }}</template>
        </span>
      </div>
    </div>
  </BaseCard>
</template>

<style scoped>
.state-on {
  background: var(--color-dark-rgb);
  color: white;
}
</style>
