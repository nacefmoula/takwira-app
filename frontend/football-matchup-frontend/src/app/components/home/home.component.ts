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
    <main class="home-root">
      <!-- Futuristic Hero Section -->
      <section class="futuristic-hero">
        <div class="hero-lights"></div>
        <div class="hero-glow"></div>
        <div class="hero-content container">
          <div class="hero-left">
            <h1>
              <span class="brand-gradient">Takwira</span>
            </h1>
            <p class="hero-lead">
              <span class="accent-gradient">Next-Gen</span> Football Matchmaking.<br />
              Discover, join, and organize matches in a seamless, social, and smart way.
            </p>
            <div class="hero-actions">
              <a routerLink="/matches" class="futuristic-btn main">Find Matches</a>
              <a routerLink="/create-match" class="futuristic-btn ghost">Create Match</a>
            </div>
            <div class="hero-stats">
              <div>
                <span class="stat-value">{{ availableMatches.length }}</span>
                <span class="stat-label">Open Matches</span>
              </div>
              <div>
                <span class="stat-value">{{ totalPlayers }}</span>
                <span class="stat-label">Active Players</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- Futuristic Features Section -->
      <section class="futuristic-features">
        <div class="features-bg-glow"></div>
        <div class="container">
          <header class="features-header">
            <h2>
              <span class="brand-gradient">Why Takwira?</span>
            </h2>
            <p class="subtitle">A digital football platform powered by AI, community, and real-time data.</p>
          </header>
          <div class="features-grid">
            <div class="feature-card neon">
              <div class="feature-icon"><span>🛰️</span></div>
              <h3>AI Matchmaking</h3>
              <p>Smart recommendations for matches and teams that fit your skills and schedule.</p>
            </div>
            <div class="feature-card neon">
              <div class="feature-icon"><span>🌐</span></div>
              <h3>Live Chat & Social</h3>
              <p>Integrated chat, team creation, and social feeds for up-to-the-minute action.</p>
            </div>
            <div class="feature-card neon">
              <div class="feature-icon"><span>📈</span></div>
              <h3>Stats & Progression</h3>
              <p>Track performance, unlock badges, and climb leaderboards with every game.</p>
            </div>
            <div class="feature-card neon">
              <div class="feature-icon"><span>🟢</span></div>
              <h3>Real-Time Status</h3>
              <p>See who's online, who's looking for a match, and join instantly with a tap.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Futuristic Matches Preview -->
      <section class="futuristic-matches-section container" *ngIf="availableMatches.length > 0">
        <header class="matches-header">
          <h2><span class="brand-gradient">Upcoming Matches</span></h2>
          <a routerLink="/matches" class="see-all futuristic-btn ghost">View all</a>
        </header>
        <div class="matches-list">
          <div class="match-futuristic-card" *ngFor="let match of availableMatches.slice(0, 4); trackBy: trackByMatch">
            <div class="card-header">
              <div class="match-date">
                <span class="date-day">{{ getDay(match.matchDate) }}</span>
                <span class="date-month">{{ getMonth(match.matchDate) }}</span>
              </div>
              <div class="match-title neon-text">{{ match.title }}</div>
            </div>
            <div class="card-body">
              <div class="match-meta">
                <span><i class="fi fi-rr-marker"></i> {{ match.location }}</span>
                <span><i class="fi fi-rr-clock"></i> {{ getTime(match.matchDate) }}</span>
                <span><i class="fi fi-rr-users"></i> {{ match.currentParticipants || 0 }}/{{ match.maxParticipants }}</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" [style.width.%]="getParticipationPercentage(match)"></div>
              </div>
            </div>
            <div class="card-actions">
              <a [routerLink]="['/matches', match.id]" class="futuristic-btn min">Details</a>
            </div>
          </div>
        </div>
      </section>

      <section class="no-matches container" *ngIf="availableMatches.length === 0 && !isLoading">
        <div class="no-matches-box">
          <h3>No matches nearby</h3>
          <p>Start a new game and build your football community now.</p>
          <a routerLink="/create-match" class="futuristic-btn main">Create Match</a>
        </div>
      </section>

      <section class="loading container" *ngIf="isLoading">
        <div class="loading-box">
          <div class="spinner" role="status" aria-hidden="true"></div>
          <p>Searching for matches...</p>
        </div>
      </section>
    </main>
  `,
  styles: [`
    :host { display: block; font-family: 'Inter', 'DM Sans', 'Roboto', Arial, sans-serif; background: #0a1020; color: #eaf6fb; }

    .container { max-width: 1240px; margin: 0 auto; padding: 0 1.5rem; }

    /* Futuristic Hero Section */
    .futuristic-hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
 background:
    url('/assets/back.jpg') center center/cover no-repeat;
  box-shadow: 0 14px 80px #13f28733;
  overflow: hidden;
  margin-bottom: 2.4rem;
}
    .hero-lights {
      position: absolute;
      top: -28px; left: -48px; right: -48px; height: 240px;
      background: radial-gradient(circle at 60% 0%, #13f28744 0, transparent 80%),
                  radial-gradient(circle at 10% 40%, #0ff2 0, transparent 60%);
      filter: blur(20px);
      z-index: 1;
      pointer-events: none;
    }
    .hero-glow {
      position: absolute;
      bottom: 0; left: 0; right: 0; height: 180px;
      background: radial-gradient(ellipse at 50% 100%, #fff1 0, transparent 90%);
      z-index: 1;
      pointer-events: none;
    }
    .hero-content {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      width: 100%;
      padding: 5rem 2rem 2.5rem 2rem;
    }
    .hero-left {
      flex: 1 1 400px;
      min-width: 320px;
      max-width: 520px;
      padding-right: 2.5rem;
    }
    .brand-gradient {
      background: linear-gradient(90deg, #0ff, #0d6efd 60%, #13f287 100%);
      background-clip: text;
      -webkit-background-clip: text;
      color: transparent;
      font-size: 5rem;
      font-weight: 900;
      letter-spacing: -0.01em;
      display: inline-block;
    }
    .hero-year {
      font-size: 2rem;
      font-weight: 200;
      color: #13f287;
      margin-left: .6rem;
      letter-spacing: 0.13em;
      opacity: .85;
    }
    .accent-gradient {
      background: linear-gradient(90deg, #13f287, #0d6efd 90%);
      background-clip: text;
      -webkit-background-clip: text;
      color: transparent;
      font-weight: 600;
      font-size: 1.18em;
    }
    .hero-lead {
      font-size: 1.25rem;
      font-weight: 400;
      color: #eaf6fbcc;
      margin: 1.2rem 0 2.1rem 0;
      line-height: 1.6;
    }
    .hero-actions {
      display: flex;
      gap: 1.4rem;
      margin-bottom: 2.2rem;
    }
    .futuristic-btn {
      display: inline-block;
      border-radius: 14px;
      box-shadow: 0 4px 28px #13f28715, 0 1.5px 0 #0d6efd33;
      font-size: 1.11rem;
      font-weight: 700;
      padding: .85rem 2.2rem;
      background: none;
      border: 2px solid #13f287;
      color: #13f287;
      letter-spacing: .02em;
      text-decoration: none;
      cursor: pointer;
      transition: 0.18s cubic-bezier(.22,1,.36,1.02);
      outline: none;
    }
    .futuristic-btn.main {
      background: linear-gradient(90deg, #0d6efd 0%, #13f287 100%);
      color: #05152c;
      border: 2px solid #0ff;
      box-shadow: 0 2.5px 24px #0d6efd44, 0 1.5px 0 #0d6efd44;
    }
    .futuristic-btn.ghost {
      color: #13f287;
      border: 2px solid #13f287cc;
      background: none;
    }
    .futuristic-btn.min {
      font-size: .95rem; padding: .6rem 1.25rem; border-radius: 10px;
      background: #0d6efd22;
      color: #0d6efd;
      border: none;
    }
    .futuristic-btn:hover, .futuristic-btn:focus {
      filter: brightness(1.12) drop-shadow(0 0 8px #0ff5);
      transform: translateY(-2px) scale(1.03);
      box-shadow: 0 4.5px 36px #13f28746, 0 2.5px 0 #0d6efd75;
    }
    .hero-stats {
      display: flex; gap: 2.3rem; align-items: center;
      margin-top: 1rem;
    }
    .stat-value { color: #fff; font-weight: 800; font-size: 2rem; letter-spacing: -.03em; }
    .stat-label { display: block; color: #0ff; font-size: .98rem; opacity: .7; font-weight: 500; }

    .hero-right {
      flex: 0 0 310px;
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
    }
    .mockup-card {
      position: relative;
      width: 240px;
      height: 240px;
      background: linear-gradient(135deg, #0d6efd 0%, #13f287 100%);
      border-radius: 24px;
      box-shadow: 0 12px 64px #0d6efd33, 0 1px 8px #13f28719;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .mockup-card .mockup-ball { width: 200px; height: 200px; }
    .mockup-overlay {
      position: absolute;
      top: 20px; left: 20px; display: flex; align-items: center; gap: .5rem;
      z-index: 10;
      font-size: 1.1rem;
      color: #fff;
      background: rgba(13,110,253,0.82);
      border-radius: 18px;
      padding: .5rem 1.1rem;
      box-shadow: 0 2px 12px #0d6efd35;
      font-weight: 600;
      letter-spacing: .02em;
      opacity: .91;
    }
    .pulse-live {
      width: 11px; height: 11px; border-radius: 50%; background: #13f287;
      box-shadow: 0 0 10px #13f287, 0 0 0 0 #13f28755;
      animation: pulseLive 1.7s infinite cubic-bezier(.6,0,.25,1.0);
    }
    @keyframes pulseLive {
      0% { box-shadow: 0 0 0 0 #13f28755; }
      70% { box-shadow: 0 0 0 12px #13f28700; }
      100% { box-shadow: 0 0 0 0 #13f28700; }
    }

    /* Futuristic Features Section */
    .futuristic-features {
      position: relative;
      overflow: visible;
      border-radius: 30px;
      margin: 2.5rem auto 3rem auto;
      background: linear-gradient(120deg, #0f172a 70%, #13f28733 100%);
      box-shadow: 0 8px 80px #13f28718, 0 8px 80px #0d6efd11;
    }
    .features-bg-glow {
      position: absolute;
      left: -10%; right: -10%; top: -30px; height: 240px;
      background: radial-gradient(ellipse 50% 80% at 40% 10%, #13f28788 1%, transparent 90%),
                  radial-gradient(ellipse 80% 60% at 80% 10%, #0d6efd44 0, transparent 90%);
      filter: blur(30px);
      z-index: 0;
      pointer-events: none;
    }
    .features-header {
      text-align: center;
      padding: 3rem 1rem 1.3rem 1rem;
      z-index: 2;
      position: relative;
    }
    .features-header h2 {
      font-size: 2rem;
      font-weight: 800;
      letter-spacing: -0.01em;
      margin-bottom: .6rem;
    }
    .brand-gradient {
      background: linear-gradient(90deg, #0ff, #0d6efd 60%, #13f287 100%);
      background-clip: text;
      -webkit-background-clip: text;
      color: transparent;
      font-weight: 900;
    }
    .features-header .subtitle {
      color: #eaf6fbcc;
      font-size: 1.1rem;
      font-weight: 400;
      margin-bottom: 0;
      letter-spacing: 0.01em;
    }
    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 2rem;
      padding: 2.2rem 0 2.2rem 0;
      z-index: 2;
      position: relative;
    }
    .feature-card.neon {
      background: linear-gradient(120deg, #16274b 88%, #13f28719 100%);
      border-radius: 18px;
      padding: 2.3rem 1.2rem 2.1rem 1.2rem;
      box-shadow: 0 8px 32px #13f28722, 0 2px 8px #0d6efd24;
      border: 1.5px solid #233e6a;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      position: relative;
      overflow: hidden;
      transition: transform .2s, box-shadow .25s;
    }
    .feature-card.neon:hover {
      transform: translateY(-8px) scale(1.015);
      box-shadow: 0 22px 72px #13f28744, 0 8px 48px #0d6efd31;
      border-color: #13f287;
    }
    .feature-icon {
      margin-bottom: .7rem;
      font-size: 2.4rem;
      background: linear-gradient(90deg, #13f287 0, #0d6efd 100%);
      background-clip: text; color: transparent; -webkit-background-clip: text;
      text-shadow: 0 3px 12px #13f28733;
    }
    .feature-card h3 {
      font-size: 1.18rem;
      font-weight: 700;
      color: #13f287;
      margin-bottom: .5rem;
      letter-spacing: .01em;
    }
    .feature-card p {
      color: #eaf6fb;
      font-size: 1.02rem;
      font-weight: 400;
      opacity: .88;
    }
/* Futuristic Matches Section */
.futuristic-matches-section {
  margin: 3rem auto 0 auto;
}
.matches-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.6rem;
}
.matches-header h2 {
  font-size: 1.45rem;
  font-weight: 800;
  color: #13f287;
  letter-spacing: 0.01em;
}
.see-all {
  font-size: 1rem;
  font-weight: 600;
  padding: .6rem 1.5rem;
}
.matches-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(310px, 1fr));
  gap: 1.8rem;
}
.match-futuristic-card {
  background: linear-gradient(100deg, #16274b 80%, #13f28719 100%);
  border-radius: 18px;
  border: 1.5px solid #233e6a;
  box-shadow: 0 2.5px 16px #13f28721, 0 2px 8px #0d6efd24;
  display: flex;
  flex-direction: column;
  padding: 1.6rem 1.3rem 1.3rem 1.3rem;
  position: relative;
  overflow: hidden;
  transition: transform .2s, box-shadow .22s;
}
.match-futuristic-card:hover {
  transform: scale(1.025) translateY(-4px);
  box-shadow: 0 8px 44px #0d6efd3a, 0 12px 60px #13f28730;
  border-color: #0d6efd;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 1.3rem;
  margin-bottom: .85rem;
  background: linear-gradient(100deg, #1a2540 80%, #13f28719 100%);
  color: inherit;
  border-radius: 12px 12px 0 0;
  padding: 1.1rem 1.1rem 0.7rem 1.1rem;
  margin: -1.6rem -1.3rem 1.1rem -1.3rem;
}
.date-day {
  font-weight: 800;
  font-size: 1.4rem;
  background: linear-gradient(90deg, #0d6efd 60%, #13f287 100%);
  background-clip: text; color: transparent; -webkit-background-clip: text;
  letter-spacing: .03em;
  margin-bottom: -.3rem;
}
.date-month {
  font-size: .83rem;
  color: #13f287;
  font-weight: 600;
  opacity: .9;
  text-transform: uppercase;
}
.match-title {
  font-size: 1.09rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: .01em;
}
.neon-text { color: #13f287; text-shadow: 0 0 6px #13f28744; }
.card-body {
  margin-bottom: 1.2rem;
}
.match-meta {
  display: flex; gap: 1.1rem; flex-wrap: wrap; font-size: .97rem; color: #eaf6fb; opacity: .83;
  margin-bottom: .75rem;
}
.progress-bar {
  width: 100%; height: 7px; background: #22335e; border-radius: 7px; overflow: hidden;
  margin-bottom: .1rem;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #0d6efd 0%, #13f287 100%);
  border-radius: 7px;
  transition: width .5s cubic-bezier(.3,.7,.4,1);
}
.card-actions {
  display: flex; margin-top: .3rem; justify-content: flex-end;
}
    /* No Matches / Loading */
    .no-matches-box, .loading-box {
      background: linear-gradient(120deg, #233e6a 85%, #13f28714 100%);
      border-radius: 16px;
      box-shadow: 0 8px 32px #13f28722;
      padding: 2.2rem 1.5rem;
      text-align: center;
      color: #eaf6fb;
      margin-top: 2rem;
    }
    .spinner {
      width: 38px; height: 38px; border: 4px solid #0d6efd33; border-top: 4px solid #13f287; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 1.2rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Responsive Design */
    @media (max-width: 900px) {
      .hero-content { flex-direction: column; align-items: flex-start; padding: 2.7rem 1rem 1.8rem 1rem; }
      .hero-left { max-width: none; padding-right: 0; }
      .hero-right { margin-top: 2.3rem; justify-content: flex-start; }
      .mockup-card { width: 170px; height: 170px; }
      .mockup-card .mockup-ball { width: 140px; height: 140px; }
    }
    @media (max-width: 600px) {
      .futuristic-hero { min-height: 58vh; border-radius: 0 0 32px 32px; }
      .hero-content { padding: 1.2rem 0.1rem 1rem 0.1rem; }
      .brand-gradient { font-size: 2.1rem; }
      .hero-year { font-size: 1.2rem; }
      .hero-left { min-width: 0; }
      .mockup-card { width: 110px; height: 110px; }
      .mockup-card .mockup-ball { width: 70px; height: 70px; }
      .features-grid { grid-template-columns: 1fr; gap: 1.1rem; }
      .matches-list { grid-template-columns: 1fr; gap: 1.3rem; }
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
        this.loadAllMatches();
      }
    });
  }

  loadAllMatches() {
    this.matchService.getAllMatches().subscribe({
      next: (matches) => {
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
