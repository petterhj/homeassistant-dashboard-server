import { endOfDay, startOfDay } from 'date-fns';
import { cssvar } from '@/util/layout';

export function parseAnnotations(annotations, data) {
  let chartAnnotations = [];

  const now = new Date();

  annotations.forEach((type) => {
    if (typeof type === 'number') {
      chartAnnotations.push({
        yAxis: type,
        lineStyle: { type: 'solid' },
      });
    }
    if (type === 'now') {
      chartAnnotations.push({
        xAxis: now,
        lineStyle: { type: 'solid' },
      });
    }
    if (type === 'startOfDay') {
      chartAnnotations.push({
        xAxis: startOfDay(now),
        lineStyle: { type: 'dotted' },
      });
    }
    if (type === 'endOfDay') {
      chartAnnotations.push({
        xAxis: endOfDay(now),
        lineStyle: { type: 'dotted' },
      });
    }
    if (type === 'average') {
      const sum = data.map((p) => p[1]).reduce((a, b) => a + b);
      const avg = sum / data.length;

      chartAnnotations.push({
        yAxis: avg,
        lineStyle: { type: 'dotted' },
      });
    }
  });

  return chartAnnotations;
}

export const DEFAULT_LABEL_STYLE = {
  position: 'inside',
  height: 20,
  color: cssvar('--color-dark-rgb'),
  fontFamily: 'Roboto',
  fontWeight: 'bold',
  fontSize: 13,
  lineHeight: 18,
  align: 'center',
  verticalAlign: 'middle',
  backgroundColor: cssvar('--color-white-rgb'),
  borderColor: cssvar('--color-dark-rgb'),
  borderWidth: 1.5,
  padding: [0, 5, 0, 5],
  borderRadius: 4,
};
