<script setup>
import { computed } from 'vue';
import { format, parseISO } from 'date-fns';
import { useI18n } from 'vue-i18n';
import { useHomeAssistant } from '@/stores/homeassistant';
import { useCard } from '@/composables/card';
import { BASE_CARD_PROPS } from '@/util/card';
import BaseCard from '@/components/generic/BaseCard.vue';

const { t } = useI18n();
const { getEntity } = useHomeAssistant();

const props = defineProps({
  ...BASE_CARD_PROPS,
  entity: {
    type: String,
    required: false,
    default: 'sun.sun',
  },
});

const entity = await getEntity(props.entity);
const card = useCard(props, {
  title: t('sun.sun'),
  icon: entity?.state === 'below_horizon' ? 'weather-night' : 'white-balance-sunny',
});

const MINUTES_PER_DAY = 24 * 60;

const minutesOfDay = (date) => date.getHours() * 60 + date.getMinutes();
const percentOfDay = (minutes) => (100 * minutes) / MINUTES_PER_DAY;

// The `next_*` attributes may be today's or tomorrow's events; only the time
// of day is used, which is close enough from one day to the next.
const parseTime = (attribute) => {
  const value = entity?.attributes?.[attribute];
  return value ? parseISO(value) : null;
};

const sun = computed(() => {
  const sunrise = parseTime('next_rising');
  const sunset = parseTime('next_setting');
  if (!sunrise || !sunset) {
    return null;
  }
  const dawn = parseTime('next_dawn') ?? sunrise;
  const dusk = parseTime('next_dusk') ?? sunset;

  const segment = (start, end) => {
    const from = minutesOfDay(start);
    let to = minutesOfDay(end);
    if (to < from) {
      to += MINUTES_PER_DAY;
    }
    return {
      left: `${percentOfDay(from)}%`,
      width: `${percentOfDay(to - from)}%`,
    };
  };

  let dayLength = minutesOfDay(sunset) - minutesOfDay(sunrise);
  if (dayLength < 0) {
    dayLength += MINUTES_PER_DAY;
  }

  return {
    sunrise: format(sunrise, 'HH:mm'),
    sunset: format(sunset, 'HH:mm'),
    dayLength: [
      Math.floor(dayLength / 60),
      t('datetime.hoursShort'),
      dayLength % 60,
      t('datetime.minutesShort'),
    ].join(' '),
    twilight: segment(dawn, dusk),
    day: segment(sunrise, sunset),
    now: `${percentOfDay(minutesOfDay(new Date()))}%`,
  };
});

const HOUR_TICKS = [6, 12, 18];
</script>

<template>
  <BaseCard v-bind="card">
    <div v-if="sun" class="flex flex-col gap-1.5">
      <div class="flex items-end justify-between">
        <div class="flex items-center gap-1.5">
          <span class="mdi mdi-weather-sunset-up text-xl leading-6" />
          <span class="text-lg leading-6 font-bold tabular-nums">{{ sun.sunrise }}</span>
        </div>
        <div class="text-sm font-medium text-light">
          {{ t('sun.dayLength') }} {{ sun.dayLength }}
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-lg leading-6 font-bold tabular-nums">{{ sun.sunset }}</span>
          <span class="mdi mdi-weather-sunset-down text-xl leading-6" />
        </div>
      </div>

      <!-- Night (grey), twilight (light grey) and daylight (white) over 24 hours -->
      <div class="relative">
        <div
          class="
            relative h-4 overflow-hidden
            rounded-full border-2 border-dark bg-lighter
          "
        >
          <div class="absolute inset-y-0 bg-lightest" :style="sun.twilight" />
          <div class="absolute inset-y-0 bg-[white]" :style="sun.day" />
        </div>
        <div
          class="
            absolute -top-1 -bottom-1 w-1 -ml-0.5
            rounded-full bg-dark outline-2 outline-[white]
          "
          :style="{ left: sun.now }"
        />
      </div>

      <div class="relative h-4 text-xs font-medium text-light tabular-nums">
        <span
          v-for="hour in HOUR_TICKS"
          :key="hour"
          class="absolute -translate-x-1/2"
          :style="{ left: `${(100 * hour) / 24}%` }"
        >
          {{ String(hour).padStart(2, '0') }}
        </span>
      </div>
    </div>
  </BaseCard>
</template>
