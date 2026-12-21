import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Location } from '@angular/common';
import { IonContent, ModalController } from '@ionic/angular/lazy';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { forkJoin, Subject } from 'rxjs';
import { finalize, take, takeUntil } from 'rxjs/operators';
import { AULAS_DISPONIVEIS } from 'src/app/constants/horarios.constants';
import { Equipment, EquipmentReservation } from 'src/app/models/equipment.model';
import { ApiService } from 'src/app/services/api.service';
import { AuthService } from 'src/app/services/auth.service';
import { NotificationService } from 'src/app/services/notification.service';
import { getWeeklyBookingWindow, parseTimeSlots } from 'src/app/utils/date.util';
import { ReservarEquipamentoModalComponent } from './components/reservar-equipamento-modal/reservar-equipamento-modal.component';
import { CancelarEquipamentoModalComponent } from './components/cancelar-equipamento-modal/cancelar-equipamento-modal.component';

interface ScheduleRow {
  aula: string;
  projector: string;
  speaker: string;
  teacher: string;
  reserved: boolean;
}

@Component({
  selector: 'app-reserva-equipamentos',
  templateUrl: './reserva-equipamentos.page.html',
  styleUrls: ['./reserva-equipamentos.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReservaEquipamentosPage implements OnInit, OnDestroy {
  selectedDate = '';
  minDate = '';
  maxDate = '';

  equipments: Equipment[] = [];
  dayReservations: EquipmentReservation[] = [];
  scheduleRows: ScheduleRow[] = [];

  exibirAgendamentos = false;
  isLoadingDay = false;
  currentUserId = 0;
  isAdmin = false;

  private dateRefreshTimer: ReturnType<typeof setInterval> | null = null;
  private destroy$ = new Subject<void>();

  @ViewChild(IonContent) ionContent?: IonContent;
  @ViewChild('selectedDatePanel', { read: ElementRef })
  selectedDatePanel?: ElementRef<HTMLElement>;
  @ViewChild('schedulePanel', { read: ElementRef })
  schedulePanel?: ElementRef<HTMLElement>;

  constructor(
    private location: Location,
    private modalCtrl: ModalController,
    private apiService: ApiService,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.calcularDatas();
    this.authService
      .getCurrentUser()
      .pipe(take(1), takeUntil(this.destroy$))
      .subscribe({
        next: (user) => {
          this.currentUserId = user?.id ?? 0;
          this.isAdmin = user?.role === 'admin';
        },
      });

    this.dateRefreshTimer = setInterval(() => {
      this.calcularDatas();
    }, 60000);
  }

  ngOnDestroy() {
    if (this.dateRefreshTimer) {
      clearInterval(this.dateRefreshTimer);
      this.dateRefreshTimer = null;
    }
    this.destroy$.next();
    this.destroy$.complete();
  }

  calcularDatas() {
    const windowRange = getWeeklyBookingWindow();
    this.minDate = windowRange.minDate;
    this.maxDate = windowRange.maxDate;
  }

  onDateSelected(event: { detail?: { value?: string | string[] | null } }) {
    const rawDateStr = event?.detail?.value;
    if (!rawDateStr || typeof rawDateStr !== 'string') {
      return;
    }

    const dateOnlyStr = rawDateStr.split('T')[0];
    const [year, month, day] = dateOnlyStr.split('-').map(Number);
    const rawDate = new Date(year, month - 1, day);

    this.selectedDate = format(rawDate, 'yyyy-MM-dd', { locale: ptBR });
    this.exibirAgendamentos = false;
    this.carregarDadosDoDia();
    this.scrollToSection(() => this.selectedDatePanel);
  }

  carregarDadosDoDia() {
    if (!this.selectedDate) {
      return;
    }

    this.isLoadingDay = true;
    forkJoin({
      equipments: this.apiService.getEquipments(true),
      reservations: this.apiService.getEquipmentReservations({ date: this.selectedDate }),
    })
      .pipe(
        finalize(() => (this.isLoadingDay = false)),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: ({ equipments, reservations }) => {
          this.equipments = equipments;
          this.dayReservations = reservations;
          this.buildScheduleRows();
        },
        error: () => {
          void this.notificationService.showToast(
            'Erro ao consultar equipamentos e reservas desta data.',
            'danger'
          );
        },
      });
  }

  private buildScheduleRows() {
    const rows: ScheduleRow[] = [];

    for (const aula of AULAS_DISPONIVEIS) {
      const matching = this.dayReservations.filter((reservation) =>
        parseTimeSlots(reservation.time).includes(aula)
      );

      if (matching.length === 0) {
        rows.push({
          aula,
          projector: '-',
          speaker: '-',
          teacher: '-',
          reserved: false,
        });
      } else {
        for (const reservation of matching) {
          rows.push({
            aula,
            projector: reservation.projectorCode || reservation.projectorName || '-',
            speaker: reservation.speakerCode || reservation.speakerName || '-',
            teacher: reservation.teacherName || 'Professor',
            reserved: true,
          });
        }
      }
    }

    this.scheduleRows = rows;
  }

  async abrirModalReserva() {
    if (!this.selectedDate) {
      return;
    }

    const modal = await this.modalCtrl.create({
      component: ReservarEquipamentoModalComponent,
      componentProps: {
        selectedDate: this.selectedDate,
        equipments: this.equipments,
        dayReservations: this.dayReservations,
      },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss<{ saved?: boolean }>();
    if (data?.saved) {
      this.carregarDadosDoDia();
    }
  }

  async abrirModalCancelamento() {
    if (!this.selectedDate) {
      return;
    }

    const modal = await this.modalCtrl.create({
      component: CancelarEquipamentoModalComponent,
      componentProps: {
        selectedDate: this.selectedDate,
        reservations: this.dayReservations,
        currentUserId: this.currentUserId,
        isAdmin: this.isAdmin,
      },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss<{ changed?: boolean }>();
    if (data?.changed) {
      this.carregarDadosDoDia();
    }
  }

  alternarAgendamentos() {
    this.exibirAgendamentos = !this.exibirAgendamentos;
    if (this.exibirAgendamentos) {
      this.buildScheduleRows();
      this.scrollToSection(() => this.schedulePanel);
    }
  }

  voltar() {
    this.location.back();
  }

  private scrollToSection(getElement: () => ElementRef<HTMLElement> | undefined) {
    setTimeout(async () => {
      const target = getElement()?.nativeElement;
      if (!target || !this.ionContent) {
        return;
      }

      const scrollElement = await this.ionContent.getScrollElement();
      const targetRect = target.getBoundingClientRect();
      const targetPosition = targetRect.top + scrollElement.scrollTop;
      this.ionContent.scrollToPoint(0, Math.max(targetPosition - 96, 0), 400);
    }, 250);
  }
}
