import { Injectable } from '@angular/core';
import { Member } from '../models/member';

@Injectable({ providedIn: 'root' })
export class RandomUserService {
  async fetchMembers(count: number, clubId: string): Promise<Member[]> {
    const res = await fetch(`https://randomuser.me/api/?results=${count}&nat=fr,gb,us`);
    if (!res.ok) throw new Error('Erreur API RandomUser');
    const data = await res.json();

    return data.results.map((u: any): Member => ({
      clubIds: [clubId],
      firstName: u.name.first,
      lastName: u.name.last,
      email: u.email,
      phone: u.phone,
      role: 'member',
      roleClubId: '',
      photoUrl: u.picture.medium,
    }));
  }
}