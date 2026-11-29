import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { UserRole } from '../models/user';

export const roleGuard = (allowed: UserRole[]): CanActivateFn => {
  return async () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    await auth.waitUntilReady();

    const role = auth.currentUser()?.role;
    if (role && allowed.includes(role)) return true;
    return router.createUrlTree(['/dashboard']);
  };
};