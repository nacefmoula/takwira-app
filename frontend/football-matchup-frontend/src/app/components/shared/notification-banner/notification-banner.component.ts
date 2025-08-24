import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NotificationService, Notification } from '../../../services/notification.service';

@Component({
  selector: 'app-notification-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-container">
      <div
        *ngFor="let notification of notifications; trackBy: trackNotification"
        class="notification-banner"
        [class.success]="notification.type === 'success'"
        [class.error]="notification.type === 'error'"
        [class.warning]="notification.type === 'warning'"
        [class.info]="notification.type === 'info'">

        <div class="notification-icon">
          <i
            class="bi"
            [class.bi-check-circle-fill]="notification.type === 'success'"
            [class.bi-exclamation-triangle-fill]="notification.type === 'warning'"
            [class.bi-x-circle-fill]="notification.type === 'error'"
            [class.bi-info-circle-fill]="notification.type === 'info'"></i>
        </div>

        <div class="notification-content">
          <h4 class="notification-title">{{ notification.title }}</h4>
          <p class="notification-message">{{ notification.message }}</p>

          <div class="notification-actions" *ngIf="notification.actions && notification.actions.length > 0">
            <button
              *ngFor="let action of notification.actions"
              class="action-btn"
              [class.primary]="action.style === 'primary'"
              [class.secondary]="action.style === 'secondary'"
              (click)="handleAction(action, notification)">
              {{ action.label }}
            </button>
          </div>
        </div>

        <button class="close-btn" (click)="closeNotification(notification.id)">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .notification-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      max-width: 400px;
      width: 100%;
    }

    .notification-banner {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.25rem;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      animation: slideIn 0.3s ease-out;
      position: relative;
      overflow: hidden;
    }

    .notification-banner::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
    }

    .notification-banner.success {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.95), rgba(5, 150, 105, 0.95));
      color: white;
    }

    .notification-banner.success::before {
      background: #10b981;
    }

    .notification-banner.error {
      background: linear-gradient(135deg, rgba(239, 68, 68, 0.95), rgba(220, 38, 38, 0.95));
      color: white;
    }

    .notification-banner.error::before {
      background: #ef4444;
    }

    .notification-banner.warning {
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.95), rgba(217, 119, 6, 0.95));
      color: white;
    }

    .notification-banner.warning::before {
      background: #f59e0b;
    }

    .notification-banner.info {
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.95), rgba(37, 99, 235, 0.95));
      color: white;
    }

    .notification-banner.info::before {
      background: #3b82f6;
    }

    .notification-icon {
      font-size: 1.5rem;
      flex-shrink: 0;
      margin-top: 0.125rem;
    }

    .notification-content {
      flex: 1;
      min-width: 0;
    }

    .notification-title {
      margin: 0 0 0.5rem 0;
      font-size: 1rem;
      font-weight: 600;
      line-height: 1.2;
    }

    .notification-message {
      margin: 0 0 1rem 0;
      font-size: 0.9rem;
      line-height: 1.4;
      opacity: 0.95;
    }

    .notification-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .action-btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .action-btn.primary {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .action-btn.primary:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .action-btn.secondary {
      background: transparent;
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.5);
    }

    .action-btn.secondary:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .close-btn {
      background: none;
      border: none;
      color: white;
      font-size: 1.25rem;
      cursor: pointer;
      padding: 0.25rem;
      border-radius: 4px;
      transition: all 0.3s ease;
      flex-shrink: 0;
      opacity: 0.8;
    }

    .close-btn:hover {
      background: rgba(255, 255, 255, 0.2);
      opacity: 1;
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    /* Mobile responsive */
    @media (max-width: 768px) {
      .notification-container {
        top: 10px;
        right: 10px;
        left: 10px;
        max-width: none;
      }

      .notification-banner {
        padding: 1rem;
      }

      .notification-title {
        font-size: 0.95rem;
      }

      .notification-message {
        font-size: 0.85rem;
      }

      .action-btn {
        padding: 0.4rem 0.8rem;
        font-size: 0.8rem;
      }
    }
  `]
})
export class NotificationBannerComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  private subscription: Subscription = new Subscription();

  constructor(private notificationService: NotificationService) {}

  ngOnInit() {
    this.subscription = this.notificationService.notifications$.subscribe(
      (notifications: Notification[]) => {
        this.notifications = notifications;
      }
    );
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  closeNotification(id: string) {
    this.notificationService.remove(id);
  }

  handleAction(action: any, notification: Notification) {
    action.action();
    // Optionally close the notification after action
    this.closeNotification(notification.id);
  }

  trackNotification(index: number, notification: Notification): string {
    return notification.id;
  }
}

