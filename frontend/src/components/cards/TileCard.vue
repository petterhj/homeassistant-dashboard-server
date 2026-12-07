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
});

const card = useCard(props);
const entity = await getEntity(props.entity);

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
        { 'callout px-3 py-2.5 rounded-xl border-2 border-dark': variant === 'callout' },
      ]"
    >
      <div
        :class="[
          'flex shrink-0 items-center justify-center rounded-full w-10 h-10',
          variant === 'callout' ? 'icon-solid' : 'bg-lightest',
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
 * Same grey as the area fill in the line chart (dark at 20% opacity on white).
 * The Inkplate has 8 grey levels, each 32 values wide, so anything at 224 or
 * above turns white on the panel.
 */
.callout {
  background: rgb(204 204 204);
}
.icon-solid {
  background: var(--color-dark-rgb);
  color: white;
}
</style>
