import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Match } from '../../models/match.model';
import { MatchService } from '../../services/match.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-background">
        <div class="football-pattern"></div>
        <div class="hero-gradient"></div>
      </div>

      <div class="hero-content">
        <div class="hero-text">
          <h1 class="hero-title">
            <span class="title-highlight">Join the Game</span>
            <span>Connect. Play. Score.</span>
          </h1>
          <p class="hero-subtitle">
            Find football matches in your area, connect with local players, and take your game to the next level.
          </p>
          <div class="hero-actions">
            <a routerLink="/matches" class="btn btn-primary btn-lg">
              <i class="bi bi-calendar-event"></i>
              Find Matches
            </a>
            <a routerLink="/groups" class="btn btn-outline btn-lg">
              <i class="bi bi-people"></i>
              Join Groups
            </a>
          </div>
        </div>

        <div class="hero-stats">
          <div class="stat-item">
            <div class="stat-number">{{ availableMatches.length || 0 }}</div>
            <div class="stat-label">Open Matches</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">{{ totalPlayers || 0 }}</div>
            <div class="stat-label">Active Players</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">24/7</div>
            <div class="stat-label">Available</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="features-section">
      <div class="container">
        <div class="section-header">
          <h2>Why Choose Takwira?</h2>
          <p>Everything you need to organize and participate in football matches</p>
        </div>

        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">
              <i class="bi bi-geo-alt"></i>
            </div>
            <h3>Find Local Matches</h3>
            <p>Discover football matches happening near you with our location-based search.</p>
          </div>

          <div class="feature-card">
            <div class="feature-icon">
              <i class="bi bi-people"></i>
            </div>
            <h3>Build Your Team</h3>
            <p>Connect with like-minded players and form lasting football friendships.</p>
          </div>

          <div class="feature-card">
            <div class="feature-icon">
              <i class="bi bi-calendar-plus"></i>
            </div>
            <h3>Organize Events</h3>
            <p>Create and manage your own matches with our intuitive event planning tools.</p>
          </div>

          <div class="feature-card">
            <div class="feature-icon">
              <i class="bi bi-trophy"></i>
            </div>
            <h3>Track Progress</h3>
            <p>Monitor your performance, achievements, and football journey over time.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Matches Section -->
    <section class="matches-section" *ngIf="availableMatches.length > 0">
      <div class="container">
        <div class="section-header">
          <h2>Upcoming Matches</h2>
          <p>Join these exciting football matches happening soon</p>
        </div>

        <div class="matches-grid">
          <div class="match-card" *ngFor="let match of availableMatches.slice(0, 6); trackBy: trackByMatch">
            <div class="match-header">
              <div class="match-date">
                <div class="date-day">{{ getDay(match.matchDate) }}</div>
                <div class="date-month">{{ getMonth(match.matchDate) }}</div>
              </div>
              <div class="match-status" [class]="'status-' + (match.status || 'open').toLowerCase()">
                {{ match.status || 'Open' }}
              </div>
            </div>

            <div class="match-content">
              <h3 class="match-title">{{ match.title }}</h3>
              <div class="match-details">
                <div class="detail-item">
                  <i class="bi bi-geo-alt"></i>
                  <span>{{ match.location }}</span>
                </div>
                <div class="detail-item">
                  <i class="bi bi-clock"></i>
                  <span>{{ getTime(match.matchDate) }}</span>
                </div>
                <div class="detail-item">
                  <i class="bi bi-people"></i>
                  <span>{{ match.currentParticipants || 0 }}/{{ match.maxParticipants }} players</span>
                </div>
              </div>

              <div class="match-footer">
                <div class="participants-bar">
                  <div class="bar-fill" [style.width.%]="getParticipationPercentage(match)"></div>
                </div>
                <a [routerLink]="['/matches', match.id]" class="btn btn-primary btn-sm">
                  <i class="bi bi-arrow-right"></i>
                  View Details
                </a>
              </div>
            </div>
          </div>
        </div>

        <div class="section-footer">
          <a routerLink="/matches" class="btn btn-outline btn-lg">
            <i class="bi bi-eye"></i>
            View All Matches
          </a>
        </div>
      </div>
    </section>

    <!-- No Matches Section -->
    <section class="no-matches-section" *ngIf="availableMatches.length === 0 && !isLoading">
      <div class="container">
        <div class="no-matches-content">
          <div class="no-matches-icon">
            <i class="bi bi-calendar-x"></i>
          </div>
          <h3>No Matches Available</h3>
          <p>Be the first to create a match in your area and start building your football community!</p>
          <a routerLink="/create-match" class="btn btn-primary btn-lg">
            <i class="bi bi-plus-circle"></i>
            Create First Match
          </a>
        </div>
      </div>
    </section>

    <!-- Loading Section -->
    <section class="loading-section" *ngIf="isLoading">
      <div class="container">
        <div class="loading-content">
          <div class="loading-spinner">
            <div class="spinner"></div>
          </div>
          <p>Loading matches...</p>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="cta-section">
      <div class="container">
        <div class="cta-content">
          <h2>Ready to Join the Action?</h2>
          <p>Start your football journey today and connect with players in your community</p>
          <div class="cta-actions">
            <a routerLink="/register" class="btn btn-primary btn-lg">
              <i class="bi bi-person-plus"></i>
              Get Started
            </a>
            <a routerLink="/matches" class="btn btn-outline btn-lg">
              <i class="bi bi-search"></i>
              Browse Matches
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    /* Hero Section */
    .hero-section {
      position: relative;
      min-height: 80vh;
      display: flex;
      align-items: center;
      overflow: hidden;
      background: var(--gradient-hero);
    }

    .hero-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 0;
    }

    .football-pattern {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-image:
        radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 2px, transparent 2px),
        radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 2px, transparent 2px),
        radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05) 1px, transparent 1px);
      background-size: 60px 60px, 80px 80px, 40px 40px;
      animation: float 30s ease-in-out infinite;
    }

    .hero-gradient {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(0,176,79,0.1) 0%, rgba(0,102,204,0.1) 100%);
    }

    .hero-content {
      position: relative;
      z-index: 1;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 4rem;
      align-items: center;
      width: 100%;
    }

    .hero-text {
      color: white;
    }

    .hero-title {
      font-family: 'Poppins', sans-serif;
      font-size: 3.5rem;
      font-weight: 800;
      line-height: 1.1;
      margin-bottom: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .title-highlight {
      background: linear-gradient(135deg, #FFD700, #FFA500);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-subtitle {
      font-size: 1.25rem;
      line-height: 1.6;
      margin-bottom: 2.5rem;
      color: rgba(255,255,255,0.9);
      max-width: 600px;
    }

    .hero-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .hero-stats {
      display: flex;
      flex-direction: column;
      gap: 2rem;
      background: rgba(255,255,255,0.1);
      backdrop-filter: blur(10px);
      border-radius: var(--border-radius-2xl);
      padding: 2rem;
      border: 1px solid rgba(255,255,255,0.2);
    }

    .stat-item {
      text-align: center;
      color: white;
    }

    .stat-number {
      font-family: 'Poppins', sans-serif;
      font-size: 2.5rem;
      font-weight: 800;
      line-height: 1;
      margin-bottom: 0.5rem;
      background: linear-gradient(135deg, #FFD700, #FFA500);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .stat-label {
      font-size: 0.9rem;
      color: rgba(255,255,255,0.8);
      font-weight: 500;
    }

    /* Sections */
    .features-section,
    .matches-section,
    .no-matches-section,
    .cta-section {
      padding: 5rem 0;
    }

    .features-section {
      background: var(--gray-50);
    }

    .cta-section {
      background: var(--gray-900);
      color: white;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
    }

    .section-header {
      text-align: center;
      margin-bottom: 4rem;
    }

    .section-header h2 {
      font-family: 'Poppins', sans-serif;
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 1rem;
      color: var(--gray-900);
    }

    .cta-section .section-header h2 {
      color: white;
    }

    .section-header p {
      font-size: 1.1rem;
      color: var(--gray-600);
      max-width: 600px;
      margin: 0 auto;
    }

    .cta-section .section-header p {
      color: rgba(255,255,255,0.8);
    }

    /* Features Grid */
    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 2rem;
    }

    .feature-card {
      background: white;
      padding: 2.5rem 2rem;
      border-radius: var(--border-radius-xl);
      text-align: center;
      box-shadow: var(--shadow-md);
      transition: var(--transition-normal);
      border: 1px solid var(--gray-200);
    }

    .feature-card:hover {
      transform: translateY(-8px);
      box-shadow: var(--shadow-xl);
    }

    .feature-icon {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: var(--gradient-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      font-size: 2rem;
      color: white;
      box-shadow: var(--shadow-lg);
    }

    .feature-card h3 {
      font-size: 1.5rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: var(--gray-800);
    }

    .feature-card p {
      color: var(--gray-600);
      line-height: 1.6;
    }

    /* Matches Grid */
    .matches-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .match-card {
      background: white;
      border-radius: var(--border-radius-xl);
      box-shadow: var(--shadow-md);
      overflow: hidden;
      transition: var(--transition-normal);
      border: 1px solid var(--gray-200);
    }

    .match-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
    }

    .match-header {
      padding: 1.5rem;
      background: var(--gray-50);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .match-date {
      text-align: center;
    }

    .date-day {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-green);
      line-height: 1;
    }

    .date-month {
      font-size: 0.875rem;
      color: var(--gray-600);
      font-weight: 500;
      text-transform: uppercase;
    }

    .match-status {
      padding: 0.375rem 0.75rem;
      border-radius: var(--border-radius-sm);
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-open {
      background: rgba(16, 185, 129, 0.1);
      color: var(--success);
    }

    .status-full {
      background: rgba(239, 68, 68, 0.1);
      color: var(--error);
    }

    .status-cancelled {
      background: rgba(107, 114, 128, 0.1);
      color: var(--gray-600);
    }

    .match-content {
      padding: 1.5rem;
    }

    .match-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: var(--gray-800);
    }

    .match-details {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: var(--gray-600);
    }

    .detail-item i {
      color: var(--primary-green);
      width: 16px;
    }

    .match-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }

    .participants-bar {
      flex: 1;
      height: 6px;
      background: var(--gray-200);
      border-radius: 3px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      background: var(--gradient-primary);
      border-radius: 3px;
      transition: var(--transition-normal);
    }

    /* No Matches Section */
    .no-matches-section {
      background: var(--gray-50);
    }

    .no-matches-content {
      text-align: center;
      max-width: 500px;
      margin: 0 auto;
    }

    .no-matches-icon {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background: var(--gray-200);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 2rem;
      font-size: 3rem;
      color: var(--gray-500);
    }

    .no-matches-content h3 {
      font-size: 1.75rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: var(--gray-800);
    }

    .no-matches-content p {
      color: var(--gray-600);
      margin-bottom: 2rem;
      line-height: 1.6;
    }

    /* Loading Section */
    .loading-section {
      padding: 3rem 0;
    }

    .loading-content {
      text-align: center;
    }

    .loading-spinner {
      margin-bottom: 1rem;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--gray-300);
      border-top: 3px solid var(--primary-green);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto;
    }

    .loading-content p {
      color: var(--gray-600);
    }

    /* CTA Section */
    .cta-content {
      text-align: center;
    }

    .cta-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    .section-footer {
      text-align: center;
    }

    /* Animations */
    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      33% { transform: translateY(-10px) rotate(0.5deg); }
      66% { transform: translateY(5px) rotate(-0.5deg); }
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Mobile Responsive */
    @media (max-width: 768px) {
      .hero-content {
        grid-template-columns: 1fr;
        gap: 3rem;
        text-align: center;
      }

      .hero-title {
        font-size: 2.5rem;
      }

      .hero-subtitle {
        font-size: 1.1rem;
      }

      .hero-stats {
        flex-direction: row;
        justify-content: space-around;
      }

      .stat-number {
        font-size: 2rem;
      }

      .section-header h2 {
        font-size: 2rem;
      }

      .features-grid,
      .matches-grid {
        grid-template-columns: 1fr;
      }

      .hero-actions {
        justify-content: center;
      }

      .cta-actions {
        flex-direction: column;
        align-items: center;
      }

      .container {
        padding: 0 1rem;
      }

      .features-section,
      .matches-section,
      .no-matches-section,
      .cta-section {
        padding: 3rem 0;
      }
    }

    @media (max-width: 480px) {
      .hero-title {
        font-size: 2rem;
      }

      .hero-stats {
        flex-direction: column;
        gap: 1.5rem;
      }

      .match-card {
        margin: 0 0.5rem;
      }

      .hero-actions .btn {
        width: 100%;
        max-width: 280px;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  availableMatches: Match[] = [];
  totalPlayers = 0;
  isLoading = false;

  constructor(private matchService: MatchService) {}

  ngOnInit() {
    this.loadAvailableMatches();
  }

  trackByMatch(index: number, match: Match): string {
    return match.id || index.toString();
  }

  getDay(date: Date | string): string {
    return new Date(date).getDate().toString();
  }

  getMonth(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  }

  getTime(date: Date | string): string {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  getParticipationPercentage(match: Match): number {
    if (!match.maxParticipants || match.maxParticipants === 0) return 0;
    return Math.round(((match.currentParticipants || 0) / match.maxParticipants) * 100);
  }

  loadAvailableMatches() {
    this.isLoading = true;
    this.matchService.getAvailableMatches().subscribe({
      next: (matches) => {
        this.availableMatches = matches;
        this.totalPlayers = matches.reduce((sum, match) => sum + (match.currentParticipants || 0), 0);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading available matches:', error);
        // If available matches fails, try loading all matches as fallback
        this.loadAllMatches();
      }
    });
  }

  loadAllMatches() {
    this.matchService.getAllMatches().subscribe({
      next: (matches) => {
        // Filter to only show open matches in the UI (case-insensitive)
        this.availableMatches = matches.filter(match =>
          match.status && match.status.toUpperCase() === 'OPEN'
        );
        this.totalPlayers = matches.reduce((sum, match) => sum + (match.currentParticipants || 0), 0);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading all matches:', error);
        this.isLoading = false;
      }
    });
  }
}

