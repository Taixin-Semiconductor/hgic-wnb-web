<script setup lang="ts">
  import { ref, computed, onBeforeMount } from 'vue';
  // @ts-ignore
  import { useI18n } from 'vue-i18n';
  import { wnbPing, loadPageData, RET } from '@/wnbCom';
  import { useDashboardStore, useFormDataStore } from '@/store';
  import { isAuthenticated } from '@/router';
  import { useRouter } from 'vue-router';
  import msgPopupVue from '@/components/msgPopup.vue';
  import saveApplyBtnVue from '@/components/saveApplyBtn.vue';

  const { t } = useI18n({
    inheritLocale: true,
    useScope: 'local'
  });
  const { t: tg } = useI18n({
    useScope: 'global'
  });

  const dashboardStore = useDashboardStore();
  const formDataStore = useFormDataStore();
  const router = useRouter();

  const deviceSettingData =
  ['wifi_ap_hide', 'wifi_chan',/* 'wifi_mcs', */'wifi_bssbw', 'wifi_beaconint', 'wifi_dtim_period', 'wifi_bss_max_idle'] as const;

  type deviceSettings = {
    [key in typeof deviceSettingData[number]]: string;
  }

  const settingReactive = ref<deviceSettings>({} as deviceSettings);

  const popAuthFail = ref<boolean>(false);
  const popLoadFail = ref<boolean>(false);

  function logoutIn3s() {
    setTimeout(() => {
      isAuthenticated.value = false;
      router.push({ name: 'Login' });
    }, 3000);
  }

  // Check if auth timeout
  setInterval(async () => {
    const resp = await wnbPing(dashboardStore.authToken);
    if (resp === RET.AUTH_FAIL) {
      popAuthFail.value = true;
      logoutIn3s();
    } else if (resp !== RET.OK) {
      popLoadFail.value = true;
    }
  }, 300000);

  onBeforeMount(async () => await loadPageData({
    authToken: dashboardStore.authToken,
    settingList: deviceSettingData,
    storeName: 'wifiAdvanced',
    store: formDataStore.dataStore,
    dataRef: settingReactive,
    loadFail: popLoadFail,
    authFail: popAuthFail,
    logOutFn: logoutIn3s
  }));

/*
  onBeforeMount(async () => {
    if ('wifiAdvanced' in formDataStore.dataStore) {
      Object.assign(settingReactive.value, formDataStore.dataStore['wifiAdvanced']);
    } else {
      const resp = await getSettings(deviceSettingData, dashboardStore.authToken);
      if (resp.state === RET.OK) {
        Object.assign(formDataStore.dataStore, { wifiAdvanced: { ...resp.settings } });
        Object.assign(settingReactive.value, resp.settings);
      } else if (resp.state === RET.AUTH_FAIL) {
        popAuthFail.value = true;
        logoutIn3s();
      } else {
        popLoadFail.value = true;
      }
    }
  });
*/

  const chListRender = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
  function genChannelList(item: string) {
    let i = parseInt(item);
    i = i * 5 + 2407;
    return item + ' (' + i + 'Mhz)';
  }

  //const mcsRender = ['0', '1', '2', '3', '4', '5', '6', '7'];

  const beaconInterval = computed({
    get() {
      return parseInt(settingReactive.value.wifi_beaconint);
    },
    set(newVal) {
      settingReactive.value.wifi_beaconint = newVal.toString();
    }
  });

  const dtimPeriod = computed({
    get() {
      return parseInt(settingReactive.value.wifi_dtim_period);
    },
    set(newVal) {
      settingReactive.value.wifi_dtim_period = newVal.toString();
    }
  });

  const bssMaxIdle = computed({
    get() {
      return parseInt(settingReactive.value.wifi_bss_max_idle);
    },
    set(newVal) {
      settingReactive.value.wifi_bss_max_idle = newVal.toString();
    }
  })

</script>

<template>
  <div class="header">
    <h1>{{t('header')}}</h1>
  </div>
  <div class="content">
    <form>
      <fieldset>
        <legend>{{t('header')}}</legend>
        <div class="ctrl-group">
          <label for="channel">{{t('channel')}}</label>
          <select id="channel" v-model="settingReactive.wifi_chan">
            <option value="0">{{t('auto')}}</option>
            <option v-for="item in chListRender" :value="item">{{genChannelList(item)}}</option>
          </select>
        </div>
        <!--
        <div class="ctrl-group">
          <label for="txmcs">{{t('txMCS')}}</label>
          <select id="txmcs" v-model="settingReactive.wifi_mcs">
            <option value="255">{{t('auto')}}</option>
            <option v-for="item in mcsRender" :value="item">{{item}}</option>
          </select>
        </div>
        -->
        <div class="ctrl-group">
          <label for="bssbw">{{t('bssbw')}}</label>
          <select id="bssbw" v-model="settingReactive.wifi_bssbw">
            <option value="5">5Mhz</option>
            <option value="10">10Mhz</option>
            <option value="20">20Mhz</option>
          </select>
        </div>
        <div class="ctrl-group">
          <label for="beaconInt">{{t('beaconInt')}}</label>
          <input id="beaconInt" type="number" v-model="beaconInterval" />
        </div>
        <div class="ctrl-group">
          <label for="dtimPeriod">{{t('dtim')}}</label>
          <input id="dtimPeriod" type="number" v-model="dtimPeriod" />
        </div>
        <div class="ctrl-group">
          <label for="bssMaxIdle">{{t('bssMaxIdle')}}</label>
          <input id="bssMaxIdle" type="number" v-model="bssMaxIdle" />
        </div>
      </fieldset>
    </form>
    <saveApplyBtnVue which-settings="wifiAdvanced" :setting-reactive="settingReactive" input-checked></saveApplyBtnVue>
  </div>
  <msgPopupVue v-model:pop="popAuthFail" mode="Logout">{{tg('authTMout')}}</msgPopupVue>
  <msgPopupVue v-model:pop="popLoadFail" mode="Alert">{{tg('pageLoadErr')}}</msgPopupVue>
</template>

<i18n lang="json">
  {
    "enUS": {
      "header": "Advanced WiFi Settings",
      "channel": "Channel",
      "txMCS": "Tx MCS",
      "bssbw": "Bandwidth",
      "auto": "AUTO",
      "beaconInt": "Beacon Interval",
      "dtim": "DTIM Period",
      "bssMaxIdle": "BSS Max Idle"
    },
    "zhCN": {
      "header": "无线高级配置",
      "channel": "信道",
      "txMCS": "发送MCS",
      "bssbw": "带宽",
      "auto": "自动",
      "beaconInt": "Beacon间隔",
      "dtim": "DTIM周期",
      "bssMaxIdle": "BSS Max Idle"
    }
  }
</i18n>