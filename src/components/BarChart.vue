<script setup>
import { ref } from 'vue'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'
import { Bar } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const props = defineProps({
  chartData: { type: Object, required: true },
  chartOptions: { type: Object, default: () => ({}) }
})

const chartRef = ref(null)
</script>

<template>
  <div class="h-64 w-full">
    <Bar
      v-if="props.chartData"
      ref="chartRef"
      :data="props.chartData"
      :options="props.chartOptions"
    />
  </div>
</template>
