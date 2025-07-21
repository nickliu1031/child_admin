import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-case-closeed',
  templateUrl: './case-closeed.component.html',
  styleUrls: ['./case-closeed.component.scss']
})
export class CaseCloseedComponent {
  constructor(
    public dialogRef: MatDialogRef<CaseCloseedComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      name: string;
      doctor: string;
      birth: string;
      age: string;
      jobs: { type: string; task: string; range: string }[];
    }
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }


}
