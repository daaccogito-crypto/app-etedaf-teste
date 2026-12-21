import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { GuestGuard } from './guest.guard';
import { AuthService } from '../services/auth.service';

describe('GuestGuard', () => {
  let guard: GuestGuard;
  let router: Router;
  const authServiceMock = {
    ensureCurrentUser: jasmine.createSpy('ensureCurrentUser'),
  };

  beforeEach(() => {
    authServiceMock.ensureCurrentUser.calls.reset();
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [GuestGuard, { provide: AuthService, useValue: authServiceMock }],
    });

    guard = TestBed.inject(GuestGuard);
    router = TestBed.inject(Router);
  });

  it('allows unauthenticated users to see the login page', (done) => {
    authServiceMock.ensureCurrentUser.and.returnValue(of(null));

    guard.canActivate().subscribe((result) => {
      expect(result).toBeTrue();
      done();
    });
  });

  it('redirects already authenticated users to /onlab/home', (done) => {
    authServiceMock.ensureCurrentUser.and.returnValue(of({ id: 1, role: 'teacher' }));

    guard.canActivate().subscribe((result) => {
      expect(result instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(result as UrlTree)).toBe('/onlab/home');
      done();
    });
  });

  it('allows access to login when session check errors', (done) => {
    authServiceMock.ensureCurrentUser.and.returnValue(throwError(() => new Error('401')));

    guard.canActivate().subscribe((result) => {
      expect(result).toBeTrue();
      done();
    });
  });
});
