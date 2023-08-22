  /**
   * These settings will be use by status, lan & wifiBasic, so define it here
   */

  export const lanSettingsData =
  ['dhcpc_en', 'dhcpd_en', 'ipaddr', 'netmask', 'gw_ip', 'dhcp_startip', 'dhcp_endip', 'dhcp_router', 'dhcp_lease_time',
    'dhcp_dns1', 'dhcp_dns2'] as const;

  export const wifiBasicSettingsData =
  ['wifi_mode', 'wifi_keymgmt', 'wifi_ssid', 'wifi_passwd', 'wifi_r_ssid', 'wifi_r_keymgmt', 'wifi_r_passwd', 'wifi_ap_hide'] as const;

  export type lanSettings = {
    [key in typeof lanSettingsData[number]]: string;
  }

  export type wifiBasicSettings = {
    [key in typeof wifiBasicSettingsData[number]]: string;
  }