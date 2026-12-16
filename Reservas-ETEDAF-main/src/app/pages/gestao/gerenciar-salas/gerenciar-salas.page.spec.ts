import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { AlertController, IonicModule } from '@ionic/angular/lazy';
import { of } from 'rxjs';
import { GerenciarSalasPage } from './gerenciar-salas.page';
import { ApiService } from 'src/app/services/api.service';
import { NotificationService } from 'src/app/services/notification.service';

describe('GerenciarSalasPage', () => {
  let component: GerenciarSalasPage;
  let fixture: ComponentFixture<GerenciarSalasPage>;
  let apiServiceSpy: jasmine.SpyObj<ApiService>;
  let notificationServiceSpy: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {
    apiServiceSpy = jasmine.createSpyObj('ApiService', [
      'getSalas',
      'createSala',
      'updateSala',
      'deleteSala',
    ]);
    apiServiceSpy.getSalas.and.returnValue(of([{ id: 1, name: 'LabMóvel' }]));
    apiServiceSpy.createSala.and.returnValue(of({ message: 'Criada' }));
    apiServiceSpy.deleteSala.and.returnValue(of({ message: 'Excluída' }));

    notificationServiceSpy = jasmine.createSpyObj('NotificationService', ['showToast', 'confirm']);
    notificationServiceSpy.showToast.and.returnValue(Promise.resolve());
    notificationServiceSpy.confirm.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      declarations: [GerenciarSalasPage],
      imports: [IonicModule.forRoot(), FormsModule],
      providers: [
        { provide: ApiService, useValue: apiServiceSpy },
        { provide: NotificationService, useValue: notificationServiceSpy },
        { provide: AlertController, useValue: { create: jasmine.createSpy('create') } },
        { provide: Location, useValue: { back: jasmine.createSpy('back') } },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(GerenciarSalasPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load salas on init', () => {
    expect(component).toBeTruthy();
    expect(apiServiceSpy.getSalas).toHaveBeenCalled();
    expect(component.salas.length).toBe(1);
  });

  it('should create a new sala when name is valid', () => {
    component.novaSalaNome = 'Laboratório Maker';
    component.criarSala();

    expect(apiServiceSpy.createSala).toHaveBeenCalledWith('Laboratório Maker');
  });

  it('should delete sala after confirmation', async () => {
    await component.excluirSala({ id: 1, name: 'LabMóvel' });

    expect(notificationServiceSpy.confirm).toHaveBeenCalled();
    expect(apiServiceSpy.deleteSala).toHaveBeenCalledWith(1);
  });
});
