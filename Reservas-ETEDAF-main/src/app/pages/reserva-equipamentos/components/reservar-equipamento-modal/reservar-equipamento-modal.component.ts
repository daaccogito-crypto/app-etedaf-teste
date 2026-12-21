import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from '@ionic/angular/lazy';
import { finalize } from 'rxjs/operators';
import { AULAS_DISPONIVEIS } from 'src/app/constants/horarios.constants';
import { Equipment, EquipmentReservation } from 'src/app/models/equipment.model';
import { ApiService } from 'src/app/services/api.service';
import { NotificationService } from 'src/app/services/notification.service';
import { formatIsoDateBr, getSaoPauloTimestamp, parseTimeSlots } from 'src/app/utils/date.util';

@Component({
  selector: 'app-reservar-equipamento-modal',
  templateUrl: './reservar-equipamento-modal.component.html',
  styleUrls: ['./reservar-equipamento-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReservarEquipamentoModalComponent implements OnInit {
  @Input() selectedDate = '';
  @Input() equipments: Equipment[] = [];
  @Input() dayReservations: EquipmentReservation[] = [];

  aulasDisponiveis: string[] = [...AULAS_DISPONIVEIS];
  aulasSelecionadas: string[] = [];

  projetores: Equipment[] = [];
  caixasSom: Equipment[] = [];

  selectedProjectorId: number | null = null;
  selectedSpeakerId: number | null = null;
  isSaving = false;

  constructor(
    private modalCtrl: ModalController,
    private apiService: ApiService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.projetores = this.equipments.filter(
      (eq) => eq.type === 'projector' && (eq.active ?? 1) === 1
    );
    this.caixasSom = this.equipments.filter(
      (eq) => eq.type === 'speaker' && (eq.active ?? 1) === 1
    );
  }

  get formattedDate(): string {
    return formatIsoDateBr(this.selectedDate);
  }

  get selectedProjectorLabel(): string {
    if (this.selectedProjectorId === null) {
      return 'Nenhum';
    }
    const eq = this.projetores.find((p) => p.id === this.selectedProjectorId);
    return eq ? `${eq.code} — ${eq.name}` : 'Nenhum';
  }

  get selectedSpeakerLabel(): string {
    if (this.selectedSpeakerId === null) {
      return 'Nenhum';
    }
    const eq = this.caixasSom.find((c) => c.id === this.selectedSpeakerId);
    return eq ? `${eq.code} — ${eq.name}` : 'Nenhum';
  }

  get canConfirm(): boolean {
    return (
      !this.isSaving &&
      this.aulasSelecionadas.length > 0 &&
      (this.selectedProjectorId !== null || this.selectedSpeakerId !== null)
    );
  }

  isEquipmentUnavailable(equipmentId: number): boolean {
    if (this.aulasSelecionadas.length === 0) {
      return false;
    }

    return this.dayReservations.some((reservation) => {
      const usesEquipment =
        Number(reservation.projectorId) === equipmentId ||
        Number(reservation.speakerId) === equipmentId;
      if (!usesEquipment) {
        return false;
      }
      const reservedSlots = parseTimeSlots(reservation.time);
      return this.aulasSelecionadas.some((aula) => reservedSlots.includes(aula));
    });
  }

  onAulasChange() {
    const cleared: string[] = [];

    if (
      this.selectedProjectorId !== null &&
      this.isEquipmentUnavailable(this.selectedProjectorId)
    ) {
      const proj = this.projetores.find((p) => p.id === this.selectedProjectorId);
      cleared.push(proj ? proj.code : 'Projetor');
      this.selectedProjectorId = null;
    }

    if (this.selectedSpeakerId !== null && this.isEquipmentUnavailable(this.selectedSpeakerId)) {
      const spk = this.caixasSom.find((c) => c.id === this.selectedSpeakerId);
      cleared.push(spk ? spk.code : 'Caixa de som');
      this.selectedSpeakerId = null;
    }

    if (cleared.length > 0) {
      void this.notificationService.showToast(
        `Equipamento indisponível nas aulas escolhidas e removido: ${cleared.join(', ')}.`,
        'warning'
      );
    }
  }

  onProjectorChange(value: number | string | null | undefined) {
    this.selectedProjectorId =
      value === null || value === undefined || value === '' ? null : Number(value);
  }

  onSpeakerChange(value: number | string | null | undefined) {
    this.selectedSpeakerId =
      value === null || value === undefined || value === '' ? null : Number(value);
  }

  confirmar() {
    if (!this.canConfirm) {
      void this.notificationService.showToast(
        'Selecione ao menos uma aula e um projetor ou caixa de som.',
        'warning'
      );
      return;
    }

    this.isSaving = true;
    this.apiService
      .createEquipmentReservation({
        date: this.selectedDate,
        time: this.aulasSelecionadas.join(', '),
        projectorId: this.selectedProjectorId,
        speakerId: this.selectedSpeakerId,
        createdAt: getSaoPauloTimestamp(),
      })
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: async () => {
          await this.notificationService.showToast(
            'Reserva de equipamento realizada com sucesso!',
            'success'
          );
          await this.modalCtrl.dismiss({ saved: true });
        },
        error: async (error) => {
          const msg =
            error?.error?.message ||
            error?.error?.error ||
            'Erro ao realizar a reserva de equipamento.';
          await this.notificationService.showToast(msg, 'danger');
        },
      });
  }

  dismiss() {
    void this.modalCtrl.dismiss({ saved: false });
  }
}
