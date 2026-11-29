import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { EventService } from '../../../core/services/event';
import { ClubService } from '../../../core/services/club';
import { RegistrationService } from '../../../core/services/registration';
import { GeoapifyService } from '../../../core/services/geoapify';
import { AuthService } from '../../../core/services/auth';
import { ClubEvent } from '../../../core/models/event';

@Component({
  selector: 'app-event-list',
  imports: [RouterLink, MatIconModule],
  templateUrl: './event-list.html',
  styleUrl: './event-list.scss',
})
export class EventList {
  private eventService = inject(EventService);
  private clubService = inject(ClubService);
  private regService = inject(RegistrationService);
  private geo = inject(GeoapifyService);
  auth = inject(AuthService);

  events = toSignal(this.eventService.getAll(), { initialValue: [] });
  clubs = toSignal(this.clubService.getAll(), { initialValue: [] });
  registrations = toSignal(this.regService.getAll(), { initialValue: [] });
  search = signal('');

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    return this.events()
      .filter((e) => e.title.toLowerCase().includes(q))
      .sort((a, b) => a.date.localeCompare(b.date));
  });

  isManager = computed(() => this.auth.currentUser()?.role !== 'student');

  clubName(id: string) {
    return this.clubs().find((c) => c.id === id)?.name ?? '—';
  }

  count(eventId: string | undefined) {
    return this.registrations().filter((r) => r.eventId === eventId).length;
  }

  myRegistration(eventId: string | undefined) {
    const uid = this.auth.currentUser()?.uid;
    return this.registrations().find((r) => r.eventId === eventId && r.studentId === uid);
  }

  mapUrl(e: ClubEvent) {
    return e.lat != null && e.lon != null ? this.geo.staticMapUrl(e.lat, e.lon) : '';
  }

  async toggleRegistration(e: ClubEvent) {
    const user = this.auth.currentUser();
    if (!user || !e.id) return;
    const mine = this.myRegistration(e.id);
    if (mine?.id) {
      await this.regService.delete(mine.id);
      return;
    }
    if (e.capacity && this.count(e.id) >= e.capacity) {
      alert('Événement complet.');
      return;
    }
    await this.regService.add({
      eventId: e.id,
      studentId: user.uid,
      studentName: user.displayName,
      studentEmail: user.email,
      date: Date.now(),
    });
  }

  async remove(id: string | undefined) {
    if (!id) return;
    if (confirm('Supprimer cet événement ?')) {
      await this.eventService.delete(id);
    }
  }
}