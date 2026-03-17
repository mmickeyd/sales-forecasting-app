<template>
  <span
    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
    :class="uncertain
      ? 'bg-yellow-100 text-yellow-800'
      : 'bg-green-100 text-green-800'"
  >
    {{ uncertain ? 'Uncertain' : 'Confident' }}
  </span>
</template>

<script setup lang="ts">
defineProps<{
  uncertain: boolean
}>()
</script>