
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})
export class CommonService {
  constructor() { }

  CheckTaiwanID(userid: string) {
    let reg = /^[A-Z]{1}[1-2]{1}[0-9]{8}$/;  //身份證的正規表示式
    if (reg.test(userid)) {
      let s = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";  //把A取代成10,把B取代成11...的作法
      let ct = ["10", "11", "12", "13", "14", "15", "16", "17", "34", "18", "19", "20", "21",
        "22", "35", "23", "24", "25", "26", "27", "28", "29", "32", "30", "31", "33"];
      let i = s.indexOf(userid.charAt(0));
      let tempuserid: any = ct[i] + userid.substr(1, 9); //若此身份證號若是A123456789=>10123456789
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
    let reg = /^[A-Z]{1}[8-9]{1}[0-9]{8}$/;  //身份證的正規表示式
    if (reg.test(userid)) {
      let s = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";  //把A取代成10,把B取代成11...的作法
      let ct = ["10", "11", "12", "13", "14", "15", "16", "17", "34", "18", "19", "20", "21",
        "22", "35", "23", "24", "25", "26", "27", "28", "29", "32", "30", "31", "33"];
      let i = s.indexOf(userid.charAt(0));
      let tempuserid: any = ct[i] + userid.substr(1, 9); //若此身份證號若是A123456789=>10123456789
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
}
