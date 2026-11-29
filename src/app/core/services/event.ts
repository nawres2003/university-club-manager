import { Injectable, inject } from '@angular/core';
import {
  Firestore, collection, collectionData, doc, docData,
  addDoc, updateDoc, deleteDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { ClubEvent } from '../models/event';

@Injectable({ providedIn: 'root' })
export class EventService {
  private firestore = inject(Firestore);

  getAll(): Observable<ClubEvent[]> {
    const ref = collection(this.firestore, 'events');
    return collectionData(ref, { idField: 'id' }) as Observable<ClubEvent[]>;
  }

  getById(id: string): Observable<ClubEvent> {
    return docData(doc(this.firestore, 'events', id), { idField: 'id' }) as Observable<ClubEvent>;
  }

  add(e: ClubEvent) {
    return addDoc(collection(this.firestore, 'events'), { ...e, createdAt: Date.now() });
  }

  update(id: string, e: Partial<ClubEvent>) {
    return updateDoc(doc(this.firestore, 'events', id), e);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, 'events', id));
  }
}