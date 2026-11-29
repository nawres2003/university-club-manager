import { Injectable, inject } from '@angular/core';
import {
  Firestore, collection, collectionData, doc,
  addDoc, updateDoc, deleteDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Fee } from '../models/fee';

@Injectable({ providedIn: 'root' })
export class FeeService {
  private firestore = inject(Firestore);

  getAll(): Observable<Fee[]> {
    const ref = collection(this.firestore, 'fees');
    return collectionData(ref, { idField: 'id' }) as Observable<Fee[]>;
  }

  add(f: Fee) {
    return addDoc(collection(this.firestore, 'fees'), { ...f, createdAt: Date.now() });
  }

  update(id: string, f: Partial<Fee>) {
    return updateDoc(doc(this.firestore, 'fees', id), f);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, 'fees', id));
  }
}