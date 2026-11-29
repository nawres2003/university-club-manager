import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { FeeService } from '../../../core/services/fee';
import { MemberService } from '../../../core/services/member';
import { ClubService } from '../../../core/services/club';
import { AuthService } from '../../../core/services/auth';
import { Fee } from '../../../core/models/fee';

@Component({
  selector: 'app-fee-list',
  imports: [ReactiveFormsModule, MatIconModule],
  templateUrl: './fee-list.html',
  styleUrl: './fee-list.scss',
})
export class FeeList {
  private feeService = inject(FeeService);
  private memberService = inject(MemberService);
  private clubService = inject(ClubService);
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  fees = toSignal(this.feeService.getAll(), { initialValue: [] });
  members = toSignal(this.memberService.getAll(), { initialValue: [] });
  clubs = toSignal(this.clubService.getAll(), { initialValue: [] });

  filter = signal<'all' | 'paid' | 'unpaid'>('all');
  search = signal('');
  showForm = signal(false);

  isManager = computed(() => {
    const r = this.auth.currentUser()?.role;
    return r === 'admin' || r === 'president' || r === 'rh';
  });

  // IMPORTANT : le formulaire doit être déclaré AVANT memberIdValue
  form = this.fb.nonNullable.group({
    memberId: ['', Validators.required],
    clubId: ['', Validators.required],
    amount: [20, [Validators.required, Validators.min(1)]],
    year: ['2026-2027', Validators.required],
    paid: [false],
  });

  /** Membre choisi, toujours synchronisé avec le formulaire */
  private memberIdValue = toSignal(this.form.controls.memberId.valueChanges, {
    initialValue: '',
  });

  /** Clubs du membre sélectionné (gère aussi l'ancien champ clubId) */
  availableClubs = computed(() => {
    const m = this.members().find((x) => x.id === this.memberIdValue());
    if (!m) return [];
    const ids: string[] = m.clubIds ?? ((m as any).clubId ? [(m as any).clubId] : []);
    return this.clubs().filter((c) => ids.includes(c.id!));
  });

  totalPaid = computed(() =>
    this.fees().filter((f) => f.paid).reduce((s, f) => s + f.amount, 0));
  totalUnpaid = computed(() =>
    this.fees().filter((f) => !f.paid).reduce((s, f) => s + f.amount, 0));
  countPaid = computed(() => this.fees().filter((f) => f.paid).length);
  countUnpaid = computed(() => this.fees().filter((f) => !f.paid).length);

  filtered = computed(() => {
    const f = this.filter();
    const q = this.search().toLowerCase().trim();
    return this.fees().filter((fee) => {
      const okStatus = f === 'all' || (f === 'paid' ? fee.paid : !fee.paid);
      const okText = this.memberName(fee.memberId).toLowerCase().includes(q);
      return okStatus && okText;
    });
  });

  memberName(id: string) {
    const m = this.members().find((x) => x.id === id);
    return m ? `${m.firstName} ${m.lastName}` : '—';
  }

  clubName(id: string) {
    return this.clubs().find((c) => c.id === id)?.name ?? '—';
  }

  onMemberChange() {
    // valueChanges est émis avant (change) : on attend la mise à jour du signal
    setTimeout(() => {
      const clubs = this.availableClubs();
      this.form.controls.clubId.setValue(clubs.length === 1 ? clubs[0].id! : '');
    });
  }

  async save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();

    const duplicate = this.fees().some(
      (f) => f.memberId === v.memberId && f.clubId === v.clubId && f.year === v.year,
    );
    if (duplicate) {
      alert('Une cotisation existe déjà pour ce membre, ce club et cette année.');
      return;
    }

    const fee: Fee = {
      memberId: v.memberId,
      clubId: v.clubId,
      amount: Number(v.amount),
      year: v.year,
      paid: v.paid,
    };
    if (v.paid) fee.paidDate = new Date().toISOString().slice(0, 10);

    try {
      await this.feeService.add(fee);
      this.form.reset({ memberId: '', clubId: '', amount: 20, year: '2026-2027', paid: false });
      this.showForm.set(false);
    } catch (e) {
      console.error(e);
      alert('Erreur : ' + (e as any)?.message);
    }
  }

  async togglePaid(f: Fee) {
    if (!f.id) return;
    const paid = !f.paid;
    await this.feeService.update(f.id, {
      paid,
      paidDate: paid ? new Date().toISOString().slice(0, 10) : '',
    });
  }

  async remove(id: string | undefined) {
    if (id && confirm('Supprimer cette cotisation ?')) {
      await this.feeService.delete(id);
    }
  }
}