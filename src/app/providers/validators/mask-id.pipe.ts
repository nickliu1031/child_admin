import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'maskId' })
export class MaskIdPipe implements PipeTransform {
  transform(value: string): string {
    if (!value || value.length < 10) return value;
    return value.substring(0, 3) + '***' + value.substring(6);
  }
}
