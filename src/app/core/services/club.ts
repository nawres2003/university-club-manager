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
  private ref = collection(this.firestore, 'clubs');

  getAll(): Observable<Club[]> {
    return collectionData(this.ref, { idField: 'id' }) as Observable<Club[]>;
  }

  getById(id: string): Observable<Club> {
    return docData(doc(this.firestore, 'clubs', id), { idField: 'id' }) as Observable<Club>;
  }

  add(club: Club) {
    return addDoc(this.ref, { ...club, createdAt: Date.now() });
  }

  update(id: string, club: Partial<Club>) {
    return updateDoc(doc(this.firestore, 'clubs', id), club);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, 'clubs', id));
  }
}