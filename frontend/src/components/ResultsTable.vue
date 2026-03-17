<template>
  <div ref="tableRef" class="bg-white rounded-xl shadow-sm border border-gray-200">

    <!-- Table -->
    <div v-if="store.results.length" class="overflow-x-auto">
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
              <UncertaintyBadge :uncertain="isUncertain(row)" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="store.results.length" class="flex items-center justify-between px-4 py-3 border-t border-gray-200">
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

    <ResultModal :row="selectedRow" @close="selectedRow = null" />

  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useResultsStore } from '../stores/resultsStore'
import { useFormatting } from '../composables/useFormatting'
import ResultModal from './ResultModal.vue'
import UncertaintyBadge from './UncertaintyBadge.vue'
import type { StoreResult } from '../types'

const store = useResultsStore()
const { formatCurrency, formatDelta, deltaClass, isUncertain } = useFormatting()

const selectedRow = ref<StoreResult | null>(null)
const tableRef = ref<HTMLElement | null>(null)

const totalPages = computed(() => Math.ceil(store.total / store.pageSize))
const rangeStart = computed(() => (store.page - 1) * store.pageSize + 1)
const rangeEnd = computed(() => Math.min(store.page * store.pageSize, store.total))

const changePage = (newPage: number): void => {
  store.setPage(newPage)
  tableRef.value?.scrollIntoView()
}
</script>