import { Injectable, inject } from '@angular/core';
import {
  Firestore, collection, collectionData, doc, docData,
  addDoc, updateDoc, deleteDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Club } from '../models/club';

@Injectable({ providedIn: 'root' })
export class ClubService {
  private firestore = inject(Firestore);

  getAll(): Observable<Club[]> {
    const ref = collection(this.firestore, 'clubs');
    return collectionData(ref, { idField: 'id' }) as Observable<Club[]>;
  }

  getById(id: string): Observable<Club> {
    return docData(doc(this.firestore, 'clubs', id), { idField: 'id' }) as Observable<Club>;
  }

  add(club: Club) {
    return addDoc(collection(this.firestore, 'clubs'), { ...club, createdAt: Date.now() });
  }

  update(id: string, club: Partial<Club>) {
    return updateDoc(doc(this.firestore, 'clubs', id), club);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, 'clubs', id));
  }
}