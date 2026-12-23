<script setup>
import { computed } from 'vue';
import { formatDistance, parseISO } from 'date-fns';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useHomeAssistant } from '@/stores/homeassistant';
import { useCard } from '@/composables/card';
import { BASE_CARD_PROPS } from '@/util/card';
import BaseCard from '@/components/generic/BaseCard.vue';

const { query } = useRoute();
const { t } = useI18n();
const { getEntities } = useHomeAssistant();

const props = defineProps({
  ...BASE_CARD_PROPS,
  entities: {
    type: Array,
    required: true,
  },
  display: {
    type: String,
    required: false,
    default: 'list',
    validator: (val) => ['list', 'grid', 'grouped'].includes(val),
  },
  columns: {
    type: Number,
    required: false,
    default: 2,
  },
  groups: {
    type: Array,
    required: false,
    default: () => [],
  },
});

const card = useCard(props);

const entitiesConfig = computed(() => {
  return props.entities.map((entityConfig) => {
    if (typeof entityConfig === 'string') {
      return {
        entity: entityConfig,
      };
    } else if (typeof entityConfig === 'object') {
      return entityConfig;
    }
  });
});

const states = await getEntities(
  // Return list of entity ids to fetch state for.
  entitiesConfig.value
    .map((e) => e.entity)
    .concat(
      // Include any entities when used as source for `secondaryInfo`.
      props.entities
        .map((entityConfig) => entityConfig.secondaryInfo)
        .filter((source) => source && source.startsWith('sensor.'))
    )
    // Filter any duplicate entities.
    .filter((value, index, array) => array.indexOf(value) === index)
);

const getIcon = (entityConfig) => {
  // By default, all devices will be visible and have a default icon
  // determined by their domain. The `device_class` attribute defines
  // what icon will be displayed by the frontend, not an `icon` attribute
  // (unnless customized). If no `device_class` is defined, the entity
  // domain is used.
  // https://www.home-assistant.io/docs/configuration/customizing-devices/
  if (entityConfig.icon) {
    return 'mdi-' + entityConfig.icon;
  }
  const stateData = states[entityConfig.entity];
  const icon = stateData?.attributes?.icon;
  if (icon) {
    return icon.replace(':', '-');
  }
  return 'mdi-lightning-bolt';
};

const getName = (entityConfig) => {
  if (Object.prototype.hasOwnProperty.call(entityConfig, 'name')) {
    return entityConfig.name;
  }
  const stateData = states[entityConfig.entity];
  const friendlyName = stateData?.attributes?.friendly_name;
  return friendlyName;
};

const getSecondaryInfo = (entityConfig) => {
  // https://www.home-assistant.io/dashboards/entities/#secondary_info
  const stateData = states[entityConfig.entity];

  if (entityConfig.secondaryInfo) {
    if (entityConfig.secondaryInfo.startsWith('attribute.')) {
      const attribute = entityConfig.secondaryInfo.replace('attribute.', '');
      if (stateData?.attributes[attribute]) {
        return stateData.attributes[attribute];
      } else {
        return '?';
      }
    } else if (entityConfig.secondaryInfo.startsWith('sensor.')) {
      const stateData = states[entityConfig.secondaryInfo];
      const state = stateData.state;
      const unitOfMeasurement = stateData?.attributes?.unit_of_measurement;
      return unitOfMeasurement ? `${state} ${unitOfMeasurement}` : state;
    }
  }

  switch (entityConfig.secondaryInfo) {
    case 'last-changed':
      return `${formatDistance(new Date(), parseISO(stateData.lastChanged))} ${t(
        'datetime.ago'
      )}`;
    case 'last-updated':
      return `${formatDistance(new Date(), parseISO(stateData.lastUpdated))} ${t(
        'datetime.ago'
      )}`;
    default:
      return '';
  }
};

// Value and unit apart, so the unit can be set smaller than the value
const getValue = (entityConfig) => {
  const stateData = states[entityConfig.entity];

  if (entityConfig.attribute && stateData?.attributes) {
    const attrValue = stateData?.attributes[entityConfig.attribute];
    return {
      value: attrValue ?? '?',
      unit: attrValue != null ? entityConfig.unit : null,
    };
  }

  const stateClass = stateData?.attributes?.state_class;

  let state = stateData.state;

  if ((entityConfig.precision >= 0 || stateClass) && !isNaN(parseFloat(state))) {
    // `state_class`: Type of state. If not `None`,
    // the sensor is assumed to be numerical.
    // https://developers.home-assistant.io/docs/core/entity/sensor/#properties
    const precision = entityConfig.precision || 0;
    state = parseFloat(state).toFixed(precision);
  } else if (isNaN(state)) {
    state = state.replace('_', ' ');
    state = state.charAt(0).toUpperCase() + state.slice(1);
  }

  return {
    value: state,
    unit: entityConfig.unit || stateData?.attributes?.unit_of_measurement,
  };
};

const presentEntities = computed(() =>
  entitiesConfig.value.filter((entityConfig) => entityConfig.entity in states)
);

const getGroupEntities = (groupConfig) => {
  return presentEntities.value.filter((entity) => entity.group === groupConfig.id);
};

