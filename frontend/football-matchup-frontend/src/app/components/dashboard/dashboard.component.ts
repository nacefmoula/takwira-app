import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatchService } from '../../services/match.service';
import { MatchGroupService } from '../../services/match-group.service';
import { AuthService } from '../../services/auth.service';
import { ModalService } from '../../services/modal.service';
import { Match } from '../../models/match.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-futuristic-bg">
      <!-- Futuristic Hero Section -->
      <div class="dashboard-hero">
        <div class="dashboard-glow"></div>
        <div class="dashboard-hero-content">
          <div class="dashboard-hero-header fade-in">
            <div class="dashboard-welcome">
              <span class="dashboard-hero-avatar"><i class="bi bi-person-circle"></i></span>
              <div>
                <h1 class="dashboard-hero-title">
                  Welcome back,
                  <span class="dashboard-highlight">{{ getCurrentUserName() }}</span>
                  <span class="dashboard-ball-emoji">⚽</span>
                </h1>
                <p class="dashboard-hero-subtitle">Ready to dominate the field today?</p>
              </div>
            </div>
            <div class="dashboard-hero-stats">
              <div class="dashboard-stat-card pulse" *ngFor="let stat of heroStats">
                <span class="dashboard-stat-number">{{ stat.value }}</span>
                <span class="dashboard-stat-label">{{ stat.label }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Dashboard Content -->
      <div class="dashboard-content">
        <!-- Statistics Cards -->
        <div class="stats-section">
          <div class="section-header">
            <h2 class="section-title">
              <i class="bi bi-graph-up"></i>
              Your Statistics
            </h2>
          </div>
          <div class="stats-grid">
            <div class="dashboard-stat-modern hover-lift" *ngFor="let stat of detailedStats; let i = index"
                 [style.animation-delay]="i * 0.1 + 's'">
              <div class="dashboard-stat-icon" [class]="stat.iconClass">
                <i [class]="stat.icon"></i>
              </div>
              <div class="dashboard-stat-content">
                <div class="dashboard-stat-value">
                  <span class="counter" [attr.data-target]="stat.value">0</span>
                  <span class="dashboard-stat-unit" *ngIf="stat.unit">{{ stat.unit }}</span>
                </div>
                <div class="dashboard-stat-title">{{ stat.title }}</div>
                <div class="dashboard-stat-trend" [class.positive]="stat.trend > 0" [class.negative]="stat.trend < 0">
                  <i class="bi" [class.bi-arrow-up]="stat.trend > 0" [class.bi-arrow-down]="stat.trend < 0"></i>
                  {{ Math.abs(stat.trend) }}% from last month
                </div>
              </div>
              <div class="dashboard-stat-chart">
                <svg viewBox="0 0 100 40" class="mini-chart">
                  <path [attr.d]="stat.chartPath" class="chart-line"></path>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions Section -->
        <div class="actions-section">
          <div class="section-header">
            <h2 class="section-title">
              <i class="bi bi-lightning-fill"></i>
              Quick Actions
            </h2>
          </div>
          <div class="actions-grid">
            <div class="dashboard-action-card" *ngFor="let action of quickActions; let i = index"
                 [style.animation-delay]="i * 0.15 + 's'"
                 (click)="navigateTo(action.route)">
              <div class="dashboard-action-icon" [style.background]="action.gradient">
                <i [class]="action.icon"></i>
              </div>
              <div class="dashboard-action-content">
                <h3 class="dashboard-action-title">{{ action.title }}</h3>
                <p class="dashboard-action-description">{{ action.description }}</p>
              </div>
              <div class="dashboard-action-arrow">
                <i class="bi bi-arrow-right"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Activity Section -->
        <div class="activity-section">
          <div class="section-header">
            <h2 class="section-title">
              <i class="bi bi-clock-history"></i>
              Recent Activity
            </h2>
            <a routerLink="/matches" class="view-all-link">View All</a>
          </div>
          <div class="dashboard-timeline">
            <div class="dashboard-timeline-item" *ngFor="let activity of recentActivities; let i = index"
                 [style.animation-delay]="i * 0.1 + 's'">
              <div class="dashboard-timeline-marker" [class]="activity.type">
                <i [class]="activity.icon"></i>
              </div>
              <div class="dashboard-timeline-content">
                <div class="dashboard-activity-header">
                  <h4 class="dashboard-activity-title">{{ activity.title }}</h4>
                  <span class="dashboard-activity-time">{{ activity.time }}</span>
                </div>
                <p class="dashboard-activity-description">{{ activity.description }}</p>
                <div class="dashboard-activity-meta" *ngIf="activity.meta">
                  <span class="meta-item" *ngFor="let meta of activity.meta">
                    <i [class]="meta.icon"></i>
                    {{ meta.value }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Upcoming Matches Section -->
        <div class="matches-section" *ngIf="upcomingMatches.length > 0">
          <div class="section-header">
            <h2 class="section-title">
              <i class="bi bi-calendar-event"></i>
              Upcoming Matches
            </h2>
          </div>
          <div class="matches-carousel">
            <div class="dashboard-match-card" *ngFor="let match of upcomingMatches; let i = index"
                 [style.animation-delay]="i * 0.1 + 's'">
              <div class="dashboard-match-header">
                <div class="dashboard-match-status" [class]="match.status.toLowerCase()">
                  {{ match.status }}
                </div>
                <div class="dashboard-match-date">
                  {{ formatDate(match.matchDate) }}
                </div>
              </div>
              <div class="dashboard-match-content">
                <h3 class="dashboard-match-title">{{ match.title }}</h3>
                <div class="dashboard-match-details">
                  <div class="detail-item">
                    <i class="bi bi-geo-alt"></i>
                    {{ match.location }}
                  </div>
                  <div class="detail-item">
                    <i class="bi bi-people"></i>
                    {{ match.currentParticipants }}/{{ match.maxParticipants }}
                  </div>
                </div>
                <div class="dashboard-match-progress">
                  <div class="progress-bar">
                    <div class="progress-fill"
                         [style.width.%]="(match.currentParticipants / match.maxParticipants) * 100">
                    </div>
                  </div>
                </div>
              </div>
              <div class="dashboard-match-actions">
                <button class="btn-primary-modern" [routerLink]="['/matches', match.id]">
                  View Details
                </button>
                <button class="btn-secondary-modern"
                        *ngIf="isUserParticipant(match)"
                        (click)="confirmLeaveMatch(match)"
                        [disabled]="isLeavingMatch === match.id">
                  <i class="bi bi-box-arrow-left" *ngIf="isLeavingMatch !== match.id"></i>
                  <span class="spinner-sm" *ngIf="isLeavingMatch === match.id"></span>
                  Leave
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-futuristic-bg {
      min-height: 100vh;
background:
  url('/assets/dash.jpg') center center/cover no-repeat;      position: relative;
      overflow-x: hidden;
    }
    .dashboard-glow {
      position: absolute;
      left: 0; right: 0; top: 0; height: 420px;
      background: radial-gradient(ellipse 70% 100% at 50% 12%, #13f28744 0, transparent 80%);
      filter: blur(36px);
      z-index: 0;
      pointer-events: none;
    }
    .dashboard-hero {
      position: relative;
      min-height: 50vh;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      color: white;
      padding-top: 3.5rem;
      padding-bottom: 1.5rem;
      z-index: 2;
    }
    .dashboard-hero-content {
      position: relative;
      z-index: 2;
      width: 100%;
      max-width: 1160px;
      margin: 0 auto;
      padding: 0 2rem;
    }
    .dashboard-hero-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2.2rem;
      text-align: center;
    }
    .dashboard-welcome {
      display: flex;
      align-items: center;
      gap: 1.3rem;
      justify-content: center;
      flex-wrap: wrap;
    }
    .dashboard-hero-avatar {
      width: 70px; height: 70px;
      background: linear-gradient(135deg,#0d6efd 60%, #13f287 100%);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 2.8rem;
      color: #fff;
      box-shadow: 0 0 18px #0d6efd77;
      margin-bottom: 0.3rem;
    }
    .dashboard-hero-title {
      font-size: 2.7rem;
      font-weight: 900;
      margin-bottom: 0.3rem;
      letter-spacing: -0.02em;
      color: #fff;
      text-shadow: 0 6px 32px #13f28755;
      line-height: 1.1;
    }
    .dashboard-highlight {
      background: linear-gradient(90deg,#13f287, #0d6efd 100%);
      background-clip: text; color: transparent; -webkit-background-clip: text;
      font-weight: 900;
      margin-left: .4rem;
    }
    .dashboard-ball-emoji {
      font-size: 1.7rem;
      margin-left: .2rem;
      filter: drop-shadow(0 2px 6px #0d6efd33);
    }
    .dashboard-hero-subtitle {
      font-size: 1.12rem;
      margin-bottom: .7rem;
      color: #eaf6fbcc;
      font-weight: 500;
      letter-spacing: .01em;
      text-shadow: 0 2px 8px #0d6efd33;
    }
    .dashboard-hero-stats {
      display: flex;
      gap: 2.1rem;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 1.2rem;
    }
    .dashboard-stat-card {
      background: rgba(255,255,255,0.13);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.18);
      border-radius: 20px;
      padding: 1.4rem 2.1rem;
      text-align: center;
      min-width: 120px;
      font-weight: 700;
      color: #fff;
      box-shadow: 0 2px 12px #13f28722;
      transition: box-shadow 0.2s, transform 0.2s;
    }
    .dashboard-stat-number {
      font-size: 2.2rem;
      font-weight: 900;
      color: #fff;
      text-shadow: 0 2px 8px #0d6efd55;
    }
    .dashboard-stat-label {
      font-size: 0.95rem;
      opacity: 0.8;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 700;
      color: #eaf6fb;
    }
    .fade-in { animation: fadeIn 1s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
    .pulse { animation: pulse 2.5s ease-in-out infinite; }
    @keyframes pulse { 0%,100%{transform:scale(1);} 50%{transform:scale(1.04);} }

    /* Dashboard Content */
    .dashboard-content {
      background: #111723;
      position: relative;
      z-index: 2;
      padding: 3.5rem 2rem 3.5rem 2rem;
      min-height: 60vh;
      box-shadow: 0 -12px 48px #13f28711;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    .section-title {
      font-size: 1.65rem;
      font-weight: 800;
      color: #13f287;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      letter-spacing: .02em;
    }
    .view-all-link {
      color: #0d6efd;
      text-decoration: none;
      font-weight: 700;
      border-bottom: 2px solid #0d6efd33;
      transition: color .22s;
      font-size: 1rem;
    }
    .view-all-link:hover { color: #13f287; border-bottom-color: #13f28788; }

    /* Statistics Modern Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 1.4rem;
      margin-bottom: 5rem;
    }
    .dashboard-stat-modern {
      background: #181f2f;
      border-radius: 22px;
      padding: 1.5rem 1.4rem;
      box-shadow: 0 10px 25px #0d6efd18;
      display: flex;
      align-items: center;
      gap: 1.2rem;
      transition: box-shadow .23s, transform .25s;
      animation: slideInUp 0.5s ease-out both;
      opacity: 0;
      transform: translateY(36px);
    }
    .hover-lift:hover {
      transform: translateY(-5px) scale(1.04);
      box-shadow: 0 18px 38px #13f28718, 0 8px 28px #0d6efd17;
    }
    @keyframes slideInUp {
      to { opacity: 1; transform: translateY(0);}
    }
    .dashboard-stat-icon {
      width: 60px; height: 60px;
      border-radius: 17px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.7rem;
      color: #fff;
    }
    .dashboard-stat-icon.matches { background: linear-gradient(135deg, #0d6efd, #13f287); }
    .dashboard-stat-icon.groups { background: linear-gradient(135deg, #f093fb, #f5576c); }
    .dashboard-stat-icon.wins { background: linear-gradient(135deg, #4facfe, #00f2fe); }
    .dashboard-stat-icon.rating { background: linear-gradient(135deg, #43e97b, #38f9d7); }
    .dashboard-stat-content { flex: 1; }
    .dashboard-stat-value {
      font-size: 2rem;
      font-weight: 800;
      color: #13f287;
      margin-bottom: 0.18rem;
      letter-spacing: .01em;
    }
    .dashboard-stat-unit { color: #eaf6fb; font-size: 1.05rem; margin-left: .25rem;}
    .dashboard-stat-title {
      font-size: .97rem;
      color: #eaf6fbcc;
      margin-bottom: .35rem;
      font-weight: 700;
    }
    .dashboard-stat-trend {
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      gap: 0.25rem;
      color: #a0aec0;
    }
    .dashboard-stat-trend.positive { color: #13f287; }
    .dashboard-stat-trend.negative { color: #f5576c; }
    .dashboard-stat-chart { width: 70px; height: 32px; }
    .mini-chart { width: 100%; height: 100%; }
    .chart-line {
      fill: none;
      stroke: #0d6efd;
      stroke-width: 2;
      stroke-linecap: round;
    }

    /* Actions */
    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.3rem;
      margin-bottom: 3rem;
    }
    .dashboard-action-card {
      background: #181f2f;
      border-radius: 18px;
      padding: 1.3rem 1.2rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      cursor: pointer;
      transition: all 0.22s;
      box-shadow: 0 4px 17px #13f28711;
      animation: slideInUp 0.5s ease-out both;
      opacity: 0;
      transform: translateY(26px);
    }
    .dashboard-action-card:hover {
      transform: translateY(-3px) scale(1.03);
      box-shadow: 0 10px 30px #0d6efd12;
    }
    .dashboard-action-icon {
      width: 44px; height: 44px; border-radius: 11px;
      display: flex; align-items: center; justify-content: center; color: #fff; font-size: 1.17rem;
    }
    .dashboard-action-content { flex: 1; }
    .dashboard-action-title {
      font-size: 1.09rem; font-weight: 800; color: #fff; margin-bottom: .12rem;
      letter-spacing: .01em;
    }
    .dashboard-action-description {
      font-size: .93rem; color: #eaf6fbcc; margin: 0;
    }
    .dashboard-action-arrow { color: #13f287; font-size: 1.18rem; transition: transform .22s;}
    .dashboard-action-card:hover .dashboard-action-arrow {
      transform: translateX(6px);
    }

    /* Timeline */
    .dashboard-timeline { margin-bottom: 3rem; }
    .dashboard-timeline-item {
      display: flex; gap: 1.1rem; margin-bottom: 1.3rem;
      animation: slideInLeft 0.5s ease-out both;
      opacity: 0; transform: translateX(-36px);
    }
    @keyframes slideInLeft {
      to { opacity: 1; transform: translateX(0);}
    }
    .dashboard-timeline-marker {
      width: 40px; height: 40px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-size: 1.13rem; flex-shrink: 0;
    }
    .dashboard-timeline-marker.match { background: linear-gradient(135deg, #0d6efd, #13f287);}
    .dashboard-timeline-marker.group { background: linear-gradient(135deg, #f093fb, #f5576c);}
    .dashboard-timeline-marker.join { background: linear-gradient(135deg, #4facfe, #00f2fe);}
    .dashboard-timeline-content { background: #181f2f; border-radius: 11px; padding: .7rem 1.1rem; box-shadow: 0 2px 10px #0d6efd07; flex: 1;}
    .dashboard-activity-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;}
    .dashboard-activity-title { font-size: 1.03rem; font-weight: 700; color: #fff; margin: 0;}
    .dashboard-activity-time { font-size: 0.8rem; color: #13f287; }
    .dashboard-activity-description { font-size: .92rem; color: #eaf6fbcc; margin-bottom: .15rem;}
    .dashboard-activity-meta { display: flex; gap: .8rem; flex-wrap: wrap;}
    .meta-item { font-size: 0.82rem; color: #0d6efd; display: flex; align-items: center; gap: .22rem;}
    /* Matches Carousel */
    .matches-carousel {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.2rem;
    }
    .dashboard-match-card {
      background: #181f2f;
      border-radius: 17px;
      overflow: hidden;
      box-shadow: 0 4px 15px #13f28712;
      transition: all 0.23s;
      animation: slideInUp 0.5s ease-out both;
      opacity: 0; transform: translateY(28px);
    }
    .dashboard-match-card:hover {
      transform: translateY(-5px) scale(1.02);
      box-shadow: 0 10px 25px #0d6efd11;
    }
    .dashboard-match-header {
      background: linear-gradient(135deg, #0d6efd, #13f287);
      color: #fff;
      padding: 1rem 1rem 0.6rem 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .dashboard-match-status {
      background: rgba(255,255,255,0.17);
      padding: 0.23rem 0.75rem;
      border-radius: 20px;
      font-size: .85rem;
      font-weight: 800;
      letter-spacing: .01em;
      text-transform: uppercase;
    }
    .dashboard-match-date {
      font-size: .95rem;
      opacity: 0.9;
    }
    .dashboard-match-content { padding: 1.3rem 1.2rem 0.6rem 1.2rem;}
    .dashboard-match-title { font-size: 1.17rem; font-weight: 800; color: #fff; margin-bottom: 1rem;}
    .dashboard-match-details { display: flex; gap: 1.1rem; margin-bottom: 1rem;}
    .detail-item { display: flex; align-items: center; gap: 0.45rem; font-size: .99rem; color: #eaf6fb;}
    .dashboard-match-progress { margin-bottom: 1rem;}
    .progress-bar { height: 7px; background: #233e6a; border-radius: 4px; overflow: hidden;}
    .progress-fill { height: 100%; background: linear-gradient(90deg,#0d6efd 0%,#13f287 100%); border-radius: 4px; transition: width .3s;}
    .dashboard-match-actions { padding: 0 1.2rem 1.2rem;}
    .btn-primary-modern {
      background: linear-gradient(135deg, #0d6efd, #13f287);
      color: white;
      border: none;
      padding: 0.69rem 1.5rem;
      border-radius: 9px;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.3s;
      text-decoration: none;
      display: inline-block;
      margin-right: .7rem;
    }
    .btn-primary-modern:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px #13f28733;
      color: #0d6efd;
    }
    .btn-secondary-modern {
      padding: 12px 24px;
      border: 2px solid #dc3545;
      background: transparent;
      color: #dc3545;
      border-radius: 30px;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.3s;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .btn-secondary-modern:hover {
      background: #dc3545;
      color: white;
      transform: translateY(-2px);
      box-shadow: 0 8px 25px #dc354533;
    }
    .spinner-sm {
      width: 16px;
      height: 16px;
      border: 2px solid transparent;
      border-top: 2px solid currentColor;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 900px) {
      .dashboard-hero-header { flex-direction: column; gap: 1.2rem;}
      .dashboard-content { padding: 2rem 1rem;}
      .stats-grid, .actions-grid, .matches-carousel { grid-template-columns: 1fr;}
    }
    @media (max-width: 700px) {
      .dashboard-futuristic-bg { padding-top: 0;}
      .dashboard-hero-content { padding: 0 0.3rem;}
      .dashboard-hero-title { font-size: 1.45rem;}
      .dashboard-glow { height: 220px;}
      .dashboard-content { padding: 1.2rem .5rem;}
    }
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit {
  upcomingMatches: Match[] = [];

  heroStats = [
    { value: 0, label: 'Total Matches' },
    { value: 0, label: 'Active Groups' },

  ];

  detailedStats = [
    {
      title: 'Total Matches',
      value: 0,
      trend: 0,
      unit: '',
      icon: 'bi bi-trophy-fill',
      iconClass: 'matches',
      chartPath: 'M 0 30 Q 25 20 50 25 T 100 15'
    },
    {
      title: 'Groups Joined',
      value: 0,
      trend: 0,
      unit: '',
      icon: 'bi bi-people-fill',
      iconClass: 'groups',
      chartPath: 'M 0 25 Q 25 15 50 20 T 100 10'
    },
    {
      title: 'Games Won',
      value: 0,
      trend: 0,
      unit: '',
      icon: 'bi bi-award-fill',
      iconClass: 'wins',
      chartPath: 'M 0 35 Q 25 25 50 30 T 100 20'
    },
    {
      title: 'Player Rating',
      value: 0,
      trend: 0,
      unit: '/5',
      icon: 'bi bi-star-fill',
      iconClass: 'rating',
      chartPath: 'M 0 20 Q 25 25 50 15 T 100 25'
    }
  ];

  quickActions = [
    {
      title: 'Create Match',
      description: 'Organize a new football match',
      icon: 'bi bi-plus-circle-fill',
      gradient: 'linear-gradient(135deg, #0d6efd, #13f287)',
      route: '/create-match'
    },
    {
      title: 'Join Match',
      description: 'Find and join available matches',
      icon: 'bi bi-search',
      gradient: 'linear-gradient(135deg, #f093fb, #f5576c)',
      route: '/matches'
    },
    {
      title: 'Create Group',
      description: 'Start a new football group',
      icon: 'bi bi-people-fill',
      gradient: 'linear-gradient(135deg, #4facfe, #00f2fe)',
      route: '/create-group'
    },
    {
      title: 'View Profile',
      description: 'Manage your profile settings',
      icon: 'bi bi-person-fill',
      gradient: 'linear-gradient(135deg, #43e97b, #38f9d7)',
      route: '/profile'
    }
  ];

  recentActivities: any[] = [];

  Math = Math;

  constructor(
    private matchService: MatchService,
    private groupService: MatchGroupService,
    private authService: AuthService,
    private modalService: ModalService,
    private router: Router
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
    } else {
      this.loadDashboardData();
    }
  }

  ngAfterViewInit() {
    this.animateCounters();
  }

  loadDashboardData() {
    this.matchService.getMyMatches().subscribe({
      next: (matches) => {
        this.upcomingMatches = matches
          .filter(match => new Date(match.matchDate) > new Date())
          .sort((a, b) => new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime())
          .slice(0, 3);

        const totalMatches = matches.length;
        const completedMatches = matches.filter(match => match.status === 'COMPLETED').length;
        const organizedMatches = matches.filter(match => {
          const currentUser = this.authService.getCurrentUser();
          return currentUser && match.organizerId === currentUser.id;
        }).length;

        this.heroStats[0].value = totalMatches;

        this.detailedStats[0].value = totalMatches;
        this.detailedStats[2].value = organizedMatches;

        this.generateRecentActivities(matches);
      },
      error: (error) => {
        console.error('Error loading matches:', error);
      }
    });

    this.groupService.getAllGroups().subscribe({
      next: (groups: any) => {
        const totalGroups = groups.length;
        this.heroStats[1].value = totalGroups;
        this.detailedStats[1].value = totalGroups;
      },
      error: (error: any) => {
        console.error('Error loading groups:', error);
      }
    });

    this.matchService.getOrganizedMatches().subscribe({
      next: (organizedMatches) => {
        this.matchService.getMyMatches().subscribe({
          next: (allMatches) => {
            const totalCompletedMatches = allMatches.filter(match => match.status === 'COMPLETED').length;
            const winRate = totalCompletedMatches > 0 ? Math.round((organizedMatches.length / totalCompletedMatches) * 100) : 0;
            this.heroStats[2].value = winRate;
            const participationRating = Math.min(5, (allMatches.length * 0.2) + (organizedMatches.length * 0.5));
            this.detailedStats[3].value = Math.round(participationRating * 10) / 10;
          },
          error: (error) => {
            console.error('Error calculating win rate:', error);
          }
        });
      },
      error: (error) => {
        console.error('Error loading organized matches:', error);
      }
    });
  }

  generateRecentActivities(matches: Match[]) {
    this.recentActivities = [];
    const recentMatches = matches
      .filter(match => {
        const matchDate = new Date(match.matchDate);
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        return matchDate >= oneWeekAgo;
      })
      .sort((a, b) => new Date(b.matchDate).getTime() - new Date(a.matchDate).getTime())
      .slice(0, 5);

    recentMatches.forEach(match => {
      const timeAgo = this.getTimeAgo(match.matchDate);
      const currentUser = this.authService.getCurrentUser();
      const isOrganizer = currentUser && match.organizerId === currentUser.id;
      if (isOrganizer) {
        this.recentActivities.push({
          title: `Created "${match.title}"`,
          description: `You organized a football match at ${match.location}`,
          time: timeAgo,
          type: 'match',
          icon: 'bi bi-plus-circle-fill',
          meta: [
            { icon: 'bi bi-geo-alt', value: match.location },
            { icon: 'bi bi-people', value: `${match.currentParticipants}/${match.maxParticipants} players` }
          ]
        });
      } else {
        this.recentActivities.push({
          title: `Joined "${match.title}"`,
          description: `You joined a football match at ${match.location}`,
          time: timeAgo,
          type: 'join',
          icon: 'bi bi-person-plus-fill',
          meta: [
            { icon: 'bi bi-geo-alt', value: match.location },
            { icon: 'bi bi-calendar', value: this.formatDate(match.matchDate) }
          ]
        });
      }
    });

    if (this.recentActivities.length === 0) {
      this.recentActivities.push({
        title: 'Welcome to Takwira!',
        description: 'Start by joining or creating your first match',
        time: 'Now',
        type: 'join',
        icon: 'bi bi-star-fill',
        meta: [
          { icon: 'bi bi-lightning', value: 'Get started' }
        ]
      });
    }
  }

  getTimeAgo(date: Date | string): string {
    const now = new Date();
    const matchDate = new Date(date);
    const diffMs = now.getTime() - matchDate.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) {
      return `${diffMins} minutes ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hours ago`;
    } else {
      return `${diffDays} days ago`;
    }
  }

  getCurrentUserName(): string {
    const user = this.authService.getCurrentUser();
    if (user) {
      return user.firstName ? `${user.firstName}` : user.username;
    }
    return 'Player';
  }

  navigateTo(route: string) {
    this.router.navigate([route]);
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  animateCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target') || '0');
      const increment = target / 100;
      let current = 0;
      const updateCounter = () => {
        if (current < target) {
          current += increment;
          counter.textContent = Math.ceil(current).toString();
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toString();
        }
      };
      setTimeout(updateCounter, 500);
    });
  }

  isLeavingMatch: string | null = null;

  isUserParticipant(match: Match): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser ? match.participantIds.includes(currentUser.id) : false;
  }

  confirmLeaveMatch(match: Match) {
    this.modalService.showConfirm(
      'Leave Match',
      `Are you sure you want to leave "${match.title}"? This action cannot be undone.`,
      'Leave Match',
      'Cancel'
    ).then(confirmed => {
      if (confirmed) {
        this.leaveMatch(match);
      }
    });
  }

  leaveMatch(match: Match) {
    this.isLeavingMatch = match.id;
    this.matchService.leaveMatch(match.id).subscribe({
      next: () => {
        this.modalService.showSuccess('Success!', `You have successfully left "${match.title}".`);
        this.loadDashboardData();
      },
      error: (error) => {
        this.modalService.showError('Leave Failed', 'Failed to leave match: ' + (error.error?.message || 'Unknown error'));
      },
      complete: () => {
        this.isLeavingMatch = null;
      }
    });
  }
}
