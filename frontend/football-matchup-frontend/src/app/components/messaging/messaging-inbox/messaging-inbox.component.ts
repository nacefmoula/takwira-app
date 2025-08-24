import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { MessageService } from '../../../services/message.service';
import { AuthService } from '../../../services/auth.service';
import { Conversation, Message, MessageThread, MessageType, MessageRequest } from '../../../models/message.model';

@Component({
  selector: 'app-messaging-inbox',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="messaging-container">
      <!-- Conversations Sidebar -->
      <div class="conversations-sidebar" [class.hidden-mobile]="selectedConversation">
        <div class="sidebar-header">
          <h2 class="sidebar-title">
            <i class="bi bi-chat-dots"></i>
            Messages
          </h2>
          <div class="unread-badge" *ngIf="unreadCount > 0">
            {{ unreadCount > 99 ? '99+' : unreadCount }}
          </div>
        </div>

        <div class="search-box">
          <div class="search-input-wrapper">
            <input
              type="text"
              placeholder="Search conversations..."
              class="search-input"
              [(ngModel)]="searchQuery"
              (input)="onSearchConversations()">
            <i class="bi bi-search search-icon"></i>
          </div>
        </div>

        <div class="conversations-list" *ngIf="!isLoadingConversations">
          <div
            *ngFor="let conversation of filteredConversations"
            class="conversation-item"
            [class.active]="selectedConversation?.id === conversation.id"
            [class.unread]="conversation.unreadCount > 0"
            (click)="selectConversation(conversation)">

            <div class="conversation-avatar">
              <img
                *ngIf="getConversationAvatar(conversation)"
                [src]="getConversationAvatar(conversation)!"
                [alt]="getConversationTitle(conversation)"
                class="avatar-image">
              <div *ngIf="!getConversationAvatar(conversation)" class="avatar-placeholder">
                <i class="bi bi-person-fill"></i>
              </div>
              <div class="online-indicator" *ngIf="conversation.unreadCount > 0"></div>
            </div>

            <div class="conversation-content">
              <div class="conversation-header">
                <h4 class="conversation-title">{{ getConversationTitle(conversation) }}</h4>
                <div class="conversation-actions">
                  <span class="conversation-time">{{ formatConversationTime(conversation.lastMessageAt) }}</span>
                  <button
                    class="delete-btn"
                    (click)="deleteConversation(conversation, $event)"
                    title="Delete conversation">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>

              <div class="conversation-preview">
                <p class="last-message" *ngIf="conversation.lastMessage">
                  <span class="message-sender" *ngIf="conversation.lastMessage.senderId !== currentUserId">
                    {{ conversation.lastMessage.senderName }}:
                  </span>
                  {{ getMessagePreview(conversation.lastMessage.content) }}
                </p>
                <p class="no-messages" *ngIf="!conversation.lastMessage">No messages yet</p>

                <div class="conversation-meta">
                  <div class="match-tag" *ngIf="conversation.relatedMatchTitle">
                    <i class="bi bi-trophy"></i>
                    {{ conversation.relatedMatchTitle }}
                  </div>
                  <div class="unread-count" *ngIf="conversation.unreadCount > 0">
                    {{ conversation.unreadCount }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="empty-conversations" *ngIf="filteredConversations.length === 0">
            <div class="empty-icon">
              <i class="bi bi-chat-text"></i>
            </div>
            <h3>No conversations found</h3>
            <p>{{ searchQuery ? 'Try adjusting your search terms' : 'Start a conversation by messaging a player from their profile' }}</p>
          </div>
        </div>

        <div class="loading-conversations" *ngIf="isLoadingConversations">
          <div class="loading-spinner">
            <i class="bi bi-arrow-clockwise"></i>
          </div>
          <p>Loading conversations...</p>
        </div>
      </div>

      <!-- Chat Area -->
      <div class="chat-area" [class.show-mobile]="selectedConversation">
        <div class="chat-header" *ngIf="selectedConversation">
          <button class="back-btn" (click)="goBackToConversations()">
            <i class="bi bi-arrow-left"></i>
          </button>

          <div class="chat-user-info">
            <div class="chat-avatar">
              <img
                *ngIf="getConversationAvatar(selectedConversation)"
                [src]="getConversationAvatar(selectedConversation)!"
                [alt]="getConversationTitle(selectedConversation)"
                class="avatar-image">
              <div *ngIf="!getConversationAvatar(selectedConversation)" class="avatar-placeholder">
                <i class="bi bi-person-fill"></i>
              </div>
            </div>
            <div class="chat-details">
              <h3 class="chat-title">{{ getConversationTitle(selectedConversation) }}</h3>
              <p class="chat-subtitle" *ngIf="selectedConversation.relatedMatchTitle">
                <i class="bi bi-trophy"></i>
                {{ selectedConversation.relatedMatchTitle }}
              </p>
            </div>
          </div>

          <div class="chat-actions">
            <button class="action-btn" (click)="markAsRead()" *ngIf="selectedConversation.unreadCount > 0" title="Mark as read">
              <i class="bi bi-check-all"></i>
            </button>
            <button class="action-btn delete-action" (click)="deleteConversation(selectedConversation, $event)" title="Delete conversation">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>

        <div class="chat-messages" *ngIf="selectedConversation && currentThread" #messagesContainer>
          <div class="load-more" *ngIf="currentThread.hasMoreMessages" (click)="loadMoreMessages()">
            <button class="load-more-btn" [disabled]="isLoadingMessages">
              <i class="bi bi-arrow-up"></i>
              Load older messages
            </button>
          </div>

          <div class="messages-list">
            <div
              *ngFor="let message of currentThread.messages; trackBy: trackMessage"
              class="message-wrapper"
              [class.own-message]="message.senderId === currentUserId"
              [class.other-message]="message.senderId !== currentUserId">

              <div class="message-bubble">
                <div class="message-content">{{ message.content }}</div>
                <div class="message-meta">
                  <span class="message-time">{{ formatMessageTime(message.sentAt) }}</span>
                  <i
                    class="message-status"
                    [class.bi-check]="!message.isRead && message.senderId === currentUserId"
                    [class.bi-check-all]="message.isRead && message.senderId === currentUserId"
                    *ngIf="message.senderId === currentUserId"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="empty-chat" *ngIf="!selectedConversation">
          <div class="empty-chat-content">
            <div class="empty-icon">
              <i class="bi bi-chat-square-text"></i>
            </div>
            <h3>Select a conversation</h3>
            <p>Choose a conversation from the list to start messaging</p>
          </div>
        </div>

        <div class="chat-input" *ngIf="selectedConversation">
          <div class="input-wrapper">
            <textarea
              [(ngModel)]="newMessage"
              placeholder="Type your message..."
              class="message-input"
              rows="1"
              (keydown)="onKeyDown($event)"
              (input)="autoResize($event)"
              #messageInput></textarea>
            <button
              class="send-btn"
              (click)="sendMessage()"
              [disabled]="!newMessage.trim() || isSendingMessage"
              [class.sending]="isSendingMessage">
              <i class="bi bi-send" *ngIf="!isSendingMessage"></i>
              <i class="bi bi-arrow-clockwise spinning" *ngIf="isSendingMessage"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
/* === Futuristic Messaging App Styles Redesign === */

/* --- CONTAINER --- */
.messaging-container {
  display: flex;
  height: calc(100vh - 70px);
  background: linear-gradient(120deg, #171d3c 0%, #10131e 100%);
  border-radius: 26px;
  overflow: hidden;
  box-shadow: 0 12px 60px #00ffe441, 0 4px 24px #13f28722;
  border: 2px solid #13f28744;
  position: relative;
}

/* --- SIDEBAR / CONVERSATIONS --- */
.conversations-sidebar {
  width: 340px;
  border-right: 2.5px solid #00ffe422;
  display: flex;
  flex-direction: column;
  background: linear-gradient(120deg, #161a2e 60%, #12151e 100%);
  box-shadow: 4px 0 32px #0ff1;
  z-index: 2;
}

.sidebar-header {
  padding: 1.6rem 1.3rem 1.2rem 1.3rem;
  border-bottom: 2px solid #13f28722;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(90deg, #161a2e 80%, #0ff5 100%);
  color: #0ff;
}

.sidebar-title {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: 0.01em;
  color: #13f287;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-shadow: 0 0 8px #13f28755;
}

.unread-badge {
  background: linear-gradient(135deg, #ff2d66, #0ff 120%);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.22rem 0.55rem;
  border-radius: 12px;
  min-width: 22px;
  text-align: center;
  box-shadow: 0 0 6px #ff2d6655;
}

.search-box {
  padding: 1.1rem 1.3rem 1.1rem 1.3rem;
  background: transparent;
  border-bottom: 2px solid #13f28722;
}

.search-input-wrapper {
  position: relative;
}

.search-input {
  width: 100%;
  padding: 0.85rem 1.2rem 0.85rem 2.7rem;
  border: 2px solid #13f28733;
  border-radius: 20px;
  font-size: 1.02rem;
  outline: none;
  background: #151a25;
  color: #13f287;
  box-shadow: 0 0 7px #0ff2;
  transition: all 0.25s;
}
.search-input:focus {
  border-color: #0ff;
  background: #10131e;
  box-shadow: 0 0 13px #0ff6;
}

.search-icon {
  position: absolute;
  left: 0.98rem;
  top: 50%;
  transform: translateY(-50%);
  color: #0ff;
  font-size: 1.18rem;
  opacity: 0.8;
}

.conversations-list {
  flex: 1;
  overflow-y: auto;
  background: none;
  padding-bottom: 2.5rem;
  scrollbar-width: thin;
}

.conversation-item {
  display: flex;
  align-items: center;
  gap: 1.1rem;
  padding: 1.05rem 1.35rem;
  cursor: pointer;
  transition: all 0.22s;
  border-bottom: 1.5px solid #131627;
  background: transparent;
  position: relative;
  z-index: 1;
}
.conversation-item:hover {
  background: linear-gradient(90deg, #13f28722 0%, #0ff1 100%);
  filter: brightness(1.09) saturate(1.2);
}
.conversation-item.active {
  background: linear-gradient(90deg, #0ff 15%, #13f287 100%);
  color: #10131e;
  box-shadow: 0 0 18px #0ff7;
  z-index: 2;
}
.conversation-item.unread:not(.active) {
  background: #12ffe208;
  border-left: 4px solid #0ff;
}
.conversation-item.active.unread {
  background: linear-gradient(90deg, #0ff 25%, #13f287 100%);
  color: #12131e;
  border-left: 4px solid #fff;
}

.conversation-avatar {
  position: relative;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 0 10px #0ff4, 0 0 10px #13f28711;
  background: #161a2e;
}
.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: #0ff2;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #13f287;
  font-size: 1.22rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.conversation-item.active .avatar-placeholder {
  background: #fff4;
  color: #0ff;
}
.online-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 13px;
  height: 13px;
  background: #0ff;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 8px #0ff;
}

.conversation-content {
  flex: 1;
  min-width: 0;
}
.conversation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.18rem;
}
.conversation-title {
  margin: 0;
  font-size: 1.07rem;
  font-weight: 700;
  color: #13f287;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: 0.01em;
}
.conversation-item.active .conversation-title {
  color: #111a2f;
  text-shadow: 0 0 8px #fff8;
}
.conversation-time {
  font-size: 0.77rem;
  color: #0ff;
  opacity: .77;
  flex-shrink: 0;
}
.conversation-item.active .conversation-time {
  color: #111a2f;
  opacity: 0.8;
}
.conversation-preview {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 0.5rem;
}
.last-message, .no-messages {
  margin: 0;
  font-size: 0.89rem;
  color: #13f287bb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}
.conversation-item.active .last-message,
.conversation-item.active .no-messages {
  color: #0ff;
  opacity: 0.9;
}
.message-sender {
  font-weight: 700;
  color: #0ff;
  margin-right: 0.2em;
}
.conversation-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}
.match-tag {
  background: linear-gradient(90deg, #0ff2, #13f28711);
  color: #0ff;
  font-size: 0.72rem;
  padding: 0.12rem 0.38rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 0.23rem;
  font-weight: 700;
  letter-spacing: 0.01em;
}
.conversation-item.active .match-tag {
  background: #fff3;
  color: #111a2f;
}
.unread-count {
  background: #ff2d66;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.12rem 0.4rem;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

/* --- CHAT AREA --- */
.chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: linear-gradient(120deg, #19203d 0%, #161c2e 100%);
  position: relative;
  z-index: 1;
}
.chat-header {
  padding: 1.2rem 1.7rem;
  border-bottom: 2px solid #13f28722;
  display: flex;
  align-items: center;
  gap: 1.2rem;
  background: linear-gradient(90deg, #181e3a 90%, #13f28733 100%);
  color: #0ff;
}
.back-btn {
  display: none;
  background: none;
  border: none;
  color: #0ff;
  font-size: 1.35rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: all 0.2s;
}
.back-btn:hover {
  background: #13f28722;
  color: #fff;
}
.chat-user-info {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  flex: 1;
}
.chat-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 0 7px #0ff4;
  background: #161c2e;
}
.chat-details h3 {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 800;
  color: #13f287;
  letter-spacing: 0.01em;
}
.chat-subtitle {
  margin: 0.25rem 0 0 0;
  font-size: 0.81rem;
  color: #0ff;
  display: flex;
  align-items: center;
  gap: 0.22rem;
  font-weight: 600;
  opacity: 0.85;
}
.chat-actions {
  display: flex;
  gap: 0.6rem;
}
.action-btn {
  background: none;
  border: 2px solid #0ff4;
  color: #0ff;
  padding: 0.5rem;
  border-radius: 9px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 700;
}
.action-btn:hover {
  background: #0ff3;
  color: #13f287;
}

/* --- CHAT MESSAGES --- */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 2.1rem;
  background: none;
  scrollbar-width: thin;
  position: relative;
}
.load-more {
  text-align: center;
  margin-bottom: 1.1rem;
}
.load-more-btn {
  background: #111a2f;
  border: 2px solid #13f28744;
  color: #0ff;
  padding: 0.5rem 1.1rem;
  border-radius: 22px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 700;
  transition: all 0.2s;
}
.load-more-btn:hover:not(:disabled) {
  background: #13f28722;
  color: #13f287;
}
.load-more-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 1.22rem;
  padding-top: 0.2rem;
  padding-bottom: 0.2rem;
}

.message-wrapper {
  display: flex;
  align-items: flex-end;
  min-height: 48px;
}
.message-wrapper.own-message {
  justify-content: flex-end;
}
.message-wrapper.other-message {
  justify-content: flex-start;
}

/* Message Bubble Futuristic */
.message-bubble {
  position: relative;
  max-width: 64vw;
  min-width: 60px;
  padding: 1.08rem 1.48rem 1.08rem 1.28rem;
  border-radius: 25px 16px 36px 14px;
  font-size: 1.08rem;
  font-weight: 500;
  word-break: break-word;
  line-height: 1.59;
  box-shadow: 0 6px 32px #0ff3, 0 0 0 2px #13f28722;
  margin-bottom: 2px;
  opacity: 0.98;
  border: none;
  animation: msgFadeIn 0.33s;
  z-index: 2;
  transition: box-shadow 0.2s, background 0.2s, filter 0.2s;
}
.own-message .message-bubble {
  background: linear-gradient(100deg, #0ff 20%, #13f287 100%);
  color: #181c36;
  border-radius: 28px 12px 44px 18px;
  border-right: 4px solid #0d6efd;
  box-shadow: 0 0 28px #0ff7, 0 0 14px #13f28744, 0 2px 8px #0ff1;
  font-weight: 700;
  text-shadow: 0 1px 8px #fff8;
  filter: drop-shadow(0 0 6px #0ff6);
}
.other-message .message-bubble {
  background: linear-gradient(115deg, #181e3a 80%, #13f28711 100%);
  color: #13f287;
  border-radius: 24px 34px 14px 32px;
  border-left: 4px solid #13f287;
  box-shadow: 0 0 22px #13f28733, 0 0 8px #13f28722, 0 1.5px 6px #0ff1;
  font-weight: 500;
  text-shadow: 0 1px 8px #0ff2;
  filter: drop-shadow(0 0 4px #13f28777);
}
.message-content {
  margin-bottom: 0.17rem;
  font-size: 1.08rem;
  line-height: 1.63;
  word-break: break-word;
  letter-spacing: 0.01em;
}
.message-meta {
  display: flex;
  align-items: center;
  gap: 0.38rem;
  font-size: 0.80rem;
  opacity: 0.7;
  margin-top: 0.11rem;
  font-family: 'Space Mono', 'Fira Mono', monospace, sans-serif;
  letter-spacing: 0.04em;
  color: #0ff;
  text-shadow: 0 0 2px #13f28788;
}
.message-status {
  font-size: 0.81rem;
  letter-spacing: 0.03em;
  opacity: 0.8;
}
.message-bubble:hover {
  filter: brightness(1.07) saturate(1.2) drop-shadow(0 0 12px #0ff7);
  box-shadow: 0 0 32px #0ff8, 0 0 12px #13f28788;
  z-index: 11;
}

/* Avatar next to bubbles */
.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  margin: 0 0.7rem;
  border: 2px solid #13f28799;
  background: linear-gradient(135deg, #13f28777, #0ff2);
  box-shadow: 0 0 12px #13f28744;
  z-index: 1;
  align-self: flex-end;
}

/* --- EMPTY/LOADING STATES --- */
.empty-chat, .empty-conversations, .loading-conversations {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(120deg, #19203d 0%, #161c2e 100%);
  color: #0ff;
  padding: 2.5rem 1rem;
  text-align: center;
}
.empty-chat-content, .empty-conversations, .loading-conversations {
  text-align: center;
  color: #13f28788;
}
.empty-chat-content .empty-icon,
.empty-conversations .empty-icon,
.loading-conversations .loading-spinner {
  font-size: 3.2rem;
  margin-bottom: 1rem;
  color: #0ff9;
}
.empty-chat-content h3, .empty-conversations h3 {
  margin: 0 0 0.5rem 0;
  color: #13f287;
  font-size: 1.28rem;
  font-weight: 800;
}
.loading-spinner {
  animation: spin 1s linear infinite;
  color: #0ff;
}

@keyframes spin { to { transform: rotate(360deg); } }
@keyframes msgFadeIn {
  0% { opacity: 0; transform: scale(0.96) translateY(10px);}
  100% { opacity: 0.98; transform: scale(1) translateY(0);}
}

/* --- INPUT AREA --- */
.chat-input {
  padding: 1.2rem 2rem;
  border-top: 2px solid #13f28722;
  background: linear-gradient(90deg, #161a2e 90%, #0ff2 100%);
}
.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 0.95rem;
  max-width: 100%;
}
.message-input {
  flex: 1;
  min-height: 42px;
  max-height: 120px;
  padding: 1.05rem 1.2rem;
  border: 2px solid #13f28733;
  border-radius: 22px;
  font-size: 1.11rem;
  font-family: inherit;
  resize: none;
  outline: none;
  background: #151a25;
  color: #13f287;
  box-shadow: 0 0 7px #0ff2;
  transition: all 0.18s;
}
.message-input:focus {
  border-color: #0ff;
  background: #10131e;
  box-shadow: 0 0 11px #0ff7;
}
.send-btn {
  width: 46px;
  height: 46px;
  background: linear-gradient(135deg, #0ff 60%, #13f287 100%);
  color: #10131e;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s;
  flex-shrink: 0;
  box-shadow: 0 0 8px #0ff6, 0 0 16px #13f28733;
  font-size: 1.25rem;
  font-weight: 800;
}
.send-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #13f287 40%, #0ff 100%);
  color: #fff;
  transform: scale(1.08);
  box-shadow: 0 0 18px #0ff8, 0 0 6px #13f28788;
}
.send-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
}
.spinning {
  animation: spin 1s linear infinite;
}

/* --- RESPONSIVE --- */
@media (max-width: 950px) {
  .conversations-sidebar { width: 100vw; min-width: 0; max-width: 100vw;}
  .chat-header, .chat-input, .chat-messages { padding-left: 1rem; padding-right: 1rem;}
  .chat-header { gap: 0.7rem;}
  .chat-avatar { width: 36px; height: 36px;}
  .messages-list { gap: 1rem; }
  .message-bubble { max-width: 93vw; font-size: 1rem;}
}
@media (max-width: 700px) {
  .messaging-container { flex-direction: column; border-radius: 0;}
  .conversations-sidebar { width: 100vw; min-width: 0; max-width: 100vw; position: relative;}
  .chat-area { width: 100vw;}
  .chat-header, .chat-input, .chat-messages { padding-left: 0.5rem; padding-right: 0.5rem;}
  .chat-header { gap: 0.5rem; }
  .chat-avatar { width: 30px; height: 30px;}
  .message-bubble { max-width: 99vw; font-size: 0.97rem;}
  .message-avatar { width: 26px; height: 26px; margin: 0 0.3rem; }
}

/* === END FUTURISTIC REDESIGN === */
  `]
})
export class MessagingInboxComponent implements OnInit, OnDestroy {
  conversations: Conversation[] = [];
  filteredConversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  currentThread: MessageThread | null = null;

  searchQuery = '';
  newMessage = '';
  currentUserId = '';
  unreadCount = 0;

  isLoadingConversations = true;
  isLoadingMessages = false;
  isSendingMessage = false;

  private subscriptions: Subscription[] = [];

  constructor(
    private messageService: MessageService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const currentUser = this.authService.getCurrentUser();
    this.currentUserId = currentUser?.id || '';
    this.initializeMessaging();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.messageService.clearCurrentConversation();
  }

  private initializeMessaging() {
    // Subscribe to conversations updates
    const conversationsSub = this.messageService.conversations$.subscribe(conversations => {
      // Ensure conversations is always an array
      if (Array.isArray(conversations)) {
        this.conversations = conversations;
      } else {
        console.warn('⚠️ Conversations is not an array:', conversations);
        this.conversations = [];
      }

      this.filterConversations();
      this.isLoadingConversations = false;
    });

    // Subscribe to unread count updates
    const unreadSub = this.messageService.unreadCount$.subscribe(count => {
      this.unreadCount = count;
    });

    // Subscribe to current conversation updates
    const currentConversationSub = this.messageService.currentConversation$.subscribe(thread => {
      this.currentThread = thread;
      this.isLoadingMessages = false;
    });

    this.subscriptions.push(conversationsSub, unreadSub, currentConversationSub);

    // Load initial data
    this.loadConversations();
  }

  loadConversations() {
    this.messageService.refreshConversationsNow();
  }

  onSearchConversations() {
    this.filterConversations();
  }

  private filterConversations() {
    // Ensure conversations is an array before filtering
    if (!Array.isArray(this.conversations)) {
      console.warn('⚠️ Conversations is not an array in filterConversations:', this.conversations);
      this.conversations = [];
      this.filteredConversations = [];
      return;
    }

    if (!this.searchQuery.trim()) {
      this.filteredConversations = [...this.conversations];
    } else {
      const query = this.searchQuery.toLowerCase();
      this.filteredConversations = this.conversations.filter(conv =>
        this.getConversationTitle(conv).toLowerCase().includes(query) ||
        conv.lastMessage?.content.toLowerCase().includes(query) ||
        conv.relatedMatchTitle?.toLowerCase().includes(query)
      );
    }
  }

  selectConversation(conversation: Conversation) {
    this.selectedConversation = conversation;
    this.isLoadingMessages = true;
    this.messageService.updateCurrentConversation(conversation.id);

    // Mark as read if it has unread messages
    if (conversation.unreadCount > 0) {
      this.markAsRead();
    }
  }

  goBackToConversations() {
    this.selectedConversation = null;
    this.currentThread = null;
    this.messageService.clearCurrentConversation();
  }

  markAsRead() {
    if (this.selectedConversation && this.selectedConversation.unreadCount > 0) {
      this.messageService.markConversationAsRead(this.selectedConversation.id).subscribe({
        next: () => {
          // Update local state
          this.selectedConversation!.unreadCount = 0;
          this.messageService.refreshConversationsNow();
        },
        error: (error) => {
          console.error('Error marking conversation as read:', error);
        }
      });
    }
  }

  deleteConversation(conversation: Conversation, event: Event) {
    // Prevent conversation selection when clicking delete
    event.stopPropagation();

    const otherParticipantName = this.getConversationTitle(conversation);
    const confirmMessage = `Are you sure you want to delete the conversation with ${otherParticipantName}? This action cannot be undone.`;

    if (confirm(confirmMessage)) {
      this.messageService.deleteConversation(conversation.id).subscribe({
        next: () => {
          // Remove from local conversations array
          this.conversations = this.conversations.filter(c => c.id !== conversation.id);
          this.filterConversations();

          // If this was the selected conversation, clear selection
          if (this.selectedConversation?.id === conversation.id) {
            this.goBackToConversations();
          }

          // Refresh conversations to get updated unread count
          this.messageService.refreshConversationsNow();
        },
        error: (error: any) => {
          console.error('❌ Error deleting conversation:', error);

          let errorMessage = 'Failed to delete conversation. ';
          if (error.status === 404) {
            errorMessage += 'Conversation not found.';
          } else if (error.status === 403) {
            errorMessage += 'You do not have permission to delete this conversation.';
          } else if (error.status === 0) {
            errorMessage += 'Cannot connect to server. Please check your connection.';
          } else if (error.status >= 500) {
            errorMessage += 'Server error. Please try again later.';
          } else {
            errorMessage += error.error?.message || error.message || 'Unknown error occurred.';
          }

          alert(errorMessage);
        }
      });
    }
  }

  loadMoreMessages() {
    if (this.currentThread && this.currentThread.hasMoreMessages && !this.isLoadingMessages) {
      this.isLoadingMessages = true;
      const currentPage = Math.floor(this.currentThread.messages.length / 50);

      this.messageService.getConversationMessages(
        this.selectedConversation!.id,
        currentPage + 1
      ).subscribe({
        next: (thread) => {
          // Prepend older messages
          this.currentThread!.messages = [...thread.messages, ...this.currentThread!.messages];
          this.currentThread!.hasMoreMessages = thread.hasMoreMessages;
          this.isLoadingMessages = false;
        },
        error: (error) => {
          console.error('Error loading more messages:', error);
          this.isLoadingMessages = false;
        }
      });
    }
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedConversation || this.isSendingMessage) {
      return;
    }

    // Check if user is authenticated
    if (!this.authService.isLoggedIn()) {
      alert('You must be logged in to send messages. Please log in and try again.');
      return;
    }

    this.isSendingMessage = true;
    const content = this.newMessage.trim();
    this.newMessage = '';

    // Find the other participant
    const otherParticipantId = this.selectedConversation.participantIds.find(
      id => id !== this.currentUserId
    );

    if (!otherParticipantId) {
      console.error('Could not find other participant');
      console.error('Current user ID:', this.currentUserId);
      console.error('Participant IDs:', this.selectedConversation.participantIds);
      this.isSendingMessage = false;
      return;
    }

    const messageRequest: MessageRequest = {
      receiverId: otherParticipantId,
      content: content,
      messageType: this.selectedConversation.relatedMatchId ? MessageType.MATCH_INQUIRY : MessageType.DIRECT_MESSAGE,
      relatedMatchId: this.selectedConversation.relatedMatchId
    };

    // Validate message request
    if (!messageRequest.receiverId || !messageRequest.content || !messageRequest.messageType) {
      console.error('❌ Invalid message request:', messageRequest);
      console.error('❌ Validation details:', {
        hasReceiverId: !!messageRequest.receiverId,
        hasContent: !!messageRequest.content,
        hasMessageType: !!messageRequest.messageType,
        receiverId: messageRequest.receiverId,
        content: messageRequest.content,
        messageType: messageRequest.messageType
      });
      this.isSendingMessage = false;
      alert('Invalid message data. Please try again.');
      return;
    }

    this.messageService.sendMessage(messageRequest).subscribe({
      next: (message) => {
        // Add message to current thread
        if (this.currentThread) {
          this.currentThread.messages.push(message);
        }

        // Update conversation in list
        const conversationIndex = this.conversations.findIndex(
          c => c.id === this.selectedConversation!.id
        );
        if (conversationIndex !== -1) {
          this.conversations[conversationIndex].lastMessage = message;
          this.conversations[conversationIndex].lastMessageAt = message.sentAt;
        }

        this.isSendingMessage = false;
        this.scrollToBottom();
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

        this.newMessage = content; // Restore message
        this.isSendingMessage = false;

        // Provide more specific error messages
        let errorMessage = 'Failed to send message. ';
        if (error.status === 400) {
          errorMessage += 'Invalid message format or missing required fields.';
        } else if (error.status === 401) {
          errorMessage += 'Authentication required. Please log in again.';
        } else if (error.status === 403) {
          errorMessage += 'You do not have permission to send messages to this user.';
        } else if (error.status === 404) {
          errorMessage += 'Recipient not found.';
        } else if (error.status === 0) {
          errorMessage += 'Cannot connect to server. Please check your connection.';
        } else if (error.status >= 500) {
          errorMessage += 'Server error. Please try again later.';
        } else {
          errorMessage += error.error?.message || error.message || 'Unknown error occurred.';
        }

        alert(errorMessage);
      }
    });
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  autoResize(event: any) {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  }

  private scrollToBottom() {
    setTimeout(() => {
      const messagesContainer = document.querySelector('.chat-messages');
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }, 100);
  }

  // Helper methods
  getConversationTitle(conversation: Conversation): string {
    return this.messageService.getConversationTitle(conversation, this.currentUserId);
  }

  getConversationAvatar(conversation: Conversation): string | undefined {
    return this.messageService.getConversationAvatar(conversation, this.currentUserId);
  }

  formatConversationTime(date: Date | string): string {
    return this.messageService.formatConversationTime(date);
  }

  formatMessageTime(date: Date | string): string {
    return this.messageService.formatMessageTime(date);
  }

  getMessagePreview(content: string): string {
    return content.length > 50 ? content.substring(0, 50) + '...' : content;
  }

  trackMessage(index: number, message: Message): string {
    return message.id;
  }
}

