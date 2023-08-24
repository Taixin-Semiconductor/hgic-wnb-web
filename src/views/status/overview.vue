<script setup lang="ts">
  import { ref, computed, reactive, onBeforeMount } from 'vue';
  // @ts-ignore
  import { useI18n } from 'vue-i18n';
  import { getSettings, connStat, RET, type connStatClass } from '@/wnbCom';
  import { lanSettings, lanSettingsData, wifiBasicSettings, wifiBasicSettingsData } from '@/assets/commonSettings';
  import { WIFI_MODE, KEY_MGMT, SELECT } from '@/utils';
  import { useDashboardStore, useFormDataStore } from '@/store';
  import { isAuthenticated } from '@/router';
  import { useRouter } from 'vue-router';
  import msgPopupVue from '@/components/msgPopup.vue';
  import { Icon } from '@vicons/utils';
  import {
    RouterOutlined,
    SettingsEthernetOutlined,
    WifiOutlined
  } from '@vicons/material';

  const { t } = useI18n({
    inheritLocale: true,
    useScope: 'local'
  });
  const { t: tg } = useI18n({
    useScope: 'global'
  });

  const pollData = ['s_ipaddr', 's_netmask', 's_gw_ip', 'uptime', 'fwver'] as const;

  type poll = {
    [key in typeof pollData[number]]: string
  }
  const dashboardStore = useDashboardStore();
  const formDataStore = useFormDataStore();
  const router = useRouter();

  const wifiSettingReactive = reactive({} as wifiBasicSettings);
  const lanSettingsReactive = reactive({} as lanSettings);
  const statusPoll = reactive({} as poll);
  const connStatDisplay = reactive({} as connStatClass);

  const popAuthFail = ref<boolean>(false);
  const popLoadFail = ref<boolean>(false);

  function logoutIn3s() {
    setTimeout(() => {
      isAuthenticated.value = false;
      router.push({ name: 'Login' });
    }, 3000)
  }

  async function getPollData() {
    const resp = await getSettings(pollData, dashboardStore.authToken);
    if (resp.state === RET.OK) {
      Object.assign(statusPoll, resp.settings);
    } else if (resp.state === RET.AUTH_FAIL) {
      popAuthFail.value = true;
      logoutIn3s();
    } else {
      popLoadFail.value = true;
    }
  }

  async function pollConnState() {
    const resp = await connStat(dashboardStore.authToken);
    if (resp.state === RET.OK) {
      Object.assign(connStatDisplay, resp.connStat);
    } else if (resp.state === RET.AUTH_FAIL) {
      popAuthFail.value = true;
      logoutIn3s();
    } else {
      popLoadFail.value = true;
    }
  }

  onBeforeMount(async() => {
    // get Settings from Lan
    if ('lan' in formDataStore.dataStore) {
      Object.assign(lanSettingsReactive, formDataStore.dataStore['lan']);
    } else {
      const resp = await getSettings(lanSettingsData, dashboardStore.authToken);
      if (resp.state === RET.OK) {
        Object.assign(formDataStore.dataStore, { lan: { ...resp.settings } });
        Object.assign(lanSettingsReactive, resp.settings);
      } else if (resp.state === RET.AUTH_FAIL) {
        popAuthFail.value = true;
        logoutIn3s();
      } else {
        popLoadFail.value = true;
      }
    }
    if ('wifiBasic' in formDataStore.dataStore) {
      Object.assign(wifiSettingReactive, formDataStore.dataStore['wifiBasic']);
    } else {
      const resp = await getSettings(wifiBasicSettingsData, dashboardStore.authToken);
      if (resp.state === RET.OK) {
        Object.assign(formDataStore.dataStore, { wifiBasic: { ...resp.settings } });
        Object.assign(wifiSettingReactive, resp.settings);
      } else if (resp.state === RET.AUTH_FAIL) {
        popAuthFail.value = true;
        logoutIn3s();
      } else {
        popLoadFail.value = true;
      }
    }
    await getPollData();
    await pollConnState();
  });

  // poll every minute
  setInterval(async () => {
    await getPollData();
    await pollConnState();
  }, 60000);

  const ipMode = computed(() => {
    if (lanSettingsReactive.dhcpc_en === SELECT.ENABLE)
      return t('ipDHCP');
    else
      return t('ipStatic');
  });

  const wifiOpmode = computed(() => {
    switch (wifiSettingReactive.wifi_mode) {
    case WIFI_MODE.AP:
      return tg('wifiModeAP');
    case WIFI_MODE.STA:
      return tg('wifiModeSTA') + ' ' + (connStatDisplay.connected ? t('connected') : t('disconnected'));
    case WIFI_MODE.APSTA:
      return tg('wifiModeAPSTA') + ' ' + (connStatDisplay.connected ? t('connected') : t('disconnected'));
    }
  });

  const signalStrength = computed(() => {
    return Math.min(Math.max(2 * (connStatDisplay.rssi + 100), 0), 100);
  });

</script>

