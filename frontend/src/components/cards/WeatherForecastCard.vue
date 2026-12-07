<script setup>
import { computed } from 'vue';
import { format, parseISO } from 'date-fns';
import { useI18n } from 'vue-i18n';
import { getWeatherStateIcon, getWindBearing } from '@/util/ha.weather';
import { useHomeAssistant } from '@/stores/homeassistant';
import { useCard } from '@/composables/card';
import { BASE_CARD_PROPS } from '@/util/card';
import BaseCard from '@/components/generic/BaseCard.vue';

const { t, locale } = useI18n();
const { getEntity, getServiceResponse } = useHomeAssistant();

const props = defineProps({
  ...BASE_CARD_PROPS,
  entity: {
    type: String,
    required: true,
  },
  state: {
    type: Boolean,
    required: false,
    default: true,
  },
  forecast: {
    type: [Boolean, String],
    required: false,
    default: 'hourly',
    validator(value) {
      return typeof value === 'boolean' || ['daily', 'hourly'].includes(value);
    },
  },
});

const card = useCard(props, {
  title: t('weather.forecast'),
  icon: 'weather-partly-cloudy',
});
const entity = await getEntity(props.entity);

const forecastData = (
  props.forecast
    ? await getServiceResponse('weather', 'get_forecasts', props.entity, {
      type: typeof props.forecast === 'string' ? props.forecast : 'hourly',
    })
    : {}
)?.forecast;

const windSpeedFormattedMs = computed(() => {
  const windSpeed = entity.attributes?.wind_speed;
  if (windSpeed == null) {
    return null;
  }
  // Home Assistant reports wind speed in km/h
  return (windSpeed / 3.6).toFixed(1) + ' m/s';
});

const windBearing = computed(() => {
  const bearing = getWindBearing(entity.attributes?.wind_bearing);
  // Norwegian compass points: Ø (øst) and V (vest)
  return locale.value === 'nb'
    ? bearing.replace(/E/g, 'Ø').replace(/W/g, 'V')
    : bearing;
});

// Night time icons are given by the forecast condition (`clear-night`)
function isNightTime() {
  return false;
}

function formattedWeatherCondition(state) {
  return t('weather.states.' + state, state);
}

function formattedDatetime(datetime) {
  return format(parseISO(datetime), props.forecast === 'daily' ? 'ccc' : 'HH:mm');
}

function formattedTemperature(value, digits = 0) {
  if (value == null || isNaN(value)) {
    return '–';
  }
  return `${Number(value).toFixed(digits)}°`;
}
</script>

<template>
  <!-- eslint-disable vue/no-v-html -->
  <BaseCard v-bind="card">
    <!-- State -->
    <div v-if="state" class="flex items-center gap-3">
      <div
        class="h-16 w-16 shrink-0 -my-1"
        v-html="getWeatherStateIcon(entity.state, isNightTime())"
      />

      <div class="flex flex-col flex-1 min-w-0">
        <span class="text-xl font-bold leading-tight">
          {{ formattedWeatherCondition(entity.state) }}
        </span>
        <div class="flex gap-3 text-sm font-medium text-light">
          <span v-if="windSpeedFormattedMs" class="whitespace-nowrap">
            <span class="mdi mdi-weather-windy mr-1" />
            {{ windSpeedFormattedMs }} {{ windBearing }}
          </span>
          <span v-if="entity.attributes.precipitation" class="whitespace-nowrap">
            <span class="mdi mdi-weather-rainy mr-1" />
            {{ entity.attributes.precipitation }}
            {{ entity.attributes.precipitation_unit }}
          </span>
        </div>
      </div>

      <span class="text-5xl font-bold tracking-tight tabular-nums whitespace-nowrap">
        {{ formattedTemperature(entity.attributes.temperature, 1) }}
      </span>
    </div>

    <!-- Forecast -->
    <div
      v-if="forecastData"
      :class="['grid grid-cols-5', { 'mt-4': state }]"
    >
      <div
        v-for="measurement in forecastData.slice(0, 5)"
        :key="measurement.datetime"
        class="flex flex-col items-center"
      >
        <span class="text-sm font-medium text-light capitalize">
          {{ formattedDatetime(measurement.datetime) }}
        </span>
        <div
          class="h-9 w-9"
          v-html="
            getWeatherStateIcon(measurement.condition, isNightTime(measurement.datetime))
          "
        />
        <span class="text-lg leading-6 font-bold tabular-nums">
          {{ formattedTemperature(measurement.temperature) }}
          <span
            v-if="measurement.templow != null"
            class="text-sm font-medium text-light"
          >
            {{ formattedTemperature(measurement.templow) }}
          </span>
        </span>
      </div>
    </div>
  </BaseCard>
</template>
