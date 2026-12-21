import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from '@ionic/angular/lazy';
import { finalize } from 'rxjs/operators';
import { EquipmentReservation } from 'src/app/models/equipment.model';
import { ApiService } from 'src/app/services/api.service';
import { NotificationService } from 'src/app/services/notification.service';
import { formatIsoDateBr, parseTimeSlots } from 'src/app/utils/date.util';

@Component({
  selector: 'app-cancelar-equipamento-modal',
  templateUrl: './cancelar-equipamento-modal.component.html',
  styleUrls: ['./cancelar-equipamento-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CancelarEquipamentoModalComponent implements OnInit {
  @Input() selectedDate = '';
  @Input() reservations: EquipmentReservation[] = [];
  @Input() currentUserId = 0;
  @Input() isAdmin = false;

  cancelableReservations: EquipmentReservation[] = [];
  selectedSlotsByReservation: Record<number, string[]> = {};
  processingId: number | null = null;
  hasChanges = false;

  constructor(
    private modalCtrl: ModalController,
    private apiService: ApiService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.syncList();
  }

  get formattedDate(): string {
    return formatIsoDateBr(this.selectedDate);
  }

  private syncList() {
    this.cancelableReservations = this.isAdmin
      ? [...this.reservations]
      : this.reservations.filter((r) => Number(r.teacherId) === Number(this.currentUserId));

    const nextSelection: Record<number, string[]> = {};
    for (const reservation of this.cancelableReservations) {
      const slots = parseTimeSlots(reservation.time);
      nextSelection[reservation.id] = slots.length === 1 ? [...slots] : [];
    }
    this.selectedSlotsByReservation = nextSelection;
  }

  getSlots(reservation: EquipmentReservation): string[] {
    return parseTimeSlots(reservation.time);
  }

  getEquipmentLabel(reservation: EquipmentReservation): string {
    const parts: string[] = [];
    if (reservation.projectorCode || reservation.projectorName) {
      parts.push(
        reservation.projectorCode
          ? `${reservation.projectorCode}${reservation.projectorName ? ` (${reservation.projectorName})` : ''}`
          : String(reservation.projectorName)
      );
    }
    if (reservation.speakerCode || reservation.speakerName) {
      parts.push(
        reservation.speakerCode
          ? `${reservation.speakerCode}${reservation.speakerName ? ` (${reservation.speakerName})` : ''}`
          : String(reservation.speakerName)
      );
    }
    return parts.join(' + ') || 'Equipamento';
  }

  canCancel(reservation: EquipmentReservation): boolean {
    if (this.processingId !== null) {
      return false;
    }
    const slots = this.getSlots(reservation);
    if (slots.length <= 1) {
      return true;
    }
    return (this.selectedSlotsByReservation[reservation.id] || []).length > 0;
  }

  async cancelarReserva(reservation: EquipmentReservation) {
    const allSlots = this.getSlots(reservation);
    const selectedSlots =
      allSlots.length <= 1 ? [...allSlots] : this.selectedSlotsByReservation[reservation.id] || [];

    if (selectedSlots.length === 0) {
      await this.notificationService.showToast(
        'Selecione ao menos uma aula para cancelar.',
        'warning'
      );
      return;
    }

    const remainingSlots = allSlots.filter((slot) => !selectedSlots.includes(slot));
    const message =
      remainingSlots.length > 0
        ? `Deseja cancelar os horários selecionados (${selectedSlots.join(', ')}) de ${this.getEquipmentLabel(reservation)}?`
        : `Deseja cancelar toda a reserva de ${this.getEquipmentLabel(reservation)} (${allSlots.join(', ')})?`;

    const confirmed = await this.notificationService.confirm({
      header: 'Cancelar reserva',
      message,
      confirmText: remainingSlots.length > 0 ? 'Cancelar aulas' : 'Cancelar reserva',
      destructive: true,
    });

    if (!confirmed) {
      return;
    }

    this.processingId = reservation.id;
    const request$ =
      remainingSlots.length > 0
        ? this.apiService.updateEquipmentReservation(reservation.id, {
            time: remainingSlots.join(', '),
          })
        : this.apiService.deleteEquipmentReservation(reservation.id);

    request$.pipe(finalize(() => (this.processingId = null))).subscribe({
      next: async () => {
        this.hasChanges = true;
        if (remainingSlots.length > 0) {
          this.reservations = this.reservations.map((r) =>
            r.id === reservation.id ? { ...r, time: remainingSlots.join(', ') } : r
          );
          await this.notificationService.showToast('Reserva atualizada com sucesso!', 'success');
        } else {
          this.reservations = this.reservations.filter((r) => r.id !== reservation.id);
          await this.notificationService.showToast('Reserva cancelada com sucesso!', 'success');
        }
        this.syncList();
      },
      error: async (err) => {
        const msg = err?.error?.message || err?.error?.error || 'Erro ao cancelar reserva.';
        await this.notificationService.showToast(msg, 'danger');
      },
    });
  }

  dismiss() {
    void this.modalCtrl.dismiss({ changed: this.hasChanges });
  }
}
