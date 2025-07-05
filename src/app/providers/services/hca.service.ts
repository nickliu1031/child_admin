import { Injectable } from '@angular/core';

// 宣告 doctorcard JS 全域函式
declare function getCardInfo(pin: string): void;
declare var hca: any; // 若要呼叫 hca 物件上的方法
declare function CheckBrowserAndLoad(): void;

@Injectable({
    providedIn: 'root'
})
export class HcaService {
    constructor() { }

    get_card_info(pin: string) {
        const res = {
            success: 'N',
            message: '',
            object: {}
        }

        const checkMsg: any = CheckBrowserAndLoad();
        if (checkMsg.success === 'N') {
            res.message = checkMsg.message;
            return res;
        }

        if (typeof hca !== 'undefined' && hca) {
            const cardsn = getCardInfo(pin);
            return cardsn;

        } else {
            res.message = '找不到驅動程式';
            return res;
        }
    }
}