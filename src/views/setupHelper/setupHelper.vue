<script setup lang="ts">
	  // @ts-ignore
	import { useI18n } from 'vue-i18n';
	import { RouterLink, RouterView } from 'vue-router';

	const { t } = useI18n({
		inheritLocale: true,
		useScope: 'local'
	});

</script>

<template>
	<div class="header">
		<h1>{{t('header')}}</h1>
		<div class="tabs">
			<ul class="tab-list">
				<li class="tab-item">
					<RouterLink :to="{ name: 'modeSelect' }">{{t('opMode')}}</RouterLink>
				</li>
				<li class="tab-item">
					<RouterLink :to="{ name: 'configDevice' }">{{t('config')}}</RouterLink>
				</li>
				<li class="tab-item">
					<RouterLink :to="{ name: 'confirmConfig' }">{{t('confirm')}}</RouterLink>
				</li>
			</ul>
		</div>
	</div>
	<div class="content">
		<RouterView></RouterView>
	</div>
</template>

<i18n lang="json">
	{
		"enUS": {
			"header": "Setup Helper",
			"opMode": "Operation Mode",
			"config": "Configuration",
			"confirm": "Confirm Settings"
		},
		"zhCN": {
			"header": "设置向导",
			"opMode": "工作模式",
			"config": "设备配置",
			"confirm": "确认配置"
		}
	}
</i18n>