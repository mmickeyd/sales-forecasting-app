<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 px-6 py-4 mb-4 flex items-center gap-4">
    <span class="text-sm font-medium text-gray-600 shrink-0">Sort by</span>

    <select
  v-model="localSortBy"
  class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
>
  <option value="store_id">Store</option>
  <option value="region">Region</option>
  <option value="delta">Delta</option>
  <option value="transactions">Transactions</option>
  <option value="date">Date</option>
  <option value="baseline_revenue">Baseline Revenue</option>
  <option value="observed_revenue">Actual Revenue</option>
</select>

    <select
      v-model="localSortOrder"
      :disabled="!localSortBy"
      class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <option value="desc">Descending</option>
      <option value="asc">Ascending</option>
    </select>

    <button
      @click="applySort"
      :disabled="!localSortBy"
      class="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
    >
      Apply
    </button>

    <button
      @click="clearSort"
      class="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
    >
      Clear
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useResultsStore } from '../stores/resultsStore'
import type { SortField, SortOrder } from '../types'

const store = useResultsStore()

const localSortBy = ref<SortField | ''>('')
const localSortOrder = ref<SortOrder>('desc')

const applySort = (): void => {
  if (!localSortBy.value) return
  store.sortBy = localSortBy.value as SortField
  store.sortOrder = localSortOrder.value
  store.page = 1
  store.loadResults()
}

const clearSort = (): void => {
  localSortBy.value = ''
  localSortOrder.value = 'desc'
  store.sortBy = null
  store.sortOrder = 'desc'
  store.page = 1
  store.loadResults()
}
</script>