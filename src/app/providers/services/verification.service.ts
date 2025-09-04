
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class VerificationService {

  constructor(private http: HttpClient) {}

  sendverificationcode(email: string = ''): Observable<any> {
    // 調用後端 API 發送驗證碼
      return this.http.post(`/admin/api/verification/send-verification-code`, { email });
  }

  validateAndSave(data: any): Observable<any> {
    return this.http.post(`/admin/api/verification/submit`, data);
  }
}

// 手機號碼驗證器（台灣格式為例，09 開頭，後面接 8 碼數字）
export function PhoneNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      const phoneNumberPattern = /^09\d{8}$/; // 台灣手機號碼格式
      return phoneNumberPattern.test(value) ? null : { invalidPhoneNumber: true };
  };
}

// 身分證字號驗證
export function IdNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) {
      return null; // 如果輸入為空，則不報錯
    }

    // 檢查基本格式
    const idNumberPattern = /^[A-Z][A-Z0-9]{9}$/;
    if (!idNumberPattern.test(value)) {
      return { invalidIdNumber: true }; // 基本格式不符合
    }

    // 分別檢查三種格式，任一種通過即可
    if (checkTaiwanID(value) || checkTaiwanARC(value) || checkTaiwanOARC(value)) {
      return null; // 通過驗證
    }

    return { invalidIdNumber: true }; // 三種格式都不符合
  };
}

// 檢核台灣身分證字號
function checkTaiwanID(userid: string): boolean {
  // 檢查第二碼是否為 1 或 2
  if (!/^[A-Z][1-2][0-9]{8}$/.test(userid)) {
    return false;
  }

  return calculateChecksum(userid);
}

// 檢核新版外籍居留證號碼
function checkTaiwanARC(userid: string): boolean {
  // 檢查第二碼是否為 8 或 9
  if (!/^[A-Z][8-9][0-9]{8}$/.test(userid)) {
    return false;
  }

  return calculateChecksum(userid);
}

// 檢核舊版外籍居留證號碼
function checkTaiwanOARC(userid: string): boolean {
  // 檢查第二碼是否為 A、B、C 或 D
  if (!/^[A-Z][ABCD][0-9]{8}$/.test(userid)) {
    return false;
  }

  const conver = "ABCDEFGHJKLMNPQRSTUVXYWZIO";
  const weights = [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1];

  const id = String(conver.indexOf(userid[0]) + 10) +
            String((conver.indexOf(userid[1]) + 10) % 10) +
            userid.slice(2);

  let checkSum = 0;
  for (let i = 0; i < id.length; i++) {
    checkSum += parseInt(id[i]) * weights[i];
  }

  return checkSum % 10 === 0;
}

// 共用的檢查碼計算函數（給身分證和新版居留證使用）
function calculateChecksum(userid: string): boolean {
  const s = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const ct = ["10", "11", "12", "13", "14", "15", "16", "17", "34", "18", "19", "20", "21",
    "22", "35", "23", "24", "25", "26", "27", "28", "29", "32", "30", "31", "33"];

  const i = s.indexOf(userid.charAt(0));
  if (i === -1) return false;

  const tempuserid = ct[i] + userid.substr(1, 9);
  let sum = parseInt(tempuserid[0]);

  for (let i = 1; i <= 9; i++) {
    sum += parseInt(tempuserid[i]) * (10 - i);
  }
  sum += parseInt(tempuserid[10]);

  return sum % 10 === 0;
}

// 驗證是否為空陣列
export function ArrayRequired(control: AbstractControl): ValidationErrors | null {
  return (control.value && Array.isArray(control.value) && control.value.length > 0)
    ? null
    : { arrayRequired: true };
}
