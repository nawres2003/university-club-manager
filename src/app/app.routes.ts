import { Routes } from '@angular/router';
import { MainLayout } from './core/layout/main-layout/main-layout';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then(m => m.Login),
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      // ----- Accessibles à tous les utilisateurs connectés -----
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard/dashboard').then(m => m.Dashboard),
      },
      {
        path: 'clubs',
        loadComponent: () =>
          import('./features/clubs/club-list/club-list').then(m => m.ClubList),
      },
      {
        path: 'events',
        loadComponent: () =>
          import('./features/events/event-list/event-list').then(m => m.EventList),
      },
      {
        path: 'recruitment',
        loadComponent: () =>
          import('./features/recruitment/recruitment-list/recruitment-list').then(m => m.RecruitmentList),
      },

      // ----- Clubs : admin et président -----
      {
        path: 'clubs/new',
        canActivate: [roleGuard(['admin', 'president'])],
        loadComponent: () =>
          import('./features/clubs/club-form/club-form').then(m => m.ClubForm),
      },
      {
        path: 'clubs/:id/edit',
        canActivate: [roleGuard(['admin', 'president'])],
        loadComponent: () =>
          import('./features/clubs/club-form/club-form').then(m => m.ClubForm),
      },

      // ----- Départements : admin seulement -----
      {
        path: 'departments',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./features/departments/department-list/department-list').then(m => m.DepartmentList),
      },

      // ----- Membres : admin, président, RH -----
      {
        path: 'members',
        canActivate: [roleGuard(['admin', 'president', 'rh'])],
        loadComponent: () =>
          import('./features/members/member-list/member-list').then(m => m.MemberList),
      },
      {
        path: 'members/new',
        canActivate: [roleGuard(['admin', 'president', 'rh'])],
        loadComponent: () =>
          import('./features/members/member-form/member-form').then(m => m.MemberForm),
      },
      {
        path: 'members/:id/edit',
        canActivate: [roleGuard(['admin', 'president', 'rh'])],
        loadComponent: () =>
          import('./features/members/member-form/member-form').then(m => m.MemberForm),
      },

      // ----- Événements (création) : admin, président, resp. événementiel -----
      {
        path: 'events/new',
        canActivate: [roleGuard(['admin', 'president', 'event_manager'])],
        loadComponent: () =>
          import('./features/events/event-form/event-form').then(m => m.EventForm),
      },
      {
        path: 'events/:id/edit',
        canActivate: [roleGuard(['admin', 'president', 'event_manager'])],
        loadComponent: () =>
          import('./features/events/event-form/event-form').then(m => m.EventForm),
      },

      // ----- Cotisations : admin, président, RH -----
      {
        path: 'fees',
        canActivate: [roleGuard(['admin', 'president', 'rh'])],
        loadComponent: () =>
          import('./features/fees/fee-list/fee-list').then(m => m.FeeList),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];