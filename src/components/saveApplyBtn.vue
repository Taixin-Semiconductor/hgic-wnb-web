<script setup lang="ts">
  import { ref, computed } from 'vue';
  // @ts-ignore
  import { useI18n } from 'vue-i18n';
  import { isAuthenticated } from '@/router';
  import { useRouter } from 'vue-router';
  import { useDashboardStore, useFormDataStore } from '@/store';
  import { applySettings, RET } from '@/wnbCom';
  import { objectDiff, strObj } from '@/utils';
  import msgPopupVue from '@/components/msgPopup.vue';
  import { Icon } from '@vicons/utils';
  import { SaveAltOutlined, ClearOutlined } from '@vicons/material';

  const props = defineProps<{
    settingReactive: any,
    inputChecked: boolean,
    whichSettings: string
  }>();
  const emits = defineEmits<{
    (e: 'update:settingReactive', value: any): void
  }>();

  const settingToApply = computed({
    get() {
      return props.settingReactive;
    },
    set(newVal) {
      emits('update:settingReactive', newVal);
    }
  });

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

  const popMsgSuccess = ref<boolean>(false);
  const popMsgFail = ref<boolean>(false);
  const popMsgAuthFail = ref<boolean>(false);
  const popInputErr = ref<boolean>(false);

  async function saveApplyAction(mode: 'saveApply' | 'reset') {
    switch(mode) {
    case 'saveApply':
      if (props.inputChecked) {
        const diff = objectDiff(formDataStore.dataStore[props.whichSettings] as unknown as strObj, settingToApply.value);
        if (dashboardStore.inited === false) {
          Object.assign(diff, { cfg_init: '1' });
          dashboardStore.inited = true;
        }
        console.log(diff);
        const resp = await applySettings(diff, dashboardStore.authToken);
        if (resp.state === RET.OK) {
          popMsgSuccess.value = true; 
          Object.assign(formDataStore.dataStore[props.whichSettings], diff);
          console.log(formDataStore.dataStore[props.whichSettings]);
        } else if (resp.state === RET.AUTH_FAIL) {
          popMsgAuthFail.value = true;
        } else {
          popMsgFail.value = true;
          setTimeout(() => {
            isAuthenticated.value = false;
            router.push({ name: 'Login'});
          }, 3000);
        }
      } else {
        popInputErr.value = true;
      }
      break;
    case 'reset':
      Object.assign(settingToApply.value, formDataStore.dataStore[props.whichSettings]);
      break;
    }
  }

</script>

<template>
  <div class="btn-group">
    <button class="btn-blue" @click="saveApplyAction('saveApply')">
      <Icon><SaveAltOutlined /></Icon>
      {{t('saveApply')}}
    </button>
    <button class="btn-blue" @click="saveApplyAction('reset')">
      <Icon><ClearOutlined /></Icon>
      {{t('reset')}}
    </button>
  </div>
  <msgPopupVue v-model:pop="popMsgSuccess" mode="Alert">{{tg('applySuccess')}}</msgPopupVue>
  <msgPopupVue v-model:pop="popMsgFail" mode="Alert">{{tg('applyFail')}}</msgPopupVue>
  <msgPopupVue v-model:pop="popInputErr" mode="Alert">{{t('errInForm')}}</msgPopupVue>
  <msgPopupVue v-model:pop="popMsgAuthFail" mode="Alert">{{tg('authTMout')}}</msgPopupVue>
</template>

<i18n lang="json">
  {  
    "enUS": {
      "saveApply": "Save&Apply",
      "reset": "Reset",
      "errInForm": "Have invalid setting, please check input!!"
    },
    "zhCN": {
      "saveApply": "保存&应用",
      "reset": "恢复",
      "errInForm": "配置有误，请重新检查!!"
    }
  }
</i18n>