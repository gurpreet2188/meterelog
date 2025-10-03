import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/IndexPage.vue') }],
  },
  {
    path: '/UpdateUnits',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/UpdateUnits.vue') }],
  },
  {
    path: '/UploadNewBill',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/UploadNewBill.vue') }],
  },
  {
    path: '/authLogin',
    component: () => import('layouts/MainLayout.vue'),
    children: [{ path: '', component: () => import('pages/authLogin.vue') }],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
