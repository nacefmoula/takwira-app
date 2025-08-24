import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { AuthService } from './services/auth.service';
import { MessageService } from './services/message.service';
import { ModalService } from './services/modal.service';
import { ModalComponent, ModalConfig } from './components/shared/modal/modal.component';
import { NotificationBannerComponent } from './components/shared/notification-banner/notification-banner.component';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterModule, ModalComponent, NotificationBannerComponent],
  template: `
    <!-- FUTURISTIC NAVBAR -->
    <nav class="futuristic-navbar">
      <div class="navbar-blur"></div>
      <div class="navbar-container">
        <a class="navbar-brand" routerLink="/">
          <span class="brand-icon">
            <svg width="40" height="40" viewBox="0 0 40 40">
              <defs>
                <radialGradient id="navbrandg" cx="50%" cy="40%" r="80%">
                  <stop offset="0%" stop-color="#13f287"/>
                  <stop offset="100%" stop-color="#0d6efd"/>
                </radialGradient>
              </defs>
              <circle cx="20" cy="20" r="18" fill="url(#navbrandg)" />
              <circle cx="20" cy="20" r="8" fill="#fff" fill-opacity="0.86"/>
              <polygon points="20,10 28,20 20,30 12,20" fill="#0d6efd" opacity="0.95"/>
              <circle cx="20" cy="20" r="3.2" fill="#13f287"/>
            </svg>
          </span>
          <span class="brand-name">Takwira</span>
        </a>

        <button class="mobile-toggle" (click)="toggleMobileMenu()" aria-label="Open menu">
          <span [class]="mobileMenuOpen ? 'hamburger open' : 'hamburger'">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>

        <div class="navbar-menu" [class.mobile-open]="mobileMenuOpen" style="justify-content: flex-start;">
          <ul class="nav-links" style="margin-left: 0; padding-left: 0;">
            <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}" (click)="closeMobileMenu()">
              <i class="bi bi-house"></i> Home</a></li>
            <li><a routerLink="/matches" routerLinkActive="active" (click)="closeMobileMenu()">
              <i class="bi bi-calendar-event"></i> Matches</a></li>
            <li><a routerLink="/teams" routerLinkActive="active" (click)="closeMobileMenu()">
              <i class="bi bi-shield"></i> Teams</a></li>
            <li><a routerLink="/groups" routerLinkActive="active" (click)="closeMobileMenu()">
              <i class="bi bi-people"></i> Groups</a></li>
            <li><a routerLink="/quiz-bot" routerLinkActive="active" (click)="closeMobileMenu()">
              <i class="bi bi-robot"></i> Quiz Bot</a></li>
            <li><a routerLink="/results" routerLinkActive="active" (click)="closeMobileMenu()">
              <i class="bi bi-trophy"></i> Results</a></li>
            <li><a routerLink="/news" routerLinkActive="active" (click)="closeMobileMenu()">
              <i class="bi bi-newspaper"></i> News</a></li>
            <li *ngIf="authService.isLoggedIn()">
              <a routerLink="/messaging" routerLinkActive="active" (click)="closeMobileMenu()">
                <i class="bi bi-chat-dots"></i> Messages
                <span class="badge" *ngIf="unreadCount > 0">{{ unreadCount }}</span>
              </a>
            </li>
            <li *ngIf="authService.isLoggedIn()">
              <a routerLink="/dashboard" routerLinkActive="active" (click)="closeMobileMenu()">
                <i class="bi bi-speedometer2"></i> Dashboard
              </a>
            </li>
          </ul>
          <!-- Auth Section -->
          <div class="navbar-auth">
            <ng-container *ngIf="!authService.isLoggedIn()">
              <a class="futuristic-btn ghost" routerLink="/login" (click)="closeMobileMenu()">
                <i class="bi bi-box-arrow-in-right"></i> Sign In
              </a>
              <a class="futuristic-btn main" routerLink="/register" (click)="closeMobileMenu()">
                <i class="bi bi-person-plus"></i> Sign Up
              </a>
            </ng-container>
            <ng-container *ngIf="authService.isLoggedIn()">
              <div class="user-menu">
                <div class="user-info" (click)="toggleUserDropdown()" tabindex="0">
                  <span class="user-avatar">
                    <i class="bi bi-person-circle"></i>
                  </span>
                  <span class="user-name">{{ getCurrentUser()?.firstName || getCurrentUser()?.username || 'Player' }}</span>
                  <i class="bi bi-chevron-down dropdown-arrow" [class.rotated]="userDropdownOpen"></i>
                </div>
                <div class="user-dropdown" [class.open]="userDropdownOpen">
                  <a class="dropdown-item" routerLink="/profile" (click)="closeDropdowns()">
                    <i class="bi bi-person"></i> My Profile
                  </a>
                  <a class="dropdown-item" routerLink="/messaging" (click)="closeDropdowns()">
                    <i class="bi bi-chat-dots"></i> Messages
                    <span class="badge" *ngIf="unreadCount > 0">{{ unreadCount }}</span>
                  </a>
                  <a class="dropdown-item" routerLink="/dashboard" (click)="closeDropdowns()">
                    <i class="bi bi-speedometer2"></i> Dashboard
                  </a>
                  <div class="dropdown-divider"></div>
                  <a class="dropdown-item logout" href="#" (click)="logout()">
                    <i class="bi bi-box-arrow-right"></i> Sign Out
                  </a>
                </div>
              </div>
            </ng-container>
          </div>
        </div>
      </div>
    </nav>

    <main class="main-content">
      <router-outlet></router-outlet>
    </main>

    <app-notification-banner></app-notification-banner>
    <app-modal [isVisible]="modalVisible" [config]="modalConfig" (confirmed)="onModalConfirm()" (cancelled)="onModalCancel()"></app-modal>

    <!-- FUTURISTIC FOOTER -->
    <footer class="futuristic-footer">
      <div class="footer-blur"></div>
      <div class="footer-container">
        <div class="footer-brand">
          <span class="footer-logo">
            <svg width="32" height="32" viewBox="0 0 40 40">
              <defs>
                <radialGradient id="footerbrandg" cx="50%" cy="40%" r="80%">
                  <stop offset="0%" stop-color="#13f287"/>
                  <stop offset="100%" stop-color="#0d6efd"/>
                </radialGradient>
              </defs>
              <circle cx="20" cy="20" r="16" fill="url(#footerbrandg)" />
              <circle cx="20" cy="20" r="7" fill="#fff" fill-opacity="0.85"/>
              <polygon points="20,11 27,20 20,29 13,20" fill="#0d6efd" opacity="0.96"/>
              <circle cx="20" cy="20" r="2.7" fill="#13f287"/>
            </svg>
            Takwira
          </span>
          <div class="footer-slogan">Connect & Play Football Smarter</div>
        </div>
        <div class="footer-links">
          <div>
            <span class="footer-section-title">Navigation</span>
            <a routerLink="/">Home</a>
            <a routerLink="/matches">Matches</a>
            <a routerLink="/groups">Groups</a>
            <a routerLink="/dashboard">Dashboard</a>
          </div>
          <div>
            <span class="footer-section-title">Support</span>
            <a href="#">Help Center</a>
            <a href="#">Contact Us</a>
            <a href="#">Terms</a>
            <a href="#">Privacy</a>
          </div>
          <div>
            <span class="footer-section-title">Stay Connected</span>
            <div class="footer-social">
              <a href="#" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
              <a href="#" aria-label="X"><i class="bi bi-twitter"></i></a>
              <a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
              <a href="#" aria-label="LinkedIn"><i class="bi bi-linkedin"></i></a>
            </div>
            <form class="footer-newsletter" (submit)="$event.preventDefault()">
              <input type="email" placeholder="Get updates by email" class="newsletter-input" />
              <button class="newsletter-btn" aria-label="Subscribe"><i class="bi bi-arrow-right"></i></button>
            </form>
          </div>
        </div>
      </div>
      <div class="footer-bottom-bar">
        <span>&copy; 2025 Takwira. All rights reserved.</span>
        <span class="footer-bottom-links">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Support</a>
        </span>
      </div>
    </footer>
  `,
  styles: [`
    :host {
      --futuristic-blue: #0d6efd;
      --futuristic-green: #13f287;
      --futuristic-dark: #06122a;
      --futuristic-gray: #1e2c44;
      --futuristic-border: #233e6a;
      --futuristic-bg: linear-gradient(135deg, #0d6efd 0%, #13f287 100%);
      --futuristic-bg-dark: linear-gradient(120deg, #0f172a 70%, #13f28733 100%);
      --futuristic-shadow: 0 8px 40px #0d6efd28, 0 1px 8px #13f28719;
      --footer-shadow: 0 -8px 40px #13f28722, 0 -1px 16px #0d6efd11;
    }

    /* NAVBAR */
    .futuristic-navbar {
      position: sticky;
      top: 0;
      z-index: 1002;
      background: rgba(6,18,42,0.97);
      box-shadow: 0 0 32px #0d6efd22;
      border-bottom: 1.5px solid #0d6efd33;
      backdrop-filter: blur(14px);
      min-height: 63px;
      font-family: 'Inter', 'DM Sans', Arial, sans-serif;
    }
    .navbar-blur {
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse 60% 80% at 40% 20%, #0d6efd33 0%, transparent 80%);
      z-index: 0;
      pointer-events: none;
      filter: blur(8px);
    }
    .navbar-container {
      max-width: 1240px;
      margin: 0 auto;
      padding: 0 1.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 63px;
      position: relative;
      z-index: 1;
    }
    .navbar-brand {
      display: flex;
      align-items: center;
      gap: .8rem;
      text-decoration: none;
      color: #fff;
      font-weight: 800;
      font-size: 1.44rem;
      letter-spacing: -0.03em;
      cursor: pointer;
      user-select: none;
    }
    .brand-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 42px;
      height: 42px;
      background: linear-gradient(135deg, #0d6efd 40%, #13f287 100%);
      border-radius: 12px;
      box-shadow: 0 2px 16px #13f28733;
      margin-right: 2px;
    }
    .brand-name {
      color: #fff;
      font-weight: 900;
      font-family: inherit;
      letter-spacing: -0.04em;
      font-size: 1.33rem;
      text-shadow: 0 2px 16px #0d6efd33;
    }
    .mobile-toggle {
      display: none;
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px;
      border-radius: 6px;
      z-index: 1003;
      margin-left: 18px;
    }
    .hamburger {
      display: flex;
      flex-direction: column;
      gap: 3px;
      width: 26px;
      height: 20px;
      justify-content: center;
      align-items: center;
      transition: .3s;
    }
    .hamburger span {
      display: block;
      width: 23px;
      height: 2.6px;
      background: #13f287;
      border-radius: 2px;
      transition: .3s;
    }
    .hamburger.open span:nth-child(1) {
      transform: rotate(39deg) translate(4px, 6px);
    }
    .hamburger.open span:nth-child(2) {
      opacity: 0;
    }
    .hamburger.open span:nth-child(3) {
      transform: rotate(-39deg) translate(4px, -6px);
    }

    .navbar-menu {
      display: flex;
      align-items: center;
      gap: 2.5rem;
      z-index: 2;
      transition: .22s;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: .9rem;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .nav-links li {
      position: relative;
    }
    .nav-links a {
      display: flex;
      align-items: center;
      gap: .47rem;
      padding: .66rem 1.12rem;
      font-size: .99rem;
      color: #eaf6fb;
      font-weight: 600;
      text-decoration: none;
      border-radius: 10px;
      letter-spacing: 0.01em;
      transition: background .13s, color .13s;
      opacity: .96;
    }
    .nav-links a.active, .nav-links a:focus, .nav-links a:hover {
      color: #0ff;
      background: linear-gradient(90deg, #0d6efd20, #13f28718);
      box-shadow: 0 2px 10px #0d6efd25;
    }
    .nav-links i { font-size: 1.06rem; }
    .badge {
      background: #13f287;
      color: #0d6efd;
      font-size: 0.78rem;
      font-weight: 700;
      border-radius: 11px;
      padding: 0.09rem 0.59rem;
      margin-left: .37rem;
      min-width: 18px;
      height: 18px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .navbar-auth {
      display: flex;
      align-items: center;
      gap: 1.1rem;
      margin-left: 1.1rem;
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
    .futuristic-btn:hover {
      box-shadow: 0 3px 18px #0d6efd22, 0 1.5px 0 #0d6efd44;
      filter: brightness(1.09) drop-shadow(0 0 6px #0ff5);
      color: #0ff;
      transform: translateY(-1px) scale(1.025);
    }

    .user-menu { position: relative; }
    .user-info {
      display: flex; align-items: center; gap: .6rem;
      cursor: pointer; border-radius: 8px; padding: .3rem .83rem .3rem .4rem;
      background: linear-gradient(90deg, #13f28714, #0d6efd08);
      font-weight: 500;
      color: #13f287;
      user-select: none;
      transition: background .16s;
    }
    .user-info:hover { background: #0d6efd22; }
    .user-avatar {
      width: 33px; height: 33px; border-radius: 50%;
      background: linear-gradient(135deg, #0d6efd 40%, #13f287 100%);
      color: #fff; font-size: 1.33rem; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 10px #0d6efd33;
    }
    .user-name { font-weight: 700; color: #fff; font-size: .99rem; }
    .dropdown-arrow { font-size: .85rem; margin-left: 8px; transition: .22s; }
    .dropdown-arrow.rotated { transform: rotate(180deg); }
    .user-dropdown {
      position: absolute;
      top: calc(100% + 8px); right: 0;
      background: #20314d;
      border-radius: 14px;
      box-shadow: 0 4px 28px #0d6efd22;
      border: 1.5px solid #233e6a;
      min-width: 190px;
      opacity: 0;
      visibility: hidden;
      transform: translateY(-10px);
      transition: .22s;
      z-index: 1002;
    }
    .user-dropdown.open {
      opacity: 1; visibility: visible; transform: translateY(0);
    }
    .dropdown-item {
      display: flex; align-items: center; gap: .62rem;
      padding: .82rem 1.17rem;
      color: #eaf6fb;
      text-decoration: none;
      font-size: .97rem;
      font-weight: 500;
      border-radius: 12px;
      opacity: .91;
      transition: .15s;
    }
    .dropdown-item:hover {
      background: #0d6efd33;
      color: #0ff;
    }
    .dropdown-divider {
      height: 1.5px;
      background: #22335e;
      margin: .44rem 0;
      border-radius: 1px;
    }
    .dropdown-item.logout { color: #e14747; border-top: 1px solid #233e6a; }
    .dropdown-item.logout:hover { background: #e1474712; }

    /* Responsive Navbar */
    @media (max-width: 950px) {
      .navbar-menu { gap: 1.1rem; }
      .navbar-auth { margin-left: .5rem; }
    }
    @media (max-width: 700px) {
      .mobile-toggle { display: block; }
      .navbar-menu {
        position: fixed;
        top: 63px; left: 0; right: 0;
        background: #10203a;
        flex-direction: column;
        align-items: flex-start;
        gap: 0;
        padding: 1.25rem 1.5rem 2.5rem 1.5rem;
        box-shadow: 0 10px 32px #0d6efd35;
        border-bottom: 2px solid #13f28744;
        transform: translateY(-120%);
        opacity: 0; visibility: hidden;
        transition: .3s cubic-bezier(.38,1.27,.36,1.02);
        z-index: 1010;
      }
      .navbar-menu.mobile-open {
        transform: translateY(0);
        opacity: 1; visibility: visible;
      }
      .nav-links { flex-direction: column; gap: .4rem; width: 100%; }
      .nav-links a { padding: 1rem 0; width: 100%; border-radius: 0; }
      .navbar-auth { flex-direction: column; gap: 1.1rem; width: 100%; margin-left: 0; margin-top: 1.4rem; }
      .user-dropdown { position: static; box-shadow: none; border: none; border-radius: 0; margin-top: .5rem; opacity: 1; visibility: visible; transform: none; }
    }

    /* MAIN CONTENT */
    .main-content { min-height: calc(100vh - 63px - 250px); background: #0a1020; }

    /* FUTURISTIC FOOTER */
  .futuristic-footer {
  background: var(--futuristic-bg-dark);
  color: #eaf6fb;
  position: relative;
  box-shadow: var(--footer-shadow);
  overflow: hidden;
  font-family: 'Inter', 'DM Sans', Arial, sans-serif;
  margin-top: 0;
}
    .footer-blur {
      position: absolute;
      left: -10%; right: -10%; top: -70px; height: 280px;
      background: radial-gradient(ellipse 70% 90% at 60% 0%, #13f28777 0, transparent 100%);
      filter: blur(36px);
      z-index: 0;
      pointer-events: none;
    }
    .footer-container {
      max-width: 1240px;
      margin: 0 auto;
      padding: 3.3rem 1.5rem 2.2rem 1.5rem;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 2.7rem;
      position: relative;
      z-index: 1;
      flex-wrap: wrap;
    }
    .footer-brand {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: .6rem;
    }
    .footer-logo {
      font-size: 1.28rem;
      font-weight: 900;
      letter-spacing: -.02em;
      color: #fff;
      display: flex;
      align-items: center;
      gap: .6rem;
      margin-bottom: .55rem;
      text-shadow: 0 2px 12px #0ff7, 0 2px 8px #0d6efd55;
    }
    .footer-slogan {
      color: #13f287;
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 1.2rem;
    }
    .footer-links {
      display: flex;
      gap: 2.5rem;
      flex: 1 1 480px;
      justify-content: flex-end;
      flex-wrap: wrap;
    }
    .footer-section-title {
      color: #13f287;
      font-weight: 800;
      font-size: 1.05rem;
      margin-bottom: .65rem;
      display: block;
      letter-spacing: .03em;
    }
    .footer-links > div {
      display: flex;
      flex-direction: column;
      gap: .3rem;
      min-width: 160px;
      margin-bottom: 1.1rem;
    }
    .footer-links a {
      color: #eaf6fb;
      opacity: .8;
      text-decoration: none;
      font-size: 1rem;
      margin-bottom: .25rem;
      font-weight: 600;
      transition: .14s;
      border-radius: 6px;
      padding: .15rem .3rem;
    }
    .footer-links a:hover {
      color: #0ff;
      background: #13f28713;
      opacity: 1;
    }
    .footer-social {
      display: flex; gap: 1rem; margin: .4rem 0 .7rem 0;
    }
    .footer-social a {
      background: #0d6efd;
      color: #fff;
      border-radius: 50%;
      width: 34px; height: 34px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.16rem;
      transition: .17s;
    }
    .footer-social a:hover {
      background: #13f287;
      color: #0d6efd;
      filter: brightness(1.12);
      transform: scale(1.08) translateY(-2px);
    }
    .footer-newsletter {
      display: flex; margin-top: .8rem;
    }
    .newsletter-input {
      padding: .6rem .9rem;
      border-radius: 12px 0 0 12px;
      border: none;
      background: #1e2c44;
      color: #fff;
      font-size: .99rem;
      flex: 1;
      outline: none;
    }
    .newsletter-input::placeholder { color: #eaf6fb99; }
    .newsletter-btn {
      padding: .6rem 1.1rem;
      border-radius: 0 12px 12px 0;
      border: none;
      background: #13f287;
      color: #0d6efd;
      font-weight: 700;
      cursor: pointer;
      font-size: 1.18rem;
      transition: background .15s, color .15s;
    }
    .newsletter-btn:hover {
      background: #0d6efd;
      color: #13f287;
    }
    .footer-bottom-bar {
      background: #15223d;
      padding: 1.2rem 1.5rem;
      color: #eaf6fbcc;
      font-size: .98rem;
      font-weight: 500;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1.5px solid #22335e;
      position: relative;
      z-index: 2;
      flex-wrap: wrap;
    }
    .footer-bottom-links {
      display: flex;
      gap: 1.2rem;
    }
    .footer-bottom-links a {
      color: #0ff;
      text-decoration: none;
      margin-left: .4rem;
      transition: .14s;
      font-weight: 600;
    }
    .footer-bottom-links a:hover { color: #13f287; text-decoration: underline; }

    @media (max-width: 950px) {
      .footer-container { flex-direction: column; align-items: flex-start; gap: 2rem; }
      .footer-brand { margin-bottom: 1.2rem; }
      .footer-links { flex-wrap: wrap; gap: 1.2rem; justify-content: flex-start; }
    }
    @media (max-width: 660px) {
      .footer-links { flex-direction: column; gap: 2rem; }
      .footer-bottom-bar { flex-direction: column; gap: .5rem; text-align: center; }
    }
  `]
})
export class App implements OnInit, OnDestroy {
  title = 'Takwira';
  mobileMenuOpen = false;
  userDropdownOpen = false;
  modalVisible = false;
  modalConfig: ModalConfig = {
    title: '',
    message: '',
    type: 'info'
  };
  unreadCount = 0;

