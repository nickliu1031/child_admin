import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class MoicaService {
  private postTarget: Window | null = null;
  private timeoutId: any;
  private readonly allowedOrigin = 'http://localhost:61161';

  private messageListener?: (event: MessageEvent) => void;

  constructor(private http: HttpClient, private zone: NgZone) { }

  //#region 取得卡片資訊
  getUserCert(): Promise<any> {
    return new Promise((resolve, reject) => {
      // 開 popup
      this.postTarget = window.open(
        this.allowedOrigin + '/popupForm',
        '憑證讀取中',
        'height=200,width=200,left=100,top=20'
      );

      // 超時自動關閉
      this.timeoutId = setTimeout(() => {
        this.cleanupListener();
        this.postTarget?.close();
        this.postTarget = null;
        reject({ success: 'N', message: '尚未安裝元件或憑證未回應' });
      }, 3500);

      // 處理訊息
      this.messageListener = (event: MessageEvent) => {
        if (event.origin !== this.allowedOrigin) return;
        try {
          const ret = JSON.parse(event.data);
          if (ret.func === 'getTbs') {
            clearTimeout(this.timeoutId);
            const tbsData = { func: 'GetUserCert' };
            this.postTarget?.postMessage(JSON.stringify(tbsData), '*');

          } else if (ret.func === 'pkcs11info') {
            this.cleanupListener();
            clearTimeout(this.timeoutId);
            this.postTarget?.close();
            this.postTarget = null;
            const sn = this.setUserCert(ret);
            resolve(sn); // 成功

          } else {
            reject({ success: 'N', message: ret.func });
          }

        } catch (e: any) {
          // 解析錯誤不影響主流程
          if (console) console.error(e);
          reject({ success: 'N', message: e.message });

        }
      };
      window.addEventListener('message', this.messageListener, false);
    });
  }
  setUserCert(data: any) {
    let res = {
      success: 'N',
      message: '',
      object: {
        certSerialNumber: ''
      }
    }

    let usage = "digitalSignature";
    let slots = data.slots || [];
    let certSerialNumber = '';

    for (let slot of slots) {
      if (!slot.token || slot.token === "unknown token") continue;
      let certs = slot.token.certs || [];
      for (let cert of certs) {
        if (cert.usage === usage) {
          certSerialNumber = cert.sn;
          break;
        }
      }
    }

    res.success = 'Y';
    res.message = 'success';
    res.object = {
      certSerialNumber: certSerialNumber
    }

    return res;
  }
  //#endregion

  //#region 簽章
  MakeSignature(pin: string): Promise<any> {
    return new Promise((resolve, reject) => {
      // 開 popup
      this.postTarget = window.open(
        this.allowedOrigin + '/popupForm',
        '簽章中',
        'height=200,width=200,left=100,top=20'
      );

      // 超時自動關閉
      this.timeoutId = setTimeout(() => {
        this.cleanupListener();
        this.postTarget?.close();
        this.postTarget = null;
        reject({ success: 'N', message: '尚未安裝元件或憑證未回應' });
      }, 3500);

      // 處理訊息
      this.messageListener = (event: MessageEvent) => {
        if (event.origin !== this.allowedOrigin) return;
        try {
          const ret = JSON.parse(event.data);
          if (ret.func === 'getTbs') {
            clearTimeout(this.timeoutId);
            const tbsData = { func: 'MakeSignature' };
            this.postTarget?.postMessage(this.getSignInfo(pin), '*');
          } else if (ret.func === 'pkcs11info') {

          } else if (ret.func == "getCardAction") {
            this.postTarget?.postMessage(this.getSignInfo(pin), "*");

          } else if (ret.func == "sign") {
            clearTimeout(this.timeoutId);
            this.cleanupListener();
            this.postTarget?.close();
            this.postTarget = null;
            resolve(this.setSignInfo(ret));

          } else {
            // 未知指令，視情況可加強 reject
            // alert('unknown func ' + ret.func);
            reject({ success: 'N', message: ret.func });
          }
        } catch (e: any) {
          // 解析錯誤不影響主流程
          if (console) console.error(e);
          reject({ success: 'N', message: e.message });
        }
      };
      window.addEventListener('message', this.messageListener, false);
    });
  }
  getSignInfo(pin: string) {
    const tbs_data = {
      tbs: 'TBS',
      pin: pin,
      hashAlgorithm: "SHA256",
      signatureType: "PKCS1",
      func: 'MakeSignature'
    }

    return JSON.stringify(tbs_data)
  }
  setSignInfo(data: any) {
    const res = {
      success: 'N',
      message: '',
      object: {
        certb64: ''
      }
    }

    if (data && data.ret_code === 0) { // 簽章成功
      res.success = 'Y';
      res.message = 'success';
      res.object.certb64 = data.certb64
    } else {
      res.message = data.message + ': ' + data.message2;
    }

    return res;
  }
  //#endregion

  private cleanupListener() {
    if (this.messageListener) {
      window.removeEventListener('message', this.messageListener, false);
      this.messageListener = undefined;
    }
  }
}
