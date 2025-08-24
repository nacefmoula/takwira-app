import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ErrorHandlerService } from '../../../services/error-handler.service';
import { LoginRequest } from '../../../models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <!-- Background Elements -->
      <div class="auth-background">
        <div class="football-pattern"></div>
        <div class="gradient-overlay"></div>
      </div>

      <!-- Main Content -->
      <div class="auth-content">
        <!-- Logo Section -->
        <div class="logo-section">
          <div class="logo-container">
            <i class="bi bi-dribbble football-icon"></i>
            <h1 class="app-title">Takwira</h1>
          </div>
          <p class="app-subtitle">Connect, Play, Score</p>
        </div>

        <!-- Login Form -->
        <div class="auth-form-container">
          <div class="auth-form-header">
            <h2><i class="bi bi-person-check"></i> Welcome Back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
            <!-- Username Field -->
            <div class="form-group">
              <label for="username" class="form-label">
                <i class="bi bi-person"></i> Username
              </label>
              <input
                type="text"
                id="username"
                formControlName="username"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('username')"
                placeholder="Enter your username"
                autocomplete="username"
              >
              <div *ngIf="isFieldInvalid('username')" class="invalid-feedback">
                <i class="bi bi-exclamation-circle"></i>
                <span *ngIf="loginForm.get('username')?.errors?.['required']">Username is required</span>
              </div>
            </div>

            <!-- Password Field -->
            <div class="form-group">
              <label for="password" class="form-label">
                <i class="bi bi-lock"></i> Password
              </label>
              <div class="password-input-container">
                <input
                  [type]="showPassword ? 'text' : 'password'"
                  id="password"
                  formControlName="password"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('password')"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                >
                <button
                  type="button"
                  class="password-toggle"
                  (click)="togglePassword()"
                  [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'"
                >
                  <i [class]="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                </button>
              </div>
              <div *ngIf="isFieldInvalid('password')" class="invalid-feedback">
                <i class="bi bi-exclamation-circle"></i>
                <span *ngIf="loginForm.get('password')?.errors?.['required']">Password is required</span>
              </div>
            </div>

            <!-- Remember Me -->
            <div class="form-options">
              <label class="checkbox-container">
                <input type="checkbox" formControlName="rememberMe">
                <span class="checkmark"></span>
                <span class="checkbox-label">Remember me</span>
              </label>
              <a href="#" class="forgot-password">
                <i class="bi bi-question-circle"></i> Forgot password?
              </a>
            </div>

            <!-- Error Alert -->
            <div *ngIf="errorMessage" class="alert alert-error">
              <i class="bi bi-exclamation-triangle"></i>
              <span>{{ errorMessage }}</span>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              class="btn btn-primary btn-lg w-100"
              [disabled]="loginForm.invalid || isLoading"
            >
              <i *ngIf="!isLoading" class="bi bi-box-arrow-in-right"></i>
              <div *ngIf="isLoading" class="spinner"></div>
              {{ isLoading ? 'Signing In...' : 'Sign In' }}
            </button>

            <!-- Social Login -->
            <div class="social-login">
              <div class="social-divider">
                <span>or continue with</span>
              </div>
              <div class="social-buttons">
                <button type="button" class="btn btn-social">
                  <i class="bi bi-google"></i>
                  Google
                </button>
                <button type="button" class="btn btn-social">
                  <i class="bi bi-facebook"></i>
                  Facebook
                </button>
              </div>
            </div>

            <!-- Sign Up Link -->
            <div class="auth-footer">
              <p>Don't have an account?
                <a [routerLink]="['/register']" class="auth-link">
                  <i class="bi bi-person-plus"></i> Sign up
                </a>
              </p>
            </div>
          </form>
        </div>
      </div>

      <!-- Features Section -->
      <div class="features-section">
        <div class="feature-item">
          <div class="feature-icon">
            <i class="bi bi-people"></i>
          </div>
          <h4>Find Players</h4>
          <p>Connect with local football enthusiasts and build your team</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon">
            <i class="bi bi-geo-alt"></i>
          </div>
          <h4>Book Fields</h4>
          <p>Discover and reserve football fields in your area</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon">
            <i class="bi bi-trophy"></i>
          </div>
          <h4>Track Progress</h4>
          <p>Monitor your performance and celebrate achievements</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
   .auth-container {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
  position: relative;
  background: radial-gradient(ellipse 110% 90% at 70% 20%, #0e1120 80%, #0ff2 100%);
  overflow: hidden;
  font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
}

/* --- BACKGROUNDS --- */
.auth-background {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}
.football-pattern {
  position: absolute;
  inset: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="900" height="700"><g><circle cx="70" cy="70" r="2.5" fill="rgba(255,255,255,0.12)"/><circle cx="430" cy="220" r="1.5" fill="rgba(255,255,255,0.09)"/><circle cx="800" cy="480" r="3" fill="rgba(255,255,255,0.08)"/></g></svg>');
  background-size: 400px 400px;
  opacity: 0.33;
  animation: float 28s ease-in-out infinite;
  pointer-events: none;
}
.gradient-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, #0ff3 10%, #13f28733 100%);
  z-index: 1;
  pointer-events: none;
}
@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg);}
  50% { transform: translateY(-18px) rotate(2deg);}
}

