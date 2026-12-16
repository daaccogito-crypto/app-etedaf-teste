import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Location } from '@angular/common';
import { finalize } from 'rxjs/operators';
import { ApiService } from 'src/app/services/api.service';
import { NotificationService } from 'src/app/services/notification.service';
import { Reservation } from 'src/app/models/reservation.model';
import { formatIsoDateBr } from 'src/app/utils/date.util';

@Component({
  selector: 'app-minhas-reservas',
  templateUrl: './minhas-reservas.page.html',
  styleUrls: ['./minhas-reservas.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MinhasReservasPage implements OnInit {
  reservas: Reservation[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private location: Location,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.carregarMinhasReservas();
  }

  carregarMinhasReservas() {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService
      .getMyReservations()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (data) => {
          this.reservas = data;
        },
        error: () => {
          this.errorMessage = 'Não foi possível carregar suas reservas.';
        },
      });
  }

  formatarData(dataISO: string): string {
    return formatIsoDateBr(dataISO);
  }

  async cancelarReserva(reserva: Reservation) {
    const confirmed = await this.notificationService.confirm({
      header: 'Cancelar reserva',
      message: `Deseja excluir a reserva de ${reserva.className || 'Sala #' + reserva.classId} em ${this.formatarData(reserva.date)} (${reserva.time})?`,
      confirmText: 'Excluir',
      destructive: true,
    });

    if (!confirmed) {
      return;
    }

    this.apiService.deleteReservation(reserva.id).subscribe({
      next: async () => {
        await this.notificationService.showToast('Reserva cancelada com sucesso!', 'success');
        this.carregarMinhasReservas();
      },
      error: async (err) => {
        const msg = err?.error?.message || 'Erro ao cancelar reserva.';
        await this.notificationService.showToast(msg, 'danger');
      },
    });
  }

  voltar() {
    this.location.back();
  }
}
