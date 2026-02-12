<script setup>
import { ref, onMounted } from 'vue'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js'
import { Doughnut, Bar } from 'vue-chartjs'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title)

const props = defineProps({
  chartData: { type: Object, required: true },
  chartOptions: { type: Object, default: () => ({}) }
})

const chartRef = ref(null)
</script>

<template>
  <div class="h-64 w-full">
    <Doughnut
      v-if="props.chartData"
      ref="chartRef"
      :data="props.chartData"
      :options="props.chartOptions"
    />
  </div>
</template>
