import { Injectable, inject, signal } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
} from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { AppUser } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private router = inject(Router);

  /** Utilisateur connecté (null si déconnecté) */
  currentUser = signal<AppUser | null>(null);

  /** true tant qu'on ne sait pas si l'utilisateur est connecté */
  loading = signal(true);

  /** Promesse résolue quand l'état initial est connu (utile pour le guard) */
  private ready: Promise<void>;

  constructor() {
    this.ready = new Promise<void>((resolve) => {
      onAuthStateChanged(this.auth, async (firebaseUser) => {
        if (firebaseUser) {
          const snap = await getDoc(doc(this.firestore, 'users', firebaseUser.uid));
          if (snap.exists()) {
            this.currentUser.set(snap.data() as AppUser);
          } else {
            this.currentUser.set(null);
          }
        } else {
          this.currentUser.set(null);
        }
        this.loading.set(false);
        resolve();
      });
    });
  }

  waitUntilReady(): Promise<void> {
    return this.ready;
  }

  async register(email: string, password: string, displayName: string) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(cred.user, { displayName });

    const user: AppUser = {
      uid: cred.user.uid,
      email,
      displayName,
      role: 'student', // rôle par défaut
    };
    await setDoc(doc(this.firestore, 'users', cred.user.uid), user);
    this.currentUser.set(user);
  }

  async login(email: string, password: string) {
    const cred = await signInWithEmailAndPassword(this.auth, email, password);
    const snap = await getDoc(doc(this.firestore, 'users', cred.user.uid));
    this.currentUser.set(snap.exists() ? (snap.data() as AppUser) : null);
  }

  async logout() {
    await signOut(this.auth);
    this.currentUser.set(null);
    await this.router.navigate(['/login']);
  }
}