import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ModalConfig {
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info' | 'confirm';
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
}

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" *ngIf="isVisible" (click)="onOverlayClick($event)">
      <div class="modal-container" [ngClass]="'modal-' + config.type">
        <div class="modal-header">
          <div class="modal-icon">
            <i [ngClass]="getIconClass()"></i>
          </div>
          <h3 class="modal-title">{{ config.title }}</h3>
          <button class="modal-close" (click)="onCancel()">
            <i class="bi bi-x"></i>
          </button>
        </div>

        <div class="modal-body">
          <p class="modal-message">{{ config.message }}</p>
        </div>

        <div class="modal-footer">
          <button
            *ngIf="config.showCancel"
            class="btn-cancel"
            (click)="onCancel()">
            {{ config.cancelText || 'Cancel' }}
          </button>
          <button
            class="btn-confirm"
            [ngClass]="'btn-' + config.type"
            (click)="onConfirm()">
            {{ config.confirmText || 'OK' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(5px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      animation: fadeIn 0.3s ease;
    }

    .modal-container {
      background: white;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      max-width: 400px;
      width: 90%;
      max-height: 90vh;
      overflow: hidden;
      animation: slideUp 0.3s ease;
    }

    .modal-header {
      display: flex;
      align-items: center;
      padding: 24px;
      border-bottom: 1px solid #e5e7eb;
      position: relative;
    }

    .modal-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;
      font-size: 24px;
    }

    .modal-success .modal-icon {
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
    }

    .modal-error .modal-icon {
      background: linear-gradient(135deg, #ef4444, #dc2626);
      color: white;
    }

    .modal-warning .modal-icon {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: white;
    }

    .modal-info .modal-icon {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: white;
    }

    .modal-confirm .modal-icon {
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      color: white;
    }

    .modal-title {
      flex: 1;
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: #1f2937;
    }

    .modal-close {
      position: absolute;
      top: 16px;
      right: 16px;
      background: none;
      border: none;
      font-size: 24px;
      color: #6b7280;
      cursor: pointer;
      padding: 8px;
      border-radius: 8px;
      transition: all 0.2s ease;
    }

    .modal-close:hover {
      background: #f3f4f6;
      color: #374151;
    }

    .modal-body {
      padding: 24px;
    }

    .modal-message {
      margin: 0;
      color: #6b7280;
      line-height: 1.6;
      font-size: 16px;
    }

    .modal-footer {
      padding: 24px;
      border-top: 1px solid #e5e7eb;
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .btn-cancel, .btn-confirm {
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
      font-size: 14px;
    }

    .btn-cancel {
      background: #f3f4f6;
      color: #6b7280;
    }

    .btn-cancel:hover {
      background: #e5e7eb;
      color: #374151;
    }

    .btn-success {
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
    }

    .btn-success:hover {
      background: linear-gradient(135deg, #059669, #047857);
      transform: translateY(-1px);
    }

    .btn-error {
      background: linear-gradient(135deg, #ef4444, #dc2626);
      color: white;
    }

    .btn-error:hover {
      background: linear-gradient(135deg, #dc2626, #b91c1c);
      transform: translateY(-1px);
    }

    .btn-warning {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: white;
    }

    .btn-warning:hover {
      background: linear-gradient(135deg, #d97706, #b45309);
      transform: translateY(-1px);
    }

    .btn-info {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: white;
    }

    .btn-info:hover {
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      transform: translateY(-1px);
    }

    .btn-confirm {
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      color: white;
    }

    .btn-confirm:hover {
      background: linear-gradient(135deg, #7c3aed, #6d28d9);
      transform: translateY(-1px);
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(30px) scale(0.95);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @media (max-width: 768px) {
      .modal-container {
        margin: 16px;
        width: calc(100% - 32px);
      }

      .modal-header, .modal-body, .modal-footer {
        padding: 16px;
      }

      .modal-footer {
        flex-direction: column-reverse;
      }

      .btn-cancel, .btn-confirm {
        width: 100%;
      }
    }
  `]
})
export class ModalComponent {
  @Input() isVisible = false;
  @Input() config: ModalConfig = {
    title: '',
    message: '',
    type: 'info'
  };

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  getIconClass(): string {
    const iconMap = {
      success: 'bi bi-check-circle-fill',
      error: 'bi bi-x-circle-fill',
      warning: 'bi bi-exclamation-triangle-fill',
      info: 'bi bi-info-circle-fill',
      confirm: 'bi bi-question-circle-fill'
    };
    return iconMap[this.config.type] || 'bi bi-info-circle-fill';
  }

  onOverlayClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }

  onConfirm(): void {
    this.confirmed.emit();
    this.isVisible = false;
  }

  onCancel(): void {
    this.cancelled.emit();
    this.isVisible = false;
  }
}

