<script setup>
import { computed } from 'vue';
import { add, format, parseISO, roundToNearestHours, sub } from 'date-fns';
import { useI18n } from 'vue-i18n';
import { useHomeAssistant } from '@/stores/homeassistant';
import { useCard } from '@/composables/card';
import { BASE_CARD_PROPS } from '@/util/card';
import { parseAnnotations } from '@/util/chart';
import BaseCard from '@/components/generic/BaseCard.vue';
import LineChart from '@/components/generic/LineChart.vue';

const { t } = useI18n();
const { getEntity, getServiceResponse } = useHomeAssistant();

const props = defineProps({
  ...BASE_CARD_PROPS,
  entity: {
    type: String,
    required: true,
  },
  attribute: {
    type: String,
    required: false,
    default: 'temperature',
  },
  unit: {
    type: String,
    required: false,
    default: null,
  },
  includeForecast: {
    type: Boolean,
    required: false,
    default: true,
  },
  includeHistory: {
    type: Boolean,
    required: false,
    default: true,
  },
  forecastType: {
    type: String,
    required: false,
    default: 'hourly',
    validator(value) {
      return ['daily', 'hourly', 'twice_daily'].includes(value);
    },
  },
  annotations: {
    type: Array,
    required: false,
    default: () => ['now', 'startOfDay', 'endOfDay'],
  },
  labels: {
    type: [Boolean, Array],
    required: false,
    default: () => ['min', 'max'],
  },
  showTimeLabels: {
    type: Boolean,
    required: false,
    default: true,
  },
});

const card = useCard(props, {
  title: t('weather.forecast'),
  icon: 'chart-timeline-variant',
  style: ['h-56'],
});

const entity = await getEntity(props.entity, { history: props.includeHistory });
const forecast = props.includeForecast
  ? await getServiceResponse('weather', 'get_forecasts', props.entity, {
    type: props.forecastType,
  })
  : null;

const unit = props.unit || entity?.attributes[`${props.attribute}_unit`];

const chartData = computed(() => {
  const { attributes, history, lastUpdated } = entity;
  let data = [[parseISO(lastUpdated), attributes[props.attribute]]];
  if (props.includeHistory && history) {
    data = data.concat(
      history.map((f) => [parseISO(f.last_updated), f.attributes[props.attribute]])
    );
  }

  if (props.includeForecast && forecast) {
    const forecastData = forecast?.forecast || [];
    data = data.concat(
      forecastData.map((f) => [parseISO(f.datetime), f[props.attribute]])
    );
  }

  return [data.sort((a, b) => a[0] - b[0])];
});

const now = new Date();

const xAxisScale = computed(() => {
  return {
    min: sub(now, { hours: 12 }),
    max: add(now, { hours: 24 }),
  };
});

const yAxisScale = computed(() => {
  const { min: xMin, max: xMax } = xAxisScale.value;

  if (xMin && xMax && chartData.value.length) {
    const values = chartData.value
      .map((s) => s.filter((p) => p[0] >= xMin && p[0] <= xMax).map((p) => p[1]))
      .flat();

    const min = Math.min(...values) * 1.1;
    const max = Math.max(...values) * 1.1;

    return {
      min: min >= 0 ? 0 : min,
      max: max <= 0 ? 0 : max,
    };
  }
  return {
    minInterval: 1,
    maxInterval: 1,
    min: 'dataMin',
    max: 'dataMax',
  };
});

// "Now" and every six hours around it, leaving out the chart edges (-12h and
// +24h) where labels would be clipped
const timeLabelValues = [-6, 0, 6, 12, 18].map((hours) =>
  hours === 0 ? now : roundToNearestHours(add(now, { hours }))
);

const formatTimeLabel = (value) => {
  return value === now.getTime() ? t('datetime.now') : format(value, 'HH');
};

const chartProps = computed(() => {
  return {
    data: chartData.value,
    xFormat: formatTimeLabel,
    xAxis: false,
    xAxisLabels: props.showTimeLabels,
    xAxisLabelValues: timeLabelValues,
    xAxisLabelStyle: { fontWeight: 500 },
    xAxisScale: xAxisScale.value,
    yAxis: false,
    yAxisScale: yAxisScale.value,
    yValueFormatter: (val) => (unit ? `${val}${unit}` : val),
    labels: props.labels,
    lineSymbols: false,
    annotations: parseAnnotations(props.annotations, chartData.value),
    seriesZIndex: 6,
  };
});
</script>

<template>
  <BaseCard v-bind="card">
    <LineChart v-bind="chartProps" />
  </BaseCard>
</template>

<style scoped>
:deep(.card-content) {
  height: 100%;
}
</style>
