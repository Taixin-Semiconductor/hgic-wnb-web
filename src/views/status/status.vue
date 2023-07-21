<script setup lang="ts">
  // @ts-ignore
  import { useI18n } from 'vue-i18n';
  import { RouterLink, RouterView } from 'vue-router';
  import { Icon } from '@vicons/utils';
  import {
    InfoOutlined,
    NetworkPingOutlined,
    NetworkCheckOutlined
  } from '@vicons/material'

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
          <RouterLink :to="{ name: 'statusOverview' }">
            <Icon><InfoOutlined /></Icon>
            {{t('Overview')}}
          </RouterLink>
        </li>
        <li class="tab-item">
          <RouterLink :to="{ name: 'statusLAN' }">
            <Icon><NetworkPingOutlined /></Icon>
            {{t('LAN')}}
          </RouterLink>
        </li>
        <li class="tab-item">
          <RouterLink :to="{ name: 'statusWireless' }">
            <Icon><NetworkCheckOutlined /></Icon>
            {{t('Wireless')}}
          </RouterLink>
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
      "header": "Device Status",
      "Overview": "Overview",
      "LAN": "LAN",
      "Wireless": "Wireless"
    },
    "zhCN": {
      "header": "设备状态",
      "Overview": "概览",
      "LAN": "网络",
      "Wireless": "无线"
    }
  }
</i18n>