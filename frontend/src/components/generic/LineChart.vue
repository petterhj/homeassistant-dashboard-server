<script setup>
import { computed, ref } from 'vue';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart } from 'echarts/charts';
import {
  GridComponent,
  MarkLineComponent,
  MarkPointComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components';
import { LabelLayout } from 'echarts/features';
import { format } from 'date-fns';
import VChart from 'vue-echarts';
import { cssvar } from '@/util/layout';
import { DEFAULT_LABEL_STYLE } from '@/util/chart';

use([
  CanvasRenderer,
  GridComponent,
  LabelLayout,
  LineChart,
  MarkLineComponent,
  MarkPointComponent,
  TitleComponent,
  TooltipComponent,
]);

const chart = ref(null);

const props = defineProps({
  data: {
    type: Array,
    required: false,
    default: () => [],
  },
  xAxis: {
    type: Boolean,
    required: false,
    default: true,
  },
  xFormat: {
    type: [String, Function],
    required: false,
    default: null,
  },
  xAxisLabels: {
    // Show x-axis labels without the axis line (defaults to `xAxis`)
    type: Boolean,
    required: false,
    default: null,
  },
  xAxisLabelValues: {
    // Explicit x values to place labels at
    type: Array,
    required: false,
    default: null,
  },
  xAxisLabelStyle: {
    // Overrides for the x-axis label style, e.g. `{ fontWeight: 500 }`
    type: Object,
    required: false,
    default: () => ({}),
  },
  xAxisScale: {
    type: Object,
    required: false,
    default: () => {
      // min, max, minInterval, maxInterval
    },
  },
  yAxis: {
    type: Boolean,
    required: false,
    default: true,
  },
  yAxisScale: {
    type: Object,
    required: false,
    default: () => {
      // min, max, minInterval, maxInterval
    },
  },
  yValueFormatter: {
    type: Function,
    required: false,
    default: null,
  },
  lineSymbols: {
    type: Boolean,
    required: false,
    default: true,
  },
  labels: {
    type: [Boolean, Array],
    required: false,
    default: true,
  },
  stepLine: {
    type: Boolean,
    required: false,
    default: false,
  },
  seriesZIndex: {
    type: Number,
    required: false,
    default: null,
  },
  annotations: {
    type: Array,
    required: false,
    default: () => [],
  },
});

defineEmits(['finished']);

// Min and max labels, within the visible part of the x-axis only
const markPointsFor = (series) => {
  if (!Array.isArray(props.labels) || !props.labels.length) {
    return [];
  }
  const { min, max } = props.xAxisScale || {};
  const visible = series.filter(
    ([x, y]) =>
      y != null && !isNaN(y) && (min == null || x >= min) && (max == null || x <= max)
  );
  if (!visible.length) {
    return [];
  }

  const points = [];
  // Labels go beside the point, below the minimum and above the maximum
  const addPoint = ([x, y], position) => {
    if (!points.some(({ coord }) => coord[0] === x && coord[1] === y)) {
      points.push({ coord: [x, y], value: y, label: { position, distance: 6 } });
    }
  };
  if (props.labels.includes('min')) {
    addPoint(visible.reduce((a, b) => (b[1] < a[1] ? b : a)), 'bottom');
  }
  if (props.labels.includes('max')) {
    addPoint(visible.reduce((a, b) => (b[1] > a[1] ? b : a)), 'top');
  }
  return points;
};

const showXAxisLabels = computed(() => props.xAxisLabels ?? props.xAxis);

const hasValueLabels = computed(() => props.labels === true || props.labels?.length > 0);

// Room for value labels at the chart edges when there is no y-axis to hold them
const sidePadding = computed(() => {
  if (props.yAxis) {
    return 15;
  }
  return hasValueLabels.value ? 20 : 0;
});

const xLabelFormatter = computed(() => {
  if (typeof props.xFormat === 'function') {
    return props.xFormat;
  }
  if (props.xFormat) {
    return (value) => format(value, props.xFormat);
  }
  return {
    year: '{yyyy}',
    month: '{MMM}',
    day: '{d} {MMM}',
    hour: '{HH}:{mm}',
    minute: '{HH}:{mm}',
    second: '{HH}:{mm}:{ss}',
    millisecond: '{hh}:{mm}:{ss} {SSS}',
    none: '{yyyy}-{MM}-{dd} {hh}:{mm}:{ss} {SSS}',
  };
});

const chartOptions = computed(() => {
  return {
    animation: false,
    grid: {
      // Room for a value label above the max (6px distance + 20px label)
      top: hasValueLabels.value ? 26 : 15,
      // The x-axis label row (24px) already leaves room for a value label below
      // the min, so no extra space is needed beneath it
      bottom: showXAxisLabels.value ? 0 : hasValueLabels.value ? 26 : 15,
      left: sidePadding.value,
      right: sidePadding.value,
      containLabel: true,
    },
    tooltip: {
      trigger: 'item',
      formatter: ({ data }) => {
        try {
          const [x, y] = data;
          return `<div>${format(x, 'yy-MM-dd, HH:mm x')}: ${y}</div>`;
        } catch {
          /* pass */
        }
      },
    },
    xAxis: {
      show: true,
      type: 'time',
      ...props.xAxisScale,
      splitLine: { show: false },
      axisLine: {
        show: props.xAxis,
        lineStyle: { width: 2 },
      },
      axisTick: { show: false },
      axisLabel: {
        show: showXAxisLabels.value,
        ...(props.xAxisLabelValues ? { customValues: props.xAxisLabelValues } : {}),
        formatter: xLabelFormatter.value,
        fontSize: 12,
        fontWeight: 'bolder',
        hideOverlap: true,
        lineHeight: 24,
        ...props.xAxisLabelStyle,
      },
    },
    yAxis: {
      show: true,
      type: 'value',
      scale: 'value',
      ...props.yAxisScale,
      splitLine: { show: false },
      axisLabel: {
        show: props.yAxis,
        formatter: (value) => {
          return props.yValueFormatter ? props.yValueFormatter(value) : value;
        },
        fontSize: 12,
        fontWeight: 'bolder',
        hideOverlap: true,
        lineHeight: 24,
      },
    },
    series: props.data.map((s) => ({
      type: 'line',
      smooth: true,
      step: props.stepLine,
      sampling: 'lttb',
      showSymbol: true,
      symbolSize: props.lineSymbols ? 6 : 0,
      color: cssvar('--color-dark-rgb'),
      areaStyle: { opacity: 0.2, origin: 'start' },
      z: props.seriesZIndex,
      emphasis: { disabled: true },
      lineStyle: { width: 3 },
      label: {
        show: props.labels === true,
        formatter: ({ data }) => {
          // eslint-disable-next-line no-unused-vars
          const [x, y] = data;
          return props.yValueFormatter ? props.yValueFormatter(y) : y;
        },
        ...DEFAULT_LABEL_STYLE,
      },
      labelLayout: { hideOverlap: true },
      markLine: {
        data: props.annotations,
        silent: true,
        symbol: ['none', 'none'],
        label: { show: false },
        lineStyle: {
          width: 2,
          color: cssvar('--color-dark-rgb'),
        },
      },
      markPoint: {
        // Above the series (incl. its area fill) and the annotation lines, so
        // the labels keep their white background
        z: Math.max(props.seriesZIndex ?? 0, 5) + 1,
        symbol: 'rect',
        symbolSize: 0,
        data: markPointsFor(s),
        label: {
          show: true,
          formatter: ({ value }) => {
            return props.yValueFormatter ? props.yValueFormatter(value) : value;
          },
          ...DEFAULT_LABEL_STYLE,
        },
      },
      data: s,
    })),
  };
});
</script>

<template>
  <v-chart
    ref="chart"
    :option="chartOptions"
    autoresize
    @finished="$emit('finished')"
  />
</template>
