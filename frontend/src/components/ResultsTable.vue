<template>
  <div ref="tableRef" class="bg-white rounded-xl shadow-sm border border-gray-200">
    
    <!-- Loading -->
    <div v-if="store.loading" class="flex items-center justify-center py-24 text-gray-400">
    </div>

    <!-- Error -->
    <div v-else-if="store.error" class="flex items-center justify-center py-24 text-red-500">
      <span class="text-sm">{{ store.error }}</span>
    </div>

    <!-- Empty -->
    <div v-else-if="store.results.length === 0" class="flex items-center justify-center py-24 text-gray-400">
      <span class="text-sm">No results found for the current filters.</span>
    </div>

    <!-- Table -->
    <div v-else>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
              <th class="px-4 py-3">Store</th>
              <th class="px-4 py-3">Region</th>
              <th class="px-4 py-3">Date</th>
              <th class="px-4 py-3">Baseline</th>
              <th class="px-4 py-3">Actual</th>
              <th class="px-4 py-3">Delta</th>
              <th class="px-4 py-3">CI Range</th>
              <th class="px-4 py-3">Transactions</th>
              <th class="px-4 py-3">Confidence</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in store.results"
              :key="`${row.store_id}-${row.date}`"
                @click="selectedRow = row"
              class="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
              :class="{ 'bg-yellow-50': isUncertain(row) }"
            >
              <td class="px-4 py-3 font-medium text-gray-900">{{ row.store_id }}</td>
              <td class="px-4 py-3 text-gray-600">{{ row.region }}</td>
              <td class="px-4 py-3 text-gray-600">{{ row.date }}</td>
              <td class="px-4 py-3 text-gray-600">{{ formatCurrency(row.baseline_revenue) }}</td>
              <td class="px-4 py-3 text-gray-600">{{ formatCurrency(row.observed_revenue) }}</td>
              <td class="px-4 py-3 font-medium" :class="deltaClass(row.delta)">
                {{ formatDelta(row.delta) }}
              </td>
              <td class="px-4 py-3 text-gray-500 text-xs">
                {{ formatCurrency(row.ci_lower) }} → {{ formatCurrency(row.ci_upper) }}
              </td>
              <td class="px-4 py-3 text-gray-600">{{ row.transactions?.toLocaleString() ?? '—' }}</td>
              <td class="px-4 py-3">
                <span
                  v-if="isUncertain(row)"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"
                >
                  Uncertain
                </span>
                <span
                  v-else
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
                >
                  Confident
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between px-4 py-3 border-t border-gray-200">
        <p class="text-sm text-gray-500">
          Showing {{ rangeStart }}–{{ rangeEnd }} of {{ store.total }} results
        </p>
        <div class="flex gap-2">
          <button
            @click="changePage(store.page - 1)"
            :disabled="store.page === 1"
            class="px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <span class="px-3 py-1.5 text-sm text-gray-700">
            Page {{ store.page }} of {{ totalPages }}
          </span>
          <button
            @click="changePage(store.page + 1)"
            :disabled="store.page >= totalPages"
            class="px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>

  </div>
  <ResultModal :row="selectedRow" @close="selectedRow = null" />
</template>

<script setup lang="ts">


import { computed, ref } from 'vue'
import { useResultsStore } from '../stores/resultsStore'
import ResultModal from './ResultModal.vue'
import type { StoreResult } from '../types'

const store = useResultsStore()
const selectedRow = ref<StoreResult | null>(null)
const tableRef = ref<HTMLElement | null>(null)

const totalPages = computed(() => Math.ceil(store.total / store.pageSize))
const rangeStart = computed(() => (store.page - 1) * store.pageSize + 1)
const rangeEnd = computed(() => Math.min(store.page * store.pageSize, store.total))

const isUncertain = (row: StoreResult): boolean => {
  if (row.ci_lower == null || row.ci_upper == null || row.baseline_revenue == null) return false
  return row.ci_lower < row.baseline_revenue && row.baseline_revenue < row.ci_upper
}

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

const changePage = (newPage: number) => {
  store.setPage(newPage)
  tableRef.value?.scrollIntoView()
}

</script>