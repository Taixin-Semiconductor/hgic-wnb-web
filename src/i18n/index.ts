// @ts-ignore
import { createI18n } from "vue-i18n";

const setWebLang = () => {
  switch(navigator.language.split('-')[0]) {
  case 'zh':
    return 'zhCN';
  case 'en':
    return 'enUS';
  default:
    return 'enUS';
  }
}

const i18n = createI18n({
  legacy: false,
  locale: setWebLang(),
  fallbackLocale: 'en-US',
  messages: {
    'enUS': {
      'invalidInput': 'Input is not valid!!',
      'emptyInput': 'Input cannot be empty!!',
      'authTMout': 'Login timout, Back to login page in 3s!!',
      'pageLoadErr': 'Page Load Error, Please reflesh page!!',
      'applySuccess': 'Settings Applied!!',
      'applyFail': 'Fail to apply settings!!',
      'enable': 'Enable',
      'disable': 'Disable',
      'wifiModeAP': 'Access Point',
      'wifiModeSTA': 'Station',
      'wifiModeAPSTA': 'Repeater'
    },
    'zhCN': {
      'invalidInput': '输入非法!!',
      'emptyInput': '输入不能为空!!',
      'authTMout': '登入超时，3秒后回到登录页面!!',
      'pageLoadErr': '页面加载失败!!请重新刷新!!',
      'applySuccess': '配置应用成功!!',
      'applyFail': '配置应用失败!!',
      'enable': '启用',
      'disable': '关闭',
      'wifiModeAP': '接入点',
      'wifiModeSTA': '客户端',
      'wifiModeAPSTA': '扩展器'
    }
  }
});

export default i18n;