  private modalSubscription?: Subscription;
  private unreadCountSubscription?: Subscription;
  private authSubscription?: Subscription;

  constructor(
    public authService: AuthService,
    private modalService: ModalService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.modalSubscription = this.modalService.modal$.subscribe(modal => {
      if (modal) {
        this.modalVisible = modal.isVisible;
        this.modalConfig = modal.config;
      } else {
        this.modalVisible = false;
      }
    });

    // Subscribe to unread message count
    this.unreadCountSubscription = this.messageService.unreadCount$.subscribe(count => {
      this.unreadCount = count;
    });

    // Subscribe to authentication state changes
    this.authSubscription = this.authService.currentUser$.subscribe(user => {
      if (user) {
        // User is logged in, start message service
        this.messageService.startService();
      } else {
        // User logged out, stop message service and reset unread count
        this.messageService.stopService();
        this.unreadCount = 0;
      }
    });

    // Start message service if user is already logged in
    if (this.authService.isLoggedIn()) {
      this.messageService.startService();
    }
  }

  ngOnDestroy() {
    if (this.modalSubscription) {
      this.modalSubscription.unsubscribe();
    }
    if (this.unreadCountSubscription) {
      this.unreadCountSubscription.unsubscribe();
    }
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }

  onModalConfirm() {
    this.modalService.onConfirm();
  }

  onModalCancel() {
    this.modalService.onCancel();
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    if (this.mobileMenuOpen) {
      this.userDropdownOpen = false;
    }
  }

  closeMobileMenu() {
    this.mobileMenuOpen = false;
  }

  toggleUserDropdown() {
    this.userDropdownOpen = !this.userDropdownOpen;
  }

  closeDropdowns() {
    this.userDropdownOpen = false;
    this.mobileMenuOpen = false;
  }

  getCurrentUser() {
    return this.authService.getCurrentUser();
  }

  logout() {
    this.authService.logout();
    this.closeDropdowns();
  }
}
