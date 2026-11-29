import { Injectable, inject } from '@angular/core';
import {
  Firestore, collection, collectionData, doc,
  addDoc, deleteDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Registration } from '../models/registration';

@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private firestore = inject(Firestore);

  getAll(): Observable<Registration[]> {
    const ref = collection(this.firestore, 'registrations');
    return collectionData(ref, { idField: 'id' }) as Observable<Registration[]>;
  }

  add(r: Registration) {
    return addDoc(collection(this.firestore, 'registrations'), r);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, 'registrations', id));
  }
}