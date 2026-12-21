import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError, NEVER } from 'rxjs';
import { PortalGuard } from './portal.guard';
import { AuthService } from '../services/auth.service';

describe('PortalGuard', () => {
  let guard: PortalGuard;
  let router: Router;
  const authServiceMock = {
    ensureCurrentUser: jasmine.createSpy('ensureCurrentUser'),
  };

  beforeEach(() => {
    authServiceMock.ensureCurrentUser.calls.reset();
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [PortalGuard, { provide: AuthService, useValue: authServiceMock }],
    });

    guard = TestBed.inject(PortalGuard);
    router = TestBed.inject(Router);
  });

  it('allows access to the institutional portal on the web without checking session', (done) => {
    spyOn(guard, 'isNativeApp').and.returnValue(false);

    guard.canActivate().subscribe((result) => {
      expect(result).toBeTrue();
      expect(authServiceMock.ensureCurrentUser).not.toHaveBeenCalled();
      done();
    });
  });

  it('redirects unauthenticated native app users to /onlab/login', (done) => {
    spyOn(guard, 'isNativeApp').and.returnValue(true);
    authServiceMock.ensureCurrentUser.and.returnValue(of(null));

    guard.canActivate().subscribe((result) => {
      expect(result instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(result as UrlTree)).toBe('/onlab/login');
      done();
    });
  });

  it('redirects authenticated native app users directly to /onlab/home', (done) => {
    spyOn(guard, 'isNativeApp').and.returnValue(true);
    authServiceMock.ensureCurrentUser.and.returnValue(of({ id: 2, role: 'teacher' }));

    guard.canActivate().subscribe((result) => {
      expect(result instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(result as UrlTree)).toBe('/onlab/home');
      done();
    });
  });

  it('falls back to /onlab/login when session check fails on native app', (done) => {
    spyOn(guard, 'isNativeApp').and.returnValue(true);
    authServiceMock.ensureCurrentUser.and.returnValue(throwError(() => new Error('network')));

    guard.canActivate().subscribe((result) => {
      expect(result instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(result as UrlTree)).toBe('/onlab/login');
      done();
    });
  });

  it('falls back to /onlab/login when session check times out on native app', (done) => {
    jasmine.clock().install();
    spyOn(guard, 'isNativeApp').and.returnValue(true);
    authServiceMock.ensureCurrentUser.and.returnValue(NEVER);

    guard.canActivate().subscribe((result) => {
      expect(result instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(result as UrlTree)).toBe('/onlab/login');
      jasmine.clock().uninstall();
      done();
    });

    jasmine.clock().tick(2501);
  });
});
