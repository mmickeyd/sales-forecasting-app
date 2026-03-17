<template>
  <Teleport to="body">
    <div
      v-if="row"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      @click.self="$emit('close')"
    >
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 p-6">

        <!-- Header -->
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-lg font-bold text-gray-900">{{ row.store_id }}</h2>
            <p class="text-sm text-gray-500">{{ row.region }} · {{ row.date }}</p>
          </div>
          <button
            @click="$emit('close')"
            class="text-gray-400 hover:text-red-500 text-xl font-medium transition-colors"
          >
            ✕
          </button>
        </div>

        <!-- Stats grid -->
        <div class="grid grid-cols-2 gap-4 mb-6">
          <div class="bg-gray-50 rounded-xl p-4">
            <p class="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Baseline Revenue</p>
            <p class="text-lg font-semibold text-gray-800">{{ formatCurrency(row.baseline_revenue) }}</p>
          </div>
          <div class="bg-gray-50 rounded-xl p-4">
            <p class="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Actual Revenue</p>
            <p class="text-lg font-semibold text-gray-800">{{ formatCurrency(row.observed_revenue) }}</p>
          </div>
          <div class="bg-gray-50 rounded-xl p-4">
            <p class="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Delta</p>
            <p class="text-lg font-semibold" :class="deltaClass(row.delta)">{{ formatDelta(row.delta) }}</p>
          </div>
          <div class="bg-gray-50 rounded-xl p-4">
            <p class="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Transactions</p>
            <p class="text-lg font-semibold text-gray-800">{{ row.transactions?.toLocaleString() ?? '—' }}</p>          
        </div>
        </div>

        <!-- Confidence interval -->
        <div class="bg-gray-50 rounded-xl p-4 mb-4">
          <p class="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Confidence Interval</p>
          <p class="text-sm font-medium text-gray-800">
            {{ formatCurrency(row.ci_lower) }} → {{ formatCurrency(row.ci_upper) }}
          </p>
        </div>

        <!-- Uncertainty banner -->
        <div
          v-if="uncertain"
          class="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4"
        >
          <p class="text-sm font-medium text-yellow-800">⚠ Uncertain Result</p>
          <p class="text-xs text-yellow-700 mt-1">
            The confidence interval crosses zero, meaning the observed delta may not be statistically meaningful.
          </p>
        </div>

        <!-- Notes -->
        <div v-if="row.notes" class="bg-gray-50 rounded-xl p-4 mb-6">
          <p class="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Notes</p>
          <p class="text-sm text-gray-700">{{ row.notes }}</p>
        </div>

        <!-- Close button -->
          <button
            @click="$emit('close')"
            class="w-full text-center bg-gray-100 hover:bg-red-50 hover:text-red-600 border-transparent text-gray-700 text-sm font-medium py-2.5 rounded-xl transition-colors"
          >
            Close
          </button>

      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import type { StoreResult } from '../types'
import { computed } from 'vue';

const props = defineProps<{
  row: StoreResult | null
}>()

defineEmits<{
  close: []
}>()

const uncertain = computed(() => {
  if (!props.row) return false
  const { ci_lower, ci_upper, baseline_revenue } = props.row
  if (ci_lower == null || ci_upper == null || baseline_revenue == null) return false
  return ci_lower < baseline_revenue && baseline_revenue < ci_upper
})

const formatCurrency = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

const formatDelta = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) return '—'
  const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Math.abs(value))
  return value >= 0 ? `+${formatted}` : `-${formatted}`
}

const deltaClass = (value: number): string => {
  if (value > 0) return 'text-green-600'
  if (value < 0) return 'text-red-600'
  return 'text-gray-500'
}
</script>