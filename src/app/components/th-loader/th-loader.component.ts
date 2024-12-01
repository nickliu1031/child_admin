import { ChangeDetectionStrategy, Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'th-loader',
  templateUrl: './th-loader.component.html',
  styleUrls: ['./th-loader.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ThLoaderComponent implements OnInit {
  @Input() msg: any = '讀取中...';

  constructor() { }

  ngOnInit(): void {
  }
}
