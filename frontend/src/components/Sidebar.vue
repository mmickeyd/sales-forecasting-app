<template>
  <aside class="w-56 bg-slate-900 flex flex-col gap-6 p-4 h-screen overflow-y-auto flex-shrink-0 sticky top-0">

    <!-- Brand -->
    <div class="text-blue-400 text-base font-medium pb-4 border-b border-slate-800">
      Revenue Explorer
    </div>

    <!-- Filters -->
    <div class="flex flex-col gap-3">
      <p class="text-slate-500 text-xs uppercase tracking-widest">Filters</p>

      <div class="flex flex-col gap-1">
        <label class="text-slate-400 text-xs">Store ID</label>
        <input
          v-model="localFilters.store_id"
          type="text"
          placeholder="e.g. store_01"
          class="bg-slate-800 border border-slate-700 rounded-md px-2 py-1.5 text-slate-300 text-xs placeholder-slate-600 outline-none focus:border-blue-500"
        />
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-slate-400 text-xs">Region</label>
        <select
          v-model="localFilters.region"
          class="bg-slate-800 border border-slate-700 rounded-md px-2 py-1.5 text-slate-300 text-xs outline-none focus:border-blue-500"
        >
          <option value="">All regions</option>
          <option v-for="r in regions" :key="r" :value="r">{{ r }}</option>
        </select>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-slate-400 text-xs">Start date</label>
        <input
          :key="`start-${resetKey}`"
          v-model="localFilters.start_date"
          type="date"
          class="bg-slate-800 border border-slate-700 rounded-md px-2 py-1.5 text-slate-300 text-xs outline-none focus:border-blue-500"
        />
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-slate-400 text-xs">End date</label>
        <input
          :key="`end-${resetKey}`"
          v-model="localFilters.end_date"
          type="date"
          class="bg-slate-800 border border-slate-700 rounded-md px-2 py-1.5 text-slate-300 text-xs outline-none focus:border-blue-500"
        />
      </div>

      <button
        @click="clearFilters"
        :disabled="!hasActiveFiltersOnly"
        class="text-slate-500 border border-slate-800 rounded-md py-1 text-xs transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none hover:enabled:border-slate-700 hover:enabled:text-red-400 hover:enabled:bg-slate-800"
      >
        Clear filters
      </button>
    </div>

    <!-- Sort -->
    <div class="flex flex-col gap-2">
      <p class="text-slate-500 text-xs uppercase tracking-widest">Sort by</p>

      <div
        v-for="field in sortFields"
        :key="field.value"
        @click="handleSortClick(field.value as SortField)"
        class="flex items-center justify-between bg-slate-800 rounded-md px-2 py-1.5 cursor-pointer border transition-colors"
        :class="resultsStore.sortBy === field.value
          ? 'border-blue-500'
          : 'border-transparent hover:border-slate-700'"
      >
        <span
          class="text-xs"
          :class="resultsStore.sortBy === field.value ? 'text-blue-300' : 'text-slate-400'"
        >
          {{ field.label }}
        </span>
        <span class="flex gap-0.5">
          <span
            class="text-xs transition-colors"
            :class="[
              resultsStore.sortBy === field.value && resultsStore.sortOrder === 'asc'
                ? 'text-blue-400'
                : resultsStore.sortBy === field.value && resultsStore.sortOrder === 'desc'
                  ? 'text-slate-800'
                  : 'text-slate-600'
            ]"
          >↑</span>
          <span
            class="text-xs transition-colors"
            :class="[
              resultsStore.sortBy === field.value && resultsStore.sortOrder === 'desc'
                ? 'text-blue-400'
                : resultsStore.sortBy === field.value && resultsStore.sortOrder === 'asc'
                  ? 'text-slate-800'
                  : 'text-slate-600'
            ]"
          >↓</span>
        </span>
      </div>

      <button
        @click="clearSort"
        :disabled="!resultsStore.sortBy"
        class="text-slate-500 border border-slate-800 rounded-md py-1 text-xs transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none hover:enabled:border-slate-700 hover:enabled:text-red-400 hover:enabled:bg-slate-800"
      >
        Clear sort
      </button>
    </div>

    <!-- Display -->
    <div class="flex flex-col gap-2">
      <p class="text-slate-500 text-xs uppercase tracking-widest">Display</p>
      <div class="flex items-center justify-between">
        <span class="text-slate-400 text-xs">Uncertain only</span>
        <button
          @click="filtersStore.uncertainOnly = !filtersStore.uncertainOnly"
          class="w-8 h-5 rounded-full border transition-colors relative"
          :class="filtersStore.uncertainOnly
            ? 'bg-blue-700 border-blue-500'
            : 'bg-slate-800 border-slate-700'"
        >
          <span
            class="absolute top-0.5 w-3 h-3 rounded-full transition-all"
            :class="filtersStore.uncertainOnly
              ? 'left-4 bg-white'
              : 'left-0.5 bg-slate-500'"
          />
        </button>
      </div>
    </div>

    <!-- Clear all -->
    <div class="mt-auto">
      <button
        @click="resetAll"
        :disabled="!hasActiveFilters"
        class="w-full text-slate-500 border border-slate-800 rounded-md py-1 text-xs transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none hover:enabled:border-slate-700 hover:enabled:text-red-400 hover:enabled:bg-slate-800"
      >
        Clear all
      </button>
    </div>

  </aside>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { useFiltersStore } from '../stores/filtersStore'
