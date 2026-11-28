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

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    departmentId: ['', Validators.required],
    presidentName: [''],
    email: ['', Validators.email],
  });

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.clubId.set(id);
      const club = await firstValueFrom(this.clubService.getById(id));
      this.form.patchValue({
        name: club.name,
        description: club.description,
        departmentId: club.departmentId,
        presidentName: club.presidentName ?? '',
        email: club.email ?? '',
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
      const id = this.clubId();
      if (id) {
        await this.clubService.update(id, value);
      } else {
        await this.clubService.add(value);
      }
      await this.router.navigate(['/clubs']);
    } finally {
      this.busy.set(false);
    }
  }
}