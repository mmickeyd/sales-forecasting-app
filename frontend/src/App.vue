<template>
  <div class="min-h-screen bg-gray-50 text-gray-800">
    <div class="max-w-7xl mx-auto px-6 py-8">
      <header class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Revenue Explorer</h1>
        <p class="text-gray-500 mt-1">Daily store performance dashboard</p>
      </header>
      <main>
        <FilterBar />
        <RevenueChart />
        <SortBar />
        <ResultsTable />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import FilterBar from './components/FilterBar.vue'
import RevenueChart from './components/RevenueChart.vue'
import SortBar from './components/SortBar.vue'
import ResultsTable from './components/ResultsTable.vue'
</script>