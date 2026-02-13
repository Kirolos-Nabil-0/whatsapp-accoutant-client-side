import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useConnectionStore } from '@/stores/connection'
import AppTabs from '@/components/shared/AppTabs.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/',
    component: AppTabs,
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { requiresConnection: true }
      },
      {
        path: 'customers',
        name: 'Customers',
        component: () => import('@/views/CustomersView.vue'),
        meta: { requiresConnection: true }
      },
      {
        path: 'transactions',
        name: 'Transactions',
        component: () => import('@/views/TransactionsView.vue'),
        meta: { requiresConnection: true }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/SettingsView.vue')
      }
    ]
  },
  {
    path: '/customers/:id',
    name: 'CustomerDetail',
    component: () => import('@/views/CustomerDetailView.vue'),
    meta: { requiresConnection: true }
  },
  // Legacy redirects
  { path: '/connection', redirect: '/settings' },
  { path: '/messages', redirect: '/customers' },
  { path: '/accounting', redirect: '/customers' }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach(async (to, _from, next) => {
  const connectionStore = useConnectionStore()

  if (to.meta?.requiresConnection) {
    if (connectionStore.status === null) {
      await connectionStore.fetchStatus()
    }
    if (!connectionStore.isConnected) {
      next('/settings')
      return
    }
  }
  next()
})

export default router
