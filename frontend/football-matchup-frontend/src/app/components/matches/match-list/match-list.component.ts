import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Match, MatchStatus } from '../../../models/match.model';
import { MatchService } from '../../../services/match.service';
import { AuthService } from '../../../services/auth.service';
import { MatchCleanupService } from '../../../services/match-cleanup.service';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-match-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <!-- Futuristic Hero Section -->
    <div class="matchlist-hero">
      <div class="hero-bg-glow"></div>
      <div class="hero-content container">
        <div>
          <h1 class="hero-title">
            <i class="bi bi-trophy neon-icon"></i>
            <span class="brand-gradient">Football Matches</span>
          </h1>
          <p class="hero-subtitle">Discover and join the most exciting football matches near you.</p>
          <div class="hero-actions">
            <a routerLink="/create-match" class="futuristic-btn main" *ngIf="authService.isLoggedIn()">
              <i class="bi bi-plus-circle"></i> Create Match
            </a>
            <button class="futuristic-btn ghost" (click)="scrollToMatches()">
              <i class="bi bi-search"></i> Browse Matches
            </button>
          </div>
        </div>
        <div class="hero-svg">
          <svg viewBox="0 0 220 120" width="220" height="120">
            <ellipse cx="110" cy="100" rx="90" ry="18" fill="#13f28722"/>
            <circle cx="110" cy="56" r="45" fill="url(#heroBallG)" />
            <defs>
              <radialGradient id="heroBallG" cx="50%" cy="45%" r="70%">
                <stop offset="0%" stop-color="#0ff"/>
                <stop offset="100%" stop-color="#0d6efd"/>
              </radialGradient>
            </defs>
            <polygon points="110,36 135,76 110,96 85,76" fill="#0d6efd" opacity="0.72"/>
            <circle cx="110" cy="66" r="16" fill="#fff" opacity="0.9"/>
            <circle cx="110" cy="66" r="7" fill="#13f287" opacity="0.9"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="matchlist-filters" #matchesSection>
      <div class="container">
        <div class="filters-row">
          <div class="filters-group">
            <label>Type</label>
            <select [(ngModel)]="selectedFilter" (change)="filterMatches()">
              <option value="all">All</option>
              <option value="available">Available</option>
              <option value="my-matches" *ngIf="authService.isLoggedIn()">My Matches</option>
              <option value="organized" *ngIf="authService.isLoggedIn()">Organized</option>
            </select>
          </div>
          <div class="filters-group">
            <label>Sort</label>
            <select [(ngModel)]="sortBy" (change)="sortMatches()">
              <option value="date">Date</option>
              <option value="participants">Participants</option>
              <option value="created">Created</option>
              <option value="location">Location</option>
            </select>
          </div>
          <div class="filters-group">
            <label>View</label>
            <div class="view-toggle">
              <button type="button" [class.active]="viewMode==='grid'" (click)="setViewMode('grid')"><i class="bi bi-grid"></i></button>
              <button type="button" [class.active]="viewMode==='list'" (click)="setViewMode('list')"><i class="bi bi-list"></i></button>
            </div>
          </div>
          <div class="filters-stats">
            <div>
              <span class="stat-value">{{ filteredMatches.length }}</span>
              <span class="stat-label">Matches</span>
            </div>
            <div>
              <span class="stat-value">{{ getTotalPlayers() }}</span>
              <span class="stat-label">Players</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Expired Banner -->
    <div class="expired-banner" *ngIf="showExpiredBanner && expiredMatches.length > 0">
      <div class="container expired-banner-inner">
        <span class="banner-icon"><i class="bi bi-exclamation-triangle-fill"></i></span>
        <span class="banner-msg">
          <strong>{{ expiredMatches.length }}</strong> expired matches need cleanup.
        </span>
        <button class="futuristic-btn min" (click)="performCleanup()" [disabled]="isPerformingCleanup">
          <i class="bi bi-arrow-clockwise" [class.spinning]="isPerformingCleanup"></i>
          {{ isPerformingCleanup ? 'Cleaning...' : 'Clean Up' }}
        </button>
        <button class="futuristic-btn ghost min" (click)="dismissExpiredBanner()"><i class="bi bi-x-circle"></i>Dismiss</button>
      </div>
      <div *ngIf="cleanupMessage" class="expired-banner-message">{{ cleanupMessage }}</div>
    </div>

    <!-- Matches Section -->
    <div class="matchlist-matches">
      <div class="container">
        <ng-container *ngIf="isLoading">
          <div class="loading-state">
            <div class="football-spinner"><i class="bi bi-circle"></i></div>
            <div>Loading Matches...</div>
          </div>
        </ng-container>
        <ng-container *ngIf="!isLoading && filteredMatches.length > 0">
          <div class="matches-cards" [class.grid]="viewMode==='grid'" [class.list]="viewMode==='list'">
            <div class="match-card"
              *ngFor="let match of filteredMatches; let i = index"
              [style.animation-delay.ms]="i * 70">
              <div class="match-card-header">
                <span class="match-status" [ngClass]="getStatusClass(match.status)">
                  <i [class]="getStatusIcon(match.status)"></i> {{ match.status }}
                </span>
                <span *ngIf="isMatchExpired(match)" class="expired-indicator"><i class="bi bi-exclamation-triangle-fill"></i>EXPIRED</span>
                <span *ngIf="isPriorityMatch(match)" class="priority-badge"><i class="bi bi-lightning-fill"></i>Featured</span>
              </div>
              <h3 class="match-title neon-text">{{ match.title }}</h3>
              <div class="match-info">
                <span><i class="bi bi-geo-alt-fill"></i> {{ match.location }}</span>
                <span><i class="bi bi-calendar-event"></i> {{ formatMatchDate(match.matchDate) }}</span>
                <span><i class="bi bi-person-badge"></i> {{ match.organizerName }}</span>
              </div>
              <div class="players-bar">
                <div class="players-bar-bg">
                  <div class="players-bar-fill" [style.width.%]="getParticipantsPercentage(match)" [class]="getProgressClass(match)"></div>
                </div>
                <span class="players-count">
                  <i class="bi bi-people-fill"></i> {{ match.currentParticipants }}/{{ match.maxParticipants }}
                </span>
                <span class="players-percent">{{ getParticipantsPercentage(match) }}% Full</span>
              </div>
              <div class="match-description" *ngIf="match.description">
                <span>{{ getShortDescription(match.description) }}</span>
              </div>
              <div class="match-card-actions">
                <a [routerLink]="['/matches', match.id]" class="futuristic-btn min">
                  <i class="bi bi-eye"></i> Details
                </a>
                <button *ngIf="canJoinMatch(match)" class="futuristic-btn main min"
                  (click)="joinMatch(match.id)" [disabled]="isJoining">
                  <span *ngIf="isJoining" class="spinner"></span>
                  <span *ngIf="!isJoining"><i class="bi bi-plus-circle"></i> Join</span>
                </button>
                <span class="joined-badge" *ngIf="isUserInMatch(match)">
                  <i class="bi bi-check-circle-fill"></i> Joined
                </span>
              </div>
            </div>
          </div>
        </ng-container>
        <ng-container *ngIf="!isLoading && filteredMatches.length === 0">
          <div class="empty-state">
            <div class="empty-animation">
              <span class="empty-icon"><i class="bi bi-calendar-x"></i></span>
            </div>
            <div class="empty-title">{{ getEmptyStateTitle() }}</div>
            <div class="empty-subtitle">{{ getEmptyStateSubtitle() }}</div>
            <div class="empty-actions">
              <a routerLink="/create-match" class="futuristic-btn main" *ngIf="authService.isLoggedIn()">
                <i class="bi bi-plus-circle"></i> Create Your First Match
              </a>
              <button class="futuristic-btn ghost" (click)="resetFilters()">
                <i class="bi bi-arrow-clockwise"></i> Reset Filters
              </button>
            </div>
          </div>
        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --primary-green: #10b981;
      --primary-blue: #3b82f6;
      --footer-bg: #1e2c44;
      --futuristic-shadow: 0 8px 40px #0d6efd28, 0 1px 8px #13f28719;
      --gray-800: #1f2937;
      --gray-700: #374151;
      --gray-600: #4b5563;
      --gray-500: #6b7280;
      --gray-400: #9ca3af;
      background: #0a1020;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1.5rem;
    }
    .neon-icon {
      color: #0ff;
      filter: drop-shadow(0 0 8px #13f28788);
      font-size: 2.5rem;
      margin-right: .5rem;
    }
    .neon-text {
      color: #13f287;
      text-shadow: 0 0 6px #0ff6, 0 2px 10px #13f28755;
    }
    /* Hero */
    .matchlist-hero {
   background:
  url('/assets/back1.png') center center/cover no-repeat;
      color: #eaf6fb;
      position: relative;
      padding: 5.5rem 0 5rem 0;      /* Increased top and bottom padding */
  min-height: 450px;
      overflow: hidden;
      border-radius: 0 0 40px 40px;
    }
    .hero-bg-glow {
      position: absolute;
      left: -10%; right: -10%; top: -60px; height: 240px;
      background: radial-gradient(ellipse 60% 80% at 40% 20%, #13f28722 0%, transparent 80%);
      filter: blur(8px);
      z-index: 0;
      pointer-events: none;
    }
    .hero-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 3rem;
      position: relative;
      z-index: 2;
    }
   .hero-title {
  font-size: 5rem;
  font-weight: 800;
  margin-bottom: 0.6rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  letter-spacing: -0.01em;
  color: #fff;

  background: linear-gradient(90deg, #0d6efd 0%, #13f287 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 1.8rem;
  margin-bottom: 1.33rem;
  color: #eaf6fbcc;
  line-height: 1.5;
  letter-spacing: 0.01em;
  text-shadow: 0 1px 8px #0d6efd33, 0 0 4px #13f28722;
}

    .hero-actions {
      display: flex;
      gap: 1rem;
      align-items: center;
      margin-bottom: 1.7rem;
    }
    .futuristic-btn {
      border-radius: 14px;
      box-shadow: 0 2px 18px #0d6efd11;
      font-size: 1.03rem;
      font-weight: 700;
      padding: .77rem 1.85rem;
      text-decoration: none;
      letter-spacing: .01em;
      border: 2px solid #13f287;
      color: #13f287;
      background: none;
      outline: none;
      transition: .17s cubic-bezier(.22,1,.36,1.02);
      margin-left: .1rem;
      cursor: pointer;
    }
    .futuristic-btn.main {
      background: linear-gradient(90deg, #0d6efd 0%, #13f287 100%);
      color: #06122a;
      border: 2px solid #0ff;
      box-shadow: 0 2.5px 24px #0d6efd44;
    }
    .futuristic-btn.ghost {
      color: #13f287;
      border: 2px solid #13f287cc;
      background: none;
    }
    .futuristic-btn.min {
      font-size: .96rem; padding: .55rem 1.3rem; border-radius: 10px;
      background: #0d6efd22;
      color: #0d6efd;
      border: none;
      font-weight: 700;
      margin-left: 0;
    }
    .futuristic-btn:hover {
      box-shadow: 0 3px 18px #0d6efd22, 0 1.5px 0 #0d6efd44;
      filter: brightness(1.09) drop-shadow(0 0 6px #0ff5);
      color: #0ff;
      transform: translateY(-1px) scale(1.025);
    }
    .hero-svg {
      min-width: 180px;
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
      margin-top: 1.5rem;
    }

    /* Filters */
    .matchlist-filters {
      background: #141b2b;
      border-bottom: 1.5px solid #13f28733;
      padding: 2rem 0 1.7rem 0;
    }
    .filters-row {
      display: flex;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 2.2rem;
      justify-content: space-between;
    }
    .filters-group {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      min-width: 120px;
    }
    .filters-group label {
      color: #13f287;
      font-weight: 700;
      letter-spacing: .01em;
    }
    .filters-group select {
      border-radius: 10px;
      padding: .5rem 1.2rem;
      border: 1.5px solid #233e6a;
      background: #0a1020;
      color: #eaf6fb;
      font-size: 1.06rem;
      font-weight: 600;
      transition: .13s;
      outline: none;
    }
    .view-toggle {
      display: flex;
      border-radius: 12px;
      background: #1e2c44;
      overflow: hidden;
      border: 1.5px solid #233e6a;
    }
    .view-toggle button {
      background: none;
      border: none;
      color: #eaf6fbcc;
      padding: .55rem 1.2rem;
      cursor: pointer;
      font-size: 1.2rem;
      transition: .12s;
    }
    .view-toggle .active {
      background: linear-gradient(90deg, #0d6efd 0%, #13f287 100%);
      color: #06122a;
      font-weight: 800;
    }
    .filters-stats {
      display: flex;
      gap: 1.7rem;
      align-items: center;
      font-size: 1.1rem;
    }
    .stat-value {
      font-size: 1.3rem;
      color: #13f287;
      font-weight: 900;
      margin-bottom: .2rem;
      display: block;
    }
    .stat-label {
      font-size: .9rem;
      color: #eaf6fbbb;
    }

    /* Expired Banner */
    .expired-banner {
      background: linear-gradient(90deg, #ef4444 30%, #f59e0b 100%);
      color: #fff;
      padding: .7rem 0;
      border-bottom: 2px solid #e14747;
      font-weight: 700;
      text-align: center;
      letter-spacing: .01em;
    }
    .expired-banner-inner {
      display: flex;
      align-items: center;
      gap: 1.1rem;
      justify-content: center;
    }
    .banner-icon {
      font-size: 1.45rem;
      color: #ffd700;
      animation: pulse 2s infinite;
      margin-right: .5rem;
    }
    .banner-msg {
      font-size: 1.1rem;
      font-weight: 800;
    }
    .expired-banner-message {
      margin-top: .5rem;
      background: #fff3;
      color: #fff;
      border-radius: 7px;
      padding: .4rem 1.1rem;
      font-weight: 600;
      font-size: .99rem;
      text-align: center;
      letter-spacing: .01em;
    }

    /* Matches Section */
    .matchlist-matches {
      padding: 3rem 0 0 0;
      background: #0a1020;
      min-height: 600px;
    }
    .matches-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 2.2rem;
    }
    .matches-cards.list {
      grid-template-columns: 1fr;
    }
    .match-card {
      background: #131c2c;
      border-radius: 18px;
      box-shadow: 0 8px 32px #0d6efd22, 0 2px 8px #13f28716;
      padding: 2rem 1.3rem 1.4rem 1.3rem;
      position: relative;
      color: #eaf6fb;
      animation: fadeInUp .7s cubic-bezier(.16,1,.29,.99) both;
      opacity: 0;
      transform: translateY(25px);
      transition: box-shadow .25s, transform .24s;
      overflow: hidden;
    }
    .match-card:hover {
      box-shadow: 0 16px 56px #13f28744, 0 6px 20px #0d6efd28;
      transform: translateY(-7px) scale(1.012);
    }
    @keyframes fadeInUp {
      to { opacity: 1; transform: translateY(0);}
    }
    .match-card-header {
      display: flex;
      align-items: center;
      gap: .7rem;
      margin-bottom: .7rem;
    }

    .match-status {
      border-radius: 14px;
      padding: .26rem 1rem;
      font-weight: 800;
      font-size: .95rem;
      text-transform: uppercase;
      letter-spacing: .011em;
      display: flex;
      align-items: center;
      gap: .47rem;
    }
    .status-open { background: #13f28722; color: #13f287; }
    .status-full { background: #f59e0b22; color: #f59e0b; }
    .status-cancelled { background: #ef444422; color: #ef4444; }
    .status-completed { background: #64748b22; color: #64748b; }
    .expired-indicator {
      background: linear-gradient(135deg, #ef4444, #f59e0b);
      color: #fff;
      border-radius: 12px;
      padding: .2rem .7rem;
      font-size: .85rem;
      font-weight: 900;
      display: flex;
      align-items: center;
      gap: .3rem;
      margin-left: .6rem;
    }
    .priority-badge {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      color: #fff;
      border-radius: 12px;
      padding: .2rem .7rem;
      font-size: .85rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: .29rem;
      margin-left: .6rem;
      animation: pulse 2s infinite;
    }
    .match-title {
      font-size: 1.35rem;
      font-weight: 800;
      margin-bottom: .6rem;
      margin-top: .4rem;
      letter-spacing: .01em;
    }
    .match-info {
      font-size: 1.01rem;
      margin-bottom: .9rem;
      color: #eaf6fbcc;
      display: flex;
      gap: 1.3rem;
      flex-wrap: wrap;
      align-items: center;
    }
    .match-info i { margin-right: .3rem; }
    .players-bar {
      background: #1e2c44;
      border-radius: 8px;
      margin-bottom: 1rem;
      margin-top: .5rem;
      display: flex;
      align-items: center;
      gap: .95rem;
      padding: .5rem 1rem;
      box-shadow: 0 2px 10px #13f28715;
    }
    .players-bar-bg {
      flex: 1 1 0%;
      height: 10px;
      background: #22335e;
      border-radius: 7px;
      margin-right: 1.2rem;
      overflow: hidden;
      position: relative;
    }
    .players-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #0d6efd 0%, #13f287 100%);
      border-radius: 7px;
      transition: width .5s cubic-bezier(.3,.7,.4,1);
    }
    .players-bar-fill.progress-success { background: linear-gradient(90deg, #10b981, #059669); }
    .players-bar-fill.progress-warning { background: linear-gradient(90deg, #f59e0b, #d97706);}
    .players-bar-fill.progress-danger { background: linear-gradient(90deg, #ef4444, #dc2626);}
    .players-count {
      color: #eaf6fb;
      font-weight: 700;
      font-size: .99rem;
      display: flex;
      align-items: center;
      gap: .22rem;
    }
    .players-percent {
      color: #0ff;
      font-weight: 600;
      font-size: .93rem;
    }
    .match-description {
      color: #eaf6fbcc;
      margin-bottom: .7rem;
      font-size: .99rem;
      font-weight: 500;
      line-height: 1.5;
    }
    .match-card-actions {
      display: flex; gap: 1.1rem; margin-top: .7rem; flex-wrap: wrap;
    }
    .joined-badge {
      color: #10b981;
      font-size: 1.04rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: .3rem;
      background: #1e2c44;
      border-radius: 10px;
      padding: .5rem 1.2rem;
      box-shadow: 0 2px 10px #10b98118;
    }

    /* Loading State */
    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 280px;
      font-size: 1.3rem;
      color: #13f287;
    }
    .football-spinner {
      font-size: 3.6rem;
      color: #13f287;
      animation: spin 2s linear infinite;
      margin-bottom: 1.5rem;
    }
    .spinner {
      width: 16px; height: 16px; border: 2px solid transparent; border-top: 2px solid #13f287; border-radius: 50%; animation: spin 1s linear infinite; margin-right: .4rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 5rem 2rem 6rem 2rem;
      color: #eaf6fb;
    }
    .empty-animation {
      font-size: 3.8rem;
      color: #0d6efd;
      margin-bottom: 1.2rem;
      animation: float 3s ease-in-out infinite;
    }
    .empty-title {
      font-size: 1.55rem;
      font-weight: 900;
      letter-spacing: .01em;
      margin-bottom: .7rem;
      color: #fff;
    }
    .empty-subtitle {
      font-size: 1.1rem;
      color: #eaf6fbcc;
      margin-bottom: 1.5rem;
      font-weight: 500;
    }
    .empty-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 1.2rem;
    }
    @keyframes float {
      0%, 100% { transform: translateY(0);}
      50% { transform: translateY(-17px);}
    }

    /* Responsive Design */
    @media (max-width: 950px) {
      .hero-content { flex-direction: column; gap: 2rem; }
      .matches-cards { grid-template-columns: 1fr; }
      .filters-row { flex-direction: column; gap: 1.5rem; }
    }
    @media (max-width: 700px) {
      .matchlist-hero { padding: 2rem 0 1.5rem 0; border-radius: 0 0 24px 24px;}
      .hero-title { font-size: 2.1rem;}
      .container { padding: 0 .7rem;}
      .match-card { padding: 1.2rem .8rem;}
    }
  `]
})
export class MatchListComponent implements OnInit {
  matches: Match[] = [];
  filteredMatches: Match[] = [];
  selectedFilter = 'all';
  sortBy = 'date';
  viewMode: 'grid' | 'list' = 'grid';
  isJoining = false;
  isLoading = true;

  // Cleanup related properties
  expiredMatches: Match[] = [];
  showExpiredBanner = false;
  isPerformingCleanup = false;
  cleanupMessage = '';

  constructor(
    private matchService: MatchService,
    public authService: AuthService,
    private cleanupService: MatchCleanupService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.loadMatches();
  }

  loadMatches() {
    this.isLoading = true;
    this.matchService.getAvailableMatches().subscribe({
      next: (matches) => {
        this.matches = matches;
        this.checkForExpiredMatches();
        this.filterMatches();
        this.isLoading = false;
      },
      error: (error) => {
        if (this.authService.isLoggedIn()) {
          this.loadAllMatches();
        } else {
          this.isLoading = false;
        }
      }
    });
  }

  loadAllMatches() {
    this.matchService.getAllMatches().subscribe({
      next: (matches) => {
        this.matches = matches;
        this.checkForExpiredMatches();
        this.filterMatches();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  filterMatches() {
    switch (this.selectedFilter) {
      case 'available':
        this.filteredMatches = this.matches.filter(m => m.status === MatchStatus.OPEN);
        break;
      case 'my-matches':
        if (this.authService.isLoggedIn()) {
          this.matchService.getMyMatches().subscribe({
            next: (matches) => {
              this.filteredMatches = matches;
              this.sortMatches();
            }
          });
          return;
        }
        break;
      case 'organized':
        if (this.authService.isLoggedIn()) {
          this.matchService.getOrganizedMatches().subscribe({
            next: (matches) => {
              this.filteredMatches = matches;
              this.sortMatches();
            }
          });
          return;
        }
        break;
      default:
        this.filteredMatches = this.matches;
        if (this.authService.isLoggedIn() && this.matches.length === 0) {
          this.loadAllMatches();
          return;
        }
    }
    this.sortMatches();
  }

  sortMatches() {
    this.filteredMatches.sort((a, b) => {
      switch (this.sortBy) {
        case 'date':
          return new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime();
        case 'participants':
          return b.currentParticipants - a.currentParticipants;
        case 'created':
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        case 'location':
          return a.location.localeCompare(b.location);
        default:
          return 0;
      }
    });
  }

  setViewMode(mode: 'grid' | 'list') {
    this.viewMode = mode;
  }

  scrollToMatches() {
    const element = document.querySelector('.matchlist-filters');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  getTotalPlayers(): number {
    return this.filteredMatches.reduce((total, match) => total + match.currentParticipants, 0);
  }

  getStatusClass(status: MatchStatus): string {
    switch (status) {
      case MatchStatus.OPEN:
        return 'status-open';
      case MatchStatus.FULL:
        return 'status-full';
      case MatchStatus.CANCELLED:
        return 'status-cancelled';
      case MatchStatus.COMPLETED:
        return 'status-completed';
      default:
        return 'status-open';
    }
  }

  getStatusIcon(status: MatchStatus): string {
    switch (status) {
      case MatchStatus.OPEN:
        return 'bi bi-play-circle-fill';
      case MatchStatus.FULL:
        return 'bi bi-people-fill';
      case MatchStatus.CANCELLED:
        return 'bi bi-x-circle-fill';
      case MatchStatus.COMPLETED:
        return 'bi bi-check-circle-fill';
      default:
        return 'bi bi-circle-fill';
    }
  }

  isPriorityMatch(match: Match): boolean {
    const now = new Date();
    const matchDate = new Date(match.matchDate);
    const hoursUntilMatch = (matchDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    const spotsLeft = match.maxParticipants - match.currentParticipants;
    return hoursUntilMatch <= 24 || spotsLeft <= 2;
  }

  formatMatchDate(date: string | Date): string {
    const matchDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = matchDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) {
      return 'Today at ' + matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Tomorrow at ' + matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays <= 7) {
      return matchDate.toLocaleDateString([], { weekday: 'long' }) + ' at ' + matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return matchDate.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' at ' + matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  }

  getParticipantsPercentage(match: Match): number {
    return Math.round((match.currentParticipants / match.maxParticipants) * 100);
  }

  getProgressClass(match: Match): string {
    const percentage = this.getParticipantsPercentage(match);
    if (percentage >= 90) return 'progress-danger';
    if (percentage >= 70) return 'progress-warning';
    return 'progress-success';
  }

  getShortDescription(description: string): string {
    return description.length > 120 ? description.substring(0, 120) + '...' : description;
  }

  canJoinMatch(match: Match): boolean {
    return match.status === MatchStatus.OPEN &&
           match.currentParticipants < match.maxParticipants &&
           this.authService.isLoggedIn() &&
           !this.isUserInMatch(match);
  }

  isUserInMatch(match: Match): boolean {
    if (!this.authService.isLoggedIn()) return false;
    const currentUser = this.authService.getCurrentUser();
    return currentUser && match.participantIds.includes(currentUser.id);
  }

  getEmptyStateTitle(): string {
    switch (this.selectedFilter) {
      case 'available':
        return 'No Available Matches';
      case 'my-matches':
        return 'You Haven\'t Joined Any Matches Yet';
      case 'organized':
        return 'You Haven\'t Organized Any Matches Yet';
      default:
        return 'No Matches Found';
    }
  }

  getEmptyStateSubtitle(): string {
    switch (this.selectedFilter) {
      case 'available':
        return 'All matches are currently full. Check back later or create your own!';
      case 'my-matches':
        return 'Browse available matches and join one to get started playing football!';
      case 'organized':
        return 'Start organizing matches and bring the football community together!';
      default:
        return 'Be the first to create a match and start playing!';
    }
  }

  resetFilters() {
    this.selectedFilter = 'all';
    this.sortBy = 'date';
    this.filterMatches();
  }

  joinMatch(matchId: string) {
    if (!this.authService.isLoggedIn()) {
      alert('Please log in to join a match.');
      return;
    }
    this.isJoining = true;
    this.matchService.joinMatch(matchId).subscribe({
      next: () => {
        this.notificationService.success('Match Joined!', 'You have successfully joined the match and will receive updates.');
        this.loadMatches();
      },
      error: (error) => {
        let errorMessage = 'Failed to join match';
        if (error.status === 401) {
          errorMessage = 'Authentication required. Please log in.';
        } else if (error.status === 404) {
          errorMessage = 'Match not found.';
        } else if (error.status === 0) {
          errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        } else {
          errorMessage += ': ' + (error.error?.message || error.message || 'Unknown error');
        }
        alert(errorMessage);
      },
      complete: () => {
        this.isJoining = false;
      }
    });
  }

  // Cleanup methods
  checkForExpiredMatches() {
    const result = this.cleanupService.checkForExpiredMatches(this.matches);
    this.expiredMatches = result.expired;
    const genuinelyExpiredMatches = this.expiredMatches.filter(match => {
      const now = new Date();
      const matchDate = new Date(match.matchDate);
      const hoursAgo = (now.getTime() - matchDate.getTime()) / (1000 * 60 * 60);
      return hoursAgo > 3 && (match.status === 'OPEN' || match.status === 'FULL');
    });
    this.showExpiredBanner = genuinelyExpiredMatches.length > 0;
    this.expiredMatches = genuinelyExpiredMatches;
  }

  performCleanup() {
    if (!this.authService.isLoggedIn()) {
      alert('You must be logged in to perform cleanup');
      return;
    }
    this.isPerformingCleanup = true;
    this.cleanupMessage = 'Performing cleanup...';
    this.cleanupService.performManualCleanup().subscribe({
      next: (result) => {
        this.cleanupMessage = this.cleanupService.formatCleanupResult(result);
        if (result.success) {
          setTimeout(() => {
            this.loadMatches();
            this.showExpiredBanner = false;
          }, 2000);
        }
      },
      error: (error) => {
        let errorMessage = 'Cleanup failed: ';
        if (error.status === 403) {
          errorMessage += 'Access denied. Please try logging out and logging back in.';
        } else if (error.status === 401) {
          errorMessage += 'Authentication required. Please log in again.';
        } else if (error.status === 0) {
          errorMessage += 'Cannot connect to server. Please check if the backend is running on port 8081.';
        } else if (error.status === 404) {
          errorMessage += 'Cleanup endpoint not found. The API may not be properly configured.';
        } else if (error.status >= 500) {
          errorMessage += 'Server error. Please try again later.';
        } else {
          errorMessage += (error.error?.message || error.message || `HTTP ${error.status} ${error.statusText}`);
        }
        this.cleanupMessage = errorMessage;
      },
      complete: () => {
        this.isPerformingCleanup = false;
        setTimeout(() => {
          this.cleanupMessage = '';
        }, 10000);
      }
    });
  }

  dismissExpiredBanner() {
    this.showExpiredBanner = false;
    this.expiredMatches = [];
    this.cleanupMessage = '';
  }

  isMatchExpired(match: Match): boolean {
    const now = new Date();
    const matchDate = new Date(match.matchDate);
    const cutoffTime = new Date(matchDate.getTime() + (2 * 60 * 60 * 1000));
    const isTimeExpired = now > cutoffTime;
    const isActiveStatus = (match.status === 'OPEN' || match.status === 'FULL');
    return isTimeExpired && isActiveStatus;
  }
}
