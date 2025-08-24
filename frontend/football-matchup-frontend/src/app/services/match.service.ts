import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Match, MatchRequest } from '../models/match.model';
import { MessageResponse } from '../models/auth.model';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MatchService {
  private apiUrl = `${environment.apiUrl}/matches`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getAvailableMatches(): Observable<Match[]> {
    return this.http.get<Match[]>(`${this.apiUrl}/available`);
  }

  getAllMatches(): Observable<Match[]> {
    return this.http.get<Match[]>(`${this.apiUrl}/all`);
  }

  getMatchById(id: string): Observable<Match> {
    return this.http.get<Match>(`${this.apiUrl}/${id}`);
  }

  getMyMatches(): Observable<Match[]> {
    return this.http.get<Match[]>(`${this.apiUrl}/my-matches`);
  }

  getOrganizedMatches(): Observable<Match[]> {
    return this.http.get<Match[]>(`${this.apiUrl}/organized`);
  }

  getMatchesByGroup(groupId: string): Observable<Match[]> {
    return this.http.get<Match[]>(`${this.apiUrl}/group/${groupId}`);
  }

  getMatchesByDateRange(startDate: Date, endDate: Date): Observable<Match[]> {
    const params = {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    };
    return this.http.get<Match[]>(`${this.apiUrl}/date-range`, { params });
  }

  createMatch(matchRequest: MatchRequest): Observable<Match> {
    return this.http.post<Match>(`${this.apiUrl}/create`, matchRequest);
  }

  updateMatch(id: string, matchRequest: MatchRequest): Observable<Match> {
    return this.http.put<Match>(`${this.apiUrl}/${id}`, matchRequest);
  }

  joinMatch(id: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.apiUrl}/${id}/join`, {});
  }

  leaveMatch(id: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.apiUrl}/${id}/leave`, {});
  }

  cancelMatch(id: string): Observable<Match> {
    return this.http.post<Match>(`${this.apiUrl}/${id}/cancel`, {});
  }

  deleteMatch(id: string): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.apiUrl}/${id}`);
  }
}