import { useResultsStore } from '../stores/resultsStore'
import type { Filters, SortField } from '../types'

const filtersStore = useFiltersStore()
const resultsStore = useResultsStore()

const regions = ['West', 'East', 'North', 'South', 'Central']

const sortFields = [
  { label: 'Delta', value: 'delta' },
  { label: 'Transactions', value: 'transactions' },
  { label: 'Date', value: 'date' },
  { label: 'Actual revenue', value: 'observed_revenue' },
  { label: 'Baseline revenue', value: 'baseline_revenue' },
  { label: 'Region', value: 'region' },
  { label: 'Store', value: 'store_id' },
]

const localFilters = ref<Filters>({
  region: '',
  store_id: '',
  start_date: '',
  end_date: '',
})

const resetKey = ref(0)
const STORE_ID_PATTERN = /^store_\d{2}$/

const hasActiveFiltersOnly = computed(() =>
  filtersStore.filters.region !== '' ||
  filtersStore.filters.store_id !== '' ||
  filtersStore.filters.start_date !== '' ||
  filtersStore.filters.end_date !== ''
)

const hasActiveFilters = computed(() =>
  hasActiveFiltersOnly.value ||
  resultsStore.sortBy !== null ||
  filtersStore.uncertainOnly
)

const triggerLoad = (): void => {
  filtersStore.setFilters(localFilters.value)
  resultsStore.page = 1
  resultsStore.loadResults()
}

watch(() => localFilters.value.region, triggerLoad)
watch(() => localFilters.value.start_date, triggerLoad)
watch(() => localFilters.value.end_date, triggerLoad)

watch(() => localFilters.value.store_id, (val) => {
  if (val === '' || STORE_ID_PATTERN.test(val)) {
    triggerLoad()
  }
})

const handleSortClick = (field: SortField): void => {
  if (resultsStore.sortBy === field) {
    resultsStore.sortOrder = resultsStore.sortOrder === 'desc' ? 'asc' : 'desc'
    resultsStore.page = 1
    resultsStore.loadResults()
  } else {
    resultsStore.sortBy = field
    resultsStore.sortOrder = 'desc'
    resultsStore.page = 1
    resultsStore.loadResults()
  }
}

const clearSort = (): void => {
  resultsStore.sortBy = null
  resultsStore.sortOrder = 'desc'
  resultsStore.page = 1
  resultsStore.loadResults()
}

const clearFilters = (): void => {
  localFilters.value = { region: '', store_id: '', start_date: '', end_date: '' }
  filtersStore.resetFilters()
  resultsStore.page = 1
  resultsStore.loadResults()
  resetKey.value++
}

const resetAll = (): void => {
  localFilters.value = { region: '', store_id: '', start_date: '', end_date: '' }
  filtersStore.resetFilters()
  resultsStore.sortBy = null
  resultsStore.sortOrder = 'desc'
  resultsStore.page = 1
  resultsStore.loadResults()
  resetKey.value++
}

onMounted(() => {
  resultsStore.loadResults()
})
</script>