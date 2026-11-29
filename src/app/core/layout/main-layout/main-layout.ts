import { Component, inject, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatIconModule, MatButtonModule, MatMenuModule,
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  auth = inject(AuthService);

  menu = [
    { label: 'Tableau de bord', icon: 'dashboard', link: '/dashboard', roles: ['admin', 'president', 'rh', 'event_manager', 'student'] },
    { label: 'Clubs', icon: 'groups', link: '/clubs', roles: ['admin', 'president', 'rh', 'event_manager', 'student'] },
    { label: 'Départements', icon: 'apartment', link: '/departments', roles: ['admin'] },
    { label: 'Membres', icon: 'person', link: '/members', roles: ['admin', 'president', 'rh'] },
    { label: 'Événements', icon: 'event', link: '/events', roles: ['admin', 'president', 'rh', 'event_manager', 'student'] },
    { label: 'Recrutement', icon: 'work', link: '/recruitment', roles: ['admin', 'president', 'rh', 'event_manager', 'student'] },
    { label: 'Cotisations', icon: 'payments', link: '/fees', roles: ['admin', 'president', 'rh'] },
  ];

  visibleMenu = computed(() => {
    const role = this.auth.currentUser()?.role ?? 'student';
    return this.menu.filter((i) => i.roles.includes(role));
  });

  private roles: Record<string, string> = {
    admin: 'Administrateur',
    president: 'Président',
    rh: 'Responsable RH',
    event_manager: 'Resp. événementiel',
    student: 'Étudiant',
  };

  get initial(): string {
    return (this.auth.currentUser()?.displayName?.[0] ?? '?').toUpperCase();
  }

  get roleLabel(): string {
    return this.roles[this.auth.currentUser()?.role ?? ''] ?? '';
  }
}