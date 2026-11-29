import { Routes } from '@angular/router';
import { MainLayout } from './core/layout/main-layout/main-layout';
import { authGuard } from './core/guards/auth-guard';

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
        path: 'clubs/new',
        loadComponent: () =>
          import('./features/clubs/club-form/club-form').then(m => m.ClubForm),
      },
      {
        path: 'clubs/:id/edit',
        loadComponent: () =>
          import('./features/clubs/club-form/club-form').then(m => m.ClubForm),
      },
      {
        path: 'departments',
        loadComponent: () =>
          import('./features/departments/department-list/department-list').then(m => m.DepartmentList),
      },
      {
        path: 'members',
        loadComponent: () =>
          import('./features/members/member-list/member-list').then(m => m.MemberList),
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
      {
        path: 'fees',
        loadComponent: () =>
          import('./features/fees/fee-list/fee-list').then(m => m.FeeList),
      },
      {
        path: 'members/new',
        loadComponent: () =>
          import('./features/members/member-form/member-form').then(m => m.MemberForm),
      },
      {
        path: 'members/:id/edit',
        loadComponent: () =>
          import('./features/members/member-form/member-form').then(m => m.MemberForm),
      },
      {
        path: 'events/new',
         loadComponent: () =>
           import('./features/events/event-form/event-form').then(m => m.EventForm),
        },
        {
          path: 'events/:id/edit',
          loadComponent: () =>
            import('./features/events/event-form/event-form').then(m => m.EventForm),
        },

    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];