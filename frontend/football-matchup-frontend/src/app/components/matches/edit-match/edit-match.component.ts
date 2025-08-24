import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MatchService } from '../../../services/match.service';
import { MatchGroupService } from '../../../services/match-group.service';
import { AuthService } from '../../../services/auth.service';
import { MatchRequest, Match } from '../../../models/match.model';
import { MatchGroup } from '../../../models/match.model';

@Component({
  selector: 'app-edit-match',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container mt-4">
      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
          <div class="card shadow">
            <div class="card-body p-4">
              <h3 class="card-title text-center mb-4">
                <i class="bi bi-pencil-square me-2"></i>Edit Match
              </h3>

              <div *ngIf="isLoading && !match" class="text-center py-4">
                <div class="spinner-border" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3">Loading match details...</p>
              </div>

              <form (ngSubmit)="onSubmit()" #editMatchForm="ngForm" *ngIf="match">
                <div class="mb-3">
                  <label for="title" class="form-label">Match Title *</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    class="form-control"
                    [(ngModel)]="matchData.title"
                    required
                    maxlength="100"
                    placeholder="e.g., Friday Evening Football"
                    #title="ngModel"
                  >
                  <div class="text-danger" *ngIf="title.invalid && title.touched">
                    Match title is required (max 100 characters)
                  </div>
                </div>

                <div class="mb-3">
                  <label for="description" class="form-label">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    class="form-control"
                    rows="3"
                    [(ngModel)]="matchData.description"
                    maxlength="500"
                    placeholder="Tell us more about this match..."
                  ></textarea>
                  <div class="form-text">{{ matchData.description?.length || 0 }}/500 characters</div>
                </div>

                <div class="mb-3">
                  <label for="location" class="form-label">Location *</label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    class="form-control"
                    [(ngModel)]="matchData.location"
                    required
                    maxlength="200"
                    placeholder="e.g., Central Park Football Field"
                    #location="ngModel"
                  >
                  <div class="text-danger" *ngIf="location.invalid && location.touched">
                    Location is required (max 200 characters)
                  </div>
                </div>

                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label for="matchDate" class="form-label">Date & Time *</label>
                    <input
                      type="datetime-local"
                      id="matchDate"
                      name="matchDate"
                      class="form-control"
                      [(ngModel)]="matchDateString"
                      required
                      [min]="minDateTime"
                      #matchDate="ngModel"
                    >
                    <div class="text-danger" *ngIf="matchDate.invalid && matchDate.touched">
                      Please select a future date and time
                    </div>
                  </div>

                  <div class="col-md-6 mb-3">
                    <label for="maxParticipants" class="form-label">Max Players *</label>
                    <select
                      id="maxParticipants"
                      name="maxParticipants"
                      class="form-select"
                      [(ngModel)]="matchData.maxParticipants"
                      required
                      #maxParticipants="ngModel"
                    >
                      <option value="">Select max players</option>
                      <option value="6">6 players (3v3)</option>
                      <option value="8">8 players (4v4)</option>
                      <option value="10">10 players (5v5)</option>
                      <option value="14">14 players (7v7)</option>
                      <option value="16">16 players (8v8)</option>
                      <option value="18">18 players (9v9)</option>
                      <option value="22">22 players (11v11)</option>
                    </select>
                    <div class="text-danger" *ngIf="maxParticipants.invalid && maxParticipants.touched">
                      Please select maximum number of players
                    </div>
                    <div class="form-text" *ngIf="match.currentParticipants > 0">
                      Current participants: {{ match.currentParticipants }}.
                      You cannot reduce max players below this number.
                    </div>
                  </div>
                </div>

                <div class="mb-3" *ngIf="groups.length > 0">
                  <label for="groupId" class="form-label">Associate with Group (Optional)</label>
                  <select
                    id="groupId"
                    name="groupId"
                    class="form-select"
                    [(ngModel)]="matchData.groupId"
                  >
                    <option value="">No group - Public match</option>
                    <option *ngFor="let group of groups" [value]="group.id">
                      {{ group.name }} - {{ group.location }}
                    </option>
                  </select>
                  <div class="form-text">Associating with a group will make this match visible to group members</div>
                </div>

                <div class="alert alert-danger" *ngIf="errorMessage">
                  {{ errorMessage }}
                </div>

                <div class="alert alert-success" *ngIf="successMessage">
                  {{ successMessage }}
                </div>

                <div class="d-grid gap-2">
                  <button
                    type="submit"
                    class="btn btn-primary btn-lg"
                    [disabled]="editMatchForm.invalid || isLoading || !canEditMatch()"
                  >
                    <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                    {{ isLoading ? 'Updating Match...' : 'Update Match' }}
                  </button>

                  <a [routerLink]="['/matches', matchId]" class="btn btn-outline-secondary">
                    Cancel
                  </a>
                </div>

                <div class="alert alert-warning mt-3" *ngIf="!canEditMatch()">
                  <i class="bi bi-exclamation-triangle me-2"></i>
                  You can only edit matches that you organized and that haven't started yet.
                </div>
              </form>

              <div *ngIf="error && !match" class="alert alert-danger">
                <h4>Error Loading Match</h4>
                <p>{{ error }}</p>
                <a routerLink="/matches" class="btn btn-outline-secondary">
                  Back to Matches
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      border: none;
      border-radius: 15px;
    }
    .form-control:focus, .form-select:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
    }
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
    }
    .btn-primary:hover {
      background: linear-gradient(135deg, #5a67d8 0%, #6c5ce7 100%);
    }
  `]
})
export class EditMatchComponent implements OnInit {
  matchId: string = '';
  match: Match | null = null;
  matchData: MatchRequest = {
    title: '',
    description: '',
    location: '',
    matchDate: new Date(),
    maxParticipants: 0,
    groupId: undefined
  };

  groups: MatchGroup[] = [];
  matchDateString = '';
  minDateTime = '';
  errorMessage = '';
  successMessage = '';
  error = '';
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private matchService: MatchService,
    private matchGroupService: MatchGroupService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    // Set minimum date to current date and time
    const now = new Date();
    this.minDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

    // Get match ID from route
    this.matchId = this.route.snapshot.paramMap.get('id') || '';

    if (this.matchId) {
      this.loadMatch();
      this.loadUserGroups();
    } else {
      this.error = 'No match ID provided';
    }
  }

  loadMatch() {
    this.isLoading = true;
    this.matchService.getMatchById(this.matchId).subscribe({
      next: (match) => {
        this.match = match;
        this.populateForm(match);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading match:', error);
        this.error = 'Failed to load match details: ' + (error.error?.message || 'Unknown error');
        this.isLoading = false;
      }
    });
  }

  populateForm(match: Match) {
    this.matchData = {
      title: match.title,
      description: match.description || '',
      location: match.location,
      matchDate: new Date(match.matchDate),
      maxParticipants: match.maxParticipants,
      groupId: match.groupId || undefined
    };

    // Format date for datetime-local input
    const matchDate = new Date(match.matchDate);
    this.matchDateString = new Date(matchDate.getTime() - matchDate.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 16);
  }

  loadUserGroups() {
    if (this.authService.isLoggedIn()) {
      this.matchGroupService.getMyGroups().subscribe({
        next: (groups) => {
          this.groups = groups;
        },
        error: (error) => {
          console.error('Error loading groups:', error);
        }
      });
    }
  }

  canEditMatch(): boolean {
    if (!this.match || !this.authService.isLoggedIn()) {
      return false;
    }

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || this.match.organizerId !== currentUser.id) {
      return false;
    }

    // Check if match hasn't started yet
    const matchDate = new Date(this.match.matchDate);
    const now = new Date();
    return matchDate > now;
  }

  onSubmit() {
    if (!this.canEditMatch()) {
      this.errorMessage = 'You are not authorized to edit this match or the match has already started.';
      return;
    }

    if (this.isValidForm()) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      // Convert date string to Date object
      this.matchData.matchDate = new Date(this.matchDateString);

      this.matchService.updateMatch(this.matchId, this.matchData).subscribe({
        next: (match) => {
          this.successMessage = 'Match updated successfully!';
          setTimeout(() => {
            this.router.navigate(['/matches', match.id]);
          }, 1500);
        },
        error: (error) => {
          console.error('Error updating match:', error);
          this.errorMessage = error.error?.message || 'Failed to update match. Please try again.';
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    }
  }

  private isValidForm(): boolean {
    const isValid = !!(
      this.matchData.title &&
      this.matchData.location &&
      this.matchDateString &&
      this.matchData.maxParticipants > 0
    );

    if (!isValid) {
      this.errorMessage = 'Please fill in all required fields.';
      return false;
    }

    // Check if date is in the future
    const selectedDate = new Date(this.matchDateString);
    const now = new Date();
    if (selectedDate <= now) {
      this.errorMessage = 'Match date must be in the future.';
      return false;
    }

    // Check if max participants is not less than current participants
    if (this.match && this.matchData.maxParticipants < this.match.currentParticipants) {
      this.errorMessage = `Maximum participants cannot be less than current participants (${this.match.currentParticipants}).`;
      return false;
    }

    return true;
  }
}

