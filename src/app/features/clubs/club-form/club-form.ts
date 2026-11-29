import { Component, inject, signal, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { ClubService } from '../../../core/services/club';
import { DepartmentService } from '../../../core/services/department';

@Component({
  selector: 'app-club-form',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule],
  templateUrl: './club-form.html',
  styleUrl: './club-form.scss',
})
export class ClubForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private clubService = inject(ClubService);
  private depService = inject(DepartmentService);

  departments = toSignal(this.depService.getAll(), { initialValue: [] });
  clubId = signal<string | null>(null);
  busy = signal(false);
  logoUrl = signal('');
  selectedDeps = signal<string[]>([]);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    departmentIds: [[] as string[], Validators.required],
    presidentName: [''],
    email: ['', Validators.email],
  });

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.clubId.set(id);
      const club = await firstValueFrom(this.clubService.getById(id));
      const deps: string[] =
        club.departmentIds ?? ((club as any).departmentId ? [(club as any).departmentId] : []);
      this.form.patchValue({
        name: club.name,
        description: club.description,
        departmentIds: deps,
        presidentName: club.presidentName ?? '',
        email: club.email ?? '',
      });
      this.selectedDeps.set(deps);
      this.logoUrl.set(club.logoUrl ?? '');
    }
  }

  isChecked(id: string | undefined) {
    return !!id && this.selectedDeps().includes(id);
  }

  toggleDep(id: string | undefined) {
    if (!id) return;
    const cur = this.selectedDeps();
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    this.selectedDeps.set(next);
    this.form.controls.departmentIds.setValue(next);
    this.form.controls.departmentIds.markAsTouched();
  }

  onLogo(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      alert('Image trop grande (200 Ko maximum).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.logoUrl.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  async save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    try {
      const value = {
        ...this.form.getRawValue(),
        ...(this.logoUrl() ? { logoUrl: this.logoUrl() } : {}),
      };
      const id = this.clubId();
      if (id) {
        await this.clubService.update(id, value);
      } else {
        await this.clubService.add(value);
      }
      await this.router.navigate(['/clubs']);
    } catch (e) {
      console.error(e);
      alert('Erreur : ' + (e as any)?.message);
    } finally {
      this.busy.set(false);
    }
  }
}