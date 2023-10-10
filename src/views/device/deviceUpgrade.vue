<script setup lang="ts">
	import { ref } from 'vue';
	  // @ts-ignore
	import { useI18n } from 'vue-i18n';
	import { useDashboardStore } from '@/store';
	import { isAuthenticated } from '@/router';
	import { useRouter } from 'vue-router';
	import { firmwareUpgrade, reboot, wnbPing, RET } from '@/wnbCom';
	import msgPopupVue from '@/components/msgPopup.vue';
	import { Icon } from '@vicons/utils';
	import { FileUploadOutlined } from '@vicons/material';

	const { t } = useI18n({
		inheritLocale: true,
		useScope: 'local'
	});
	const { t: tg } = useI18n({
		useScope: 'global'
	});

	const dashboardStore = useDashboardStore();
	const router = useRouter();

	const popAuthFail = ref<boolean>(false);
	const popConfirmUpload = ref<boolean>(false);
	const popNoFile = ref<boolean>(false);
	const popUploadFail = ref<boolean>(false);
	const popUploadSuccess = ref<boolean>(false);
	const progressDisplay = ref<number>(0);
	const file = ref();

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
			popUploadFail.value = true;
    }
  }, 300000);

	function uploadStatus(status: RET) {
		if (status === RET.OK) {
			popUploadSuccess.value = true;
			reboot(dashboardStore.authToken);
			logoutIn3s();
		} else if (status === RET.AUTH_FAIL) {
			popAuthFail.value = true;
			logoutIn3s();
		} else {
			popUploadFail.value = true;
		}
	}

	function uploadFirmware() {
		if (file.value.files[0]) {
			const resp = firmwareUpgrade(dashboardStore.authToken, file.value.files[0]);
			resp.status = uploadStatus;
			resp.progress = (progress: number) => {
				progressDisplay.value = progress;
			}
		} else {
			popNoFile.value = true;
		}
	}

</script>

<template>
	<div class="header">
		<h1>{{t('header')}}</h1>
	</div>
	<div class="content">
		<form>
			<fieldset>
				<legend>{{t('uploadFW')}}</legend>
				<div class="ctrl-group">
					<label for="fileSelect">{{t('selectFile')}}</label>
					<input type="file" id="fileSelect" accept=".bin" ref="file" />
				</div>
				<div class="ctrl-group" v-if="progressDisplay > 0">
					<label for="upgrade">{{t('progress')}}</label>
					<progress id="upgrade" :value="progressDisplay" max="100"></progress>
				</div>
			</fieldset>
		</form>
		<div class="btn-group">
			<button id="upload" class="btn-blue" @click="popConfirmUpload = true">
				<Icon><FileUploadOutlined /></Icon>
				{{t('btnUpload')}}
			</button>
		</div>
	</div>
	<msgPopupVue mode="Alert" v-model:pop="popAuthFail">{{tg('authTMout')}}</msgPopupVue>
	<msgPopupVue mode="Confirm" v-model:pop="popConfirmUpload" @confirm-click="uploadFirmware">{{t('confirmUpload')}}</msgPopupVue>
	<msgPopupVue mode="Alert" v-model:pop="popUploadFail">{{t('uploadFail')}}</msgPopupVue>
	<msgPopupVue mode="Alert" v-model:pop="popUploadSuccess">{{t('uploadSuccess')}}</msgPopupVue>
	<msgPopupVue mode="Alert" v-model:pop="popNoFile">{{t('noFile')}}</msgPopupVue>
</template>

<i18n lang="json">
	{
		"enUS": {
			"header": "Device Firmware Upgrade",
			"uploadFW": "Upload Firmware",
			"selectFile": "Select Firmware File:",
			"progress": "Progress:",
			"btnUpload": "Upload",
			"confirmUpload": "Are you sure to upgrade??",
			"uploadFail": "Upload firmware fail!!, please retry!!",
			"uploadSuccess": "Upload successful!! Device will now reboot, back to login page in 3s",
			"noFile": "No File selected!!"
		},
		"zhCN": {
			"header": "设备固件升级",
			"uploadFW": "上传固件",
			"selectFile": "选择固件文件:",
			"progress": "进度:",
			"btnUpload": "上传",
			"confirmUpload": "确认要更新固件??",
			"uploadFail": "上传失败!!,请重试!!",
			"uploadSuccess": "上传成功!!设备将会重启, 3秒后回到登录页面",
			"noFile": "没有选择文件!!"
		}
	}
</i18n>