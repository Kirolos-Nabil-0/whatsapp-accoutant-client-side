import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useConnectionStore } from '@/stores/connection'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/connection'
  },
  {
    path: '/connection',
    name: 'Connection',
    component: () => import('@/views/ConnectionView.vue'),
    meta: {
      transition: 'fade'
    }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: {
      transition: 'fade',
      requiresConnection: true
    }
  },
  {
    path: '/messages',
    name: 'Messages',
    component: () => import('@/views/SendMessageView.vue'),
    meta: {
      transition: 'fade',
      requiresConnection: true
    }
  },
  {
    path: '/accounting',
    name: 'Accounting',
    component: () => import('@/views/AccountingView.vue'),
    meta: {
      transition: 'fade',
      requiresConnection: true
    }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Navigation guard: check connection status for protected routes
router.beforeEach(async (to, _from, next) => {
  const connectionStore = useConnectionStore()

  // If navigating to a protected route, ensure store is initialized first
  if (to.meta?.requiresConnection) {
    // If status hasn't been fetched yet, fetch it
    if (connectionStore.status === null) {
      await connectionStore.fetchStatus()
    }

    // Check if connected after fetching status
    if (!connectionStore.isConnected) {
      next('/connection')
      return
    }
  }

  // Add page transition classes based on route meta
  const transition = (to.meta?.transition as string) || 'fade'
  document.body.setAttribute('data-page-transition', transition)
  next()
})

export default router