/* --- AUTH CONTENT PANEL --- */
.auth-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 3.2rem 2rem 3.2rem 2rem;
  min-height: 100vh;
  background: rgba(22,28,54,0.96);
  backdrop-filter: blur(18px) saturate(1.12);
  box-shadow: 0 0 32px #0ff3, 0 0 0 6px #13f28733;
}

.logo-section {
  text-align: center;
  margin-bottom: 2.8rem;
}
.logo-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.2rem;
  margin-bottom: 0.6rem;
}
.football-icon {
  font-size: 3.5rem;
  color: #13f287;
  animation: pulse 2.5s infinite;
  filter: drop-shadow(0 0 8px #0ff4);
}
.app-title {
  font-family: 'Poppins', sans-serif;
  font-size: 2.9rem;
  font-weight: 900;
  letter-spacing: -0.01em;
  background: linear-gradient(90deg, #fff 40%, #0ff 90%, #13f287 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  text-shadow: 0 0 18px #0ff7;
}
.app-subtitle {
  color: #0ff;
  font-size: 1.19rem;
  font-weight: 700;
  margin: 0 0 0.9rem 0;
  letter-spacing: 0.01em;
  text-shadow: 0 0 6px #13f28766;
}

/* --- FORM PANEL --- */
.auth-form-container {
  max-width: 400px;
  margin: 0 auto;
  width: 100%;
  background: linear-gradient(120deg, #181e3a 0%, #0ff2 100%);
  border-radius: 28px;
  box-shadow: 0 10px 40px #0ff4, 0 0 0 5px #13f28722;
  padding: 2.6rem 2.1rem 2.1rem 2.1rem;
  position: relative;
  z-index: 10;
}
.auth-form-header {
  text-align: center;
  margin-bottom: 2.2rem;
}
.auth-form-header h2 {
  color: #0ff;
  font-size: 1.7rem;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  font-weight: 900;
  text-shadow: 0 0 6px #13f28799;
}
.auth-form-header p {
  color: #13f287;
  margin: 0;
  font-weight: 700;
  opacity: 0.76;
}
.form-group {
  margin-bottom: 1.7rem;
}
.form-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 800;
  color: #0ff;
  margin-bottom: 0.5rem;
  font-size: 1.07rem;
  letter-spacing: 0.01em;
}
.password-input-container { position: relative; }
.password-toggle {
  position: absolute;
  right: 14px; top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #0ff;
  cursor: pointer;
  padding: 5px;
  border-radius: 6px;
  transition: all 0.18s;
  font-size: 1.13rem;
}
.password-toggle:hover {
  color: #13f287;
  background: #13f28722;
}
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.2rem;
}
.checkbox-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  position: relative;
  font-size: 1em;
}
.checkbox-container input[type="checkbox"] {
  opacity: 0;
  position: absolute;
}
.checkmark {
  width: 19px;
  height: 19px;
  border: 2.5px solid #0ff2;
  border-radius: 4px;
  background: #181e3a;
  position: relative;
  transition: all 0.2s;
}
.checkbox-container input[type="checkbox"]:checked + .checkmark {
  background: #13f287;
  border-color: #13f287;
  box-shadow: 0 0 8px #13f28799;
}
.checkbox-container input[type="checkbox"]:checked + .checkmark::after {
  content: '✓';
  position: absolute;
  color: #fff;
  font-size: 13px;
  font-weight: 900;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
}
.checkbox-label {
  font-size: 0.95rem;
  color: #0ff;
  opacity: 0.85;
  font-weight: 700;
}
.forgot-password {
  color: #13f287;
  font-size: 0.95rem;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.22rem;
  transition: all 0.18s;
  font-weight: 800;
}
.forgot-password:hover { color: #0ff; text-decoration: underline; }

.alert {
  padding: 1.1rem;
  border-radius: 14px;
  margin-bottom: 1.4rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-weight: 900;
}
.alert-error {
  background: linear-gradient(90deg, #ff2d6618, #181e3a);
  border: 2.5px solid #ff2d66;
  color: #ff2d66;
  box-shadow: 0 0 10px #ff2d6688;
}
.spinner {
  width: 17px;
  height: 17px;
  border: 2.5px solid transparent;
  border-top: 2.5px solid #13f287;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg);} }

/* --- SOCIAL LOGIN --- */
.social-login {
  margin: 2rem 0;
}
.social-divider {
  text-align: center;
  position: relative;
  margin-bottom: 1.2rem;
}
.social-divider::before {
  content: '';
  position: absolute;
  top: 50%; left: 0; right: 0;
  height: 1.5px;
  background: #0ff4;
  z-index: 0;
}
.social-divider span {
  background: #181e3a;
  color: #13f287;
  padding: 0 1.1rem;
  font-size: 1.02rem;
  position: relative;
  z-index: 1;
  border-radius: 12px;
  font-weight: 800;
}
.social-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.1rem;
}
.btn-social {
  background: #10162a;
  border: 2.5px solid #0ff3;
  color: #0ff;
  padding: 0.85rem;
  font-size: 1rem;
  font-weight: 800;
  border-radius: 13px;
  box-shadow: 0 0 9px #0ff2;
  transition: all 0.16s;
}
.btn-social:hover {
  background: #13f287;
  border-color: #13f287;
  color: #181e3a;
  transform: translateY(-3px) scale(1.03);
}

/* --- FOOTER --- */
.auth-footer {
  text-align: center;
  margin-top: 2.2rem;
}
.auth-footer p {
  color: #13f287;
  opacity: 0.7;
  margin: 0;
  font-weight: 700;
}
.auth-link {
  color: #0ff;
  font-weight: 900;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  transition: color 0.18s;
}
.auth-link:hover { color: #13f287; text-decoration: underline; }

/* --- FEATURES PANEL --- */
.features-section {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 4.2rem 2.2rem;
  min-height: 100vh;
  background: linear-gradient(135deg, #181e3a 70%, #0ff2 100%);
  box-shadow: 0 0 32px #0ff3;
}
.feature-item {
  text-align: center;
  margin-bottom: 3.2rem;
  max-width: 330px;
  background: #0ff2;
  border-radius: 18px;
  box-shadow: 0 0 20px #0ff3;
  padding: 2.2rem 1.3rem 1.6rem 1.3rem;
  border-left: 5px solid #13f287;
  color: #181e3a;
}
.feature-icon {
  width: 88px; height: 88px;
  border-radius: 50%;
  background: linear-gradient(135deg, #13f287 0%, #0ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.3rem;
  font-size: 2.7rem;
  color: #fff;
  box-shadow: 0 0 22px #0ff6;
}
.feature-item h4 {
  color: #0ff;
  margin-bottom: 0.95rem;
  font-size: 1.3rem;
  font-weight: 900;
  letter-spacing: 0.01em;
}
.feature-item p {
  color: #181e3a;
  line-height: 1.7;
  margin: 0;
  font-weight: 700;
  opacity: 0.89;
}

/* --- RESPONSIVE DESIGN --- */
@media (max-width: 1100px) {
  .features-section { padding: 2rem 1.3rem; }
  .feature-item { margin-bottom: 2.2rem;}
  .feature-icon { width: 60px; height: 60px; font-size: 1.7rem;}
  .app-title { font-size: 2.3rem;}
  .auth-content { padding: 2.1rem;}
}
@media (max-width: 900px) {
  .auth-container { grid-template-columns: 1fr; grid-template-rows: 1fr auto;}
  .features-section { min-height: 0; padding: 1.7rem 1rem;}
}
@media (max-width: 700px) {
  .auth-content { padding: 1.2rem;}
  .features-section { padding: 1.1rem 0.6rem;}
  .feature-item { margin-bottom: 1.1rem;}
  .feature-icon { width: 40px; height: 40px; font-size: 1.2rem;}
  .app-title { font-size: 1.4rem;}
  .social-buttons { grid-template-columns: 1fr;}
}
  `]
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  showPassword = false;
  errorMessage = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private errorHandler: ErrorHandlerService
  ) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
      rememberMe: [false]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const credentials: LoginRequest = {
        username: this.loginForm.value.username,
        password: this.loginForm.value.password
      };

      this.authService.login(credentials).subscribe({
        next: (response) => {
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          // Use the error handler for standardized error processing
          const apiError = this.errorHandler.handleHttpError(error, 'Authentication');
          this.errorMessage = apiError.userMessage || 'Invalid username or password. Please try again.';
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    } else {
      Object.keys(this.loginForm.controls).forEach(key => {
        this.loginForm.get(key)?.markAsTouched();
      });
    }
  }
}

