<script setup lang="ts">
  import { ref } from 'vue';
  import { RouterView } from 'vue-router';
  import menuVue from '@/components/menu.vue';

  const menuToggle = ref<boolean>(false);

  
</script>

<template>
  <div id="layout" :class="{ active: menuToggle }">
    <!-- Menu toggle -->
    <a href="#menu" id="menuLink" :class="{ active: menuToggle }" @click="menuToggle = !menuToggle">
      <!-- Hamburger icon -->
      <span></span>
    </a>
    <menuVue :menu-toggle="menuToggle"></menuVue>
  </div>
  <div id="main">
    <RouterView></RouterView>
  </div>
</template>
