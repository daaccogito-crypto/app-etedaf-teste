import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule, ModalController } from '@ionic/angular/lazy';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';

import { LoginPage } from './login.page';
import { AuthService } from 'src/app/services/auth.service';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let router: Router;
  const authServiceMock = {
    ensureCurrentUser: jasmine.createSpy('ensureCurrentUser'),
  };

  beforeEach(async () => {
    authServiceMock.ensureCurrentUser.calls.reset();
    authServiceMock.ensureCurrentUser.and.returnValue(of(null));

    await TestBed.configureTestingModule({
      declarations: [LoginPage],
      imports: [IonicModule.forRoot(), RouterTestingModule],
      providers: [
        { provide: ModalController, useValue: { create: jasmine.createSpy('create') } },
        { provide: AuthService, useValue: authServiceMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  function createComponent() {
    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create and render immediately without an active session', () => {
    createComponent();
    expect(component).toBeTruthy();
    expect(authServiceMock.ensureCurrentUser).toHaveBeenCalledTimes(1);
  });

  it('should redirect authenticated users to /onlab/home in the background', () => {
    spyOnProperty(router, 'url', 'get').and.returnValue('/onlab/login');
    const navigateSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    authServiceMock.ensureCurrentUser.and.returnValue(
      of({ id: 1, name: 'Admin', email: 'admin@etedaf.edu.br', role: 'admin', approved: 1 })
    );

    createComponent();
    expect(navigateSpy).toHaveBeenCalledWith('/onlab/home', { replaceUrl: true });
  });

  it('should ignore errors during silent session check', () => {
    authServiceMock.ensureCurrentUser.and.returnValue(throwError(() => new Error('401')));
    const navigateSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    createComponent();
    expect(component).toBeTruthy();
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
