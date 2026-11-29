import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RecruitmentService } from '../../../core/services/recruitment';
import { ClubService } from '../../../core/services/club';
import { AuthService } from '../../../core/services/auth';
import { ApplicationStatus, Campaign } from '../../../core/models/recruitment';

@Component({
  selector: 'app-recruitment-list',
  imports: [ReactiveFormsModule, MatIconModule],
  templateUrl: './recruitment-list.html',
  styleUrl: './recruitment-list.scss',
})
export class RecruitmentList {
  private service = inject(RecruitmentService);
  private clubService = inject(ClubService);
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  campaigns = toSignal(this.service.getCampaigns(), { initialValue: [] });
  applications = toSignal(this.service.getApplications(), { initialValue: [] });
  clubs = toSignal(this.clubService.getAll(), { initialValue: [] });

  tab = signal<'campaigns' | 'applications'>('campaigns');
  showCampaignForm = signal(false);
  applyingTo = signal<Campaign | null>(null);
  statusFilter = signal<'' | ApplicationStatus>('');

  isManager = computed(() => {
    const r = this.auth.currentUser()?.role;
    return r === 'admin' || r === 'president' || r === 'rh';
  });

  statusLabels: Record<ApplicationStatus, string> = {
    pending: 'En attente',
    interview: 'Entretien planifié',
    accepted: 'Accepté',
    rejected: 'Refusé',
  };
  statusClass: Record<ApplicationStatus, string> = {
    pending: 'warning',
    interview: 'info',
    accepted: 'success',
    rejected: 'danger',
  };
  statuses: ApplicationStatus[] = ['pending', 'interview', 'accepted', 'rejected'];

  campaignForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    clubId: ['', Validators.required],
    deadline: ['', Validators.required],
  });

  applyForm = this.fb.nonNullable.group({
    candidateName: ['', Validators.required],
    candidateEmail: ['', [Validators.required, Validators.email]],
    motivation: ['', Validators.required],
  });

  filteredApplications = computed(() => {
    const f = this.statusFilter();
    return this.applications().filter((a) => !f || a.status === f);
  });

  clubName(id: string) {
    return this.clubs().find((c) => c.id === id)?.name ?? '—';
  }
  campaignTitle(id: string) {
    return this.campaigns().find((c) => c.id === id)?.title ?? '—';
  }
  applicantsCount(id: string | undefined) {
    return this.applications().filter((a) => a.campaignId === id).length;
  }

  // ----- Campagnes -----
  async saveCampaign() {
    if (this.campaignForm.invalid) {
      this.campaignForm.markAllAsTouched();
      return;
    }
    await this.service.addCampaign({ ...this.campaignForm.getRawValue(), open: true });
    this.campaignForm.reset();
    this.showCampaignForm.set(false);
  }

  async toggleOpen(c: Campaign) {
    if (c.id) await this.service.updateCampaign(c.id, { open: !c.open });
  }

  async removeCampaign(id: string | undefined) {
    if (id && confirm('Supprimer cette campagne ?')) await this.service.deleteCampaign(id);
  }

  // ----- Candidatures -----
  startApply(c: Campaign) {
    const u = this.auth.currentUser();
    this.applyForm.reset({
      candidateName: u?.displayName ?? '',
      candidateEmail: u?.email ?? '',
      motivation: '',
    });
    this.applyingTo.set(c);
  }

  async submitApplication() {
    const c = this.applyingTo();
    if (!c?.id || this.applyForm.invalid) {
      this.applyForm.markAllAsTouched();
      return;
    }
    await this.service.addApplication({
      ...this.applyForm.getRawValue(),
      campaignId: c.id,
      status: 'pending',
    });
    this.applyingTo.set(null);
    alert('Candidature envoyée !');
  }

  async setStatus(a: { id?: string }, status: ApplicationStatus) {
    if (a.id) await this.service.updateApplication(a.id, { status });
  }

  async setInterview(a: { id?: string }, date: string) {
    if (!a.id) return;
    await this.service.updateApplication(a.id, {
      interviewDate: date,
      status: date ? 'interview' : 'pending',
    });
  }

  async removeApplication(id: string | undefined) {
    if (id && confirm('Supprimer cette candidature ?')) await this.service.deleteApplication(id);
  }
}