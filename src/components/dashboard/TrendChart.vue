<template>
  <ion-card class="chart-card">
    <ion-card-content>
      <template v-if="loading">
        <ion-skeleton-text :animated="true" style="width: 100%; height: 200px; border-radius: var(--wa-radius-md);" />
      </template>
      <template v-else-if="!hasData">
        <div class="chart-empty">
          <ion-icon :icon="barChartOutline" class="chart-empty-icon" />
          <ion-text color="medium">
            <p class="chart-empty-text">لا توجد بيانات كافية للرسم البياني</p>
          </ion-text>
        </div>
      </template>
      <template v-else>
        <apexchart
          type="area"
          :height="240"
          :options="chartOptions"
          :series="chartSeries"
        />
      </template>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonCard, IonCardContent, IonIcon, IonSkeletonText, IonText } from '@ionic/vue'
import { barChartOutline } from 'ionicons/icons'
import VueApexCharts from 'vue3-apexcharts'
import { formatCurrency } from '@/utils/formatters'
import type { Transaction } from '@/types'

const apexchart = VueApexCharts

const props = defineProps<{
  transactions: Transaction[]
  loading: boolean
}>()

const arabicMonths = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
]

const monthlyData = computed(() => {
  const data: Record<string, { debt: number; credit: number }> = {}

  for (const t of props.transactions) {
    if (t.deletedAt) continue
    const date = new Date(t.createdAt)
    const key = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}`

    if (!data[key]) data[key] = { debt: 0, credit: 0 }

    if (t.type === 'DEBIT') {
      data[key]!.debt += t.amount
    } else if (t.type === 'CREDIT') {
      data[key]!.credit += t.amount
    } else if (t.type === 'PAYMENT_IN') {
      data[key]!.credit += t.amount
    } else if (t.type === 'PAYMENT_OUT') {
      data[key]!.debt += t.amount
    }
  }

  const sortedKeys = Object.keys(data).sort()
  return sortedKeys.map(key => {
    const monthIdx = parseInt(key.split('-')[1]!)
    return {
      month: arabicMonths[monthIdx]!,
      ...data[key]!
    }
  })
})

const hasData = computed(() => monthlyData.value.length >= 1)

const chartSeries = computed(() => [
  { name: 'ديون', data: monthlyData.value.map(d => d.debt) },
  { name: 'أرصدة', data: monthlyData.value.map(d => d.credit) }
])

const chartOptions = computed(() => ({
  chart: {
    type: 'area' as const,
    height: 240,
    fontFamily: 'Cairo, sans-serif',
    toolbar: { show: false },
    zoom: { enabled: false },
    sparkline: { enabled: false }
  },
  colors: ['var(--wa-chart-debt)', 'var(--wa-chart-credit)'],
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.3,
      opacityTo: 0.05,
      stops: [0, 100]
    }
  },
  stroke: { curve: 'smooth' as const, width: 2.5 },
  xaxis: {
    categories: monthlyData.value.map(d => d.month),
    labels: {
      style: {
        fontFamily: 'Cairo',
        fontSize: '11px'
      }
    }
  },
  yaxis: {
    labels: {
      formatter: (val: number) => {
        if (val >= 1000) return `${(val / 1000).toFixed(0)}k`
        return String(val)
      },
      style: {
        fontFamily: 'Cairo',
        fontSize: '11px'
      }
    }
  },
  grid: {
    borderColor: 'var(--wa-chart-grid)',
    strokeDashArray: 4
  },
  tooltip: {
    y: { formatter: (val: number) => formatCurrency(val) },
    style: { fontFamily: 'Cairo' }
  },
  legend: {
    fontFamily: 'Cairo',
    fontSize: '13px'
  },
  dataLabels: { enabled: false }
}))
</script>

<style scoped>
.chart-card {
  margin: 0;
  --background: var(--wa-surface);
  border-radius: var(--wa-radius-lg);
  box-shadow: var(--wa-shadow-sm);
}

.chart-card ion-card-content {
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--wa-space-3);
  padding: var(--wa-space-8);
}

.chart-empty-icon {
  font-size: 48px;
  color: var(--wa-text-tertiary);
}

.chart-empty-text {
  font-size: var(--wa-text-sm);
  margin: 0;
}
</style>
