<template>
  <div class="flex min-h-screen bg-gray-50 text-gray-800">

    <Sidebar />

    <div class="flex flex-col flex-1 overflow-hidden">

      <!-- Header -->
      <header class="bg-slate-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 class="text-white text-lg font-medium">Daily Store Performance</h1>
          <p class="text-slate-400 text-xs mt-0.5">Revenue · Delta · Confidence</p>
        </div>
        <div v-if="resultsStore.summary" class="flex items-center gap-6">
          <StatCard
            label="Total rows"
            :value="resultsStore.summary.total.toLocaleString()"
            value-class="text-white"
          />
          <StatCard
            label="Avg delta"
            :value="formatDelta(resultsStore.summary.delta.avg)"
            :value-class="(resultsStore.summary.delta.avg ?? 0) >= 0 ? 'text-green-400' : 'text-red-400'"
          />
          <StatCard
            label="Uncertain rate"
            :value="`${((resultsStore.summary.uncertain_rate ?? 0) * 100).toFixed(1)}%`"
            value-class="text-white"
          />
          
            <a href="http://localhost:8000/docs"
            target="_blank"
            class="text-slate-400 hover:text-blue-400 text-xs transition-colors"
          >
            API Docs ↗
          </a>
        </div>
      </header>

      <!-- Main content -->
      <div class="flex flex-col flex-1 overflow-hidden relative">

        <!-- State overlay -->
        <div
          v-if="resultsStore.loading || resultsStore.error || !resultsStore.results.length"
          class="absolute inset-0 z-10 bg-gray-50/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4"
        >
          <!-- Loading -->
          <template v-if="resultsStore.loading">
            <div class="flex gap-1.5 items-end h-8">
              <div
                v-for="i in 9"
                :key="i"
                class="w-1 bg-blue-400 rounded-full"
                :style="`
                  height: ${10 + Math.abs(Math.sin(i)) * 22}px;
                  animation: barPulse 1s ease-in-out infinite;
                  animation-delay: ${i * 0.1}s;
                `"
              ></div>
            </div>
            <p class="text-slate-400 text-xs tracking-widest uppercase">Loading</p>
          </template>

          <!-- Error -->
          <template v-else-if="resultsStore.error">
            <p class="text-red-400 text-sm font-medium">Something went wrong</p>
            <p class="text-slate-400 text-xs">{{ resultsStore.error }}</p>
          </template>

          <!-- Empty -->
          <template v-else>
            <p class="text-slate-400 text-sm">No results found</p>
            <p class="text-slate-500 text-xs">Try adjusting your filters</p>
          </template>
        </div>

        <!-- Chart -->
        <RevenueChart />

        <!-- Table -->
        <div class="flex-1 overflow-auto p-4">
          <ResultsTable />
        </div>

      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import Sidebar from './components/Sidebar.vue'
import RevenueChart from './components/RevenueChart.vue'
import ResultsTable from './components/ResultsTable.vue'
import StatCard from './components/StatCard.vue'
import { useResultsStore } from './stores/resultsStore'
import { useFormatting } from './composables/useFormatting'

const resultsStore = useResultsStore()
const { formatDelta } = useFormatting()
</script>

<style>
@keyframes barPulse {
  0%, 100% { transform: scaleY(0.4); opacity: 0.5; }
  50% { transform: scaleY(1); opacity: 1; }
}
</style>