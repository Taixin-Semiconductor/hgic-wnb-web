<script setup lang="ts">
  import { ref, reactive, watch, computed, onBeforeMount, onUnmounted } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { WIFI_MODE, KEY_MGMT, inputValidate, strObj, INPUT_CHECK, SELECT } from '@/utils';
  import { RET, wnbPing, loadPageData, type apInfoClass } from '@/wnbCom';
  import { useFormDataStore, useDashboardStore } from '@/store';
  import { logoutIn3s } from '@/router';
  import msgPopupVue from '@/components/msgPopup.vue';
  import WiFiScanPopupVue from '@/components/WiFiScanPopup.vue';
  import saveApplyBtnVue from '@/components/saveApplyBtn.vue';

  const { t } = useI18n({
    inheritLocale: true,
    useScope: 'local'
  });
  const { t: tg } = useI18n({
    useScope: 'global'
  });

  const formDataStore = useFormDataStore();
  const dashboardStore = useDashboardStore();

  const wifiBasicSettingsData =
  ['wifi_mode', 'wifi_keymgmt', 'wifi_ssid', 'wifi_passwd', 'wifi_r_ssid', 'wifi_r_keymgmt', 'wifi_r_passwd', 'wifi_ap_hide'] as const;

  export type wifiBasicSettings = {
    [key in typeof wifiBasicSettingsData[number]]: string;
  }

  const settingReactive = ref<wifiBasicSettings>({} as wifiBasicSettings);

  const popAuthFail = ref<boolean>(false);
  const popLoadFail = ref<boolean>(false);
  const popWiFiScanner = ref<boolean>(false);
  const inputOK = ref<boolean>(true);
  const showInputErrMsg: strObj = reactive({
    ssid: '',
    rssid: '',
    psk: '',
    rpsk: ''
  });

  // Check if auth timeout
  const interval = setInterval(async () => {
    const resp = await wnbPing(dashboardStore.authToken);
    if (resp === RET.AUTH_FAIL) {
      popAuthFail.value = true;
      logoutIn3s();
    } else if (resp !== RET.OK) {
      popLoadFail.value = true;
    }
  }, 30000);

  onUnmounted(() => {
    clearInterval(interval);
  });

  onBeforeMount(async () => await loadPageData(
    dashboardStore.authToken,
    wifiBasicSettingsData,
    'wifiBasic',
    formDataStore.dataStore,
    settingReactive,
    popLoadFail,
    popAuthFail,
    logoutIn3s
    ));

  const apHide = computed({
    get() {
      if (settingReactive.value.wifi_ap_hide === SELECT.ENABLE)
        return true;
      else
        return false;
    },
    set(newVal) {
      if (newVal === true)
        settingReactive.value.wifi_ap_hide = SELECT.ENABLE;
      else
        settingReactive.value.wifi_ap_hide = SELECT.DISABLE;
    }
  });

  // check for any input err
  watch(settingReactive.value, () => {
    var errs = 0
    switch (inputValidate.isSSID(settingReactive.value.wifi_ssid)) {
    case INPUT_CHECK.OK:
      showInputErrMsg.ssid = '';
      break;
    case INPUT_CHECK.EMPTY:
      showInputErrMsg.ssid = tg('emptyInput');
      errs++;
      break;
    case INPUT_CHECK.INVALID:
      showInputErrMsg.ssid = tg('invalidInput');
      errs++;
      break;
    }
    switch (inputValidate.isPSK(settingReactive.value.wifi_passwd)) {
    case INPUT_CHECK.OK:
      showInputErrMsg.psk = '';
      break;
    case INPUT_CHECK.EMPTY:
      if (settingReactive.value.wifi_keymgmt === KEY_MGMT.PSK || settingReactive.value.wifi_keymgmt === KEY_MGMT.SAE) {
        showInputErrMsg.psk = tg('emptyInput');
        errs++;
      } else {
        showInputErrMsg.psk = '';
      }
      break;
    case INPUT_CHECK.INVALID:
      showInputErrMsg.psk = tg('invalidInput');
      errs++;
      break;
    }
    if (settingReactive.value.wifi_mode === WIFI_MODE.APSTA) {
      switch (inputValidate.isSSID(settingReactive.value.wifi_r_ssid)) {
      case INPUT_CHECK.OK:
        showInputErrMsg.rssid = '';
        break;
      case INPUT_CHECK.EMPTY:
        showInputErrMsg.rssid = tg('emptyInput');
        errs++;
        break;
      case INPUT_CHECK.INVALID:
        showInputErrMsg.rssid = tg('invalidInput');
        errs++;
        break;
      }
      switch (inputValidate.isPSK(settingReactive.value.wifi_r_passwd)) {
      case INPUT_CHECK.OK:
        showInputErrMsg.rpsk = '';
        break;
      case INPUT_CHECK.EMPTY:
        if (settingReactive.value.wifi_r_keymgmt === KEY_MGMT.PSK) {
          showInputErrMsg.rpsk = tg('emptyInput');
          errs++;
        } else {
          showInputErrMsg.rpsk = '';
        }
        break;
      case INPUT_CHECK.INVALID:
        showInputErrMsg.rpsk = tg('invalidInput');
        errs++;
        break;        
      }
    }
    if (errs > 0)
      inputOK.value = false;
    else
      inputOK.value = true;
  });

  function modeChange() {
    // Reset WPA3 encrypt, only supported in STA mode
    if (settingReactive.value.wifi_mode !== WIFI_MODE.STA)
      if (settingReactive.value.wifi_keymgmt === KEY_MGMT.OWE || settingReactive.value.wifi_keymgmt === KEY_MGMT.SAE)
        settingReactive.value.wifi_keymgmt = KEY_MGMT.NONE;
    // Autofill repeater cfg
    if (settingReactive.value.wifi_mode === WIFI_MODE.APSTA) {
      if (settingReactive.value.wifi_r_ssid.length === 0 || settingReactive.value.wifi_r_keymgmt === '0') {
        settingReactive.value.wifi_r_ssid = settingReactive.value.wifi_ssid;
        settingReactive.value.wifi_r_keymgmt = settingReactive.value.wifi_keymgmt;
        if (settingReactive.value.wifi_keymgmt === KEY_MGMT.PSK)
          settingReactive.value.wifi_r_passwd = settingReactive.value.wifi_passwd;
      }
    }
  }

  function scannerSelected(selected: apInfoClass) {
    settingReactive.value.wifi_ssid = selected.ssid;
    if (selected.encrypt === true) {
      settingReactive.value.wifi_keymgmt = KEY_MGMT.PSK;
      settingReactive.value.wifi_passwd = '';
    } else {
      settingReactive.value.wifi_keymgmt = KEY_MGMT.NONE;
    }
  }
  
  const showModeSelect = computed(() => {
    if (dashboardStore.deviceConfig.fixWiFiMode)
      return false;
    else
      return true;
  });

  const showScanner = computed(() => {
    if (dashboardStore.deviceConfig.fixWiFiMode && settingReactive.value.wifi_mode === WIFI_MODE.AP)
      return false;
    else
      return true;
  });

  const configLabel = computed(() => {
    switch (settingReactive.value.wifi_mode) {
    case WIFI_MODE.AP:
      return tg('wifiModeAP') + t('cfg');
    case WIFI_MODE.STA:
      return tg('wifiModeSTA') + t('cfg');
    case WIFI_MODE.APSTA:
      return tg('wifiModeSTA') + t('cfg');
    }
  });

