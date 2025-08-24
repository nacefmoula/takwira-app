export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderProfileImage?: string;
  receiverId: string;
  receiverName: string;
  content: string;
  sentAt: Date | string;
  readAt?: Date | string;
  isRead: boolean;
  messageType: MessageType;
  relatedMatchId?: string;
  relatedMatchTitle?: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames: string[];
  participantImages?: string[];
  lastMessage?: Message;
  lastMessageAt: Date | string;
  unreadCount: number;
  relatedMatchId?: string;
  relatedMatchTitle?: string;
}

export interface MessageRequest {
  receiverId: string;
  content: string;
  messageType: MessageType;
  relatedMatchId?: string;
}

export interface ConversationSummary {
  conversations: Conversation[];
  totalUnreadCount: number;
}

export enum MessageType {
  DIRECT_MESSAGE = 'DIRECT_MESSAGE',
  MATCH_INQUIRY = 'MATCH_INQUIRY',
  MATCH_INVITATION = 'MATCH_INVITATION',
  MATCH_UPDATE = 'MATCH_UPDATE',
  SYSTEM_MESSAGE = 'SYSTEM_MESSAGE'
}

export interface MessageThread {
  conversation: Conversation;
  messages: Message[];
  hasMoreMessages: boolean;
  totalMessages: number;
}

