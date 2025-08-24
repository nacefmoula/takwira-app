import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MatchGroup, MatchGroupRequest } from '../models/match.model';
import { MessageResponse } from '../models/auth.model';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MatchGroupService {
  private apiUrl = `${environment.apiUrl}/groups`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getAllGroups(): Observable<MatchGroup[]> {
    return this.http.get<MatchGroup[]>(`${this.apiUrl}/public`);
  }

  getGroupById(id: string): Observable<MatchGroup> {
    return this.http.get<MatchGroup>(`${this.apiUrl}/${id}`);
  }

  getMyGroups(): Observable<MatchGroup[]> {
    return this.http.get<MatchGroup[]>(`${this.apiUrl}/my-groups`);
  }

  getCreatedGroups(): Observable<MatchGroup[]> {
    return this.http.get<MatchGroup[]>(`${this.apiUrl}/created`);
  }

  searchGroups(name: string): Observable<MatchGroup[]> {
    return this.http.get<MatchGroup[]>(`${this.apiUrl}/search`, { params: { name } });
  }

  createGroup(groupRequest: MatchGroupRequest): Observable<MatchGroup> {
    return this.http.post<MatchGroup>(`${this.apiUrl}/create`, groupRequest);
  }

  updateGroup(id: string, groupRequest: MatchGroupRequest): Observable<MatchGroup> {
    return this.http.put<MatchGroup>(`${this.apiUrl}/${id}`, groupRequest);
  }

  joinGroup(id: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.apiUrl}/${id}/join`, {});
  }

  leaveGroup(id: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.apiUrl}/${id}/leave`, {});
  }

  deleteGroup(id: string): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.apiUrl}/${id}`);
  }
}

