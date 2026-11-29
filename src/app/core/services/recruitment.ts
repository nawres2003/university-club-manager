import { Injectable, inject } from '@angular/core';
import {
  Firestore, collection, collectionData, doc,
  addDoc, updateDoc, deleteDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Campaign, Application } from '../models/recruitment';

@Injectable({ providedIn: 'root' })
export class RecruitmentService {
  private firestore = inject(Firestore);

  getCampaigns(): Observable<Campaign[]> {
    const ref = collection(this.firestore, 'campaigns');
    return collectionData(ref, { idField: 'id' }) as Observable<Campaign[]>;
  }
  addCampaign(c: Campaign) {
    return addDoc(collection(this.firestore, 'campaigns'), { ...c, createdAt: Date.now() });
  }
  updateCampaign(id: string, c: Partial<Campaign>) {
    return updateDoc(doc(this.firestore, 'campaigns', id), c);
  }
  deleteCampaign(id: string) {
    return deleteDoc(doc(this.firestore, 'campaigns', id));
  }

  getApplications(): Observable<Application[]> {
    const ref = collection(this.firestore, 'applications');
    return collectionData(ref, { idField: 'id' }) as Observable<Application[]>;
  }
  addApplication(a: Application) {
    return addDoc(collection(this.firestore, 'applications'), { ...a, createdAt: Date.now() });
  }
  updateApplication(id: string, a: Partial<Application>) {
    return updateDoc(doc(this.firestore, 'applications', id), a);
  }
  deleteApplication(id: string) {
    return deleteDoc(doc(this.firestore, 'applications', id));
  }
}