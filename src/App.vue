<script setup lang="ts">
  import { RouterView } from 'vue-router';
  // @ts-ignore
  import faviconRaw from '@/assets/smallLogo.svg?raw';
  import { encodeSvg } from '@/utils';

  document.head.innerHTML += '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,' + encodeSvg(faviconRaw) + '" />';
</script>

<template>
  <RouterView></RouterView>
</template>