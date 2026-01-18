import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// Interfaces for Team Management
export interface TeamMember {
  userId: string;
  username: string;
  email: string;
  role: MemberRole;
  status: MemberStatus;
  joinedAt: string;
  lastActive: string;
  position?: string;
  jerseyNumber?: string;
  isActive: boolean;
  playerStats?: PlayerStatistics;
}

export interface PlayerStatistics {
  matchesPlayed: number;
  goals: number;
  assists: number;
  saves: number;
  yellowCards: number;
  redCards: number;
  wins: number;
  losses: number;
  draws: number;
  rating: number;
  totalRatings: number;
  minutesPlayed: number;
}

export interface TeamSettings {
  allowJoinRequests: boolean;
  requireApprovalForJoining: boolean;
  allowMemberInvites: boolean;
  publiclyVisible: boolean;
  allowGuestPlayers: boolean;
  maxMembers: number;
  minMembers: number;
  enableMatchNotifications: boolean;
  enableTeamAnnouncements: boolean;
  allowMemberStatistics: boolean;
  preferredFormation: string;
  matchDayInstructions: string;
}

export interface TeamStatistics {
  totalMatches: number;
  wins: number;
  losses: number;
  draws: number;
  goalsFor: number;
  goalsAgainst: number;
  cleanSheets: number;
  averageRating: number;
  totalRatings: number;
  lastMatchDate?: string;
  longestWinStreak: string;
  currentStreak: string;
  bestResult: string;
  worstResult: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  primaryColor: string;
  secondaryColor: string;
  captainId: string;
  captainUsername?: string;
  type: TeamType;
  visibility: TeamVisibility;
  location?: string;
  preferredFormation?: string;
  createdAt: string;
  updatedAt: string;
  active: boolean;
  memberCount: number;
  members?: TeamMember[];
  statistics?: TeamStatistics;
  settings?: TeamSettings;
  userRole?: MemberRole;
  userStatus?: MemberStatus;
}

export enum MemberRole {
  CAPTAIN = 'CAPTAIN',
  VICE_CAPTAIN = 'VICE_CAPTAIN',
  PLAYER = 'PLAYER',
  SUBSTITUTE = 'SUBSTITUTE',
  MANAGER = 'MANAGER',
  COACH = 'COACH'
}

export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
  INVITED = 'INVITED',
  DECLINED = 'DECLINED',
  LEFT = 'LEFT'
}

export enum TeamType {
  COMPETITIVE = 'COMPETITIVE',
  CASUAL = 'CASUAL',
  YOUTH = 'YOUTH',
  CORPORATE = 'CORPORATE',
  AMATEUR = 'AMATEUR',
  PROFESSIONAL = 'PROFESSIONAL'
}

export enum TeamVisibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  INVITE_ONLY = 'INVITE_ONLY',
  CLOSED = 'CLOSED'
}

export interface CreateTeamRequest {
  name: string;
  description?: string;
  type: TeamType;
  visibility: TeamVisibility;
  location?: string;
  primaryColor?: string;
  secondaryColor?: string;
  logo?: string;
  maxMembers?: number;
  minMembers?: number;
  allowJoinRequests?: boolean;
  requireApprovalForJoining?: boolean;
  allowMemberInvites?: boolean;
  allowGuestPlayers?: boolean;
  preferredFormation?: string;
}

export interface UpdateTeamRequest {
  name?: string;
  description?: string;
  location?: string;
  primaryColor?: string;
  secondaryColor?: string;
  logo?: string;
  allowJoinRequests?: boolean;
  requireApprovalForJoining?: boolean;
  allowMemberInvites?: boolean;
  allowGuestPlayers?: boolean;
  maxMembers?: number;
  minMembers?: number;
  preferredFormation?: string;
  matchDayInstructions?: string;
}

export interface AddMemberRequest {
  username: string;
  role?: MemberRole;
  position?: string;
  jerseyNumber?: string;
  personalMessage?: string;
}

