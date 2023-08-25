import { defineStore } from 'pinia';
import { ref } from 'vue';
import { WIFI_MODE } from '@/utils';
import { strObj } from '@/utils';

/**
 * Basic configuration data for dashboard, authToken, what functionality to be enable
 */
export const useDashboardStore = defineStore('dashboard', () => {
  const authToken = ref<string>('');
  const inited = ref<boolean>(false);
  const dhcpdEn = ref<boolean>(false);
  const gmacEn = ref<boolean>(false);

  return { authToken, inited, dhcpdEn, gmacEn }
});

/**
 * Store getted form data, speed up page access
 */
export const useFormDataStore = defineStore('formData', () => {
  const dataStore = ref<{[index: string]: strObj}>({});
  return { dataStore }
});

/**
 * SetupHelper's data
 */
export const useSetupHelperStore = defineStore('setupHelperData', () => {
  const deviceOpMode = ref<WIFI_MODE>(WIFI_MODE.NONE);

  return { deviceOpMode }
});