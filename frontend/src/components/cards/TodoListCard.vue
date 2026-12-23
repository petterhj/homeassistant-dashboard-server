<script setup>
import MarkdownIt from 'markdown-it';
import { useI18n } from 'vue-i18n';
import { useHomeAssistant } from '@/stores/homeassistant';
import { useCard } from '@/composables/card';
import { BASE_CARD_PROPS } from '@/util/card';
import BaseCard from '@/components/generic/BaseCard.vue';

const { t } = useI18n();
const { getEntity, getServiceResponse } = useHomeAssistant();

const props = defineProps({
  ...BASE_CARD_PROPS,
  entity: {
    type: String,
    required: true,
  },
  emptyMessage: {
    type: Boolean,
    required: false,
    default: true,
  },
});

const card = useCard(props, {
  title: t('todo.todo'),
  icon: 'format-list-checks',
});

const entity = await getEntity(props.entity);
const friendlyName = entity?.attributes?.friendly_name;
if (!props.title && friendlyName) {
  card.title = friendlyName;
}

const markdown = new MarkdownIt();
const todos = await getServiceResponse('todo', 'get_items', props.entity, {
  status: ['needs_action'],
});

function renderItem(itemSummary) {
  return markdown.render(itemSummary);
}
</script>

<template>
  <BaseCard v-bind="card">
    <ul v-if="todos?.items?.length" class="flex flex-col gap-1">
      <li
        v-for="({ summary }, index) in todos?.items"
        :key="index"
        class="flex gap-2 items-start"
      >
        <span class="mdi mdi-checkbox-blank-outline text-lg leading-6 text-light" />
        <!-- eslint-disable-next-line vue/no-v-html -->
        <span class="text-base leading-6 font-medium" v-html="renderItem(summary)" />
      </li>
    </ul>
    <p v-else-if="emptyMessage" class="text-sm font-medium text-light">
      {{ t('todo.empty') }}
    </p>
  </BaseCard>
</template>
