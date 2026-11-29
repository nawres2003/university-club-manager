import {
  Component, inject, computed, effect, viewChild, ElementRef, OnDestroy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { Chart, registerables } from 'chart.js';
import { ClubService } from '../../../core/services/club';
import { MemberService } from '../../../core/services/member';
import { EventService } from '../../../core/services/event';
import { RegistrationService } from '../../../core/services/registration';
import { FeeService } from '../../../core/services/fee';
import { RecruitmentService } from '../../../core/services/recruitment';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  imports: [MatIconModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnDestroy {
  clubs = toSignal(inject(ClubService).getAll(), { initialValue: [] });
  members = toSignal(inject(MemberService).getAll(), { initialValue: [] });
  events = toSignal(inject(EventService).getAll(), { initialValue: [] });
  registrations = toSignal(inject(RegistrationService).getAll(), { initialValue: [] });
  fees = toSignal(inject(FeeService).getAll(), { initialValue: [] });
  campaigns = toSignal(inject(RecruitmentService).getCampaigns(), { initialValue: [] });

  membersCanvas = viewChild<ElementRef<HTMLCanvasElement>>('membersChart');
  eventsCanvas = viewChild<ElementRef<HTMLCanvasElement>>('eventsChart');
  feesCanvas = viewChild<ElementRef<HTMLCanvasElement>>('feesChart');

  private charts: Chart[] = [];

  // ----- Compteurs -----
  openCampaigns = computed(() => this.campaigns().filter((c) => c.open).length);
  paidCount = computed(() => this.fees().filter((f) => f.paid).length);
  unpaidCount = computed(() => this.fees().filter((f) => !f.paid).length);
  totalCollected = computed(() =>
    this.fees().filter((f) => f.paid).reduce((s, f) => s + f.amount, 0));

  /** 5 prochains événements */
  upcoming = computed(() =>
    [...this.events()]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5));

  clubName(id: string) {
    return this.clubs().find((c) => c.id === id)?.name ?? '—';
  }
  registrationsFor(eventId: string | undefined) {
    return this.registrations().filter((r) => r.eventId === eventId).length;
  }

  constructor() {
    // Membres par club
    effect(() => {
      const canvas = this.membersCanvas()?.nativeElement;
      if (!canvas) return;
      const labels = this.clubs().map((c) => c.name);
      const data = this.clubs().map(
        (c) => this.members().filter((m) => (m.clubIds ?? []).includes(c.id!)).length,
      );
      this.draw(canvas, 'bar', labels, data, 'Membres', ['#6366f1']);
    });

    // Inscriptions par événement
    effect(() => {
      const canvas = this.eventsCanvas()?.nativeElement;
      if (!canvas) return;
      const labels = this.events().map((e) => e.title);
      const data = this.events().map((e) => this.registrationsFor(e.id));
      this.draw(canvas, 'bar', labels, data, 'Inscriptions', ['#06b6d4']);
    });

    // Cotisations payées / non payées
    effect(() => {
      const canvas = this.feesCanvas()?.nativeElement;
      if (!canvas) return;
      this.draw(
        canvas, 'doughnut', ['Payées', 'Non payées'],
        [this.paidCount(), this.unpaidCount()], 'Cotisations',
        ['#10b981', '#ef4444'],
      );
    });
  }

  private draw(
    canvas: HTMLCanvasElement,
    type: 'bar' | 'doughnut',
    labels: string[],
    data: number[],
    label: string,
    colors: string[],
  ) {
    // détruire l'ancien graphique de ce canvas avant de le redessiner
    Chart.getChart(canvas)?.destroy();

    const chart = new Chart(canvas, {
      type,
      data: {
        labels,
        datasets: [{
          label,
          data,
          backgroundColor: colors,
          borderRadius: type === 'bar' ? 8 : 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: type === 'doughnut' } },
        scales: type === 'bar'
          ? { y: { beginAtZero: true, ticks: { precision: 0 } } }
          : {},
      },
    });
    this.charts.push(chart);
  }

  ngOnDestroy() {
    this.charts.forEach((c) => c.destroy());
  }
}