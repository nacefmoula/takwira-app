import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ModalConfig } from '../components/shared/modal/modal.component';

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private modalSubject = new BehaviorSubject<{ isVisible: boolean; config: ModalConfig } | null>(null);
  public modal$ = this.modalSubject.asObservable();

  private resolveFunction: ((result: boolean) => void) | null = null;

  showSuccess(title: string, message: string): Promise<boolean> {
    return this.showModal({
      title,
      message,
      type: 'success',
      confirmText: 'OK',
      showCancel: false
    });
  }

  showError(title: string, message: string): Promise<boolean> {
    return this.showModal({
      title,
      message,
      type: 'error',
      confirmText: 'OK',
      showCancel: false
    });
  }

  showWarning(title: string, message: string): Promise<boolean> {
    return this.showModal({
      title,
      message,
      type: 'warning',
      confirmText: 'OK',
      showCancel: false
    });
  }

  showInfo(title: string, message: string): Promise<boolean> {
    return this.showModal({
      title,
      message,
      type: 'info',
      confirmText: 'OK',
      showCancel: false
    });
  }

  showConfirm(title: string, message: string, confirmText = 'Confirm', cancelText = 'Cancel'): Promise<boolean> {
    return this.showModal({
      title,
      message,
      type: 'confirm',
      confirmText,
      cancelText,
      showCancel: true
    });
  }

  private showModal(config: ModalConfig): Promise<boolean> {
    return new Promise((resolve) => {
      this.resolveFunction = resolve;
      this.modalSubject.next({
        isVisible: true,
        config
      });
    });
  }

  onConfirm(): void {
    if (this.resolveFunction) {
      this.resolveFunction(true);
      this.resolveFunction = null;
    }
    this.hideModal();
  }

  onCancel(): void {
    if (this.resolveFunction) {
      this.resolveFunction(false);
      this.resolveFunction = null;
    }
    this.hideModal();
  }

  private hideModal(): void {
    this.modalSubject.next(null);
  }
}

