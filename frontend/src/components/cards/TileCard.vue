<script setup>
import { computed } from 'vue';
import { useHomeAssistant } from '@/stores/homeassistant';
import { useCard } from '@/composables/card';
import { BASE_CARD_PROPS } from '@/util/card';
import BaseCard from '@/components/generic/BaseCard.vue';

const { getEntity } = useHomeAssistant();

const props = defineProps({
  ...BASE_CARD_PROPS,
  entity: {
    type: String,
    required: true,
  },
  title: {
    type: [String, Boolean],
    required: false,
    default: null,
  },
  icon: {
    type: String,
    required: false,
    default: 'lightning-bolt',
  },
  // `callout`: outlined box with a solid icon, to make the tile stand out
  variant: {
    type: String,
    required: false,
    default: 'plain',
    validator: (value) => ['plain', 'callout'].includes(value),
  },
  // State(s) meaning "nothing to report" (e.g. no precipitation), shown
  // less prominent: a callout then loses its fill and solid icon, and gets a
  // lighter border
  inactiveState: {
    type: [String, Array],
    required: false,
    default: null,
  },
});

const card = useCard(props);
const entity = await getEntity(props.entity);

const isInactive = computed(() => {
  if (props.inactiveState == null) {
    return false;
  }
  return [].concat(props.inactiveState).includes(entity.state);
});

const tileTitle = computed(() => {
  if (props.title === false) {
    return null;
  }

  if (props.title && props.title !== true) {
    return props.title;
  } else if (entity?.attributes?.friendly_name) {
    return entity.attributes.friendly_name;
  } else {
    return entity.id;
  }
});
</script>

<template>
  <BaseCard v-bind="card">
    <div
      :class="[
        'flex items-center gap-3',
        variant === 'callout' && [
          'px-3 py-2.5 rounded-xl border-2',
          isInactive ? 'border-lightest' : 'callout border-dark',
        ],
      ]"
    >
      <div
        :class="[
          'flex shrink-0 items-center justify-center rounded-full w-10 h-10',
          variant === 'callout' && !isInactive ? 'icon-solid' : 'bg-lightest',
        ]"
      >
        <span class="mdi text-2xl" :class="`mdi-${icon}`" />
      </div>

      <div class="flex flex-col flex-1 min-w-0">
        <div v-if="tileTitle" class="text-lg leading-5 font-semibold">
          {{ tileTitle }}
        </div>
        <span
          :class="[
            'leading-snug',
            variant === 'callout'
              ? 'text-base font-semibold'
              : ['font-medium text-light', title === false ? 'text-base' : 'text-sm'],
          ]"
        >
          {{ entity.state }}
        </span>
      </div>
    </div>
  </BaseCard>
</template>

<style scoped>
/*
 * The Inkplate has 8 grey levels, each 32 values wide, so anything at 224 or
 * above turns white on the panel.
 */
.callout {
  background: #b8b8b8;
}
.icon-solid {
  background: var(--color-dark-rgb);
  color: white;
}
</style>
