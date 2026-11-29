import { Component, inject, signal, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { EventService } from '../../../core/services/event';
import { ClubService } from '../../../core/services/club';
import { GeoapifyService, GeoSuggestion } from '../../../core/services/geoapify';

@Component({
  selector: 'app-event-form',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule],
  templateUrl: './event-form.html',
  styleUrl: './event-form.scss',
})
export class EventForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private eventService = inject(EventService);
  private clubService = inject(ClubService);
  private geo = inject(GeoapifyService);

  clubs = toSignal(this.clubService.getAll(), { initialValue: [] });
  eventId = signal<string | null>(null);
  busy = signal(false);
  suggestions = signal<GeoSuggestion[]>([]);
  lat = signal<number | undefined>(undefined);
  lon = signal<number | undefined>(undefined);
  private timer: any;

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    clubId: ['', Validators.required],
    date: ['', Validators.required],
    address: ['', Validators.required],
    capacity: [0],
  });

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.eventId.set(id);
      const e = await firstValueFrom(this.eventService.getById(id));
      this.form.patchValue({
        title: e.title,
        description: e.description,
        clubId: e.clubId,
        date: e.date,
        address: e.address,
        capacity: e.capacity ?? 0,
      });
      this.lat.set(e.lat);
      this.lon.set(e.lon);
    }
  }

  onAddressInput() {
    this.lat.set(undefined);
    this.lon.set(undefined);
    clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      this.suggestions.set(await this.geo.autocomplete(this.form.controls.address.value));
    }, 350);
  }

  pick(s: GeoSuggestion) {
    this.form.controls.address.setValue(s.label);
    this.lat.set(s.lat);
    this.lon.set(s.lon);
    this.suggestions.set([]);
  }

  async save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    try {
      const v = this.form.getRawValue();
      const data: any = { ...v };
      if (this.lat() != null) data.lat = this.lat();
      if (this.lon() != null) data.lon = this.lon();
      const id = this.eventId();
      if (id) {
        await this.eventService.update(id, data);
      } else {
        await this.eventService.add(data);
      }
      await this.router.navigate(['/events']);
    } catch (e) {
      console.error(e);
      alert('Erreur : ' + (e as any)?.message);
    } finally {
      this.busy.set(false);
    }
  }
}