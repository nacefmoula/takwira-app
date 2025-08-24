import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from '../../../services/message.service';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models/user.model';
import { MessageType, MessageRequest } from '../../../models/message.model';

@Component({
  selector: 'app-contact-player-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" *ngIf="isVisible" (click)="onOverlayClick($event)">
      <div class="modal-container">
        <div class="modal-header">
          <div class="player-info">
            <div class="player-avatar">
              <img *ngIf="player?.profileImage"
                   [src]="player?.profileImage!"
                   [alt]="(player?.firstName || '') + ' ' + (player?.lastName || '')"
                   class="avatar-image">
              <div *ngIf="!player?.profileImage" class="avatar-placeholder">
                <i class="bi bi-person-fill"></i>
              </div>
            </div>
            <div class="player-details">
              <h3 class="player-name">{{ player?.firstName }} {{ player?.lastName }}</h3>
              <p class="player-username">{{ '@' + (player?.username || '') }}</p>
            </div>
          </div>
          <button class="modal-close" (click)="onClose()">
            <i class="bi bi-x"></i>
          </button>
        </div>

        <div class="modal-body">
          <div class="message-form">
            <div class="form-group">
              <label for="messageType" class="form-label">
                <i class="bi bi-chat-text"></i>
                Message Type
              </label>
              <select
                id="messageType"
                class="form-select"
                [(ngModel)]="messageType"
                (change)="onMessageTypeChange()">
                <option value="DIRECT_MESSAGE">Direct Message</option>
                <option value="MATCH_INQUIRY" *ngIf="relatedMatch">Ask About This Match</option>
                <option value="MATCH_INVITATION" *ngIf="canInviteToMatch">Invite to Match</option>
              </select>
            </div>

            <div class="form-group" *ngIf="messageType === 'MATCH_INQUIRY' && relatedMatch">
              <div class="match-context">
                <div class="match-icon">
                  <i class="bi bi-trophy"></i>
                </div>
                <div class="match-info">
                  <h4>{{ relatedMatch.title }}</h4>
                  <p>{{ relatedMatch.location }} • {{ formatMatchDate(relatedMatch.matchDate) }}</p>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="messageContent" class="form-label">
                <i class="bi bi-pencil"></i>
                Your Message
              </label>
              <textarea
                id="messageContent"
                class="form-textarea"
                [(ngModel)]="messageContent"
                [placeholder]="getMessagePlaceholder()"
                rows="4"
                maxlength="1000"
                #messageTextarea></textarea>
              <div class="character-count">{{ messageContent.length }}/1000</div>
            </div>

            <div class="quick-messages" *ngIf="messageType !== 'DIRECT_MESSAGE'">
              <h4 class="quick-title">Quick Messages</h4>
              <div class="quick-buttons">
                <button
                  *ngFor="let template of getQuickMessages()"
                  class="quick-btn"
                  (click)="useQuickMessage(template)">
                  {{ template }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" (click)="onClose()">
            Cancel
          </button>
          <button
            class="btn-send"
            (click)="sendMessage()"
            [disabled]="!messageContent.trim() || isSending"
            [class.loading]="isSending">
            <span *ngIf="!isSending" class="btn-content">
              <i class="bi bi-send"></i>
              Send Message
            </span>
            <span *ngIf="isSending" class="btn-content">
              <div class="spinner"></div>
              Sending...
            </span>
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
      border-radius: 20px;
      box-shadow: 0 25px 80px rgba(0, 0, 0, 0.3);
      max-width: 500px;
      width: 90%;
      max-height: 90vh;
      overflow: hidden;
      animation: slideUp 0.3s ease;
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 2rem;
      border-bottom: 1px solid #e5e7eb;
      background: linear-gradient(135deg, #10b981, #3b82f6);
      color: white;
    }

    .player-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .player-avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid rgba(255, 255, 255, 0.3);
    }

    .avatar-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-placeholder {
      width: 100%;
      height: 100%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      color: white;
    }

    .player-details h3 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .player-username {
      margin: 0.25rem 0 0 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }

    .modal-close {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: white;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 1.25rem;
      transition: all 0.3s ease;
    }

    .modal-close:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: rotate(90deg);
    }

    .modal-body {
      padding: 2rem;
      max-height: 400px;
      overflow-y: auto;
    }

    .message-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      color: #374151;
      font-size: 0.9rem;
    }

    .form-label i {
      color: #10b981;
    }

    .form-select,
    .form-textarea {
      padding: 0.75rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      font-size: 0.95rem;
      transition: all 0.3s ease;
      outline: none;
    }

    .form-select:focus,
    .form-textarea:focus {
      border-color: #10b981;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
    }

    .form-textarea {
      resize: vertical;
      min-height: 100px;
      font-family: inherit;
    }

    .character-count {
      text-align: right;
      font-size: 0.8rem;
      color: #6b7280;
    }

    .match-context {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 12px;
    }

    .match-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
    }

    .match-info h4 {
      margin: 0 0 0.25rem 0;
      font-size: 1rem;
      font-weight: 600;
      color: #065f46;
    }

    .match-info p {
      margin: 0;
      font-size: 0.85rem;
      color: #047857;
    }

    .quick-messages {
      margin-top: 0.5rem;
    }

    .quick-title {
      margin: 0 0 1rem 0;
      font-size: 0.9rem;
      font-weight: 600;
      color: #374151;
    }

    .quick-buttons {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .quick-btn {
      padding: 0.75rem 1rem;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      text-align: left;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 0.9rem;
      color: #374151;
    }

    .quick-btn:hover {
      background: #f3f4f6;
      border-color: #10b981;
      color: #065f46;
    }

    .modal-footer {
      padding: 1.5rem 2rem;
      border-top: 1px solid #e5e7eb;
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }

    .btn-cancel,
    .btn-send {
      padding: 0.75rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      border: none;
      font-size: 0.95rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .btn-cancel {
      background: #f3f4f6;
      color: #6b7280;
    }

    .btn-cancel:hover {
      background: #e5e7eb;
      color: #374151;
    }

    .btn-send {
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
      min-width: 120px;
    }

    .btn-send:hover:not(:disabled) {
      background: linear-gradient(135deg, #059669, #047857);
      transform: translateY(-1px);
    }

    .btn-send:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .btn-content {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid transparent;
      border-top: 2px solid currentColor;
      border-radius: 50%;
      animation: spin 1s linear infinite;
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

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    @media (max-width: 768px) {
      .modal-container {
        margin: 1rem;
        width: calc(100% - 2rem);
        max-height: calc(100vh - 2rem);
      }

      .modal-header,
      .modal-body,
      .modal-footer {
        padding: 1rem;
      }

      .modal-footer {
        flex-direction: column-reverse;
      }

      .btn-cancel,
      .btn-send {
        width: 100%;
        justify-content: center;
      }

      .player-info {
        flex-direction: column;
        text-align: center;
        gap: 0.75rem;
      }

      .player-avatar {
        width: 50px;
        height: 50px;
      }
    }
  `]
})
export class ContactPlayerModalComponent implements OnInit {
  @Input() isVisible = false;
  @Input() player: User | null = null;
  @Input() relatedMatch: any = null;
  @Input() canInviteToMatch = false;
  @Output() closed = new EventEmitter<void>();
  @Output() messageSent = new EventEmitter<void>();

  messageContent = '';
  messageType: MessageType = MessageType.DIRECT_MESSAGE;
  isSending = false;

  constructor(
    private messageService: MessageService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    if (this.relatedMatch) {
      this.messageType = MessageType.MATCH_INQUIRY;
    }
  }

  onOverlayClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  onClose(): void {
    this.closed.emit();
    this.resetForm();
  }

  onMessageTypeChange(): void {
    this.messageContent = '';
  }

  getMessagePlaceholder(): string {
    switch (this.messageType) {
      case MessageType.MATCH_INQUIRY:
        return `Ask ${this.player?.firstName} about this match...`;
      case MessageType.MATCH_INVITATION:
        return `Invite ${this.player?.firstName} to join your match...`;
      default:
        return `Send a message to ${this.player?.firstName}...`;
    }
  }

  getQuickMessages(): string[] {
    switch (this.messageType) {
      case MessageType.MATCH_INQUIRY:
        return [
          'Are there still spots available for this match?',
          'What skill level is required for this match?',
          'Should I bring my own equipment?',
          'Is there parking available at the venue?',
          'What happens if it rains?'
        ];
      case MessageType.MATCH_INVITATION:
        return [
          'Would you like to join our football match?',
          'We have a spot available in our team!',
          'Join us for a friendly game of football!',
          'Looking for players - interested?'
        ];
      default:
        return [];
    }
  }

  useQuickMessage(template: string): void {
    this.messageContent = template;
  }

  formatMatchDate(date: string | Date): string {
    const matchDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffDays = Math.ceil((matchDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today at ' + matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Tomorrow at ' + matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return matchDate.toLocaleDateString([], { month: 'short', day: 'numeric' }) +
             ' at ' + matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  }

  sendMessage(): void {
    if (!this.messageContent.trim() || !this.player || this.isSending) {
      return;
    }

    // Check if user is authenticated
    if (!this.authService.isLoggedIn()) {
      alert('You must be logged in to send messages. Please log in and try again.');
      return;
    }

    this.isSending = true;

    const messageRequest: MessageRequest = {
      receiverId: this.player.id,
      content: this.messageContent.trim(),
      messageType: this.messageType
    };

    // Only add relatedMatchId if it exists and is valid
    if (this.relatedMatch?.id && typeof this.relatedMatch.id === 'string' && this.relatedMatch.id.trim() !== '') {
      messageRequest.relatedMatchId = this.relatedMatch.id;
    }

    // Validate message request
    if (!messageRequest.receiverId || !messageRequest.content || !messageRequest.messageType) {
      console.error('❌ Invalid message request:', messageRequest);
      this.isSending = false;
      alert('Invalid message data. Please check your inputs and try again.');
      return;
    }

    this.messageService.sendMessage(messageRequest).subscribe({
      next: (message) => {
        this.messageSent.emit();
        this.onClose();

        // Show success feedback
        this.showSuccessMessage();
      },
      error: (error) => {
        console.error('❌ Error sending message:', error);
        console.error('📊 Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          error: error.error,
          url: error.url
        });
        this.showErrorMessage(error);
        this.isSending = false;
      }
    });
  }

  private showSuccessMessage(): void {
    // You can integrate with a toast service or modal service here
    alert('Message sent successfully!');
  }

  private showErrorMessage(error: any): void {
    let errorMessage = 'Failed to send message. ';

    if (error.status === 400) {
      errorMessage += 'Invalid message format or missing required fields. Please check your message and try again.';
    } else if (error.status === 401) {
      errorMessage += 'Authentication required. Please log in again.';
    } else if (error.status === 403) {
      errorMessage += 'You are not authorized to send messages to this player.';
    } else if (error.status === 404) {
      errorMessage += 'Player not found.';
    } else if (error.status === 0) {
      errorMessage += 'Cannot connect to server. Please check your connection.';
    } else if (error.status >= 500) {
      errorMessage += 'Server error. Please try again later.';
    } else {
      errorMessage += error.error?.message || error.message || 'Please try again.';
    }

    alert(errorMessage);
  }

  private resetForm(): void {
    this.messageContent = '';
    this.messageType = this.relatedMatch ? MessageType.MATCH_INQUIRY : MessageType.DIRECT_MESSAGE;
    this.isSending = false;
  }
}

