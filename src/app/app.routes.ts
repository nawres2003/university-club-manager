import { Routes } from '@angular/router';
import { MainLayout } from './core/layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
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
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];