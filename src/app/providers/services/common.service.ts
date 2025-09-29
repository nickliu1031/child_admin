
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { StorageService } from '../../pages/auth/storage.service';
import { SweetAlertService } from '../../providers/services/sweetalert.service';

type getTodayDate_option_type = 'yyyymmdd' | 'yyyy/mm/dd' | 'yyyy-mm-dd' | 'yyymmdd' | 'yyyymmddhhmmss';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  constructor(
    private router: Router,
    private storageService: StorageService,
    private sweetAlertService: SweetAlertService,
  ) { }

  async timeout_alert() {
    await this.storageService.remove('user')

    if (typeof window !== 'undefined') {
      // 瀏覽器環境
      alert('登入逾時，請重新登入');
      this.router.navigate(['/login']);
      setTimeout(() => {
        window.location.reload();
      }, 200);
    } else {
      // 伺服器環境
      this.router.navigate(['/login']);
    }
  }

  CheckTaiwanID(userid: string) {
    let reg = /^[A-Z]{1}[1-2]{1}[0-9]{8}$/;  //身分證的正規表示式
    if (reg.test(userid)) {
      let s = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";  //把A取代成10,把B取代成11...的作法
      let ct = ["10", "11", "12", "13", "14", "15", "16", "17", "34", "18", "19", "20", "21",
        "22", "35", "23", "24", "25", "26", "27", "28", "29", "32", "30", "31", "33"];
      let i = s.indexOf(userid.charAt(0));
      let tempuserid: any = ct[i] + userid.substr(1, 9); //若此身分證號若是A123456789=>10123456789
      let num = tempuserid.charAt(0) * 1;
      for (i = 1; i <= 9; i++) {
        num = num + tempuserid.charAt(i) * (10 - i);
      }
      num += tempuserid.charAt(10) * 1;

      if ((num % 10) == 0) {
        return true;
      }
      else {
        return false;
      }
    }
    else {
      return false;
    }
  }
  /**
  * 檢核 外籍身分證字號(新)
  * @param userid
  * @returns  true or false
  * @example
  * const val = 'A823456788';
  * const chk_id = this.funcService.CheckTaiwanARC(val);
  * //
  */
  CheckTaiwanARC(userid: string) {
    let reg = /^[A-Z]{1}[8-9]{1}[0-9]{8}$/;  //身分證的正規表示式
    if (reg.test(userid)) {
      let s = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";  //把A取代成10,把B取代成11...的作法
      let ct = ["10", "11", "12", "13", "14", "15", "16", "17", "34", "18", "19", "20", "21",
        "22", "35", "23", "24", "25", "26", "27", "28", "29", "32", "30", "31", "33"];
      let i = s.indexOf(userid.charAt(0));
      let tempuserid: any = ct[i] + userid.substr(1, 9); //若此身分證號若是A123456789=>10123456789
      let num = tempuserid.charAt(0) * 1;
      for (i = 1; i <= 9; i++) {
        num = num + tempuserid.charAt(i) * (10 - i);
      }
      num += tempuserid.charAt(10) * 1;

      if ((num % 10) == 0) {
        return true;
      }
      else {
        return false;
      }
    }
    else {
      return false;
    }
  }
  /**
   * 檢核 外籍身分證字號(舊)
   * @param userid
   * @returns  true or false
   * @example
   * const val = 'AB12345678';
   * const chk_id = this.funcService.CheckTaiwanOARC(val);
   * //
   */
  CheckTaiwanOARC(userid: string) {
    let id = userid;

    let verification = id.match("^[A-Z][ABCD]\\d{8}$")
    if (!verification) {
      return false
    }

    let conver = "ABCDEFGHJKLMNPQRSTUVXYWZIO"
    let weights = [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1]

    id = String(conver.indexOf(id[0]) + 10) + String((conver.indexOf(id[1]) + 10) % 10) + id.slice(2);

    let checkSum = 0
    for (let i = 0; i < id.length; i++) {
      let c = parseInt(id[i])
      let w = weights[i]
      checkSum += c * w
    }

    return checkSum % 10 == 0
  }


  /**
   * 取得今日字串日期格式
   * @param type 傳入日期字串
   * @returns obj
   * @example
   * result = getTodayDate('yyyymmdd')
   */

  getTodayDate(type: getTodayDate_option_type, _date?: any) {
    const today = _date ? new Date(_date) : new Date();

    // 取得年、月、日
    let year: any = today.getFullYear();
    const month: any = this.padStartWithZero(today.getMonth() + 1, 2); // 注意月份是從 0 開始，所以要加 1
    const day: any = this.padStartWithZero(today.getDate(), 2);
    const hours = this.padStartWithZero(today.getHours(), 2);
    const minutes = this.padStartWithZero(today.getMinutes(), 2);
    const seconds = this.padStartWithZero(today.getSeconds(), 2);

    // 處理民國年份
    if (type === 'yyymmdd') {
      year = (year - 1911).toString();
      year = year.length < 2 ? '0' + year : year; // 確保年份為兩位數
    } else {
      year = year.toString();
    }

    let formattedDate = '';
    if (type === 'yyyymmdd') {
      formattedDate = `${year}${month}${day}`;
    } else if (type === 'yyyy/mm/dd') {
      formattedDate = `${year}/${month}/${day}`;
    } else if (type === 'yyyy-mm-dd') {
      formattedDate = `${year}-${month}-${day}`;
    } else if (type === 'yyymmdd') {
      formattedDate = `${year}${month}${day}`;
    } else if (type === 'yyyymmddhhmmss') {
      formattedDate = `${year}${month}${day}${hours}${minutes}${seconds}`;
    }

    return formattedDate;
  }
  /**
 * 在數字前面補零以達到最大長度
 * @param {number} num - 要處理的數字
 * @param {number} maxLength - 目標最大長度
 * @returns {string} - 補零後的字串
 * @example
 * result = padStartWithZero(7, 3)
 */
  padStartWithZero(num: number, maxLength: number) {
    let str = num.toString();
    while (str.length < maxLength) {
      str = '0' + str;
    }
    return str;
  };

  async handleError(err: any) {
    let errorMessage = '更新過程中發生未知錯誤';

    if (err instanceof HttpErrorResponse) {
      errorMessage = err.error?.message || `HTTP Error: ${err.status}`;
    } else if (err instanceof Error) {
      errorMessage = err.message;
    } else if (typeof err === 'string') {
      errorMessage = err;
    } else {
      errorMessage = JSON.stringify(err);
    }

    // 顯示錯誤訊息
    await this.sweetAlertService.showError(`發生錯誤: ${errorMessage}`);
  }

  //日期轉換成年齡
  getAgeString(birthStr: string): string {
    if (!birthStr) return '';

    const birthDate = new Date(birthStr);
    const today = new Date();

    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    return `${years}Y/${months}M/${days}D`;
  }

  // 測試功能可用帳號
  isRoleAllow() {
    const allowAccounts = [
      'devadmin',
      'admin',
      'role1test',
      'role3test',
      'role4test',
      'role5test',
      'role6test',
      'n4874790@gmail.com',
    ];
    return allowAccounts;
  }
}
