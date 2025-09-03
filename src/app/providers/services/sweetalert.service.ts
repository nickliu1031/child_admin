import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import dayjs from 'dayjs';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class SweetAlertService {

  // 成功提示
  async showSuccess(message: string) {
    return await Swal.fire({
      icon: 'success',
      title: '成功',
      html: message,
      confirmButtonText: '確定',
      heightAuto: false
    });
  }

  // 錯誤提示
  // async showError(message: string) {
  //   return await Swal.fire({
  //     icon: 'error',
  //     title: '錯誤',
  //     html: message,
  //     confirmButtonText: '確定',
  //     heightAuto: false,
  //     width: 'auto'
  //   });
  // }
  async showError(message: string, align: 'left' | 'center' = 'center') {
  return await Swal.fire({
    icon: 'error',
    title: '錯誤',
    html: message,
    confirmButtonText: '確定',
    heightAuto: false,
    width: 'auto',
    customClass: {
      popup: 'swal-min-width',
      htmlContainer: align === 'left' ? 'swal-text-left' : 'swal-text-center'
    }
  });
}

  // 警告提示
  async showWarning(message: string) {
    return await Swal.fire({
      icon: 'warning',
      title: '警告',
      html: message,
      confirmButtonText: '確定',
      heightAuto: false
    });
  }

  // 一般資訊提示
  async showInfo(message: string) {
    return await Swal.fire({
      icon: 'info',
      title: '提示',
      html: message,
      confirmButtonText: '確定',
      heightAuto: false
    });
  }

  // 自訂提示訊息
  async showAlert(
    type: 'success' | 'error' | 'warning' | 'info' | 'question',
    title: string,
    message: string
  ) {
    return await Swal.fire({
      icon: type,
      title: title,
      html: message,
      confirmButtonText: '確定',
      heightAuto: false
    });
  }

  // 確認對話框
  async showConfirm(
    title: string,
    message: string,
    confirmText: string = '是',
    cancelText: string = '否'
  ) {
    return await Swal.fire({
      icon: 'question',
      title: title,
      html: message,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      reverseButtons: true,
      heightAuto: false
    });
  }

  // 自訂確認對話框（可以傳入更多選項）
  async showCustomConfirm(options: any) {
    return await Swal.fire({
      showCancelButton: true,
      confirmButtonText: '確認',
      cancelButtonText: '取消',
      reverseButtons: true,
      heightAuto: false,
      ...options
    });
  }

  // 新增: 原因輸入對話框
  async showReasonInput(title: string, placeholder: string = '請輸入原因...', isRequired: boolean = true) {
    return await Swal.fire({
      title: title,
      input: 'textarea',
      inputPlaceholder: placeholder,
      showCancelButton: true,
      confirmButtonText: '確認',
      cancelButtonText: '取消',
      reverseButtons: true,
      heightAuto: false,
      inputValidator: (value) => {
        // 若設定為必填，則驗證輸入是否為空
        if (isRequired && !value.trim()) {
          return '請填寫原因';
        }
        return null;
      }
    });
  }

  // 日期選擇提示框
  async showDatePicker(
    title: string = '請選擇日期',
    label: string = '日期', // ✅ 新增參數：輸入欄位標籤
    defaultDate: string = dayjs(new Date()).format('YYYY-MM-DD'), // 'YYYY-MM-DD'
    confirmText: string = '確認',
    cancelText: string = '取消',
  ) {
    return await Swal.fire({
      title,
      input: 'date',
      inputLabel: label, // ✅ 改為使用傳入的 label
      inputValue: defaultDate ?? '',
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      reverseButtons: true,
      heightAuto: false,
      inputAttributes: {
        min: '2000-01-01',
        max: '2099-12-31'
      },
      inputValidator: (value) => {
        if (!value) return '請選擇日期';
        return null;
      }
    });
  }


  getHttpErrorMessage(error: any): string {
    let errorMessage = '更新過程中發生未知錯誤';

    if (error instanceof HttpErrorResponse) {
      errorMessage = error.error?.message || `HTTP Error: ${error.status}`;
    } else if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    } else {
      errorMessage = JSON.stringify(error);
    }

    return errorMessage;
  }
}
