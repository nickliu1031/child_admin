import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-doctorjobs',
  templateUrl: './doctorjobs.component.html',
  styleUrls: ['./doctorjobs.component.scss']
})
export class DoctorJobsComponent {
  constructor(
    public dialogRef: MatDialogRef<DoctorJobsComponent>,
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
