<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
    <h2 class="text-base font-semibold text-gray-700 mb-4">Average Delta Over Time</h2>

    <div v-if="store.loading" class="flex items-center justify-center h-48 text-gray-400 text-sm">
      Loading chart...
    </div>

    <div v-else-if="!chartData.labels.length" class="flex items-center justify-center h-48 text-gray-400 text-sm">
      No data to display.
    </div>

    <Line v-else :data="chartData" :options="chartOptions" class="max-h-64" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

const store = useResultsStore()

const chartData = computed(() => {
  const byDate: Record<string, { total: number; count: number }> = {}

  for (const row of store.results) {
    if (!byDate[row.date]) {
      byDate[row.date] = { total: 0, count: 0 }
    }
    byDate[row.date].total += row.delta
    byDate[row.date].count += 1
  }

  const sortedDates = Object.keys(byDate).sort()

  return {
    labels: sortedDates,
    datasets: [
      {
        label: 'Avg Delta',
        data: sortedDates.map(d => parseFloat((byDate[d].total / byDate[d].count).toFixed(2))),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.08)',
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        fill: true,
        tension: 0.3,
      },
    ],
  }
})

const chartOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx: any) => {
          const val = ctx.parsed.y
          const sign = val >= 0 ? '+' : ''
          return ` ${sign}$${val.toLocaleString()}`
        },
      },
    },
  },
  scales: {
    y: {
      ticks: {
        callback: (val: any) => `$${Number(val).toLocaleString()}`,
      },
      grid: {
        color: '#f3f4f6',
      },
    },
    x: {
      grid: { display: false },
      ticks: {
        maxTicksLimit: 10,
        maxRotation: 0,
      },
    },
  },
}
</script>