</script>

<template>
  <div class="header">
    <h1>{{t('header')}}</h1>
  </div>
  <div class="content">
    <form>
      <fieldset>
        <legend>{{t('header')}}</legend>
        <div class="ctrl-group" v-if="showModeSelect">
          <label for="mode">{{t('WiFiMode')}}</label>
          <select id="mode" v-model="settingReactive.wifi_mode" @change="modeChange">
            <option :value="WIFI_MODE.APSTA" v-if="!dashboardStore.deviceConfig.noAPSTAmode">{{tg('wifiModeAPSTA')}}</option>
            <option :value="WIFI_MODE.AP">{{tg('wifiModeAP')}}</option>
            <option :value="WIFI_MODE.STA">{{tg('wifiModeSTA')}}</option>
          </select>
        </div>
        <div class="ctrl-group" v-if="showScanner">
          <label>{{t('WiFiScanner')}}</label>
          <input type="button" :value="t('btnScanner')" @click="popWiFiScanner = true" />
          <span class="msg-help" v-if="settingReactive.wifi_mode !== WIFI_MODE.AP">{{t('scannerHelpMsg')}}</span>
        </div>
        <fieldset>
          <legend>{{configLabel}}</legend>
          <div class="ctrl-group">
            <label for="ssid">SSID</label>
            <input type="text" id="ssid" v-model.trim="settingReactive.wifi_ssid" />
            <template v-if="settingReactive.wifi_mode === WIFI_MODE.AP">
              <label for="hidessid">{{t('hideSSID')}}</label>
              <input type="checkbox" id="hidessid" value="1" v-model="apHide" />
            </template>        
            <span class="msg-warn">{{showInputErrMsg.ssid}}</span>
          </div>
          <div class="ctrl-group">
            <label for="keymgmt">{{t('keymgmt')}}</label>
            <select id="keymgmt" v-model="settingReactive.wifi_keymgmt">
              <option :value="KEY_MGMT.PSK">WPA-PSK</option>
              <option :value="KEY_MGMT.NONE">NONE</option>
              <template v-if="settingReactive.wifi_mode === WIFI_MODE.STA">
                <option :value="KEY_MGMT.SAE" v-if="dashboardStore.deviceConfig.saeEn">WPA3-SAE</option>
                <option :value="KEY_MGMT.OWE" v-if="dashboardStore.deviceConfig.oweEn">WPA3-OWE</option>
              </template>
            </select>
          </div>
          <div class="ctrl-group">
            <label for="ssidPasswd">{{t('psk')}}</label>
            <input type="text" id="passphase" v-model.trim="settingReactive.wifi_passwd" />
            <span class="msg-warn">{{showInputErrMsg.psk}}</span>
          </div>
        </fieldset>
        <fieldset v-if="settingReactive.wifi_mode === WIFI_MODE.APSTA">
          <legend>{{tg('wifiModeAPSTA') + t('cfg')}}</legend>
          <div class="ctrl-group">
            <label for="rssid">SSID</label>
            <input type="text" id="rssid" v-model.trim="settingReactive.wifi_r_ssid" />
            <label for="hidessid">{{t('hideSSID')}}</label>  
            <input type="checkbox" id="hidessid" value="1" v-model="apHide" />
            <span class="msg-warn">{{showInputErrMsg.rssid}}</span>
          </div>
          <div class="ctrl-group">
            <label for="keymgmt">{{t('keymgmt')}}</label>
            <select id="keymgmt" v-model="settingReactive.wifi_r_keymgmt">
              <option :value="KEY_MGMT.PSK">WPA-PSK</option>
              <option :value="KEY_MGMT.NONE">NONE</option>
            </select>
          </div>
          <div class="ctrl-group">
            <label for="rssidPasswd">{{t('psk')}}</label>
            <input type="text" id="rssid_passwd" v-model.trim="settingReactive.wifi_r_passwd" />
            <span class="msg-warn">{{showInputErrMsg.rpsk}}</span>
          </div>
        </fieldset>
      </fieldset>
    </form>
    <saveApplyBtnVue which-settings="wifiBasic" :setting-reactive="settingReactive" :input-checked="inputOK"></saveApplyBtnVue>
  </div>
  <WiFiScanPopupVue v-model:pop="popWiFiScanner" @selected="scannerSelected"></WiFiScanPopupVue>
  <msgPopupVue v-model:pop="popAuthFail" mode="Logout">{{tg('authTMout')}}</msgPopupVue>
  <msgPopupVue v-model:pop="popLoadFail" mode="Alert">{{tg('pageLoadErr')}}</msgPopupVue>
</template>

<i18n lang="json">
  {
    "enUS": {
      "header": "Basic WiFi Settings",
      "WiFiMode": "WiFi Mode",
      "WiFiScanner": "WiFi Scanner",
      "btnScanner": "Lanuch Scanner",
      "scannerHelpMsg": "You can use WiFi Scanner to Select Access Point.",
      "cfg": " Configuration",
      "keymgmt": "Encryption Mode",
      "psk": "Passphase",
      "hideSSID": "Hide SSID"
    },
    "zhCN": {
      "header": "无线基础配置",
      "WiFiMode": "WiFi模式",
      "WiFiScanner": "热点扫描",
      "btnScanner": "进入扫描",
      "scannerHelpMsg": "您可以使用扫描模式选择要连接的热点.",
      "cfg": "配置",
      "keymgmt": "加密模式",
      "psk": "密码",
      "hideSSID": "隐藏SSID"
    }
  }
</i18n>