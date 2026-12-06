import { createRouter, createWebHistory } from 'vue-router'
import Home from '../components/Home.vue'

const routes = [
  { path: '/', name: 'home', component: Home },
  {
    path: '/writeups/rsa-2048',
    name: 'rsa-2048',
    component: () => import('../writeups/Rsa2048.vue'),
  },
  {
    path: '/writeups/kerberos',
    name: 'kerberos',
    component: () => import('../writeups/Kerberos.vue'),
  },
  {
    path: '/writeups/otp',
    name: 'otp',
    component: () => import('../writeups/Otp.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash }
    return { top: 0 }
  },
})

export default router
