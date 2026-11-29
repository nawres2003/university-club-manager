import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MemberService } from '../../../core/services/member';
import { ClubService } from '../../../core/services/club';
import { RandomUserService } from '../../../core/services/random-user';
import { Member } from '../../../core/models/member';

@Component({
  selector: 'app-member-list',
  imports: [RouterLink, MatIconModule],
  templateUrl: './member-list.html',
  styleUrl: './member-list.scss',
})
export class MemberList {
  private memberService = inject(MemberService);
  private clubService = inject(ClubService);
  private randomUser = inject(RandomUserService);

  members = toSignal(this.memberService.getAll(), { initialValue: [] });
  clubs = toSignal(this.clubService.getAll(), { initialValue: [] });

  search = signal('');
  clubFilter = signal('');
  generating = signal(false);

  roles: Record<string, string> = {
    president: 'Président',
    rh: 'Responsable RH',
    event_manager: 'Resp. événementiel',
    member: 'Membre',
  };

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const club = this.clubFilter();
    return this.members().filter((m) => {
      const text = `${m.firstName} ${m.lastName} ${m.email}`.toLowerCase().includes(q);
      const inClub = !club || (m.clubIds ?? []).includes(club);
      return text && inClub;
    });
  });

  clubName(id: string | undefined): string {
    return this.clubs().find((c) => c.id === id)?.name ?? '—';
  }

  clubNames(m: Member): string {
    const names = (m.clubIds ?? [])
      .map((id) => this.clubs().find((c) => c.id === id)?.name)
      .filter(Boolean);
    return names.length ? names.join(', ') : '—';
  }

  roleLabel(m: Member): string {
    if (m.role === 'member') return 'Membre';
    return `${this.roles[m.role]} (${this.clubName(m.roleClubId)})`;
  }

  async generate() {
    const clubs = this.clubs();
    if (clubs.length === 0) {
      alert("Crée d'abord un club.");
      return;
    }
    const clubId = this.clubFilter() || clubs[0].id!;
    this.generating.set(true);
    try {
      const fake = await this.randomUser.fetchMembers(5, clubId);
      for (const m of fake) {
        await this.memberService.add(m);
      }
    } catch (e) {
      console.error(e);
      alert('Erreur lors de la récupération des profils.');
    } finally {
      this.generating.set(false);
    }
  }

  async remove(id: string | undefined) {
    if (!id) return;
    if (confirm('Supprimer ce membre ?')) {
      await this.memberService.delete(id);
    }
  }
}