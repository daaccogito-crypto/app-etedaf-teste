import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { of, throwError } from 'rxjs';
import { MinhasReservasPage } from './minhas-reservas.page';
import { ApiService } from 'src/app/services/api.service';
import { NotificationService } from 'src/app/services/notification.service';

describe('MinhasReservasPage', () => {
  let component: MinhasReservasPage;
  let fixture: ComponentFixture<MinhasReservasPage>;
  let apiServiceSpy: jasmine.SpyObj<ApiService>;
  let notificationServiceSpy: jasmine.SpyObj<NotificationService>;

  const sampleReservation = {
    id: 10,
    classId: 1,
    className: 'LabMóvel',
    date: '2026-12-20',
    time: 'Aula 01',
    teacherId: 2,
    subject: 'Química',
    classYear: '2º DG - A',
    objective: 'Experimento prático',
  };

  const sampleEquipmentReservation = {
    id: 21,
    date: '2026-12-20',
    time: 'Aula 03',
    teacherId: 2,
    projectorId: 1,
    projectorCode: 'P1',
    projectorName: 'Projetor 1',
    speakerId: 3,
    speakerCode: 'C1',
    speakerName: 'Caixa de Som 1',
  };

  beforeEach(async () => {
    apiServiceSpy = jasmine.createSpyObj('ApiService', [
      'getMyReservations',
      'getMyEquipmentReservations',
      'deleteReservation',
      'deleteEquipmentReservation',
    ]);
    apiServiceSpy.getMyReservations.and.returnValue(of([sampleReservation]));
    apiServiceSpy.getMyEquipmentReservations.and.returnValue(of([sampleEquipmentReservation]));
    apiServiceSpy.deleteReservation.and.returnValue(of({ message: 'Excluída' }));
    apiServiceSpy.deleteEquipmentReservation.and.returnValue(of({ message: 'Excluída' }));

    notificationServiceSpy = jasmine.createSpyObj('NotificationService', ['showToast', 'confirm']);
    notificationServiceSpy.showToast.and.returnValue(Promise.resolve());
    notificationServiceSpy.confirm.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      declarations: [MinhasReservasPage],
      imports: [IonicModule.forRoot(), FormsModule],
      providers: [
        { provide: ApiService, useValue: apiServiceSpy },
        { provide: NotificationService, useValue: notificationServiceSpy },
        { provide: Location, useValue: { back: jasmine.createSpy('back') } },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(MinhasReservasPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load teacher room and equipment reservations on init', () => {
    expect(component).toBeTruthy();
    expect(apiServiceSpy.getMyReservations).toHaveBeenCalled();
    expect(apiServiceSpy.getMyEquipmentReservations).toHaveBeenCalled();
    expect(component.reservas.length).toBe(1);
    expect(component.reservas[0].className).toBe('LabMóvel');
    expect(component.reservasEquipamentos.length).toBe(1);
    expect(component.reservasEquipamentos[0].projectorCode).toBe('P1');
  });

  it('should delete room reservation when confirmed', async () => {
    await component.cancelarReserva(sampleReservation);

    expect(notificationServiceSpy.confirm).toHaveBeenCalled();
    expect(apiServiceSpy.deleteReservation).toHaveBeenCalledWith(10);
    expect(notificationServiceSpy.showToast).toHaveBeenCalledWith(
      'Reserva cancelada com sucesso!',
      'success'
    );
  });

  it('should delete equipment reservation when confirmed', async () => {
    await component.cancelarReservaEquipamento(sampleEquipmentReservation);

    expect(notificationServiceSpy.confirm).toHaveBeenCalled();
    expect(apiServiceSpy.deleteEquipmentReservation).toHaveBeenCalledWith(21);
    expect(notificationServiceSpy.showToast).toHaveBeenCalledWith(
      'Reserva de equipamento cancelada com sucesso!',
      'success'
    );
  });

  it('should keep room reservations visible when equipment reservations fail to load', () => {
    apiServiceSpy.getMyEquipmentReservations.and.returnValue(
      throwError(() => new Error('Table missing'))
    );

    component.carregarMinhasReservas();

    expect(component.reservas.length).toBe(1);
    expect(component.salasError).toBe('');
    expect(component.reservasEquipamentos.length).toBe(0);
    expect(component.equipamentosError).toBeTruthy();
  });
});
