import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { MatchListComponent } from './components/matches/match-list/match-list.component';
import { MatchDetailComponent } from './components/matches/match-detail/match-detail.component';
import { CreateMatchComponent } from './components/matches/create-match/create-match.component';
import { EditMatchComponent } from './components/matches/edit-match/edit-match.component';
import { GroupListComponent } from './components/groups/group-list/group-list.component';
import { GroupDetailComponent } from './components/groups/group-detail/group-detail.component';
import { CreateGroupComponent } from './components/groups/create-group/create-group.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProfileComponent } from './components/profile/profile.component';
import { MessagingInboxComponent } from './components/messaging/messaging-inbox/messaging-inbox.component';
import { TeamsComponent } from './components/teams/teams.component';

import { QuizBotComponent } from './components/quiz-bot/quiz-bot.component';
import { AuthGuard } from './guards/auth.guard';

import { ResultsComponent } from './components/results/results.component';
import { NewsComponent } from './components/news/news.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'messaging', component: MessagingInboxComponent, canActivate: [AuthGuard] },
  { path: 'matches', component: MatchListComponent },
  { path: 'matches/:id/edit', component: EditMatchComponent, canActivate: [AuthGuard] },
  { path: 'matches/:id', component: MatchDetailComponent },
  { path: 'create-match', component: CreateMatchComponent, canActivate: [AuthGuard] },
  { path: 'teams', component: TeamsComponent },
  { path: 'groups', component: GroupListComponent },
  { path: 'groups/:id', component: GroupDetailComponent },
  { path: 'create-group', component: CreateGroupComponent, canActivate: [AuthGuard] },
  { path: 'quiz-bot', component: QuizBotComponent },
  { path: 'results', component: ResultsComponent },
  { path: 'news', component: NewsComponent },
  { path: '**', redirectTo: '' }
];

