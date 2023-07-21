import { ref } from 'vue';
import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import notFoundVue from '@/views/notFound.vue';
import loginVue from '@/views/login.vue';
import dashboardVue from '@/views/dashboard.vue';
import statusVue from '@/views/status/status.vue';
import statusOverviewVue from '@/views/status/overview.vue';
import statusLanVue from '@/views/status/lan.vue';
import statusWirelessVue from '@/views/status/wireless.vue';
import lanVue from '@/views/lan.vue';
import wifiBasicVue from '@/views/WiFi/wifiBasic.vue';
import wifiAdvancedVue from '@/views/WiFi/wifiAdvanced.vue';
import deviceManageVue from '@/views/device/deviceManage.vue';
import deviceUpgradeVue from '@/views/device/deviceUpgrade.vue';

// Set this to false to force login
export const isAuthenticated = ref<boolean>(false);

const routes: Readonly<RouteRecordRaw[]> = [{
  path: '/',
  name: 'Dashboard',
  component: dashboardVue,
  children: [{
    path: 'status',
    name: 'Status',
    component: statusVue,
    children: [{
      path: 'overview',
      name: 'statusOverview',
      component: statusOverviewVue
    }, {
      path: 'lan',
      name: 'statusLAN',
      component: statusLanVue
    }, {
      path: 'wireless',
      name: 'statusWireless',
      component: statusWirelessVue
    }]
  }, {
    path: 'lan',
    name: 'LAN',
    component: lanVue
  }, {
    path: 'wifi-basic',
    name: 'WiFiBasic',
    component: wifiBasicVue
  }, {
    path: 'wifi-advanced',
    name: 'WiFiAdvanced',
    component: wifiAdvancedVue
  }, {
    path: 'device-management',
    name: 'DeviceManagement',
    component: deviceManageVue
  }, {
    path: 'device-upgrade',
    name: 'DeviceUpgrade',
    component: deviceUpgradeVue
  }]
}, {
  path: '/login',
  name: 'Login',
  component: loginVue
}, { // Catch all if not found route
  path: '/:pathMatch(.*)*',
  name: 'notFound',
  component: notFoundVue
}];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(async (to) => {
  if (!isAuthenticated.value && to.name !== 'Login') {
    return { name: 'Login' };
  }
});

export default router;

