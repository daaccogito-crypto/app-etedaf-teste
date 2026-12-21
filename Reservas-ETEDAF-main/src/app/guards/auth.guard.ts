import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(_route?: ActivatedRouteSnapshot, state?: RouterStateSnapshot): Observable<boolean> {
    return this.authService.ensureCurrentUser().pipe(
      map((user) => {
        if (!user) {
          this.router.navigate(['/onlab/login'], {
            queryParams: { redirect: state?.url || this.router.url },
          });
          return false;
        }

        return true;
      }),
      catchError(() => {
        this.router.navigate(['/onlab/login']);
        return of(false);
      })
    );
  }
}
