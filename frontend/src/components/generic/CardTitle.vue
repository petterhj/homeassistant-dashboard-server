<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
    required: false,
    default: null,
  },
});
</script>

<template>
  <header
    v-if="title"
    class="flex items-center gap-2 pb-1 mb-3 border-b-2 border-dark"
  >
    <span v-if="icon" class="mdi text-lg leading-6" :class="['mdi-' + icon]" />
    <h1 class="text-sm leading-6 font-bold uppercase tracking-wider">
      {{ title }}
    </h1>
  </header>
</template>
