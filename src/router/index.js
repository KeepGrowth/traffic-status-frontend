import { createRouter, createWebHistory } from 'vue-router'
import DashBoard from '@/views/DashBoard.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: DashBoard,
      meta: { title: '交通态势-数据大屏' }
    }
  ]
})
router.beforeEach((to, from) => {
  document.title = to.meta.title || '交通态势系统'
  return true
})
export default router
