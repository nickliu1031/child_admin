import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-signature-pad-dialog',
  templateUrl: './signature-pad-dialog.component.html',
  styleUrls: ['./signature-pad-dialog.component.scss']
})
export class SignaturePadDialogComponent implements AfterViewInit {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private drawing = false;

  constructor(private dialogRef: MatDialogRef<SignaturePadDialogComponent>) { }

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    // 設定畫布解析度（很重要）
    canvas.width = 500;
    canvas.height = 200;

    this.ctx = canvas.getContext('2d')!;
    this.ctx.lineWidth = 2;
    this.ctx.strokeStyle = '#000';

    // 滑鼠事件
    canvas.addEventListener('mousedown', () => this.drawing = true);
    canvas.addEventListener('mouseup', () => {
      this.drawing = false;
      this.ctx.beginPath(); // 重新開始一條線
    });
    canvas.addEventListener('mousemove', (e) => this.draw(e));

    // 觸控事件（支援手機）
    canvas.addEventListener('touchstart', () => this.drawing = true);
    canvas.addEventListener('touchend', () => {
      this.drawing = false;
      this.ctx.beginPath();
    });
    canvas.addEventListener('touchmove', (e) => this.drawTouch(e));
  }

  private draw(event: MouseEvent) {
    if (!this.drawing) return;

    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.ctx.lineTo(x, y);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
  }

  private drawTouch(event: TouchEvent) {
    if (!this.drawing) return;
    event.preventDefault();

    const touch = event.touches[0];
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    this.ctx.lineTo(x, y);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
  }

  clear() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.ctx.beginPath();
  }

  save() {
    const dataUrl = this.canvasRef.nativeElement.toDataURL('image/png');
    this.dialogRef.close(dataUrl); // 回傳簽名圖的 Base64 字串
  }

  cancel() {
    this.dialogRef.close(null);
  }
}
