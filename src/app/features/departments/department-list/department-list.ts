import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DepartmentService } from '../../../core/services/department';

@Component({
  selector: 'app-department-list',
  imports: [ReactiveFormsModule, MatIconModule],
  templateUrl: './department-list.html',
  styleUrl: './department-list.scss',
})
export class DepartmentList {
  private service = inject(DepartmentService);
  private fb = inject(FormBuilder);

  departments = toSignal(this.service.getAll(), { initialValue: [] });
  editingId = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: [''],
  });

  async save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const id = this.editingId();
    try {
      if (id) {
        await this.service.update(id, value);
      } else {
        const ref = await this.service.add(value);
        console.log('Département créé, id =', ref.id);
      }
      this.cancel();
    } catch (e) {
      console.error('Erreur Firestore :', e);
      alert('Erreur : ' + (e as any)?.message);
    }
  }

  edit(dep: { id?: string; name: string; description?: string }) {
    this.editingId.set(dep.id ?? null);
    this.form.setValue({ name: dep.name, description: dep.description ?? '' });
  }

  cancel() {
    this.editingId.set(null);
    this.form.reset({ name: '', description: '' });
  }

  async remove(id: string | undefined) {
    if (!id) return;
    if (confirm('Supprimer ce département ?')) {
      await this.service.delete(id);
    }
  }
}