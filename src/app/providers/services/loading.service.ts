import { Injectable } from '@angular/core';
import { Overlay } from "@angular/cdk/overlay";
import { ComponentPortal } from "@angular/cdk/portal";
import { ThLoaderComponent } from "../../components/th-loader/th-loader.component";

@Injectable({
  providedIn: 'root'
})
export class LoadingService {

  overlayRef = this.overlay.create({
    positionStrategy: this.overlay.position()
      .global()
      .centerHorizontally()
      .centerVertically(),
    scrollStrategy: this.overlay.scrollStrategies.block(),
    hasBackdrop: true
  })

  constructor(
    private overlay: Overlay
  ) { }

  /**
   * @param msg 讀取時的顯示文字 預設呈現 '讀取中'
   * @example 
   * this.loadingService.OpenLoading();
   * this.loadingService.OpenLoading(val);
   */
  async OpenLoading(msg: string = '讀取中') {

    if (this.overlayRef.hasAttached()) return;

    const ref = this.overlayRef.attach(new ComponentPortal(ThLoaderComponent));
    // pass data via Input:
    ref.instance.msg = msg;
    // subscribe to output:
    // componentRef.instance.someOutput.subsribe();
  }

  /**
   * @example
   * this.loadingService.CloseLoading();
   */
  async CloseLoading() {
    await this.overlayRef.detach();
  }
}
