<template>
  <div class="text-right">
    <p class="text-slate-400 text-xs">{{ label }}</p>
    <p class="text-sm font-medium" :class="valueClass">{{ value }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  value: string
  valueClass?: string
}>()
</script>