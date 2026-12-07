<script setup>
import { computed } from 'vue';
import {
  differenceInCalendarDays,
  differenceInSeconds,
  format,
  isBefore,
  isSameDay,
  isToday,
  isTomorrow,
  parseISO,
  subHours,
} from 'date-fns';
import { useI18n } from 'vue-i18n';
import { useHomeAssistant } from '@/stores/homeassistant';
import { useCard } from '@/composables/card';
import { BASE_CARD_PROPS } from '@/util/card';
import BaseCard from '@/components/generic/BaseCard.vue';

const { t } = useI18n();
const { getCalendar } = useHomeAssistant();

const props = defineProps({
  ...BASE_CARD_PROPS,
  limit: {
    type: Number,
    required: false,
    default: 10,
  },
  calendars: {
    type: Array,
    required: false,
    default: () => [],
  },
});

const events = await getCalendar(props.calendars);
const card = useCard(props, {
  title: 'Calendar',
  icon: 'calendar-blank-outline',
});

const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

const isAllDay = ({ start, end }) => differenceInSeconds(end, start) === 86400;
const isMultiDay = ({ start, end }) =>
  !isAllDay({ start, end }) &&
  format(start, 'HH:mm') === '00:00' &&
  format(end, 'HH:mm') === '00:00';

const eventDate = ({ start }) => {
  if (isToday(start)) {
    return t('datetime.today');
  } else if (isTomorrow(start)) {
    return t('datetime.tomorrow');
  } else if (differenceInCalendarDays(start, new Date()) < 7) {
    return capitalize(format(start, 'EEEE'));
  }
  return capitalize(format(start, 'EEEEEE. d/M'));
};

const eventTime = (event) => {
  const { start, end } = event;
  if (isAllDay(event)) {
    return null;
  } else if (isMultiDay(event)) {
    return `– ${format(subHours(end, 5), 'EEEEEE. d/M')}`;
  }
  return format(start, 'HH:mm') + (end ? `–${format(end, 'HH:mm')}` : '');
};

const sortedEvents = computed(() => {
  const now = new Date();
  return events
    .map((e) => ({
      ...e,
      start: parseISO(e.start),
      end: parseISO(e.end),
    }))
    .filter((e) => {
      const calendarConfig = props.calendars
        .find((c) => c.entity === e.entity_id);
      if (calendarConfig?.filterBegun === true) {
        return !isBefore(e.start, now);
      }
      return true;
    })
    .sort((a, b) => a.start - b.start)
    .slice(0, props.limit)
    .map((e, index, list) => ({
      ...e,
      // Show the date on the first event of each day only
      showDate: index === 0 || !isSameDay(list[index - 1].start, e.start),
    }));
});

function eventIcon(event) {
  const calendarConfig = props.calendars
    .find((c) => c.entity === event.entity_id);

  if (calendarConfig?.icon) {
    return calendarConfig.icon;
  }

  return props.icon || card.icon;
}

function showDescription(event) {
  const calendarConfig = props.calendars
    .find((c) => c.entity === event.entity_id);
  if (!event.description || calendarConfig?.showDescription === false) {
    return false;
  }
  return true;
}

function showCalendarName(event) {
  const calendarConfig = props.calendars
    .find((c) => c.entity === event.entity_id);
  if (!event.calendar_name || calendarConfig?.showCalendarName === false) {
    return false;
  }
  return true;
}
</script>

<template>
  <BaseCard v-bind="card">
    <ul class="grid grid-cols-[auto_1fr] gap-x-2">
      <li
        v-for="(event, index) in sortedEvents"
        :key="index"
        :class="['grid grid-cols-subgrid col-span-2', index === 0 ? '' : event.showDate ? 'mt-2.5' : 'mt-1']"
      >
        <div class="text-sm leading-6 font-bold whitespace-nowrap">
          <span
            v-if="event.showDate"
            :class="{ 'today -ml-1.5 px-1.5 py-0.5 rounded': isToday(event.start) }"
          >
            {{ eventDate(event) }}
          </span>
        </div>

        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-baseline gap-2">
            <span
              v-if="eventIcon(event)"
              :class="['mdi', `mdi-${eventIcon(event)}`, 'text-light']"
            />
            <span class="text-base leading-6 font-medium line-clamp-2">
              {{ event.summary }}
            </span>
          </div>
          <span
            v-if="eventTime(event) || showCalendarName(event)"
            class="pl-6 text-sm font-medium text-light line-clamp-1 tabular-nums"
          >
            {{
              [eventTime(event), showCalendarName(event) ? event.calendar_name : null]
                .filter(Boolean)
                .join(' · ')
            }}
          </span>
          <p
            v-if="showDescription(event)"
            class="pl-6 text-sm text-light line-clamp-2"
          >
            {{ event.description }}
          </p>
        </div>
      </li>
    </ul>
  </BaseCard>
</template>

<style scoped>
.today {
  background: var(--color-dark-rgb);
  color: white;
}
</style>