// Grouped display: one column per name (e.g. a room), one row per group
const groupColumns = computed(() => {
  const names = props.groups
    .flatMap((groupConfig) => getGroupEntities(groupConfig))
    .map((entityConfig) => getName(entityConfig));
  return [...new Set(names)];
});

const getGroupCell = (groupConfig, name) => {
  return getGroupEntities(groupConfig)
    .find((entityConfig) => getName(entityConfig) === name);
};

// The first group is shown large (e.g. temperature), the others below it
const primaryGroup = computed(() => props.groups[0]);
const secondaryGroups = computed(() => props.groups.slice(1));

const isHighlighted = (groupConfig, entityConfig) => {
  const threshold = groupConfig.highlightAbove;
  const value = parseFloat(getValue(entityConfig).value);
  return threshold != null && !isNaN(value) && value > threshold;
};
</script>

<template>
  <BaseCard v-bind="card">
    <template v-if="display === 'list'">
      <div class="flex flex-col gap-2">
        <div
          v-for="(entityConfig, index) in presentEntities"
          :key="`${entityConfig.entity}_${index}`"
          class="flex gap-3 items-center"
        >
          <span class="mdi text-light text-xl leading-6" :class="getIcon(entityConfig)" />
          <span class="flex flex-col">
            <span class="text-base leading-6 font-medium">
              {{ getName(entityConfig) }}
            </span>
            <span v-if="getSecondaryInfo(entityConfig)" class="text-sm text-light">
              {{ getSecondaryInfo(entityConfig) }}
            </span>
          </span>
          <span class="grow text-right tabular-nums whitespace-nowrap">
            <span class="text-lg font-bold">{{ getValue(entityConfig).value }}</span>
            <span
              v-if="getValue(entityConfig).unit"
              class="ml-1 text-sm font-medium text-light"
            >{{ getValue(entityConfig).unit }}</span>
          </span>
        </div>
      </div>
    </template>

    <template v-else-if="display === 'grid'">
      <div :class="['grid', `grid-cols-${columns}`, 'gap-x-4 gap-y-3']">
        <div
          v-for="(entityConfig, index) in presentEntities"
          :key="`${entityConfig.entity}_${index}`"
          :style="[query?.debug === 'true' ? { background: '#CCC' } : null]"
        >
          <div class="text-sm font-medium text-light">
            {{ getName(entityConfig) }}
          </div>
          <div class="tabular-nums whitespace-nowrap">
            <span class="text-3xl font-bold tracking-tight">
              {{ getValue(entityConfig).value }}
            </span>
            <span
              v-if="getValue(entityConfig).unit"
              class="ml-1 text-base font-medium text-light"
            >{{ getValue(entityConfig).unit }}</span>
          </div>
          <div v-if="getSecondaryInfo(entityConfig)" class="text-sm text-light">
            {{ getSecondaryInfo(entityConfig) }}
          </div>
        </div>
      </div>
    </template>

    <template v-else-if="display === 'grouped' && groups.length">
      <div
        class="grid tabular-nums"
        :style="{ gridTemplateColumns: `repeat(${groupColumns.length}, minmax(0, 1fr))` }"
      >
        <div
          v-for="(name, columnIndex) in groupColumns"
          :key="name"
          :class="[
            'flex flex-col',
            columnIndex === 0 ? 'pr-3' : 'px-3 border-l-2 border-lightest',
          ]"
        >
          <span class="text-sm font-semibold text-light truncate">
            {{ name }}
          </span>

          <!-- Primary value -->
          <div class="h-11 whitespace-nowrap">
            <template v-if="getGroupCell(primaryGroup, name)">
              <span class="text-4xl font-bold tracking-tight">
                {{ getValue(getGroupCell(primaryGroup, name)).value }}
              </span>
              <span
                v-if="getValue(getGroupCell(primaryGroup, name)).unit === '°C'"
                class="text-3xl font-bold"
              >°</span>
              <span
                v-else-if="getValue(getGroupCell(primaryGroup, name)).unit"
                class="ml-0.5 text-base font-medium text-light"
              >{{ getValue(getGroupCell(primaryGroup, name)).unit }}</span>
            </template>
          </div>

          <!-- Secondary values, one row per group, aligned across rooms -->
          <div
            v-for="groupConfig in secondaryGroups"
            :key="groupConfig.id"
            class="h-7 flex items-center gap-1 whitespace-nowrap"
          >
            <template v-if="getGroupCell(groupConfig, name)">
              <span
                v-if="groupConfig.icon"
                class="mdi text-lg leading-6 text-light"
                :class="`mdi-${groupConfig.icon}`"
              />
              <!-- Columns are narrow: the badge is set smaller to fit by the icon -->
              <span
                :class="[
                  'leading-6',
                  isHighlighted(groupConfig, getGroupCell(groupConfig, name))
                    ? 'highlight -ml-0.5 px-1 rounded text-sm font-bold'
                    : 'text-base font-semibold',
                ]"
              >
                {{ getValue(getGroupCell(groupConfig, name)).value }}
                <span v-if="!groupConfig.hideUnit" class="text-xs font-medium">
                  {{ getValue(getGroupCell(groupConfig, name)).unit }}
                </span>
              </span>
            </template>
          </div>
        </div>
      </div>
    </template>
  </BaseCard>
</template>

<style scoped>
.highlight {
  background: var(--color-dark-rgb);
  color: white;
}
</style>
