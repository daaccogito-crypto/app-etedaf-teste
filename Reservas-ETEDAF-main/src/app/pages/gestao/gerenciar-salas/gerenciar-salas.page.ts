import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Location } from '@angular/common';
import { AlertController } from '@ionic/angular/lazy';
import { finalize } from 'rxjs/operators';
import { ApiService } from 'src/app/services/api.service';
import { NotificationService } from 'src/app/services/notification.service';
import { Sala } from 'src/app/models/sala.model';

@Component({
  selector: 'app-gerenciar-salas',
  templateUrl: './gerenciar-salas.page.html',
  styleUrls: ['./gerenciar-salas.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GerenciarSalasPage implements OnInit {
  salas: Sala[] = [];
  novaSalaNome = '';
  isLoading = false;
  isSaving = false;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private location: Location,
    private notificationService: NotificationService,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.carregarSalas();
  }

  carregarSalas() {
    this.isLoading = true;
    this.errorMessage = '';
    this.apiService
      .getSalas()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (data) => {
          this.salas = data;
        },
        error: () => {
          this.errorMessage = 'Não foi possível carregar as salas.';
        },
      });
  }

  criarSala() {
    const nome = this.novaSalaNome.trim();
    if (nome.length < 2 || this.isSaving) {
      void this.notificationService.showToast(
        'Informe um nome válido (mín. 2 caracteres).',
        'warning'
      );
      return;
    }

    this.isSaving = true;
    this.apiService
      .createSala(nome)
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: async () => {
          this.novaSalaNome = '';
          await this.notificationService.showToast('Sala cadastrada com sucesso!', 'success');
          this.carregarSalas();
        },
        error: async (err) => {
          const msg = err?.error?.message || err?.error?.error || 'Erro ao cadastrar sala.';
          await this.notificationService.showToast(msg, 'danger');
        },
      });
  }

  async renomearSala(sala: Sala) {
    const alert = await this.alertController.create({
      header: 'Renomear sala',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: sala.name,
          placeholder: 'Nome da sala',
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: (data) => {
            const novoNome = String(data?.name || '').trim();
            if (novoNome.length < 2) {
              void this.notificationService.showToast('Nome muito curto.', 'warning');
              return false;
            }

            this.apiService
              .updateSala(sala.id, {
                name: novoNome,
                active: sala.active ?? 1,
                description: sala.description ?? null,
              })
              .subscribe({
                next: async () => {
                  await this.notificationService.showToast(
                    'Sala renomeada com sucesso!',
                    'success'
                  );
                  this.carregarSalas();
                },
                error: async (err) => {
                  const msg = err?.error?.message || err?.error?.error || 'Erro ao renomear sala.';
                  await this.notificationService.showToast(msg, 'danger');
                },
              });
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  alternarManutencao(sala: Sala) {
    const novoStatus = (sala.active ?? 1) === 1 ? 0 : 1;
    this.apiService
      .updateSala(sala.id, {
        name: sala.name,
        active: novoStatus,
        description: sala.description ?? null,
      })
      .subscribe({
        next: async () => {
          await this.notificationService.showToast(
            novoStatus === 1 ? 'Sala liberada para reservas!' : 'Sala colocada em manutenção.',
            'success'
          );
          this.carregarSalas();
        },
        error: async (err) => {
          const msg = err?.error?.message || 'Erro ao atualizar status da sala.';
          await this.notificationService.showToast(msg, 'danger');
        },
      });
  }

  async excluirSala(sala: Sala) {
    const confirmed = await this.notificationService.confirm({
      header: 'Excluir sala',
      message: `Deseja excluir a sala "${sala.name}"? Salas com reservas vinculadas não podem ser excluídas.`,
      confirmText: 'Excluir',
      destructive: true,
    });

    if (!confirmed) {
      return;
    }

    this.apiService.deleteSala(sala.id).subscribe({
      next: async () => {
        await this.notificationService.showToast('Sala excluída com sucesso!', 'success');
        this.carregarSalas();
      },
      error: async (err) => {
        const msg = err?.error?.message || err?.error?.error || 'Erro ao excluir sala.';
        await this.notificationService.showToast(msg, 'danger');
      },
    });
  }

  voltar() {
    this.location.back();
  }
}
