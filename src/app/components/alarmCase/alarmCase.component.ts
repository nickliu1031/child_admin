import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonService } from '../../providers/services/common.service';

@Component({
  selector: 'app-alarmCase',
  templateUrl: './alarmCase.component.html',
  styleUrls: ['./alarmCase.component.scss']
})
export class AlarmCaseComponent {
  constructor(
    public dialogRef: MatDialogRef<AlarmCaseComponent>,
    private commonService: CommonService,
    @Inject(MAT_DIALOG_DATA) public data: { list: any[] }
  ) { }

  onClose(): void {
    this.dialogRef.close();
  }

  getAgeString(value: string) {
    const age = this.commonService.getAgeString(value)
    return age;
  }

    printBlankForm() {
    // 1. 清空所有填寫欄位（只保留題目與表頭）
    // this.Form.reset(); // 這樣所有欄位都會清空

    // 2. 呼叫瀏覽器列印
    setTimeout(() => {
      window.print();
    }, 0);
  }

}
