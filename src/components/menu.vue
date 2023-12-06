<script setup lang="ts">
  import { ref, computed } from 'vue';
  import { RouterLink } from 'vue-router';
  import { isAuthenticated } from '@/router';
  import { useRouter } from 'vue-router';
  import { useDashboardStore } from '@/store';
  import { WIFI_MODE } from '@/utils';
  // @ts-ignore
  import { useI18n } from 'vue-i18n';
  import msgPopupVue from './msgPopup.vue';
  import { Icon } from '@vicons/utils';
  import{
    //SettingsSuggestOutlined,
    SettingsEthernetOutlined,
    WifiOutlined,
    SettingsApplicationsOutlined,
    UpgradeOutlined,
    LogOutOutlined
  } from '@vicons/material';

  defineProps<{
    menuToggle: boolean
  }>()

  const { t } = useI18n({
    inheritLocale: true,
    useScope: 'local'
  });
  const { locale } = useI18n({
    useScope: 'global'
  });

  const router = useRouter();
  const popConfirmLogout = ref<boolean>(false);
  const dashboardStore = useDashboardStore();

  const showLAN = computed(() => {
    if (dashboardStore.deviceConfig.fixWiFiMode === true && dashboardStore.deviceConfig.wifiMode === WIFI_MODE.APSTA)
      return false;
    else
      return true;
  });

  function logout() {
    isAuthenticated.value = false;
    router.push({ name: 'Login' });
    localStorage.clear();
  }

</script>

<template>
  <div id="menu" :class="{ active: menuToggle }">
    <div class="menu">
      <RouterLink class="menu-heading" :to="{ name: 'statusOverview' }">{{t('Status')}}</RouterLink>
      <ul class="menu-list">
<!--        <li class="menu-item item-divided">
          <RouterLink class="menu-link" :to="{ name: 'modeSelect' }">
            <Icon><SettingsSuggestOutlined /></Icon>
            {{t('setupHelper')}}
          </RouterLink>
        </li>-->
        <li class="menu-item item-divided" v-if="showLAN">
          <RouterLink class="menu-link" :to="{ name: 'LAN' }">
            <Icon><SettingsEthernetOutlined /></Icon>
            {{t('LAN')}}
          </RouterLink>
        </li>
        <li class="menu-item item-divided">
          <RouterLink class="menu-link" :to="{ name: 'WiFiBasic' }">
            <Icon><WifiOutlined /></Icon>
            {{t('WiFiBasic')}}
          </RouterLink>
        </li>
        <li class="menu-item" v-if="!dashboardStore.deviceConfig.noAdvWebCfg">
          <RouterLink class="menu-link" :to="{ name: 'WiFiAdvanced'}">
            <Icon><WifiOutlined /></Icon>
            {{t('WiFiAdvanced')}}
          </RouterLink>
        </li>
        <li class="menu-item item-divided">
          <RouterLink class="menu-link" :to="{ name: 'DeviceManagement' }">
            <Icon><SettingsApplicationsOutlined /></Icon>
            {{t('DeviceManagement')}}
          </RouterLink>
        </li>
        <li class="menu-item">
          <RouterLink class="menu-link" :to="{ name: 'DeviceUpgrade' }">
            <Icon><UpgradeOutlined /></Icon>
            {{t('DeviceUpgrade')}}
          </RouterLink>
        </li>
        <li class="menu-item item-divided">
          <select v-model="locale">
            <option value="enUS">English</option>
            <option value="zhCN">中文</option>
          </select>
        </li>
        <li class="menu-item item-divided" v-if="!dashboardStore.deviceConfig.noWebAuth">
          <button @click="popConfirmLogout = true">
            <Icon><LogOutOutlined /></Icon>
            {{t('Logout')}}
          </button>
        </li>
      </ul>
    </div>
  </div>
  <msgPopupVue mode="Confirm" v-model:pop="popConfirmLogout" @confirm-click="logout">{{t('confirmLogout')}}</msgPopupVue>
</template>

<i18n lang="json">
  {
    "enUS": {
      "Status": "Status",
      "setupHelper": "Setup Helper",
      "LAN": "LAN",
      "WiFiBasic": "WiFi",
      "WiFiAdvanced": "Advanced",
      "DeviceManagement": "Management",
      "DeviceUpgrade": "Upgrade",
      "Logout": "Logout",
      "confirmLogout": "Are you sure to logout??"
    },
    "zhCN": {
      "Status": "状态",
      "setupHelper": "设置向导",
      "LAN": "网络配置",
      "WiFiBasic": "WiFi配置",
      "WiFiAdvanced": "高级配置",
      "DeviceManagement": "设备管理",
      "DeviceUpgrade": "设备升级",
      "Logout": "登出",
      "confirmLogout": "您确认要登出么??"
    }
  }
</i18n>