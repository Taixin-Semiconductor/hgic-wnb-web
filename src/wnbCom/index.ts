import { strObj, WIFI_MODE } from "@/utils";
import { Ref } from 'vue';
//import { type Router } from 'vue-router'
import { formDataStore } from '@/store';

const settingsPath = '/post.action';
const firmwareUploadPath = '/fwupg.data';
const authPath = '/auth.action';

const US = String.fromCharCode(31);
const GS = String.fromCharCode(29);

/**
 * Wrapper for fetch API with timeout
 * @param  {RequestInfo |    URL}         input fetch's input
 * @param  {RequestInit}    init fetch's resp init option
 * @return {Promise}             null if timeout, standard fetch resp if OK
 */
async function fetchTimeOut(input: RequestInfo | URL, init?: RequestInit): Promise<Response | null> {
  const abortController = new AbortController();
  const { signal } = abortController;
  const fetchPromise = fetch(input, { ...init, signal });
  const timer = setTimeout(() => abortController.abort(), 5000);

  try {
    const resp = await fetchPromise;
    clearTimeout(timer);
    return resp;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

/**
 * WNB Fetch Options
 */
export class fetchOptions implements RequestInit {
  method: string | undefined;
  headers: HeadersInit | undefined;
  body: BodyInit | null | undefined;
  constructor(body: string | ArrayBuffer, token: string) {
    this.method = 'POST';
    this.headers = {
      'Content-Type': 'text/plain; charset=UTF-8',
      'Auth-Token': token
    };
    this.body = body;
  }
}

/**
 * WNBCom Return status
 */
export const enum RET {
  OK, FAIL, AUTH_FAIL, TIME_OUT
}

/**
 * Authorization Return data
 */
interface authorizationRet {
  authToken: string;
  state: RET;
}

/**
 * Device Authorization
 * @param  {string}                    passwd Auth Password
 * @return {Promise<authorizationRet>}        Return data
 */
export async function authorization(passwd: string): Promise<authorizationRet> {
  const encoder = new TextEncoder();
  var encodedPasswd = "";
  (encoder.encode(passwd) as unknown as Array<number>).forEach(e => encodedPasswd += e.toString(16))
  //const resp = await fetch(authPath, new fetchOptions(encodedPasswd, ''));
  const resp = await fetchTimeOut(authPath, new fetchOptions(encodedPasswd, ''));
  var ret = {} as authorizationRet;
  if (!resp) {
    ret.state = RET.TIME_OUT;
    return ret;
  }
  if (resp.ok) {
    try {
      ret.authToken = await resp.text();
      ret.state = RET.OK;
    } catch {
      ret.state = RET.FAIL;
    }
  } else if (resp.status === 401) {
    ret.state = RET.AUTH_FAIL;
  } else {
    ret.state = RET.FAIL;
  }
  return ret;
}

/**
 * Send a empty POST request to ping device
 * @param  {string}       authToken AuthToken
 * @return {Promise<RET>}           Response Status
 */
export async function wnbPing(authToken: string): Promise<RET> {
  //const resp = await fetch(settingsPath, new fetchOptions('', authToken));
  const resp = await fetchTimeOut(settingsPath, new fetchOptions('', authToken));
  if (!resp)
    return RET.TIME_OUT;
  if (resp.ok)
    return RET.OK;
  else if (resp.status === 401)
    return RET.AUTH_FAIL;
  else
    return RET.FAIL;
}

function array2StringGet(settingList: readonly string[]): string {
  return settingList.map((e) => e + '=?').join(US);
}

function object2StringSet(settingObject: strObj): string {
  var settings2Apply = Object.keys(settingObject).map((e) => e + '=' + settingObject[e]);
  // order matter!! savecfg must be first
  //settings2Apply.push('savecfg');
  // Do apply cfg in saveApplyBtn for check settings to function
  //settings2Apply.push('applycfg');
  return settings2Apply.join(US);
}

interface settingsRet {
  settings: strObj;
  state: RET;
}

/**
 * Get WNB device settings
 * @param  {Array<string>}        settingList Settings List
 * @param  {string}               authToken     AuthToken
 * @return {Promise<settingsRet>}               Return data
 */
export async function getSettings(settingList: readonly string[], authToken: string): Promise<settingsRet> {
  //const resp = await fetch(settingsPath, new fetchOptions(array2StringGet(settingList), authToken));
  const resp = await fetchTimeOut(settingsPath, new fetchOptions(array2StringGet(settingList), authToken));
  var ret = {} as settingsRet;
  if (!resp) {
    ret.settings = {};
    ret.state = RET.TIME_OUT;
    return ret;
  }
  if (resp.ok) {
    try {
      ret.settings = await resp.json();
      ret.state = RET.OK;
    } catch {
      ret.state = RET.FAIL;
    }
  } else if (resp.status === 401) {
    ret.state = RET.AUTH_FAIL;
  } else {
    ret.state = RET.FAIL;
  }
  return ret;
}

/**
 * Common Function for getting page Data
 * @param {string}        authToken  AuthToken
 * @param {readonly   string[]} settingList   Settings List
 * @param {string}        storeName  setting store name
 * @param {formDataStore} store      Pina store formData
 * @param {Ref<any>}      dataRef    Page reactiveData Ref
 * @param {Ref<boolean>}  loadFail   Load fail Ref
 * @param {Ref<boolean>}  authFail   Auth fail Ref
 * @param {()         =>         void}        logOutFn      Logout callback function
 */
export async function loadPageData(
  authToken: string,
  settingList: readonly string[],
  storeName: string,
  store: formDataStore,
  dataRef: Ref<any>,
  loadFail: Ref<boolean>,
  authFail: Ref<boolean>,
  logOutFn: () => void
  ) {
  if (storeName in store) {
    Object.assign(dataRef.value, store[storeName]);
  } else {
    const resp = await getSettings(settingList, authToken);
    if (resp.state === RET.OK) {
      Object.assign(store, { [storeName]: { ...resp.settings }});
      Object.assign(dataRef.value, { ...resp.settings });
    } else if (resp.state === RET.AUTH_FAIL) {
      authFail.value = true;
      logOutFn();
    } else {
      loadFail.value = true;
    }
  }
}
/*
export async function checkTimeout(dataSet: {
  authToken: string,
  checkInterval: number,
  logoutTime: number,
  popAuthFail: Ref<boolean>,
  popLoadFail: Ref<boolean>,
  route: Router
}) {

}
*/
/**
 * Apply settings to WNB device
 * @param  {strObj}               settingObject Settings Object
 * @param  {strObj}
 * @param  {string}               authToken     AuthToken
 * @return {Promise<settingsRet>}               Return data
 */
export async function applySettings(settingObject: strObj, authToken: string): Promise<settingsRet> {
  //const resp = await fetch(settingsPath, new fetchOptions(object2StringSet(settingObject), authToken));
  const resp = await fetchTimeOut(settingsPath, new fetchOptions(object2StringSet(settingObject), authToken));
  var ret = {} as settingsRet;
  if (!resp) {
    ret.state = RET.TIME_OUT;
    return ret;
  }
  if (resp.ok) {
    ret.state = RET.OK
  } else if (resp.status === 401) {
    ret.state = RET.AUTH_FAIL;
  } else {
    ret.state = RET.FAIL;
  }
  return ret;
}

interface sysInfoRet {
  textStr: string;
  state: RET;
}

async function fetchSysInfo(cmd: string, authToken: string): Promise<sysInfoRet> {
  //const resp = await fetch(settingsPath, new fetchOptions(cmd, authToken));
  const resp = await fetchTimeOut(settingsPath, new fetchOptions(cmd, authToken));
  var ret = {} as sysInfoRet;
  if (!resp) {
    ret.textStr = '';
    ret.state = RET.TIME_OUT;
    return ret;
  }
  if (resp.ok) {
    try  {
      ret.textStr = await resp.text();
      ret.state = RET.OK;
    } catch {
      ret.state = RET.FAIL;
    }
  } else if (resp.status === 401) {
    ret.state = RET.AUTH_FAIL;
  } else {
    ret.state = RET.FAIL;
  }
  return ret;
}

/**
 * Device config class
 */
export class deviceConfigClass {
  cfgInitFlag: boolean;
  wifiMode: WIFI_MODE;
  sysAppDHCPD: boolean;
  fixWiFiMode: boolean;
  noAdvWebCfg: boolean;
  noAPSTAmode: boolean;
  noWebAuth: boolean;
  saeEn: boolean;
  oweEn: boolean;
  constructor (cfgInitFlag: boolean,
    wifiMode: WIFI_MODE,
    sysAppDHCPD: boolean,
    fixWiFiMode: boolean,
    noAdvWebCfg: boolean,
    noAPSTAmode: boolean,
    noWebAuth: boolean,
    saeEn: boolean,
    oweEn: boolean
    ) {
    this.cfgInitFlag = cfgInitFlag;
    this.wifiMode = wifiMode;
    this.sysAppDHCPD = sysAppDHCPD;
    this.fixWiFiMode = fixWiFiMode;
    this.noAdvWebCfg = noAdvWebCfg;
    this.noAPSTAmode = noAPSTAmode;
    this.noWebAuth = noWebAuth;
    this.saeEn = saeEn;
    this.oweEn = oweEn;
  }
}

interface deviceConfigRet {
  deviceConfig: deviceConfigClass;
  state: RET;
}

export async function deviceConfig(authToken: string): Promise<deviceConfigRet> {
  const resp = await fetchSysInfo('device_cfg', authToken);
  var ret = {} as deviceConfigRet;
  ret.state = resp.state;
  if (resp.state === RET.OK) {
    if (resp.textStr.length === 0) {
      // No data, put some default value in
      ret.deviceConfig = new deviceConfigClass(false, WIFI_MODE.AP, true, false, false, false, false, false, false);
      return ret;
    }
    var deviceConfig = resp.textStr.split(US);
    ret.deviceConfig = new deviceConfigClass(
      deviceConfig[0] === '1' ? true : false,
      deviceConfig[1] as WIFI_MODE,
      deviceConfig[2] === '1' ? true : false,
      deviceConfig[3] === '1' ? true : false,
      deviceConfig[4] === '1' ? true : false,
      deviceConfig[5] === '1' ? true : false,
      deviceConfig[6] === '1' ? true : false,
      deviceConfig[7] === '1' ? true : false,
      deviceConfig[8] === '1' ? true : false
      );
  }
  return ret;
}

/**
 * Connection status class
 */
export class connStatClass {
  connected: boolean;
  rssi: number;
  evm: number;
  channel: number;
  constructor(connected: boolean, rssi: number, evm: number, channel: number) {
    this.connected = connected;
    this.rssi = rssi;
    this.evm = evm;
    this.channel = channel;
  }
}

interface connStatRet {
  connStat: connStatClass;
  state: RET;
}

/**
 * Connection status get
 * @param  {string}               authToken AuthToken
 * @return {Promise<connStatRet>}           Return data
 */
export async function connStat(authToken: string): Promise<connStatRet> {
  const resp = await fetchSysInfo('conn_state', authToken);
  var ret = {} as connStatRet;
  ret.state = resp.state;
  if (resp.state === RET.OK) {
    var stat = resp.textStr.split(US);
    ret.connStat = new connStatClass(
      stat[0] === '1' ? true : false,
      parseInt(stat[1]),
      parseInt(stat[2]),
      parseInt(stat[3])
      );
  }
  return ret;
}

export class staInfoClass {
  aid: number;
  ps: boolean;
  mac: string;
  ip: string;
  rssi: number;
  evm: number;
  tx_snr: number;
  rx_snr: number;
  constructor(
    aid: number, ps: boolean, mac: string, ip: string, rssi: number, evm: number, tx_snr: number, rx_snr: number
    ) {
    this.aid = aid;
    this.ps = ps;
    this.mac = mac;
    this.ip = ip;
    this.rssi = rssi;
    this.evm = evm;
    this.tx_snr = tx_snr;
    this.rx_snr = rx_snr;
  }
}

interface stationListRet {
  staList: staInfoClass[];
  state: RET;
}

/**
 * Connected station list get
 * @param  {string}                  authToken AuthToken
 * @return {Promise<stationListRet>}           Return data
 */
export async function stationList(authToken: string): Promise<stationListRet> {
  const resp = await fetchSysInfo('stalist', authToken);
  var ret = {} as stationListRet;
  ret.state = resp.state;
  ret.staList = new Array();
  if (resp.state === RET.OK) {
    if (resp.textStr.length === 0) // Return empty array if no data
      return ret;
    var _staList = resp.textStr.split(GS);
    for (let i = 0; i < _staList.length; i++) {
      let staInfo = _staList[i].split(US);
      ret.staList[i] = new staInfoClass(
        parseInt(staInfo[0]),
        staInfo[1] === '1' ? true : false,
        staInfo[2],
        staInfo[3],
        parseInt(staInfo[4]),
        parseInt(staInfo[5]),
        parseInt(staInfo[6]),
        parseInt(staInfo[7])
        );
    }
    // Do AID sort
    ret.staList.sort((a, b) => {
      if (a.aid < b.aid)
        return -1;
      if (a.aid > b.aid)
        return 1;
      return 0;
    });
  }
  return ret;
}

export class apInfoClass {
  bssid: string;
  ssid: string;
  encrypt: boolean;
  signal: number;
  freq: string;
  constructor(bssid: string, ssid: string, encrypt: boolean, signal: number, freq: string) {
    this.bssid = bssid;
    this.ssid = ssid;
    this.encrypt = encrypt;
    this.signal = signal;
    this.freq = freq;
  }
}

interface scanListRet {
  scanList: apInfoClass[];
  state: RET;
}

/**
 * Scan list of ap
 * @param  {string}               authToken AuthToken
 * @return {Promise<scanListRet>}           Return Data
 */
export async function fetchScanList(authToken: string): Promise<scanListRet> {
  const resp1 = await fetch(settingsPath, new fetchOptions('scanap', authToken));
  //const resp1 = await fetchTimeOut(settingsPath, new fetchOptions('scanap', authToken))
  var ret = {} as scanListRet;
  ret.scanList = new Array();
  if (!resp1) {
    ret.state = RET.TIME_OUT;
    return ret;
  }
  if (resp1.ok) {
    await new Promise((Tout) => setTimeout(Tout, 5000));
    const resp2 = await fetchSysInfo('scanlist', authToken);
    ret.state = resp2.state;
    if (resp2.state === RET.OK) {
      var apList: string[]
      if (resp2.textStr.length === 0)
        apList = []
      else
        var apList = resp2.textStr.split(GS);
      for (let i = 0; i < apList.length; i++) {
        let apInfo = apList[i].split(US);
        ret.scanList[i] = new apInfoClass(
          apInfo[0],
          apInfo[1],
          apInfo[2] === '1' ? true : false,
          parseInt(apInfo[3]),
          apInfo[4]
          );
      }
      // Do some sorting (do signal strenght base sorting)
      ret.scanList.sort((a, b) => {
        if (a.signal > b.signal)
          return -1;
        if (a.signal < b.signal)
          return 1;
        return 0;
      });
      /*
      ret.scanList.sort((a, b) => {
        if (a.freq < b.freq)
          return -1;
        if (a.freq > b.freq)
          return 1;
        return 0;
      });
      */
    }
  } else if (resp1.status === 401) {
    ret.state = RET.AUTH_FAIL;
  } else {
    ret.state = RET.FAIL;
  }
  return ret;
}

export class dhcpLeaseClass {
  mac: string;
  ip: string;
  constructor(mac: string, ip: string) {
    this.mac = mac;
    this.ip = ip;
  }
}

interface dhcpLeaseListRet {
  leaseList: dhcpLeaseClass[];
  state: RET;
}

/**
 * DHCP Server lease get
 * @param  {string}                    authToken authToken
 * @return {Promise<dhcpLeaseListRet>}           Return Data
 */
export async function dhcpLeaseList(authToken: string): Promise<dhcpLeaseListRet> {
  const resp = await fetchSysInfo('dhcp_leaselist=?', authToken);
  var ret = {} as dhcpLeaseListRet;
  ret.leaseList = new Array();
  ret.state = resp.state;
  if (resp.state === RET.OK) {
    if (resp.textStr.length === 0) // Return empty array if no data
      return ret;
    var leaseList = resp.textStr.split(GS); 
    for (let i = 0; i < leaseList.length; i++) {
      let lease = leaseList[i].split(US);
      ret.leaseList[i] = new dhcpLeaseClass(
        lease[0],
        lease[1]
        );
    }
  }
  return ret;
}

export class clientInfoClass {
  type: 'Wired' | 'Wireless';
  mac: string
  ip: string
  signal: number;
  constructor(type: 'Wired' | 'Wireless', mac: string, ip: string, signal: number) {
    this.type = type;
    this.mac = mac;
    this.ip = ip;
    this.signal = signal;
  }
}

interface clientListRet {
  clientList: clientInfoClass[];
  state: RET;
}

export async function clientList(authToken: string) {
  const resp1 = await stationList(authToken);
  const resp2 = await dhcpLeaseList(authToken);
  var ret = {} as clientListRet;
  ret.clientList = new Array();
  if (resp1.state === RET.OK && resp2.state === RET.OK) {
    // Put stationList in
    resp1.staList.forEach((staInfo) => {
      ret.clientList.push(new clientInfoClass(
        'Wireless',
        staInfo.mac,
        staInfo.ip === '0.0.0.0' ? '-' : staInfo.ip,
        staInfo.rssi
        ));
    });
    // Merge dhcpClient
    resp2.leaseList.forEach((lease) => {
      // Check for duplication
      if (!resp1.staList.find(staInfo => lease.mac === staInfo.mac))
        ret.clientList.push(new clientInfoClass('Wired', lease.mac, lease.ip, 0));
    });
    ret.state = RET.OK;
  } else if (resp1.state === RET.AUTH_FAIL || resp2.state === RET.AUTH_FAIL) {
    ret.state = RET.AUTH_FAIL;
  } else {
    ret.state = RET.FAIL;
  }
  return ret;
}

async function deviceCommand(cmd: string, authToken: string): Promise<RET> {
  //const resp = await fetch(settingsPath, new fetchOptions(cmd, authToken));
  const resp = await fetchTimeOut(settingsPath, new fetchOptions(cmd, authToken));
  if (!resp)
    return RET.TIME_OUT;
  if (resp.ok)
    return RET.OK;
  else if (resp.status === 401)
    return RET.AUTH_FAIL;
  else
    return RET.FAIL;
}

/**
 * Reboot Device
 * @param  {string}       authToken AuthToken
 * @return {Promise<RET>}           RET
 */
export async function reboot(authToken: string): Promise<RET> {
  return deviceCommand('reset', authToken);
}

/**
 * Load Factory Default
 * @param  {string}       authToken AuthToken
 * @return {Promise<RET>}           RET
 */
export async function loadDef(authToken: string): Promise<RET> {
  return deviceCommand('loaddef', authToken);
}

interface uploadCallback {
  progress: (progress: number) => void,
  status: (status: RET) => void
}

/**
 * Upload firmware to wnb
 * @param  {string}                 authToken AuthToken
 * @param  {XMLHttpRequestBodyInit} file      File to upload
 * @return {uploadCallback}                   uploadCallback
 */
export function firmwareUpgrade(authToken: string, file: XMLHttpRequestBodyInit): uploadCallback {
  const xhr = new XMLHttpRequest();
  var ret = {} as uploadCallback;
  xhr.open('POST', firmwareUploadPath);
  xhr.onreadystatechange = () => {
    if (xhr.readyState === 4 && xhr.status === 200) {
      ret.status(RET.OK);
    } else if (xhr.status === 401) {
      ret.status(RET.AUTH_FAIL);
    }
  }
  xhr.upload.onerror = () => {
    ret.progress(0);
    ret.status(RET.FAIL);
  }
  xhr.upload.onprogress = (event) => {
    if (event.lengthComputable) {
      ret.progress(Math.round(event.loaded / event.total * 100));
    }
  }
  xhr.setRequestHeader('Content-Type', 'data/binary');
  xhr.setRequestHeader('Auth-Token', authToken);
  xhr.responseType = 'json';
  xhr.send(file);
  return ret;
}
