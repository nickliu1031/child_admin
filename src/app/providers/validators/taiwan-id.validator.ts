// 自定義驗證器的檔案位置: validators/taiwan-id.validator.ts

import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class TaiwanIDValidators {
    // 引入三個檢核函數
    static CheckTaiwanID(userid: string): boolean {
        let reg = /^[A-Z]{1}[1-2]{1}[0-9]{8}$/;
        if (reg.test(userid)) {
            let s = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            let ct = ["10", "11", "12", "13", "14", "15", "16", "17", "34", "18", "19", "20", "21",
                "22", "35", "23", "24", "25", "26", "27", "28", "29", "32", "30", "31", "33"];
            let i = s.indexOf(userid.charAt(0));
            let tempuserid: any = ct[i] + userid.substr(1, 9);
            let num = tempuserid.charAt(0) * 1;
            for (i = 1; i <= 9; i++) {
                num = num + tempuserid.charAt(i) * (10 - i);
            }
            num += tempuserid.charAt(10) * 1;

            return (num % 10) === 0;
        }
        return false;
    }

    static CheckTaiwanARC(userid: string): boolean {
        let reg = /^[A-Z]{1}[8-9]{1}[0-9]{8}$/;
        if (reg.test(userid)) {
            let s = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            let ct = ["10", "11", "12", "13", "14", "15", "16", "17", "34", "18", "19", "20", "21",
                "22", "35", "23", "24", "25", "26", "27", "28", "29", "32", "30", "31", "33"];
            let i = s.indexOf(userid.charAt(0));
            let tempuserid: any = ct[i] + userid.substr(1, 9);
            let num = tempuserid.charAt(0) * 1;
            for (i = 1; i <= 9; i++) {
                num = num + tempuserid.charAt(i) * (10 - i);
            }
            num += tempuserid.charAt(10) * 1;

            return (num % 10) === 0;
        }
        return false;
    }

    static CheckTaiwanOARC(userid: string): boolean {
        let id = userid;
        let verification = id.match("^[A-Z][ABCD]\\d{8}$");
        if (!verification) {
            return false;
        }

        let conver = "ABCDEFGHJKLMNPQRSTUVXYWZIO";
        let weights = [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1];

        id = String(conver.indexOf(id[0]) + 10) + String((conver.indexOf(id[1]) + 10) % 10) + id.slice(2);

        let checkSum = 0;
        for (let i = 0; i < id.length; i++) {
            let c = parseInt(id[i]);
            let w = weights[i];
            checkSum += c * w;
        }

        return checkSum % 10 === 0;
    }

    // 自定義驗證器
    static validateTaiwanID(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const value = control.value;
            if (!value) {
                return null; // 如果值為空，不進行檢查
            }

            const isValid = TaiwanIDValidators.CheckTaiwanID(value) ||
                TaiwanIDValidators.CheckTaiwanARC(value) ||
                TaiwanIDValidators.CheckTaiwanOARC(value);

            return isValid ? null : { invalidTaiwanID: true };
        };
    }
}
