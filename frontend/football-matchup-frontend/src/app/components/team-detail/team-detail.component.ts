import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TeamService, Team, TeamMember, MemberRole, MemberStatus, UpdateTeamRequest } from '../../services/team.service';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="team-detail-container" *ngIf="team">
      <!-- Team Header -->
      <div class="team-header" [style.background-color]="teamService.getTeamColor(team)">
        <div class="team-header-content">
          <div class="team-logo">
            <img *ngIf="team.logo" [src]="team.logo" [alt]="team.name">
            <i *ngIf="!team.logo" class="bi bi-shield"></i>
          </div>

          <div class="team-info">
            <h1>{{ team.name }}</h1>
            <p *ngIf="team.description">{{ team.description }}</p>
            <div class="team-meta">
              <span class="meta-item">
                <i class="bi bi-people"></i>
                {{ team.memberCount }} members
              </span>
              <span class="meta-item" *ngIf="team.location">
                <i class="bi bi-geo-alt"></i>
                {{ team.location }}
              </span>
              <span class="meta-item">
                <i class="bi bi-trophy"></i>
                {{ team.statistics?.wins || 0 }} wins
              </span>
            </div>
          </div>

          <div class="team-actions">
            <button
              *ngIf="teamService.canUserManageTeam(team)"
              (click)="showEditTeam = true"
              class="btn btn-outline-white">
              <i class="bi bi-gear"></i>
              Settings
            </button>

            <button
              *ngIf="teamService.isUserTeamMember(team) && !teamService.canUserManageTeam(team)"
              (click)="leaveTeam()"
              class="btn btn-outline-white">
              <i class="bi bi-box-arrow-right"></i>
              Leave Team
            </button>

            <button
              *ngIf="!teamService.isUserTeamMember(team)"
              (click)="joinTeam()"
              class="btn btn-outline-white">
              <i class="bi bi-plus"></i>
              Join Team
            </button>
          </div>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="tabs">
        <button
          *ngFor="let tab of tabs"
          (click)="activeTab = tab.id"
          [class.active]="activeTab === tab.id"
          class="tab">
          <i [class]="tab.icon"></i>
          {{ tab.label }}
        </button>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-container">
        <div class="spinner"></div>
        <span>Loading...</span>
      </div>

      <!-- Members Tab -->
      <div *ngIf="activeTab === 'members' && !loading" class="tab-content">
        <div class="section-header">
          <h2>Team Members</h2>
          <button
            *ngIf="teamService.canUserAddMembers(team)"
            (click)="showAddMember = true"
            class="btn btn-primary">
            <i class="bi bi-person-plus"></i>
            Add Member
          </button>
        </div>

        <div class="members-grid">
          <div *ngFor="let member of team.members" class="member-card">
            <div class="member-info">
              <div class="member-avatar">
                <i class="bi bi-person"></i>
              </div>
              <div class="member-details">
                <h3>{{ member.username }}</h3>
                <p class="member-role">{{ teamService.getRoleDisplayName(member.role) }}</p>
                <p *ngIf="member.position" class="member-position">{{ member.position }}</p>
                <span class="member-status" [class]="'status-' + member.status.toLowerCase()">
                  {{ teamService.getStatusDisplayName(member.status) }}
                </span>
              </div>
            </div>

            <div class="member-stats" *ngIf="member.playerStats">
              <div class="stat">
                <span class="stat-value">{{ member.playerStats.matchesPlayed }}</span>
                <span class="stat-label">Matches</span>
              </div>
              <div class="stat">
                <span class="stat-value">{{ member.playerStats.goals }}</span>
                <span class="stat-label">Goals</span>
              </div>
              <div class="stat">
                <span class="stat-value">{{ member.playerStats.assists }}</span>
                <span class="stat-label">Assists</span>
              </div>
            </div>

            <div class="member-actions" *ngIf="teamService.canUserRemoveMember(team, member)">
              <button
                (click)="removeMember(member.userId)"
                class="btn btn-sm btn-outline-danger">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Statistics Tab -->
      <div *ngIf="activeTab === 'statistics' && !loading" class="tab-content">
        <div class="section-header">
          <h2>Team Statistics</h2>
        </div>

        <div class="stats-grid" *ngIf="team.statistics">
          <div class="stat-card">
            <div class="stat-icon">
              <i class="bi bi-graph-up"></i>
            </div>
            <div class="stat-content">
              <h3>{{ team.statistics.totalMatches }}</h3>
              <p>Total Matches</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon win">
              <i class="bi bi-trophy"></i>
            </div>
            <div class="stat-content">
              <h3>{{ team.statistics.wins }}</h3>
              <p>Wins</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon draw">
              <i class="bi bi-dash-circle"></i>
            </div>
            <div class="stat-content">
              <h3>{{ team.statistics.draws }}</h3>
              <p>Draws</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon loss">
              <i class="bi bi-x-circle"></i>
            </div>
            <div class="stat-content">
              <h3>{{ team.statistics.losses }}</h3>
              <p>Losses</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <i class="bi bi-bullseye"></i>
            </div>
            <div class="stat-content">
              <h3>{{ team.statistics.goalsFor }}</h3>
              <p>Goals For</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <i class="bi bi-shield-check"></i>
            </div>
            <div class="stat-content">
              <h3>{{ team.statistics.goalsAgainst }}</h3>
              <p>Goals Against</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <i class="bi bi-shield"></i>
            </div>
            <div class="stat-content">
              <h3>{{ team.statistics.cleanSheets }}</h3>
              <p>Clean Sheets</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <i class="bi bi-percent"></i>
            </div>
            <div class="stat-content">
              <h3>{{ getWinPercentage() }}%</h3>
              <p>Win Rate</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Edit Team Modal -->
      <div *ngIf="showEditTeam" class="modal-overlay" (click)="showEditTeam = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Team Settings</h2>
            <button (click)="showEditTeam = false" class="close-btn">
              <i class="bi bi-x"></i>
            </button>
          </div>

          <div class="modal-body">
            <form (ngSubmit)="updateTeam()" #editForm="ngForm">
              <div class="form-group">
                <label for="editTeamName">Team Name</label>
                <input
                  type="text"
                  id="editTeamName"
                  [(ngModel)]="editTeamData.name"
                  name="editTeamName"
                  maxlength="50"
                  class="form-control">
              </div>

              <div class="form-group">
                <label for="editTeamDescription">Description</label>
                <textarea
                  id="editTeamDescription"
                  [(ngModel)]="editTeamData.description"
                  name="editTeamDescription"
                  maxlength="500"
                  rows="3"
                  class="form-control"></textarea>
              </div>

              <div class="form-group">
                <label for="editTeamLocation">Location</label>
                <input
                  type="text"
                  id="editTeamLocation"
                  [(ngModel)]="editTeamData.location"
                  name="editTeamLocation"
                  class="form-control">
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="editPrimaryColor">Primary Color</label>
                  <input
                    type="color"
                    id="editPrimaryColor"
                    [(ngModel)]="editTeamData.primaryColor"
                    name="editPrimaryColor"
                    class="form-control color-input">
                </div>

                <div class="form-group">
                  <label for="editSecondaryColor">Secondary Color</label>
                  <input
                    type="color"
                    id="editSecondaryColor"
                    [(ngModel)]="editTeamData.secondaryColor"
                    name="editSecondaryColor"
                    class="form-control color-input">
                </div>
              </div>

              <div class="form-group">
                <label class="checkbox-label">
                  <input
                    type="checkbox"
                    [(ngModel)]="editTeamData.allowJoinRequests"
                    name="allowJoinRequests">
                  Allow join requests
                </label>
              </div>

              <div class="form-group">
                <label class="checkbox-label">
                  <input
                    type="checkbox"
                    [(ngModel)]="editTeamData.requireApprovalForJoining"
                    name="requireApprovalForJoining">
                  Require approval for joining
                </label>
              </div>

              <div class="form-actions">
                <button type="button" (click)="showEditTeam = false" class="btn btn-secondary">
                  Cancel
                </button>
                <button
                  type="submit"
                  [disabled]="updating"
                  class="btn btn-primary">
                  <span *ngIf="updating" class="spinner-sm"></span>
                  {{ updating ? 'Updating...' : 'Update Team' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Error/Success Messages -->
      <div *ngIf="errorMessage" class="alert alert-error">
        <i class="bi bi-exclamation-triangle"></i>
        {{ errorMessage }}
        <button (click)="errorMessage = ''" class="close-btn">
          <i class="bi bi-x"></i>
        </button>
      </div>

      <div *ngIf="successMessage" class="alert alert-success">
        <i class="bi bi-check-circle"></i>
        {{ successMessage }}
        <button (click)="successMessage = ''" class="close-btn">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </div>

    <!-- Team not found -->
    <div *ngIf="!team && !loading" class="not-found">
      <i class="bi bi-exclamation-triangle"></i>
      <h2>Team Not Found</h2>
      <p>The team you're looking for doesn't exist or you don't have access to it.</p>
      <button (click)="router.navigate(['/teams'])" class="btn btn-primary">
        Back to Teams
      </button>
    </div>
  `,
  styles: [`
    .team-detail-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .team-header {
      background: var(--primary-green);
      color: white;
      padding: 2rem;
    }

    .team-header-content {
      display: flex;
      align-items: flex-start;
      gap: 2rem;
    }

    .team-logo {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      flex-shrink: 0;
    }

    .team-logo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .team-logo i {
      font-size: 2rem;
    }

    .team-info {
      flex: 1;
    }

    .team-info h1 {
      margin: 0 0 0.5rem 0;
      font-size: 2rem;
      font-weight: 700;
    }

    .team-info p {
      margin: 0 0 1rem 0;
      opacity: 0.9;
      line-height: 1.5;
    }

    .team-meta {
      display: flex;
      gap: 2rem;
      flex-wrap: wrap;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      opacity: 0.9;
    }

    .team-actions {
      display: flex;
      gap: 1rem;
      flex-shrink: 0;
    }

    .btn-outline-white {
      background: transparent;
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.5);
    }

    .btn-outline-white:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .tabs {
      display: flex;
      background: var(--white);
      border-bottom: 1px solid var(--gray-200);
    }

    .tab {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 1rem 2rem;
      background: none;
      border: none;
      color: var(--gray-600);
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .tab:hover {
      background: var(--gray-50);
      color: var(--gray-800);
    }

    .tab.active {
      background: var(--primary-green);
      color: white;
    }

    .tab-content {
      padding: 2rem;
      background: var(--white);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .section-header h2 {
      margin: 0;
      color: var(--gray-800);
    }

    .members-grid {
      display: grid;
      gap: 1rem;
    }

    .member-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      background: var(--gray-50);
      border-radius: var(--border-radius-lg);
      border: 1px solid var(--gray-200);
    }

    .member-info {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex: 1;
    }

    .member-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--gray-300);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--gray-600);
    }

    .member-details h3 {
      margin: 0 0 0.25rem 0;
      font-size: 1rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .member-role,
    .member-position {
      margin: 0 0 0.25rem 0;
      font-size: 0.875rem;
      color: var(--gray-600);
    }

    .member-status {
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .status-active {
      background: var(--green-100);
      color: var(--green-700);
    }

    .status-inactive {
      background: var(--gray-100);
      color: var(--gray-700);
    }

    .status-pending {
      background: var(--yellow-100);
      color: var(--yellow-700);
    }

    .member-stats {
      display: flex;
      gap: 1rem;
    }

    .stat {
      text-align: center;
    }

    .stat-value {
      display: block;
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .stat-label {
      font-size: 0.75rem;
      color: var(--gray-600);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      background: var(--white);
      border: 1px solid var(--gray-200);
      border-radius: var(--border-radius-lg);
      box-shadow: var(--shadow-sm);
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--gray-100);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--gray-600);
      font-size: 1.25rem;
    }

    .stat-icon.win {
      background: var(--green-100);
      color: var(--green-600);
    }

    .stat-icon.draw {
      background: var(--yellow-100);
      color: var(--yellow-600);
    }

    .stat-icon.loss {
      background: var(--red-100);
      color: var(--red-600);
    }

    .stat-content h3 {
      margin: 0 0 0.25rem 0;
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--gray-800);
    }

    .stat-content p {
      margin: 0;
      font-size: 0.875rem;
      color: var(--gray-600);
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 3rem;
      color: var(--gray-600);
    }

    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid var(--gray-200);
      border-top: 3px solid var(--primary-green);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .not-found {
      text-align: center;
      padding: 3rem;
      color: var(--gray-600);
    }

    .not-found i {
      font-size: 3rem;
      color: var(--gray-400);
      margin-bottom: 1rem;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      max-width: 600px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid var(--gray-200);
    }

    .modal-header h2 {
      margin: 0;
      color: var(--gray-800);
    }

    .close-btn {
      background: none;
      border: none;
      color: var(--gray-500);
      cursor: pointer;
      padding: 0.25rem;
      border-radius: var(--border-radius-sm);
    }

    .close-btn:hover {
      background: var(--gray-100);
    }

    .modal-body {
      padding: 1.5rem;
    }

    .form-group {
      margin-bottom: 1rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: var(--gray-700);
    }

    .checkbox-label {
      display: flex !important;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0;
      cursor: pointer;
    }

    .form-control {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid var(--gray-300);
      border-radius: var(--border-radius-md);
      font-size: 1rem;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-green);
      box-shadow: 0 0 0 3px rgba(40, 167, 69, 0.1);
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .color-input {
      height: 45px;
      padding: 0.25rem;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--gray-200);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: var(--border-radius-md);
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-decoration: none;
    }

    .btn-primary {
      background: var(--primary-green);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--primary-green-dark);
    }

    .btn-secondary {
      background: var(--gray-200);
      color: var(--gray-700);
    }

    .btn-secondary:hover {
      background: var(--gray-300);
    }

    .btn-outline-danger {
      background: transparent;
      color: var(--red-600);
      border: 1px solid var(--red-600);
    }

    .btn-outline-danger:hover {
      background: var(--red-600);
      color: white;
    }

    .btn-sm {
      padding: 0.5rem 1rem;
      font-size: 0.75rem;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .spinner-sm {
      width: 16px;
      height: 16px;
      border: 2px solid transparent;
      border-top: 2px solid currentColor;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    .alert {
      position: fixed;
      top: 2rem;
      right: 2rem;
      max-width: 400px;
      padding: 1rem;
      border-radius: var(--border-radius-md);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      z-index: 1001;
      box-shadow: var(--shadow-lg);
    }

    .alert-error {
      background: var(--red-50);
      color: var(--red-700);
      border: 1px solid var(--red-200);
    }

    .alert-success {
      background: var(--green-50);
      color: var(--green-700);
      border: 1px solid var(--green-200);
    }

    @media (max-width: 768px) {
      .team-header {
        padding: 1rem;
      }

      .team-header-content {
        flex-direction: column;
        gap: 1rem;
      }

      .team-actions {
        align-self: stretch;
      }

      .team-actions .btn {
        flex: 1;
      }

      .tab-content {
        padding: 1rem;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .member-card {
        flex-direction: column;
        align-items: flex-start;
      }

      .member-stats {
        align-self: stretch;
        justify-content: space-around;
      }

      .form-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class TeamDetailComponent implements OnInit, OnDestroy {
  team: Team | null = null;
  loading = false;
  updating = false;
  activeTab = 'members';

  // Modals
  showEditTeam = false;
  showAddMember = false;

  // Edit team data
  editTeamData: UpdateTeamRequest = {};

  // Messages
  errorMessage = '';
  successMessage = '';

  // Tabs
  tabs = [
    { id: 'members', label: 'Members', icon: 'bi bi-people' },
    { id: 'statistics', label: 'Statistics', icon: 'bi bi-graph-up' }
  ];

  private destroy$ = new Subject<void>();

  constructor(
    public teamService: TeamService,
    private route: ActivatedRoute,
    public router: Router
  ) {}

  ngOnInit() {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const teamId = params['id'];
      if (teamId) {
        this.loadTeam(teamId);
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTeam(teamId: string) {
    this.loading = true;
    this.teamService.getTeam(teamId).subscribe({
      next: (team) => {
        this.team = team;
        this.initEditTeamData();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading team:', error);
        this.errorMessage = 'Failed to load team details';
        this.loading = false;
      }
    });
  }

  initEditTeamData() {
    if (this.team) {
      this.editTeamData = {
        name: this.team.name,
        description: this.team.description,
        location: this.team.location,
        primaryColor: this.team.primaryColor,
        secondaryColor: this.team.secondaryColor,
        allowJoinRequests: this.team.settings?.allowJoinRequests,
        requireApprovalForJoining: this.team.settings?.requireApprovalForJoining
      };
    }
  }

  updateTeam() {
    if (!this.team) return;

    this.updating = true;
    this.teamService.updateTeam(this.team.id, this.editTeamData).subscribe({
      next: (updatedTeam) => {
        this.team = updatedTeam;
        this.successMessage = 'Team updated successfully!';
        this.showEditTeam = false;
        this.updating = false;
      },
      error: (error) => {
        console.error('Error updating team:', error);
        this.errorMessage = error.error?.error || 'Failed to update team';
        this.updating = false;
      }
    });
  }

  joinTeam() {
    if (!this.team) return;

    const request = { teamId: this.team.id };
    this.teamService.joinTeam(this.team.id, request).subscribe({
      next: (response) => {
        this.successMessage = 'Successfully joined the team!';
        this.loadTeam(this.team!.id); // Reload to get updated member info
      },
      error: (error) => {
        console.error('Error joining team:', error);
        this.errorMessage = error.error?.error || 'Failed to join team';
      }
    });
  }

  leaveTeam() {
    if (!this.team) return;

    if (confirm('Are you sure you want to leave this team?')) {
      this.teamService.leaveTeam(this.team.id).subscribe({
        next: (response) => {
          this.successMessage = 'Successfully left the team!';
          this.router.navigate(['/teams']);
        },
        error: (error) => {
          console.error('Error leaving team:', error);
          this.errorMessage = error.error?.error || 'Failed to leave team';
        }
      });
    }
  }

  removeMember(userId: string) {
    if (!this.team) return;

    if (confirm('Are you sure you want to remove this member from the team?')) {
      this.teamService.removeMember(this.team.id, userId).subscribe({
        next: (updatedTeam) => {
          this.team = updatedTeam;
          this.successMessage = 'Member removed successfully!';
        },
        error: (error) => {
          console.error('Error removing member:', error);
          this.errorMessage = error.error?.error || 'Failed to remove member';
        }
      });
    }
  }

  getWinPercentage(): number {
    if (!this.team?.statistics || this.team.statistics.totalMatches === 0) {
      return 0;
    }
    return Math.round((this.team.statistics.wins / this.team.statistics.totalMatches) * 100);
  }
}
