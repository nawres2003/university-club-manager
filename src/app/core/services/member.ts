import { Injectable, inject } from '@angular/core';
import {
  Firestore, collection, collectionData, doc, docData,
  addDoc, updateDoc, deleteDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Member } from '../models/member';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private firestore = inject(Firestore);

  getAll(): Observable<Member[]> {
    const ref = collection(this.firestore, 'members');
    return collectionData(ref, { idField: 'id' }) as Observable<Member[]>;
  }

  getById(id: string): Observable<Member> {
    return docData(doc(this.firestore, 'members', id), { idField: 'id' }) as Observable<Member>;
  }

  add(member: Member) {
    return addDoc(collection(this.firestore, 'members'), { ...member, createdAt: Date.now() });
  }

  update(id: string, member: Partial<Member>) {
    return updateDoc(doc(this.firestore, 'members', id), member);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, 'members', id));
  }
}