<template>
  <div class="bg-white border-b border-gray-200 p-4">

    <!-- Tabs -->
    <div class="flex gap-2 mb-4">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        @click="activeTab = tab.key"
        class="text-xs px-3 py-1.5 rounded-md border transition-colors"
        :class="activeTab === tab.key
          ? 'bg-slate-800 text-blue-300 border-blue-500'
          : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Chart -->
    <Line v-if="activeTab !== 'baseline_vs_actual'" :data="chartData" :options="chartOptions" class="max-h-40" />
    <Line v-else :data="baselineVsActualData" :options="baselineVsActualOptions" class="max-h-40" />

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line } from 'vue-chartjs'
import { useResultsStore } from '../stores/resultsStore'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const store = useResultsStore()

const tabs = [
  { key: 'avg_delta', label: 'Avg delta over time' },
  { key: 'baseline_vs_actual', label: 'Baseline vs actual' },
  { key: 'revenue_trend', label: 'Revenue trend' },
]

const activeTab = ref('avg_delta')

const sortedDates = computed(() => {
  return [...new Set(store.results.map(r => r.date))].sort()
})

const byDate = computed(() => {
  const map: Record<string, {
    deltaTotal: number
    deltaCount: number
    actualTotal: number
    baselineTotal: number
    count: number
  }> = {}

  for (const row of store.results) {
    if (!map[row.date]) {
      map[row.date] = { deltaTotal: 0, deltaCount: 0, actualTotal: 0, baselineTotal: 0, count: 0 }
    }
    map[row.date].deltaTotal += row.delta ?? 0
    map[row.date].deltaCount += 1
    map[row.date].actualTotal += row.observed_revenue ?? 0
    map[row.date].baselineTotal += row.baseline_revenue ?? 0
    map[row.date].count += 1
  }

  return map
})

const chartData = computed(() => {
  const dates = sortedDates.value
  const isRevenue = activeTab.value === 'revenue_trend'

  return {
    labels: dates,
    datasets: [
      {
        label: isRevenue ? 'Actual revenue' : 'Avg delta',
        data: dates.map(d => {
          const entry = byDate.value[d]
          if (!entry) return 0
          return isRevenue
            ? parseFloat((entry.actualTotal / entry.count).toFixed(2))
            : parseFloat((entry.deltaTotal / entry.deltaCount).toFixed(2))
        }),
        borderColor: isRevenue ? '#10b981' : '#3b82f6',
        backgroundColor: isRevenue ? 'rgba(16,185,129,0.08)' : 'rgba(59,130,246,0.08)',
        borderWidth: 2,
        pointRadius: 2,
        pointHoverRadius: 4,
        fill: true,
        tension: 0.3,
      },
    ],
  }
})

const baselineVsActualData = computed(() => {
  const dates = sortedDates.value
  return {
    labels: dates,
    datasets: [
      {
        label: 'Actual revenue',
        data: dates.map(d => {
          const entry = byDate.value[d]
          return entry ? parseFloat((entry.actualTotal / entry.count).toFixed(2)) : 0
        }),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.06)',
        borderWidth: 2,
        pointRadius: 2,
        pointHoverRadius: 4,
        fill: true,
        tension: 0.3,
      },
      {
        label: 'Baseline revenue',
        data: dates.map(d => {
          const entry = byDate.value[d]
          return entry ? parseFloat((entry.baselineTotal / entry.count).toFixed(2)) : 0
        }),
        borderColor: '#94a3b8',
        backgroundColor: 'rgba(148,163,184,0.04)',
        borderWidth: 1.5,
        borderDash: [4, 3],
        pointRadius: 2,
        pointHoverRadius: 4,
        fill: true,
        tension: 0.3,
      },
    ],
  }
})

const sharedScales = {
  y: {
    ticks: {
      callback: (val: any) => `$${Number(val).toLocaleString()}`,
      font: { size: 10 },
    },
    grid: { color: '#f3f4f6' },
  },
  x: {
    grid: { display: false },
    ticks: { maxTicksLimit: 8, maxRotation: 0, font: { size: 10 } },
  },
}

const chartOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx: any) => {
          const val = ctx.parsed.y
          const sign = val >= 0 ? '+' : ''
          return ` ${ctx.dataset.label}: ${sign}$${Number(val).toLocaleString()}`
        },
      },
    },
  },
  scales: sharedScales,
}

const baselineVsActualOptions = {
  responsive: true,
  plugins: {
    legend: {
      display: true,
      labels: { font: { size: 11 }, boxWidth: 12 },
    },
    tooltip: {
      callbacks: {
        label: (ctx: any) => {
          const val = ctx.parsed.y
          return ` ${ctx.dataset.label}: $${Number(val).toLocaleString()}`
        },
      },
    },
  },
  scales: sharedScales,
}
</script>