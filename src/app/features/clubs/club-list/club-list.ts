import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ClubService } from '../../../core/services/club';
import { DepartmentService } from '../../../core/services/department';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-club-list',
  imports: [RouterLink, MatIconModule],
  templateUrl: './club-list.html',
  styleUrl: './club-list.scss',
})
export class ClubList {
  private clubService = inject(ClubService);
  private depService = inject(DepartmentService);
  auth = inject(AuthService);

  clubs = toSignal(this.clubService.getAll(), { initialValue: [] });
  departments = toSignal(this.depService.getAll(), { initialValue: [] });
  search = signal('');

  canManage = computed(() => {
    const r = this.auth.currentUser()?.role;
    return r === 'admin' || r === 'president';
  });

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    return this.clubs().filter(
      (c) => c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q),
    );
  });

  departmentNames(c: { departmentIds?: string[]; departmentId?: string }): string[] {
    const ids = c.departmentIds ?? (c.departmentId ? [c.departmentId] : []);
    return ids
      .map((id) => this.departments().find((d) => d.id === id)?.name)
      .filter((n): n is string => !!n);
  }

  async remove(id: string | undefined) {
    if (!id) return;
    if (confirm('Supprimer ce club ?')) {
      await this.clubService.delete(id);
    }
  }
}