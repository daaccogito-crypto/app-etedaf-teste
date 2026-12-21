import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class PortalGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  isNativeApp(): boolean {
    return Capacitor.isNativePlatform();
  }

  canActivate(): Observable<boolean | UrlTree> {
    if (!this.isNativeApp()) {
      return of(true);
    }

    return this.authService.ensureCurrentUser().pipe(
      timeout(2500),
      map((user) => this.router.createUrlTree([user ? '/onlab/home' : '/onlab/login'])),
      catchError(() => of(this.router.createUrlTree(['/onlab/login'])))
    );
  }
}
