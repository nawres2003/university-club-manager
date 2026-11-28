import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule,
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  menu = [
    { label: 'Tableau de bord', icon: 'dashboard', link: '/dashboard' },
    { label: 'Clubs', icon: 'groups', link: '/clubs' },
    { label: 'Membres', icon: 'person', link: '/members' },
    { label: 'Événements', icon: 'event', link: '/events' },
    { label: 'Recrutement', icon: 'work', link: '/recruitment' },
    { label: 'Cotisations', icon: 'payments', link: '/fees' },
  ];
}