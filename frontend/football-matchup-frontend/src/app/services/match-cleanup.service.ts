import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CleanupResult {
  expiredMatchesMarked: number;
  oldMatchesDeleted: number;
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class MatchCleanupService {
  private apiUrl = `${environment.apiUrl}/matches`;

  constructor(private http: HttpClient) {}

  /**
   * Perform manual cleanup of expired matches
   * Note: This requires ADMIN role
   */
  performManualCleanup(): Observable<CleanupResult> {
    return this.http.post<CleanupResult>(`${this.apiUrl}/cleanup`, {});
  }

  /**
   * Check if any matches are expired and need cleanup
   * This is a client-side check for informational purposes
   */
  checkForExpiredMatches(matches: any[]): { expired: any[], shouldCleanup: boolean } {
    const now = new Date();
    const expiredMatches = matches.filter(match => {
      const matchDate = new Date(match.matchDate);
      // Consider matches expired if they're 2 hours past their start time
      const cutoffTime = new Date(matchDate.getTime() + (2 * 60 * 60 * 1000));
      return now > cutoffTime && (match.status === 'OPEN' || match.status === 'FULL');
    });

    return {
      expired: expiredMatches,
      shouldCleanup: expiredMatches.length > 0
    };
  }

  /**
   * Get matches that are about to expire (within next 24 hours)
   */
  getMatchesAboutToExpire(matches: any[]): any[] {
    const now = new Date();
    const next24Hours = new Date(now.getTime() + (24 * 60 * 60 * 1000));

    return matches.filter(match => {
      const matchDate = new Date(match.matchDate);
      return matchDate > now && matchDate <= next24Hours &&
             (match.status === 'OPEN' || match.status === 'FULL');
    });
  }

  /**
   * Format cleanup result for display
   */
  formatCleanupResult(result: CleanupResult): string {
    if (!result.success) {
      return `Cleanup failed: ${result.message}`;
    }

    const parts = [];
    if (result.expiredMatchesMarked > 0) {
      parts.push(`${result.expiredMatchesMarked} expired matches marked as completed`);
    }
    if (result.oldMatchesDeleted > 0) {
      parts.push(`${result.oldMatchesDeleted} old matches deleted`);
    }

    if (parts.length === 0) {
      return 'No cleanup needed - all matches are up to date';
    }

    return `Cleanup completed: ${parts.join(', ')}`;
  }
}

