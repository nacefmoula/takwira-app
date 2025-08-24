import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatchGroupService } from '../../../services/match-group.service';
import { AuthService } from '../../../services/auth.service';
import { MatchGroup } from '../../../models/match.model';

@Component({
  selector: 'app-group-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <!-- Hero Section -->
    <div class="hero-section">
      <div class="container">
        <div class="hero-content">
          <div class="hero-text">
            <h1 class="hero-title">
              <i class="bi bi-people-fill"></i>
              Football Groups
            </h1>
            <p class="hero-subtitle">Join communities of passionate football players and organize amazing matches together</p>
          </div>
          <div class="hero-actions">
            <a routerLink="/create-group" class="btn-hero primary" *ngIf="authService.isLoggedIn()">
              <i class="bi bi-plus-circle"></i>
              <span>Create Group</span>
              <div class="btn-glow"></div>
            </a>
            <button class="btn-hero secondary" (click)="scrollToGroups()">
              <i class="bi bi-search"></i>
              <span>Browse Groups</span>
            </button>
          </div>
        </div>
        <div class="hero-illustration">
          <div class="community-graphic">
            <div class="community-circle main-circle">
              <i class="bi bi-people-fill"></i>
            </div>
            <div class="community-circle circle-1">
              <i class="bi bi-person-fill"></i>
            </div>
            <div class="community-circle circle-2">
              <i class="bi bi-person-fill"></i>
            </div>
            <div class="community-circle circle-3">
              <i class="bi bi-person-fill"></i>
            </div>
            <div class="community-circle circle-4">
              <i class="bi bi-person-fill"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="filter-section" #groupsSection>
      <div class="container">
        <div class="filter-header">
          <h2 class="filter-title">
            <i class="bi bi-funnel"></i>
            Find Your Football Community
          </h2>
          <div class="group-stats">
            <div class="stat-item">
              <div class="stat-number">{{ filteredGroups.length }}</div>
              <div class="stat-label">Available Groups</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ getTotalMembers() }}</div>
              <div class="stat-label">Community Members</div>
            </div>
          </div>
        </div>

        <div class="filter-controls">
          <div class="filter-group">
            <label class="filter-label">
              <i class="bi bi-collection"></i>
              Group Type
            </label>
            <select class="filter-select" [(ngModel)]="filterType" (change)="loadGroups()">
              <option value="all">All Groups</option>
              <option value="my-groups" *ngIf="authService.isLoggedIn()">My Groups</option>
              <option value="created" *ngIf="authService.isLoggedIn()">Created by Me</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">
              <i class="bi bi-search"></i>
              Search Groups
            </label>
            <input
              type="text"
              class="filter-select"
              placeholder="Search by name or location..."
              [(ngModel)]="searchTerm"
              (input)="onSearchChange()"
            >
          </div>

          <div class="filter-group">
            <label class="filter-label">
              <i class="bi bi-eye"></i>
              View
            </label>
            <div class="view-toggle">
              <button class="view-btn" [class.active]="viewMode === 'grid'" (click)="setViewMode('grid')">
                <i class="bi bi-grid"></i>
              </button>
              <button class="view-btn" [class.active]="viewMode === 'list'" (click)="setViewMode('list')">
                <i class="bi bi-list"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Groups Grid/List -->
    <div class="groups-section">
      <div class="container">
        <div *ngIf="isLoading" class="loading-state">
          <div class="loading-animation">
            <div class="community-spinner">
              <i class="bi bi-people-fill"></i>
            </div>
            <h3>Loading Groups...</h3>
            <p>Finding the best football communities for you</p>
          </div>
        </div>

        <div *ngIf="!isLoading && filteredGroups.length > 0"
             class="groups-container"
             [class.grid-view]="viewMode === 'grid'"
             [class.list-view]="viewMode === 'list'">

          <div class="group-card"
               *ngFor="let group of filteredGroups; let i = index"
               [style.animation-delay.ms]="i * 100">

            <!-- Group Card Header -->
            <div class="group-header">
              <div class="group-status" [ngClass]="getGroupStatusClass(group)">
                <i [class]="getGroupStatusIcon(group)"></i>
                <span>{{ getGroupStatusText(group) }}</span>
              </div>
              <div class="group-priority" *ngIf="isPriorityGroup(group)">
                <i class="bi bi-star-fill"></i>
                <span>Featured</span>
              </div>
            </div>

            <!-- Group Content -->
            <div class="group-content">
              <h3 class="group-title">{{ group.name }}</h3>

              <div class="group-meta">
                <div class="meta-item location">
                  <div class="meta-icon">
                    <i class="bi bi-geo-alt-fill"></i>
                  </div>
                  <div class="meta-content">
                    <span class="meta-label">Location</span>
                    <span class="meta-value">{{ group.location }}</span>
                  </div>
                </div>

                <div class="meta-item creator">
                  <div class="meta-icon">
                    <i class="bi bi-person-badge"></i>
                  </div>
                  <div class="meta-content">
                    <span class="meta-label">Created by</span>
                    <span class="meta-value">{{ group.creatorName }}</span>
                  </div>
                </div>

                <div class="meta-item date">
                  <div class="meta-icon">
                    <i class="bi bi-calendar-event"></i>
                  </div>
                  <div class="meta-content">
                    <span class="meta-label">Created</span>
                    <span class="meta-value">{{ formatDate(group.createdAt) }}</span>
                  </div>
                </div>
              </div>

              <div class="members-section">
                <div class="members-header">
                  <div class="members-count">
                    <i class="bi bi-people-fill"></i>
                    <span>{{ group.memberIds.length }} Members</span>
                  </div>
                  <div class="matches-count">
                    <i class="bi bi-trophy"></i>
                    <span>{{ group.matchIds.length }} Matches</span>
                  </div>
                </div>

                <div class="activity-indicators">
                  <div class="activity-badge" [class.active]="group.memberIds.length > 0">
                    <i class="bi bi-people"></i>
                    <span>Community</span>
                  </div>
                  <div class="activity-badge" [class.active]="group.matchIds.length > 0">
                    <i class="bi bi-calendar-check"></i>
                    <span>Active</span>
                  </div>
                  <div class="activity-badge" [class.active]="isRecentlyActive(group)">
                    <i class="bi bi-lightning"></i>
                    <span>Fresh</span>
                  </div>
                </div>
              </div>

              <div class="group-description" *ngIf="group.description">
                <p>{{ getShortDescription(group.description) }}</p>
              </div>
            </div>

            <!-- Group Actions -->
            <div class="group-actions">
              <a [routerLink]="['/groups', group.id]"
                 class="btn-action primary"
                 style="pointer-events: auto; z-index: 20; position: relative;">
                <i class="bi bi-eye"></i>
                <span>View Details</span>
              </a>

              <button class="btn-action success"
                      *ngIf="authService.isLoggedIn() && !isUserMember(group) && !isUserCreator(group)"
                      (click)="joinGroup(group.id)"
                      [disabled]="isJoining"
                      [class.loading]="isJoining"
                      style="pointer-events: auto; z-index: 20; position: relative;">
                <div class="btn-content">
                  <div class="spinner" *ngIf="isJoining"></div>
                  <i class="bi bi-plus-circle" *ngIf="!isJoining"></i>
                  <span>{{ isJoining ? 'Joining...' : 'Join Group' }}</span>
                </div>
              </button>

              <button class="btn-action warning"
                      *ngIf="authService.isLoggedIn() && isUserMember(group) && !isUserCreator(group)"
                      (click)="leaveGroup(group.id)"
                      [disabled]="isLeaving"
                      [class.loading]="isLeaving"
                      style="pointer-events: auto; z-index: 20; position: relative;">
                <div class="btn-content">
                  <div class="spinner" *ngIf="isLeaving"></div>
                  <i class="bi bi-dash-circle" *ngIf="!isLeaving"></i>
                  <span>{{ isLeaving ? 'Leaving...' : 'Leave Group' }}</span>
                </div>
              </button>

              <button class="btn-action info"
                      *ngIf="isUserCreator(group)"
                      disabled>
                <i class="bi bi-crown-fill"></i>
                <span>Creator</span>
              </button>

              <button class="btn-action info"
                      *ngIf="isUserMember(group) && !isUserCreator(group)"
                      disabled>
                <i class="bi bi-check-circle-fill"></i>
                <span>Member</span>
              </button>
            </div>

            <!-- Group Card Overlay Effects -->
            <div class="card-shine"></div>
            <div class="card-border"></div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="!isLoading && filteredGroups.length === 0" class="empty-state">
          <div class="empty-animation">
            <div class="empty-icon">
              <i class="bi bi-people"></i>
            </div>
            <div class="empty-circles">
              <div class="circle circle-1"></div>
              <div class="circle circle-2"></div>
              <div class="circle circle-3"></div>
            </div>
          </div>
          <h3 class="empty-title">{{ getEmptyStateTitle() }}</h3>
          <p class="empty-subtitle">{{ getEmptyStateSubtitle() }}</p>
          <div class="empty-actions">
            <a routerLink="/create-group" class="btn-empty primary" *ngIf="authService.isLoggedIn()">
              <i class="bi bi-plus-circle"></i>
              Create Your First Group
            </a>
            <button class="btn-empty secondary" (click)="resetFilters()">
              <i class="bi bi-arrow-clockwise"></i>
              Reset Filters
            </button>
          </div>
        </div>

        <!-- Error State -->
        <div *ngIf="errorMessage" class="error-state">
          <div class="error-animation">
            <i class="bi bi-exclamation-triangle-fill"></i>
          </div>
          <h3>Oops! Something went wrong</h3>
          <p>{{ errorMessage }}</p>
          <button class="btn-empty primary" (click)="loadGroups()">
            <i class="bi bi-arrow-clockwise"></i>
            Try Again
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* CSS Variables */
  :host {
  display: block;
  min-height: 100vh;
  background: radial-gradient(ellipse 100% 80% at 60% 15%, #111a2e 70%, #0ff2 100%);
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
  --neon-purple: #8b5cf6;
  --neon-blue: #0ff;
  --neon-green: #13f287;
  --neon-pink: #ff2d66;
  --neon-dark: #181e3a;
}

/* Hero Section */
.hero-section {
  background: linear-gradient(120deg, var(--neon-purple) 0%, var(--neon-blue) 100%);
  background:
  url('/assets/match.jpg') center center/cover no-repeat;
  color: #fff;
  padding: 4.2rem 0 3.2rem 0;
  position: relative;
  overflow: hidden;
  box-shadow: 0 12px 48px #0ff4;
}
.hero-section::before {
  content: '';
  position: absolute; inset: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300"><defs><pattern id="neon-community" patternUnits="userSpaceOnUse" width="100" height="100"><circle cx="50" cy="50" r="2" fill="rgba(255,255,255,0.13)"/></pattern></defs><rect width="1000" height="300" fill="url(%23neon-community)"/></svg>');
  opacity: 0.26;
}
.hero-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 2;
  gap: 4rem;
}
.hero-text {
  flex: 1;
}
.hero-title {
  font-size: 3.8rem;
  font-weight: 900;
  margin-bottom: 1.1rem;
  letter-spacing: -0.01em;
  display: flex;
  align-items: center;
  gap: 1.3rem;
  text-shadow: 0 0 18px #0ff7, 0 2px 12px #fff8;
  background: linear-gradient(90deg, #fff 70%, var(--neon-blue) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.hero-title i {
  font-size: 3.2rem;
  animation: pulse 2s infinite;
}
.hero-subtitle {
  font-size: 1.35rem;
  opacity: 0.95;
  margin-bottom: 2.2rem;
  line-height: 1.7;
  color: #f3f4fe;
  text-shadow: 0 0 6px #fff8;
  font-weight: 600;
}
.hero-actions {
  display: flex;
  gap: 1.2rem;
  align-items: center;
}
.btn-hero {
  position: relative;
  padding: 1.1rem 2.6rem;
  border-radius: 100px;
  border: none;
  font-weight: 800;
  font-size: 1.15rem;
  cursor: pointer;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  transition: all 0.2s;
  overflow: hidden;
  letter-spacing: 0.02em;
  background: linear-gradient(90deg, #fff4, #0ff3 90%);
  color: #fff;
  box-shadow: 0 0 18px #0ff5;
  border: 2.5px solid #fff9;
}
.btn-hero.secondary {
  background: transparent;
  color: #fff;
  border: 2.5px solid #fff8;
  box-shadow: 0 0 12px #fff5;
}
.btn-hero.primary:hover, .btn-hero.secondary:hover {
  background: var(--neon-purple);
  color: #fff;
  box-shadow: 0 0 22px #fff9, 0 4px 20px #0ff6;
  transform: translateY(-4px) scale(1.04);
}
.btn-glow {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
  transition: left 0.5s;
}
.btn-hero:hover .btn-glow { left: 100%; }
.hero-illustration {
  flex: 1;
  max-width: 400px;
}
.community-graphic {
  width: 100%;
  height: 240px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
}
.community-circle {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(135deg, #fff8 40%, #0ff9 100%);
  border: 2.5px solid #0ff7;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  font-size: 1.2rem;
  filter: blur(0.2px);
  animation: float 3.2s infinite;
  box-shadow: 0 0 18px #0ff5;
}
.main-circle {
  width: 90px; height: 90px; font-size: 2.2rem;
  background: linear-gradient(135deg, #fff9 70%, #0ff7 100%);
  border: 4px solid #fff8;
}
.circle-1 { width: 54px; height: 54px; left: 38px; top: 18px; animation-delay: -0.5s;}
.circle-2 { width: 54px; height: 54px; right: 36px; top: 58px; animation-delay: -1.1s;}
.circle-3 { width: 54px; height: 54px; left: 56px; bottom: 60px; animation-delay: -1.6s;}
.circle-4 { width: 54px; height: 54px; right: 80px; bottom: 30px; animation-delay: -2s;}
@keyframes float {
  0%,100% { transform: translateY(0);}
  50% { transform: translateY(-13px);}
}
@keyframes pulse {
  0%,100% { opacity: 1; transform: scale(1);}
  50% { opacity: 0.85; transform: scale(1.09);}
}

/* Filter Section */
.filter-section {
  background: linear-gradient(90deg, #18203d 80%, #0ff2 100%);
  padding: 3.1rem 0 2.2rem 0;
  box-shadow: 0 2px 14px #0ff2;
  border-bottom: 2px solid #0ff5;
}
.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.2rem;
  flex-wrap: wrap;
  gap: 2.2rem;
}
.filter-title {
  font-size: 2.1rem;
  font-weight: 900;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 0.95rem;
  letter-spacing: 0.01em;
  text-shadow: 0 0 10px #0ff8;
}
.group-stats {
  display: flex;
  gap: 2.4rem;
}
.stat-item {
  text-align: center;
  padding: 1.2rem 1.8rem;
  background: linear-gradient(90deg, #0ff2 40%, #fff1 100%);
  border-radius: 17px;
  border-left: 4px solid var(--neon-purple);
  color: #fff;
  box-shadow: 0 0 10px #0ff4;
}
.stat-number {
  font-size: 2.2rem;
  font-weight: 900;
  color: var(--neon-purple);
  margin-bottom: 0.25rem;
  text-shadow: 0 0 10px #fff9;
}
.stat-label {
  font-size: 0.92rem;
  color: #fff;
  font-weight: 700;
  opacity: 0.78;
}
/* Filter Controls */
.filter-controls {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 2.1rem;
  align-items: end;
}
.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.filter-label {
  font-weight: 700;
  color: #0ff;
  font-size: 1.02rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  letter-spacing: 0.01em;
}
.filter-select {
  padding: 0.85rem 1.2rem;
  border: 2.5px solid #0ff7;
  border-radius: 13px;
  background: #181e3a;
  font-size: 1.06rem;
  color: #fff;
  transition: all 0.18s;
  font-weight: 700;
  box-shadow: 0 0 8px #0ff2;
}
.filter-select:focus {
  outline: none;
  border-color: var(--neon-purple);
  box-shadow: 0 0 0 4px #8b5cf655;
}
.view-toggle {
  display: flex;
  border: 2.5px solid #0ff4;
  border-radius: 13px;
  overflow: hidden;
  background: #181e3a;
}
.view-btn {
  padding: 0.75rem 1.3rem;
  border: none;
  background: transparent;
  color: #fff;
  cursor: pointer;
  transition: all 0.18s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.04rem;
}
.view-btn.active {
  background: var(--neon-purple);
  color: #fff;
  box-shadow: 0 0 18px #8b5cf6cc;
}

/* Groups Section */
.groups-section {
  padding: 3.2rem 0;
  min-height: 520px;
}

/* Groups Container */
.groups-container {
  transition: all 0.3s;
}
.groups-container.grid-view {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(430px, 1fr));
  gap: 2.6rem;
}
.groups-container.list-view {
  display: flex;
  flex-direction: column;
  gap: 1.8rem;
}
.groups-container.list-view .group-card {
  display: flex;
  align-items: center;
  padding: 2.1rem;
  background: linear-gradient(90deg, #181e3a 80%, #0ff2 100%);
}
.groups-container.list-view .group-content {
  flex: 1;
  padding: 0 2.5rem;
}
.groups-container.list-view .group-meta {
  display: flex;
  gap: 2.2rem;
  align-items: center;
}
.groups-container.list-view .meta-item {
  flex-direction: row;
  align-items: center;
  gap: 0.77rem;
}

/* Group Card */
.group-card {
  background: linear-gradient(120deg, #181e3a 70%, #0ff2 100%);
  border-radius: 25px;
  box-shadow: 0 8px 40px #0ff3;
  overflow: hidden;
  position: relative;
  transition: all 0.4s;
  animation: slideInUp 0.6s forwards;
  opacity: 0;
  transform: translateY(30px);
  border: 2.5px solid #0ff3;
}
.group-card:hover {
  transform: translateY(-10px) scale(1.015);
  box-shadow: 0 32px 72px #0ff5, 0 0 0 5px #8b5cf633;
  border-color: var(--neon-purple);
  filter: brightness(1.08) saturate(1.12);
}
.card-shine {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent);
  transition: left 0.5s;
  opacity: 0.8;
  z-index: 1;
  pointer-events: none;
}
.group-card:hover .card-shine { left: 100%; opacity: 1;}

/* Group Header */
.group-header {
  padding: 1.6rem 2.2rem 0 2.2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.group-status {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.58rem 1.15rem;
  border-radius: 22px;
  font-size: 1rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  background: linear-gradient(90deg, #fff3 0%, #13f28711 100%);
  color: #13f287;
  border: 2px solid #0ff3;
  box-shadow: 0 0 6px #13f28744;
}
.group-status.status-active { background: linear-gradient(90deg,#0ff9,#13f28766); color:#181e3a;}
.group-status.status-growing { background: linear-gradient(90deg,#8b5cf6 0,#0ff5 100%); color:#fff;}
.group-status.status-new { background: linear-gradient(90deg,#ff2d66 0,#0ff5 100%); color:#fff;}
.group-priority {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.34rem 0.77rem;
  background: linear-gradient(135deg, #ff2d66, #0ff 100%);
  color: #fff;
  border-radius: 22px;
  font-size: 0.91rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  box-shadow: 0 0 12px #ff2d6655;
  animation: pulse 2s infinite;
}

.group-content {
  padding: 1.7rem 2.2rem;
}
.group-title {
  font-size: 1.7rem;
  font-weight: 900;
  color: #fff;
  margin-bottom: 1.1rem;
  line-height: 1.2;
  letter-spacing: -.01em;
  text-shadow: 0 0 12px #0ff5;
}
.group-meta {
  display: flex;
  flex-direction: column;
  gap: 1.05rem;
  margin-bottom: 1.7rem;
}
.meta-item {
  display: flex;
  align-items: flex-start;
  gap: 1.1rem;
}
.meta-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.19rem;
  color: #fff;
  flex-shrink: 0;
  box-shadow: 0 0 8px #0ff3;
  background: linear-gradient(135deg, #0ff 0%, #8b5cf6 100%);
}
.meta-item.location .meta-icon { background: linear-gradient(135deg, #13f287, #0ff);}
.meta-item.creator .meta-icon { background: linear-gradient(135deg,#8b5cf6,#0ff);}
.meta-item.date .meta-icon { background: linear-gradient(135deg,#0ff,#13f287);}
.meta-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
}
.meta-label {
  font-size: 0.92rem;
  color: #0ff;
  font-weight: 700;
  opacity: .75;
}
.meta-value {
  font-size: 1.11rem;
  color: #fff;
  font-weight: 800;
  text-shadow: 0 0 6px #13f28777;
}

/* Members Section */
.members-section {
  background: linear-gradient(90deg, #0ff2 0%, #13f28711 100%);
  border-radius: 18px;
  padding: 1.7rem;
  margin-bottom: 1.7rem;
  box-shadow: 0 0 8px #0ff2;
}
.members-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.1rem;
}
.members-count, .matches-count {
  display: flex;
  align-items: center;
  gap: 0.52rem;
  font-weight: 800;
  color: #fff;
  font-size: 1.05rem;
  text-shadow: 0 0 2px #0ff9;
}
.activity-indicators {
  display: flex;
  gap: 0.85rem;
  flex-wrap: wrap;
}
.activity-badge {
  display: flex;
  align-items: center;
  gap: 0.22rem;
  padding: 0.28rem 0.82rem;
  border-radius: 13px;
  font-size: 0.92rem;
  font-weight: 700;
  background: #0ff2;
  color: #fff;
  box-shadow: 0 0 8px #0ff3;
  transition: all 0.2s;
}
.activity-badge.active {
  background: #8b5cf6;
  color: #fff;
  transform: scale(1.07);
  box-shadow: 0 0 16px #8b5cf6cc;
}

/* Group Description */
.group-description {
  color: #fff;
  line-height: 1.7;
  font-size: 1.08rem;
  opacity: .85;
}

/* Group Actions */
.group-actions {
  padding: 1.7rem 2.2rem 2.2rem;
  display: flex;
  gap: 1.1rem;
  border-top: 2px solid #0ff3;
}
.btn-action {
  flex: 1;
  padding: 1.11rem 1.9rem;
  border-radius: 15px;
  border: none;
  font-weight: 800;
  font-size: 1.08rem;
  cursor: pointer;
  text-decoration: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  transition: all 0.19s;
  position: relative;
  overflow: hidden;
  pointer-events: auto;
  z-index: 10;
  user-select: none;
  background: linear-gradient(90deg, #0ff 60%, #8b5cf6 100%);
  color: #181e3a;
  box-shadow: 0 0 12px #0ff8;
  border: 2.5px solid #0ff4;
}
.btn-action.success {
  background: linear-gradient(90deg, #13f287 60%, #0ff 100%);
  color: #181e3a;
  border: 2.5px solid #13f287;
}
.btn-action.warning {
  background: linear-gradient(90deg, #ff2d66 60%, #8b5cf6 100%);
  color: #fff;
  border: 2.5px solid #ff2d66;
}
.btn-action.info {
  background: #181e3a;
  color: #fff;
  border: 2.5px solid #fff3;
  cursor: not-allowed;
  opacity: 0.55;
}
.btn-action:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  transform: none !important;
}
.btn-action:hover {
  transform: translateY(-4px) scale(1.06);
  filter: brightness(1.09) saturate(1.2);
}
.btn-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.spinner {
  width: 18px; height: 18px;
  border: 2.5px solid transparent;
  border-top: 2.5px solid #fff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg);} }

/* Empty State */
.empty-state {
  text-align: center;
  padding: 4.7rem 2.2rem;
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 24px;
  box-shadow: 0 8px 32px #0ff2;
  margin: 2rem 0;
}
.empty-animation {
  position: relative;
  margin-bottom: 2.4rem;
}
.empty-icon {
  font-size: 5.2rem;
  color: #8b5cf6;
  margin-bottom: 1.3rem;
  animation: float 3.2s infinite;
  text-shadow: 0 0 18px #0ff7;
}
.empty-title {
  font-size: 1.85rem;
  font-weight: 900;
  color: #fff;
  margin-bottom: 0.85rem;
  text-shadow: 0 0 10px #0ff8;
}
.empty-subtitle {
  font-size: 1.13rem;
  color: #fff;
  margin-bottom: 2.1rem;
  line-height: 1.6;
  opacity: 0.8;
}
.empty-actions {
  display: flex;
  gap: 1.2rem;
  justify-content: center;
  flex-wrap: wrap;
}
.btn-empty {
  padding: 1.09rem 2.2rem;
  border-radius: 50px;
  border: none;
  font-weight: 800;
  font-size: 1.09rem;
  cursor: pointer;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.89rem;
  transition: all 0.22s;
  background: linear-gradient(135deg, #8b5cf6, #0ff 100%);
  color: #fff;
  box-shadow: 0 0 16px #8b5cf6aa, 0 0 12px #0ff9;
}
.btn-empty.secondary {
  background: linear-gradient(135deg, #0ff, #181e3a 100%);
  color: #fff;
  border: 2.1px solid #fff9;
}
.btn-empty:hover {
  transform: translateY(-4px) scale(1.07);
  box-shadow: 0 10px 34px #0ff6, 0 2px 18px #8b5cf666;
}

/* Error State */
.error-state {
  text-align: center;
  padding: 4.5rem 2rem;
  background: linear-gradient(120deg, #181e3a 0%, #ff2d6617 100%);
  border-radius: 23px;
  box-shadow: 0 10px 36px #ff2d6614;
  margin: 2rem 0;
}
.error-animation {
  font-size: 4.3rem;
  color: #ff2d66;
  margin-bottom: 2.3rem;
  animation: shake 0.7s ease-in-out infinite alternate;
  text-shadow: 0 0 22px #ff2d66;
}
.error-state h3 {
  color: #fff;
  margin-bottom: 1.2rem;
  font-size: 1.35rem;
  font-weight: 900;
}
.error-state p {
  color: #fff;
  margin-bottom: 2.1rem;
  opacity: 0.8;
}

@keyframes slideInUp {
  to { opacity: 1; transform: translateY(0);}
}
@keyframes shake {
  0% { transform: translateX(0);}
  100% { transform: translateX(-7px);}
}

/* Responsive Design */
@media (max-width: 900px) {
  .hero-content { flex-direction: column; text-align: center; gap: 2.3rem;}
  .hero-title { font-size: 2.5rem;}
  .filter-controls { grid-template-columns: 1fr; gap: 1.1rem;}
  .group-stats { flex-direction: column; gap: 1.2rem; width: 100%;}
  .filter-header { flex-direction: column; align-items: stretch;}
  .groups-container.grid-view { grid-template-columns: 1fr;}
  .groups-container.list-view .group-card { flex-direction: column; align-items: stretch;}
  .groups-container.list-view .group-content { padding: 1.7rem 0 0;}
  .groups-container.list-view .group-meta { flex-direction: column; gap: 1.1rem;}
  .hero-actions { flex-direction: column; width: 100%;}
  .btn-hero { justify-content: center; width: 100%;}
  .empty-actions { flex-direction: column; align-items: center;}
  .btn-empty { width: 100%; max-width: 340px; justify-content: center;}
  .group-card { margin: 0 1.1rem;}
  .group-content { padding: 1.2rem 1.5rem;}
  .group-actions { flex-direction: column; gap: 0.95rem;}
  .btn-action { width: 100%;}
}
@media (max-width: 480px) {
  .hero-section { padding: 2.2rem 0;}
  .hero-title { font-size: 2rem;}
  .hero-subtitle { font-size: 1.05rem;}
  .empty-state, .error-state { padding: 2.2rem 1rem;}
}
  `]
})
export class GroupListComponent implements OnInit {
  groups: MatchGroup[] = [];
  filteredGroups: MatchGroup[] = [];
  searchTerm = '';
  filterType = 'all';
  viewMode: 'grid' | 'list' = 'grid';
  isLoading = false;
  isJoining = false;
  isLeaving = false;
  errorMessage = '';
  currentUserId: string | null = null;

  constructor(
    private matchGroupService: MatchGroupService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.currentUserId = this.authService.getCurrentUser()?.id || null;
    this.loadGroups();
  }

  scrollToGroups() {
    const element = document.querySelector('.filter-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  getTotalMembers(): number {
    return this.filteredGroups.reduce((total, group) => total + group.memberIds.length, 0);
  }

  setViewMode(mode: 'grid' | 'list') {
    this.viewMode = mode;
  }

  getGroupStatusClass(group: MatchGroup): string {
    if (group.memberIds.length >= 10) {
      return 'status-active';
    } else if (group.memberIds.length >= 5) {
      return 'status-growing';
    } else {
      return 'status-new';
    }
  }

  getGroupStatusIcon(group: MatchGroup): string {
    if (group.memberIds.length >= 10) {
      return 'bi bi-people-fill';
    } else if (group.memberIds.length >= 5) {
      return 'bi bi-graph-up-arrow';
    } else {
      return 'bi bi-star-fill';
    }
  }

  getGroupStatusText(group: MatchGroup): string {
    if (group.memberIds.length >= 10) {
      return 'Active';
    } else if (group.memberIds.length >= 5) {
      return 'Growing';
    } else {
      return 'New';
    }
  }

  isPriorityGroup(group: MatchGroup): boolean {
    // Mark as priority if it has many matches or was created recently
    const now = new Date();
    const createdDate = new Date(group.createdAt);
    const daysSinceCreated = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24);

    return group.matchIds.length >= 3 || daysSinceCreated <= 7;
  }

  isRecentlyActive(group: MatchGroup): boolean {
    // Consider a group recently active if it was created within the last 30 days
    const now = new Date();
    const createdDate = new Date(group.createdAt);
    const daysSinceCreated = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24);

    return daysSinceCreated <= 30;
  }

  getShortDescription(description: string): string {
    return description.length > 120 ? description.substring(0, 120) + '...' : description;
  }

  getEmptyStateTitle(): string {
    switch (this.filterType) {
      case 'my-groups':
        return 'You Haven\'t Joined Any Groups Yet';
      case 'created':
        return 'You Haven\'t Created Any Groups Yet';
      default:
        if (this.searchTerm) {
          return 'No Groups Match Your Search';
        }
        return 'No Groups Found';
    }
  }

  getEmptyStateSubtitle(): string {
    switch (this.filterType) {
      case 'my-groups':
        return 'Browse available groups and join one to connect with fellow football enthusiasts!';
      case 'created':
        return 'Start creating groups and build your own football community!';
      default:
        if (this.searchTerm) {
          return 'Try adjusting your search terms or create a new group.';
        }
        return 'Be the first to create a group and start building your football community!';
    }
  }

  resetFilters() {
    this.filterType = 'all';
    this.searchTerm = '';
    this.loadGroups();
  }

  loadGroups() {
    this.isLoading = true;
    this.errorMessage = '';
    let groupsObservable;

    switch (this.filterType) {
      case 'my-groups':
        groupsObservable = this.matchGroupService.getMyGroups();
        break;
      case 'created':
        groupsObservable = this.matchGroupService.getCreatedGroups();
        break;
      default:
        groupsObservable = this.matchGroupService.getAllGroups();
    }

    groupsObservable.subscribe({
      next: (groups) => {
        this.groups = groups;
        this.applyFilter();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading groups:', error);
        this.errorMessage = 'Error loading groups. Please try again.';
        this.isLoading = false;
      }
    });
  }

  onSearchChange() {
    if (this.searchTerm.trim()) {
      this.searchGroups();
    } else {
      this.applyFilter();
    }
  }

  searchGroups() {
    if (!this.searchTerm.trim()) {
      this.applyFilter();
      return;
    }

    this.isLoading = true;
    this.matchGroupService.searchGroups(this.searchTerm).subscribe({
      next: (groups) => {
        this.filteredGroups = groups;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error searching groups:', error);
        this.errorMessage = 'Error searching groups. Please try again.';
        this.isLoading = false;
      }
    });
  }

  applyFilter() {
    if (this.searchTerm.trim()) {
      return; // Don't apply filter if searching
    }

    this.filteredGroups = [...this.groups];
    }

  joinGroup(groupId: string) {
    this.isJoining = true;
    this.matchGroupService.joinGroup(groupId).subscribe({
      next: () => {
        this.isJoining = false;
        this.loadGroups(); // Refresh the list
      },
      error: (error) => {
        console.error('Error joining group:', error);
        this.errorMessage = 'Error joining group. Please try again.';
        this.isJoining = false;
      }
    });
  }

  leaveGroup(groupId: string) {
    if (confirm('Are you sure you want to leave this group?')) {
      this.isLeaving = true;
      this.matchGroupService.leaveGroup(groupId).subscribe({
        next: () => {
          this.isLeaving = false;
          this.loadGroups(); // Refresh the list
        },
        error: (error) => {
          console.error('Error leaving group:', error);
          this.errorMessage = 'Error leaving group. Please try again.';
          this.isLeaving = false;
        }
      });
    }
  }

  isUserMember(group: MatchGroup): boolean {
    return this.currentUserId ? group.memberIds.includes(this.currentUserId) : false;
  }

  isUserCreator(group: MatchGroup): boolean {
    return this.currentUserId === group.creatorId;
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}