export interface JoinTeamRequest {
  teamId: string;
  message?: string;
  preferredPosition?: string;
  jerseyNumber?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TeamService {
  private apiUrl = `${environment.apiUrl}/teams`;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // Team CRUD Operations
  createTeam(request: CreateTeamRequest): Observable<Team> {
    return this.http.post<Team>(this.apiUrl, request, { headers: this.getAuthHeaders() });
  }

  getTeam(teamId: string): Observable<Team> {
    return this.http.get<Team>(`${this.apiUrl}/${teamId}`, { headers: this.getAuthHeaders() });
  }

  updateTeam(teamId: string, request: UpdateTeamRequest): Observable<Team> {
    return this.http.put<Team>(`${this.apiUrl}/${teamId}`, request, { headers: this.getAuthHeaders() });
  }

  deleteTeam(teamId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${teamId}`, { headers: this.getAuthHeaders() });
  }

  // Team Member Management
  getUserTeams(): Observable<Team[]> {
    return this.http.get<Team[]>(`${this.apiUrl}/my-teams`, { headers: this.getAuthHeaders() });
  }

  getCaptainTeams(): Observable<Team[]> {
    return this.http.get<Team[]>(`${this.apiUrl}/my-teams/captain`, { headers: this.getAuthHeaders() });
  }

  addMember(teamId: string, request: AddMemberRequest): Observable<Team> {
    return this.http.post<Team>(`${this.apiUrl}/${teamId}/members`, request, { headers: this.getAuthHeaders() });
  }

  removeMember(teamId: string, userId: string): Observable<Team> {
    return this.http.delete<Team>(`${this.apiUrl}/${teamId}/members/${userId}`, { headers: this.getAuthHeaders() });
  }

  transferCaptaincy(teamId: string, newCaptainId: string): Observable<Team> {
    return this.http.post<Team>(`${this.apiUrl}/${teamId}/transfer-captaincy`,
      { newCaptainId }, { headers: this.getAuthHeaders() });
  }

  // Team Search and Discovery
  searchTeams(query?: string, location?: string, limit: number = 20): Observable<Team[]> {
    let params = new HttpParams().set('limit', limit.toString());
    if (query) params = params.set('query', query); // Use 'query' instead of 'q'
    if (location) params = params.set('location', location);

    return this.http.get<Team[]>(`${this.apiUrl}/search`, { params });
  }

  // Team Operations
  joinTeam(teamId: string, request: JoinTeamRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/${teamId}/join`, request, { headers: this.getAuthHeaders() });
  }

  leaveTeam(teamId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${teamId}/leave`, {}, { headers: this.getAuthHeaders() });
  }

  // Team Statistics
  getTeamStatistics(teamId: string): Observable<TeamStatistics> {
    return this.http.get<TeamStatistics>(`${this.apiUrl}/${teamId}/statistics`, { headers: this.getAuthHeaders() });
  }

  // Utility Methods
  getRoleDisplayName(role: MemberRole): string {
    const roleNames: { [key in MemberRole]: string } = {
      [MemberRole.CAPTAIN]: 'Captain',
      [MemberRole.VICE_CAPTAIN]: 'Vice Captain',
      [MemberRole.PLAYER]: 'Player',
      [MemberRole.SUBSTITUTE]: 'Substitute',
      [MemberRole.MANAGER]: 'Manager',
      [MemberRole.COACH]: 'Coach'
    };
    return roleNames[role] || role;
  }

  getStatusDisplayName(status: MemberStatus): string {
    const statusNames: { [key in MemberStatus]: string } = {
      [MemberStatus.ACTIVE]: 'Active',
      [MemberStatus.INACTIVE]: 'Inactive',
      [MemberStatus.SUSPENDED]: 'Suspended',
      [MemberStatus.PENDING]: 'Pending Approval',
      [MemberStatus.INVITED]: 'Invited',
      [MemberStatus.DECLINED]: 'Declined',
      [MemberStatus.LEFT]: 'Left Team'
    };
    return statusNames[status] || status;
  }

  getTypeDisplayName(type: TeamType): string {
    const typeNames: { [key in TeamType]: string } = {
      [TeamType.COMPETITIVE]: 'Competitive',
      [TeamType.CASUAL]: 'Casual',
      [TeamType.YOUTH]: 'Youth',
      [TeamType.CORPORATE]: 'Corporate',
      [TeamType.AMATEUR]: 'Amateur',
      [TeamType.PROFESSIONAL]: 'Professional'
    };
    return typeNames[type] || type;
  }

  getVisibilityDisplayName(visibility: TeamVisibility): string {
    const visibilityNames: { [key in TeamVisibility]: string } = {
      [TeamVisibility.PUBLIC]: 'Public',
      [TeamVisibility.PRIVATE]: 'Private',
      [TeamVisibility.INVITE_ONLY]: 'Invite Only',
      [TeamVisibility.CLOSED]: 'Closed'
    };
    return visibilityNames[visibility] || visibility;
  }

  getTeamColor(team: Team): string {
    return team.primaryColor || '#28a745';
  }

  canUserManageTeam(team: Team): boolean {
    return team.userRole === MemberRole.CAPTAIN || team.userRole === MemberRole.VICE_CAPTAIN;
  }

  canUserAddMembers(team: Team): boolean {
    return this.canUserManageTeam(team);
  }

  canUserRemoveMember(team: Team, member: TeamMember): boolean {
    if (!this.canUserManageTeam(team)) return false;
    if (member.role === MemberRole.CAPTAIN) return false;
    return true;
  }

  isUserTeamMember(team: Team): boolean {
    return team.userRole !== undefined && team.userStatus === MemberStatus.ACTIVE;
  }

  // User search for adding members
  searchUser(username: string): Observable<any> {
    const params = new HttpParams().set('username', username);
    return this.http.get(`${environment.apiUrl}/user/search`, { params, headers: this.getAuthHeaders() });
  }
}