<template>
  <table>
    <thead><tr><th colspan="2"><Icon><RouterOutlined /></Icon>{{t('deviceInfo')}}</th></tr></thead>
    <tbody>
      <tr><td class="label">{{t('fwVer')}}</td><td class="data">{{statusPoll.fwver}}</td></tr>
      <tr><td class="label">{{t('uptime')}}</td><td class="data">{{statusPoll.uptime}}</td></tr>
    </tbody>
  </table>
  <table>
    <thead><tr><th colspan="2"><Icon><SettingsEthernetOutlined /></Icon>{{t('LAN')}}</th></tr></thead>
    <tbody v-if="lanSettingsReactive.dhcpc_en === SELECT.ENABLE">
      <tr><td class="label">{{t('ipMode')}}</td><td class="data">{{ipMode}}</td></tr>
      <tr><td class="label">{{t('ipAddr')}}</td><td class="data">{{statusPoll.s_ipaddr}}</td></tr>
      <tr><td class="label">{{t('netmask')}}</td><td class="data">{{statusPoll.s_netmask}}</td></tr>
      <tr><td class="label">{{t('gwIP')}}</td><td class="data">{{statusPoll.s_gw_ip}}</td></tr>
    </tbody>
    <tbody v-else>
      <tr><td class="label">{{t('ipMode')}}</td><td class="data">{{ipMode}}</td></tr>
      <tr><td class="label">{{t('ipAddr')}}</td><td class="data">{{lanSettingsReactive.ipaddr}}</td></tr>
      <tr><td class="label">{{t('netmask')}}</td><td class="data">{{lanSettingsReactive.netmask}}</td></tr>
      <tr><td class="label">{{t('gwIP')}}</td><td class="data">{{lanSettingsReactive.gw_ip}}</td></tr>
    </tbody>
  </table>
  <table>
    <thead><tr><th colspan="2"><Icon><WifiOutlined /></Icon>{{t('WiFiInfo')}}</th></tr></thead>
    <tbody>
      <tr><td class="label">{{t('opMode')}}</td><td class="data">{{wifiOpmode}}</td></tr>
      <tr><td class="label">SSID:</td><td class="data">{{wifiSettingReactive.wifi_ssid}}</td></tr>
      <tr v-if="wifiSettingReactive.wifi_mode === WIFI_MODE.APSTA">
        <td>{{t('rssid')}}</td><td>{{wifiSettingReactive.wifi_r_ssid}}</td>
      </tr>
      <tr v-if="connStatDisplay.connected">
        <td class="label">{{t('signal')}}</td>
        <td class="data"><progress :value="signalStrength" max="100"></progress></td>
      </tr>
      <tr><td class="label">{{t('keymgmt')}}</td><td class="data">{{wifiSettingReactive.wifi_keymgmt === KEY_MGMT.PSK ? 'WPA-PSK' : 'NONE'}}</td>
      </tr>
    </tbody>
  </table>
  <msgPopupVue v-model:pop="popAuthFail" mode="Alert">{{tg('authTMout')}}</msgPopupVue>
  <msgPopupVue v-model:pop="popLoadFail" mode="Alert">{{tg('pageLoadErr')}}</msgPopupVue>
</template>

<style scoped>
  table {
    margin-top: 20px;
    width: 100%;
  }
  .label {
    width: 30%;
  }
  .data {
    width: 70%;
  }
  .xicon {
    margin-right: 5px;
  }
</style>

<i18n lang="json">
  {
    "enUS": {
      "deviceInfo": "Device Information",
      "fwVer": "firmware Version:",
      "uptime": "Uptime:",
      "macAddr": "MAC Address:",
      "LAN": "LAN Information",
      "ipMode": "IP Mode:",
      "ipAddr": "IP Address:",
      "netmask": "Sub Netmask:",
      "gwIP": "Gateway IP Address:",
      "WiFiInfo": "WiFi Information",
      "opMode": "Operation Mode:",
      "rssid": "Repeater SSID:",
      "keymgmt": "Encryption:",
      "passwd": "Wireless Password:",
      "ipStatic": "Static",
      "ipDHCP": "DHCP",
      "connected": "Connected",
      "disconnected": "Disconnected",
      "signal": "Signal Strength"
    },
    "zhCN": {
      "deviceInfo": "设备信息",
      "fwVer": "固件版本:",
      "uptime": "运行时间:",
      "macAddr": "MAC地址:",
      "LAN": "LAN信息",
      "ipMode": "IP模式:",
      "ipAddr": "IP地址:",
      "netmask": "子网掩码:",
      "gwIP": "网关IP:",
      "WiFiInfo": "WiFi信息",
      "opMode": "工作模式:",
      "rssid": "扩展SSID:",
      "keymgmt": "加密模式:",
      "passwd": "无线密码:",
      "ipStatic": "静态",
      "ipDHCP": "DHCP",
      "connected": "已连接",
      "disconnected": "断开",
      "signal": "信号强度"
    }
  }
</i18n>