// src/models/city-area.model.ts

export interface CityArea {
    sno: number;             // 假設資料表中有這個自動增長的主鍵
    areaType: string;        // 'A' 或 'B' 代表大項和小項
    areaCode: string;        // 區域代碼
    areaName: string;        // 區域名稱
    risAreaCode: string;     // 額外的區域代碼
    zipCode: string;         // 郵遞區號
    isEnabled: boolean;      // 是否啟用
    createDT: Date;          // 創建時間
    modifyDT: Date;          // 修改時間
    modifyUser: string;      // 修改者
  }
  