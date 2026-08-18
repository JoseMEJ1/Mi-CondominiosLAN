import { createWebHistory, createRouter } from 'vue-router';
import LoginPage from '../pages/LoginPage.vue';
import RegisterPage from '../pages/RegisterPage.vue';
import DashboardPage from '../pages/DashboardPage.vue';
import DepartamentosPage from '../pages/DepartamentosPage.vue';
import MensajesPage from '../pages/MensajesPage.vue';
import PagosPage from '../pages/PagosPage.vue';
import NotFoundPage from '../pages/NotFoundPage.vue';

const routes = [
    { path: '/login', component: LoginPage },
    { path: '/dashboard', component: DashboardPage, meta: { auth: true } },
    { path: '/departamentos', component: DepartamentosPage, meta: { auth: true } },
    { path: '/mensajes', component: MensajesPage, meta: { auth: true } },
    { path: '/pagos', component: PagosPage, meta: { auth: true } },
    { path: '/alerts', component: () => import('../pages/AlertsPage.vue'), meta: { auth: true } },
    { path: '/:pathMatch(.*)*', component: NotFoundPage, meta: { auth: true } },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

router.beforeEach((to, from, next) => {
    const requiresAuth = to.meta.auth;
    const token = localStorage.getItem('condo_user');

    if (requiresAuth && !token) {
        return next('/login');
    }

    if ((to.path === '/login' || to.path === '/register') && token) {
        return next('/dashboard');
    }

    next();
});

export default router;
