import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private _storage: Storage | null = null;
  private initPromise: Promise<void>; 

  constructor(private storage: Storage) {
    this.init();
    this.initPromise = this.init();
  }

  async init() {
    // 初始化 storage
    this._storage = await this.storage.create();
  }

  async ready() {
    return this.initPromise; // 確保初始化完成
  }

  public async set(key: string, value: any) {
    await this.ready();
    await this._storage?.set(key, value);
  }

  public async get(key: string): Promise<any> {
    await this.ready();
    const res = await this._storage?.get(key);
    return res;
  }

  public async remove(key: string) {
    await this.ready();
    await this._storage?.remove(key);
  }
}