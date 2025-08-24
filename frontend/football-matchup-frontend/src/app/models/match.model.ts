export interface Match {
  id: string;
  title: string;
  description?: string;
  location: string;
  matchDate: Date;
  maxParticipants: number;
  currentParticipants: number;
  status: MatchStatus;
  createdAt: Date;
  updatedAt: Date;
  organizerId: string;
  organizerName: string;
  organizerEmail: string;
  participantIds: string[];
  groupId?: string;
  team1Id?: string;
  team2Id?: string;
}

export interface MatchRequest {
  title: string;
  description?: string;
  location: string;
  matchDate: Date;
  maxParticipants: number;
  groupId?: string;
  team1Id?: string;
  team2Id?: string;
}

export enum MatchStatus {
  OPEN = 'OPEN',
  FULL = 'FULL',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED'
}

export interface MatchGroup {
  id: string;
  name: string;
  description?: string;
  location: string;
  createdAt: Date;
  updatedAt: Date;
  creatorId: string;
  creatorName: string;
  creatorEmail: string;
  memberIds: string[];
  matchIds: string[];
}

export interface MatchGroupRequest {
  name: string;
  description?: string;
  location: string;
}

interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
}

