import { Component, inject, signal, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MemberService } from '../../../core/services/member';
import { ClubService } from '../../../core/services/club';

@Component({
  selector: 'app-member-form',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule],
  templateUrl: './member-form.html',
  styleUrl: './member-form.scss',
})
export class MemberForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private memberService = inject(MemberService);
  private clubService = inject(ClubService);

  clubs = toSignal(this.clubService.getAll(), { initialValue: [] });
  memberId = signal<string | null>(null);
  busy = signal(false);

  form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    clubId: ['', Validators.required],
    role: ['member' as 'president' | 'rh' | 'event_manager' | 'member', Validators.required],
  });

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.memberId.set(id);
      const m = await firstValueFrom(this.memberService.getById(id));
      this.form.patchValue({
        firstName: m.firstName,
        lastName: m.lastName,
        email: m.email,
        phone: m.phone ?? '',
        clubId: m.clubId,
        role: m.role,
      });
    }
  }

  async save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    try {
      const value = this.form.getRawValue();
      const id = this.memberId();
      if (id) {
        await this.memberService.update(id, value);
      } else {
        await this.memberService.add(value);
      }
      await this.router.navigate(['/members']);
    } catch (e) {
      console.error(e);
      alert('Erreur : ' + (e as any)?.message);
    } finally {
      this.busy.set(false);
    }
  }
}