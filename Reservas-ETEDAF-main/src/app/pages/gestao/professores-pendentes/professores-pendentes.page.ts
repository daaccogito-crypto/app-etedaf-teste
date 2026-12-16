import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Location } from '@angular/common';
import { finalize } from 'rxjs/operators';
import { UserService } from 'src/app/services/user.service';
import { NotificationService } from 'src/app/services/notification.service';
import { UserSummary } from 'src/app/models/user.model';

@Component({
  selector: 'app-professores-pendentes',
  templateUrl: './professores-pendentes.page.html',
  styleUrls: ['./professores-pendentes.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProfessoresPendentesPage implements OnInit {
  pendingUsers: UserSummary[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private userService: UserService,
    private location: Location,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.loadPendingUsers();
  }

  loadPendingUsers() {
    this.isLoading = true;
    this.errorMessage = '';
    this.userService
      .getPendingUsers()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (users) => {
          this.pendingUsers = users;
        },
        error: () => {
          this.errorMessage = 'Não foi possível carregar as solicitações pendentes.';
        },
      });
  }

  approveUser(user: UserSummary) {
    this.userService.approveUser(user.id).subscribe({
      next: async () => {
        await this.notificationService.showToast(
          `${user.name} aprovado(a) com sucesso!`,
          'success'
        );
        this.loadPendingUsers();
      },
      error: async () => {
        await this.notificationService.showToast('Erro ao aprovar usuário.', 'danger');
      },
    });
  }

  async rejectUser(user: UserSummary) {
    const confirmed = await this.notificationService.confirm({
      header: 'Rejeitar cadastro',
      message: `Tem certeza que deseja rejeitar e excluir a solicitação de ${user.name}?`,
      confirmText: 'Rejeitar',
      destructive: true,
    });

    if (!confirmed) {
      return;
    }

    this.userService.rejectUser(user.id).subscribe({
      next: async () => {
        await this.notificationService.showToast('Solicitação rejeitada.', 'warning');
        this.loadPendingUsers();
      },
      error: async () => {
        await this.notificationService.showToast('Erro ao rejeitar usuário.', 'danger');
      },
    });
  }

  voltar() {
    this.location.back();
  }
}
