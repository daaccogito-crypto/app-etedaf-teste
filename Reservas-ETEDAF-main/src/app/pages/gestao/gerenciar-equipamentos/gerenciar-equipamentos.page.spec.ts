import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertController, IonicModule } from '@ionic/angular/lazy';
import { of } from 'rxjs';
import { GerenciarEquipamentosPage } from './gerenciar-equipamentos.page';
import { ApiService } from 'src/app/services/api.service';
import { NotificationService } from 'src/app/services/notification.service';
import { Equipment } from 'src/app/models/equipment.model';

describe('GerenciarEquipamentosPage', () => {
  let component: GerenciarEquipamentosPage;
  let fixture: ComponentFixture<GerenciarEquipamentosPage>;
  let apiServiceSpy: jasmine.SpyObj<ApiService>;
  let notificationServiceSpy: jasmine.SpyObj<NotificationService>;

  const sampleEquipment: Equipment = {
    id: 1,
    code: 'P1',
    name: 'Projetor 1',
    type: 'projector',
    active: 1,
  };

  beforeEach(async () => {
    apiServiceSpy = jasmine.createSpyObj('ApiService', [
      'getEquipments',
      'createEquipment',
      'updateEquipment',
      'deleteEquipment',
    ]);
    apiServiceSpy.getEquipments.and.returnValue(of([sampleEquipment]));
    apiServiceSpy.createEquipment.and.returnValue(of({ message: 'Criado' }));
    apiServiceSpy.updateEquipment.and.returnValue(of({ message: 'Atualizado' }));
    apiServiceSpy.deleteEquipment.and.returnValue(of({ message: 'Excluído' }));

    notificationServiceSpy = jasmine.createSpyObj('NotificationService', ['showToast', 'confirm']);
    notificationServiceSpy.showToast.and.returnValue(Promise.resolve());
    notificationServiceSpy.confirm.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      declarations: [GerenciarEquipamentosPage],
      imports: [IonicModule.forRoot(), FormsModule],
      providers: [
        { provide: ApiService, useValue: apiServiceSpy },
        { provide: NotificationService, useValue: notificationServiceSpy },
        {
          provide: AlertController,
          useValue: { create: jasmine.createSpy('create').and.resolveTo({ present: () => {} }) },
        },
        { provide: Location, useValue: { back: jasmine.createSpy('back') } },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(GerenciarEquipamentosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load equipments on init', () => {
    expect(apiServiceSpy.getEquipments).toHaveBeenCalled();
    expect(component.equipamentos.length).toBe(1);
    expect(component.equipamentos[0].code).toBe('P1');
  });

  it('should create equipment with uppercase code', () => {
    component.novoTipo = 'speaker';
    component.novoCodigo = 'c4';
    component.novoNome = 'Caixa de Som 4';

    component.criarEquipamento();

    expect(apiServiceSpy.createEquipment).toHaveBeenCalledWith({
      code: 'C4',
      name: 'Caixa de Som 4',
      type: 'speaker',
      active: 1,
    });
  });

  it('should toggle maintenance status', () => {
    component.alternarManutencao(sampleEquipment);

    expect(apiServiceSpy.updateEquipment).toHaveBeenCalledWith(1, {
      code: 'P1',
      name: 'Projetor 1',
      type: 'projector',
      active: 0,
      description: null,
    });
  });

  it('should delete equipment when confirmed', async () => {
    await component.excluirEquipamento(sampleEquipment);

    expect(notificationServiceSpy.confirm).toHaveBeenCalled();
    expect(apiServiceSpy.deleteEquipment).toHaveBeenCalledWith(1);
  });
});
