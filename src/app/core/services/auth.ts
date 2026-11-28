import { Injectable, inject, signal } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
  User,
} from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { AppUser } from '../models/user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private router = inject(Router);

  currentUser = signal<AppUser | null>(null);
  loading = signal(true);
  private ready: Promise<void>;

  constructor() {
    this.ready = new Promise<void>((resolve) => {
      onAuthStateChanged(this.auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            this.currentUser.set(await this.loadOrCreateProfile(firebaseUser));
          } catch (e) {
            console.error('Erreur Firestore', e);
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

  /** Lit le profil Firestore, ou le crée s'il n'existe pas */
  private async loadOrCreateProfile(fbUser: User, name?: string): Promise<AppUser> {
    const ref = doc(this.firestore, 'users', fbUser.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as AppUser;
    }
    const user: AppUser = {
      uid: fbUser.uid,
      email: fbUser.email ?? '',
      displayName: name ?? fbUser.displayName ?? 'Utilisateur',
      role: 'student',
    };
    await setDoc(ref, user);
    return user;
  }

  async register(email: string, password: string, displayName: string) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(cred.user, { displayName });
    this.currentUser.set(await this.loadOrCreateProfile(cred.user, displayName));
  }

  async login(email: string, password: string) {
    const cred = await signInWithEmailAndPassword(this.auth, email, password);
    this.currentUser.set(await this.loadOrCreateProfile(cred.user));
  }

  async logout() {
    await signOut(this.auth);
    this.currentUser.set(null);
    await this.router.navigate(['/login']);
  }
}