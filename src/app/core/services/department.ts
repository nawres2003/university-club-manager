import { Injectable, inject } from '@angular/core';
import {
  Firestore, collection, collectionData, doc,
  addDoc, updateDoc, deleteDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Department } from '../models/department';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private firestore = inject(Firestore);

  getAll(): Observable<Department[]> {
    const ref = collection(this.firestore, 'departments');
    return collectionData(ref, { idField: 'id' }) as Observable<Department[]>;
  }

  add(dep: Department) {
    return addDoc(collection(this.firestore, 'departments'), dep);
  }

  update(id: string, dep: Partial<Department>) {
    return updateDoc(doc(this.firestore, 'departments', id), dep);
  }

  delete(id: string) {
    return deleteDoc(doc(this.firestore, 'departments', id));
  }
}