import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MemberService } from '../../../core/services/member';
import { ClubService } from '../../../core/services/club';
import { Member, MemberRole } from '../../../core/models/member';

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
  members = toSignal(this.memberService.getAll(), { initialValue: [] });

  memberId = signal<string | null>(null);
  busy = signal(false);
  error = signal('');
  photoUrl = signal('');

  selectedClubIds = signal<string[]>([]);
  role = signal<MemberRole>('member');

  selectedClubs = computed(() =>
    this.clubs().filter((c) => this.selectedClubIds().includes(c.id!)),
  );

  form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    clubIds: [[] as string[], Validators.required],
    role: ['member' as MemberRole],
    roleClubId: [''],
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
        clubIds: m.clubIds ?? [],
        role: m.role,
        roleClubId: m.roleClubId ?? '',
      });
      this.selectedClubIds.set(m.clubIds ?? []);
      this.role.set(m.role);
      this.photoUrl.set(m.photoUrl ?? '');
    }
  }

  // ----- Photo : redimensionnée à 200 px puis convertie en base64 -----
  onPhoto(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.error.set('Choisis un fichier image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 200;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d')!;
        // recadrage carré centré
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        this.photoUrl.set(canvas.toDataURL('image/jpeg', 0.8));
        this.error.set('');
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  removePhoto() {
    this.photoUrl.set('');
  }

  isChecked(id: string | undefined) {
    return !!id && this.selectedClubIds().includes(id);
  }

  toggleClub(id: string | undefined) {
    if (!id) return;
    const current = this.selectedClubIds();
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    this.selectedClubIds.set(next);
    this.form.controls.clubIds.setValue(next);
    this.form.controls.clubIds.markAsTouched();

    if (!next.includes(this.form.controls.roleClubId.value)) {
      this.form.controls.roleClubId.setValue('');
    }
  }

  onRoleChange(value: string) {
    const r = value as MemberRole;
    this.role.set(r);
    this.form.controls.role.setValue(r);
    if (r === 'member') this.form.controls.roleClubId.setValue('');
  }

  async save() {
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();

    if (v.role !== 'member') {
      if (!v.roleClubId || !v.clubIds.includes(v.roleClubId)) {
        this.error.set('Choisis le club dans lequel il occupe ce poste de bureau.');
        return;
      }
      if (v.role === 'president') {
        const other = this.members().find(
          (m) => m.id !== this.memberId() && m.role === 'president' && m.roleClubId === v.roleClubId,
        );
        if (other) {
          this.error.set(`Ce club a déjà un président : ${other.firstName} ${other.lastName}.`);
          return;
        }
      }
    }

    const data: Member = {
      firstName: v.firstName,
      lastName: v.lastName,
      email: v.email,
      phone: v.phone,
      clubIds: v.clubIds,
      role: v.role,
      roleClubId: v.role === 'member' ? '' : v.roleClubId,
      photoUrl: this.photoUrl(),
    };

    this.busy.set(true);
    try {
      const id = this.memberId();
      if (id) {
        await this.memberService.update(id, data);
      } else {
        await this.memberService.add(data);
      }
      await this.router.navigate(['/members']);
    } catch (e) {
      console.error(e);
      this.error.set('Erreur : ' + (e as any)?.message);
    } finally {
      this.busy.set(false);
    }
  }
}