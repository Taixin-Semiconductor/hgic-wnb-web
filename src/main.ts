import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from '@/App.vue';
import i18n from '@/i18n';
// @ts-ignore
import { Vue3Mq } from 'vue3-mq';
import router from '@/router';
import 'normalize.css';
import '@/assets/style.css';

const pinia = createPinia();

const app = createApp(App);
app.use(i18n);
app.use(router);
app.use(pinia);
app.use(Vue3Mq);
app.mount('#app');