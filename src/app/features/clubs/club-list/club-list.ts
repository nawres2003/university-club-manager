import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ClubService } from '../../../core/services/club';
import { DepartmentService } from '../../../core/services/department';

@Component({
  selector: 'app-club-list',
  imports: [RouterLink, MatIconModule],
  templateUrl: './club-list.html',
  styleUrl: './club-list.scss',
})
export class ClubList {
  private clubService = inject(ClubService);
  private depService = inject(DepartmentService);

  clubs = toSignal(this.clubService.getAll(), { initialValue: [] });
  departments = toSignal(this.depService.getAll(), { initialValue: [] });
  search = signal('');

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    return this.clubs().filter(
      (c) => c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q),
    );
  });

  departmentName(id: string): string {
    return this.departments().find((d) => d.id === id)?.name ?? '—';
  }

  async remove(id: string | undefined) {
    if (!id) return;
    if (confirm('Supprimer ce club ?')) {
      await this.clubService.delete(id);
    }
  }
}