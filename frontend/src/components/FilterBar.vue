<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      
      <!-- Region -->
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium text-gray-600">Region</label>
        <select
          v-model="localFilters.region"
          class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Regions</option>
          <option v-for="r in regions" :key="r" :value="r">{{ r }}</option>
        </select>
      </div>

      <!-- Store ID -->
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium text-gray-600">Store ID</label>
        <input
          v-model="localFilters.store_id"
          type="text"
          placeholder="e.g. store_01"
          class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <!-- Start Date -->
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium text-gray-600">Start Date</label>
        <input
          v-model="localFilters.start_date"
          type="date"
          class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <!-- End Date -->
      <div class="flex flex-col gap-1">
        <label class="text-sm font-medium text-gray-600">End Date</label>
        <input
          v-model="localFilters.end_date"
          type="date"
          class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <!-- Uncertain Only -->
<div class="flex flex-col justify-end gap-1">
  <label class="text-sm font-medium text-gray-600">Uncertain Only</label>
  <button
    @click="toggleUncertain"
    :class="filtersStore.uncertainOnly
      ? 'bg-yellow-400 text-white border-yellow-400'
      : 'bg-white text-gray-600 border-gray-300'"
    class="border rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:opacity-80 text-left"
  >
    {{ filtersStore.uncertainOnly ? '⚠ Uncertain Only' : 'Show All' }}
  </button>
</div>

    </div>

    <div class="flex gap-3 mt-5">
      <button
        @click="applyFilters"
        class="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors"
      >
        Apply Filters
      </button>
      <button
        @click="resetFilters"
        class="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-5 py-2 rounded-lg transition-colors"
      >
        Reset
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useFiltersStore } from '../stores/filtersStore'
import { useResultsStore } from '../stores/resultsStore'
import type { Filters } from '../types'

const filtersStore = useFiltersStore()
const resultsStore = useResultsStore()

const regions = ['West', 'East', 'North', 'South', 'Central']

const localFilters = ref<Filters>({ ...filtersStore.filters })

const applyFilters = () => {
  filtersStore.setFilters(localFilters.value)
  resultsStore.page = 1
  resultsStore.loadResults()
}

const resetFilters = () => {
  filtersStore.resetFilters()
  localFilters.value = { region: '', store_id: '', start_date: '', end_date: '' }
  resultsStore.page = 1
  resultsStore.loadResults()
}

const toggleUncertain = () => {
  filtersStore.uncertainOnly = !filtersStore.uncertainOnly
}

onMounted(() => {
  resultsStore.loadResults()
})
</script>