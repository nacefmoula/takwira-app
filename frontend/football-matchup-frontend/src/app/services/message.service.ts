import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, interval } from 'rxjs';
import { Message, MessageRequest, Conversation, ConversationSummary, MessageThread } from '../models/message.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private baseUrl = `${environment.apiUrl}/messaging`;

  // Real-time updates subjects
  private unreadCountSubject = new BehaviorSubject<number>(0);
  private conversationsSubject = new BehaviorSubject<Conversation[]>([]);
  private currentConversationSubject = new BehaviorSubject<MessageThread | null>(null);

  // Public observables
  public unreadCount$ = this.unreadCountSubject.asObservable();
  public conversations$ = this.conversationsSubject.asObservable();
  public currentConversation$ = this.currentConversationSubject.asObservable();

  private pollingInterval = 30000; // 30 seconds
  private isPolling = false;

  constructor(private http: HttpClient) {
    // Don't start polling immediately - let the app component start it when needed
  }

  // Send a new message
  sendMessage(messageData: MessageRequest): Observable<Message> {
    return this.http.post<Message>(`${this.baseUrl}/send`, messageData);
  }

  // Get all conversations for the current user
  getConversations(): Observable<ConversationSummary> {
    return this.http.get<ConversationSummary>(`${this.baseUrl}/conversations`);
  }

  // Get messages in a conversation
  getConversationMessages(conversationId: string, page = 0, size = 50): Observable<MessageThread> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<MessageThread>(`${this.baseUrl}/conversations/${conversationId}/messages`, { params });
  }

  // Mark conversation as read
  markConversationAsRead(conversationId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/conversations/${conversationId}/mark-read`, {});
  }

  // Delete a conversation
  deleteConversation(conversationId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/conversations/${conversationId}`);
  }

  // Mark specific message as read
  markMessageAsRead(messageId: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${messageId}/read`, {});
  }

  // Delete a message
  deleteMessage(messageId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${messageId}`);
  }

  // Get conversation with a specific user (create if doesn't exist)
  getOrCreateConversation(otherUserId: string, relatedMatchId?: string): Observable<Conversation> {
    const params = new HttpParams()
      .set('otherUserId', otherUserId)
      .set('relatedMatchId', relatedMatchId || '');

    return this.http.post<Conversation>(`${this.baseUrl}/conversations/create`, {}, { params });
  }

  // Search messages
  searchMessages(query: string, conversationId?: string): Observable<Message[]> {
    let params = new HttpParams().set('query', query);
    if (conversationId) {
      params = params.set('conversationId', conversationId);
    }

    return this.http.get<Message[]>(`${this.baseUrl}/search`, { params });
  }

  // Real-time updates methods
  private startPolling(): void {
    if (this.isPolling) return;

    this.isPolling = true;

    // Immediately fetch initial data
    this.refreshConversations();

    // Poll for conversation updates
    interval(this.pollingInterval).subscribe(() => {
      this.refreshConversations();
    });
  }

  // Public method to start the message service
  public startService(): void {
    this.startPolling();
  }

  // Public method to stop the message service and reset state
  public stopService(): void {
    this.isPolling = false;
    this.unreadCountSubject.next(0);
    this.conversationsSubject.next([]);
    this.currentConversationSubject.next(null);
  }

  private refreshConversations(): void {
    this.getConversations().subscribe({
      next: (summary) => {
        this.conversationsSubject.next(summary.conversations);
        this.unreadCountSubject.next(summary.totalUnreadCount);
      },
      error: (error) => {
        // If unauthorized, reset the count and stop polling
        if (error.status === 401 || error.status === 403) {
          this.unreadCountSubject.next(0);
          this.isPolling = false;
        }
        console.error('Error refreshing conversations:', error);
      }
    });
  }

  // Public methods to update local state
  public refreshConversationsNow(): void {
    this.refreshConversations();
  }

  public updateCurrentConversation(conversationId: string): void {
    this.getConversationMessages(conversationId).subscribe({
      next: (thread) => {
        this.currentConversationSubject.next(thread);
      },
      error: (error) => {
        console.error('Error loading conversation:', error);
      }
    });
  }

  public clearCurrentConversation(): void {
    this.currentConversationSubject.next(null);
  }

  // Helper methods
  public formatMessageTime(date: Date | string): string {
    const messageDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - messageDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return messageDate.toLocaleDateString();
    }
  }

  public formatConversationTime(date: Date | string): string {
    const messageDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const isToday = messageDate.toDateString() === now.toDateString();
    const isYesterday = messageDate.toDateString() === new Date(now.getTime() - 86400000).toDateString();

    if (isToday) {
      return messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (isYesterday) {
      return 'Yesterday';
    } else {
      return messageDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  }

  public getConversationTitle(conversation: Conversation, currentUserId: string): string {
    if (conversation.relatedMatchTitle) {
      return conversation.relatedMatchTitle;
    }

    // Find the other participant's name
    const otherParticipantIndex = conversation.participantIds.findIndex(id => id !== currentUserId);
    if (otherParticipantIndex !== -1 && conversation.participantNames[otherParticipantIndex]) {
      return conversation.participantNames[otherParticipantIndex];
    }

    return 'Unknown User';
  }

  public getConversationAvatar(conversation: Conversation, currentUserId: string): string | undefined {
    // Find the other participant's avatar
    const otherParticipantIndex = conversation.participantIds.findIndex(id => id !== currentUserId);
    if (otherParticipantIndex !== -1 && conversation.participantImages) {
      return conversation.participantImages[otherParticipantIndex];
    }
    return undefined;
  }
}

