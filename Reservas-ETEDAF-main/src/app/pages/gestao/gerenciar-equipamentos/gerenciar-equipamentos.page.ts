import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Location } from '@angular/common';
import { AlertController } from '@ionic/angular/lazy';
import { finalize } from 'rxjs/operators';
import { ApiService } from 'src/app/services/api.service';
import { NotificationService } from 'src/app/services/notification.service';
import { Equipment, EquipmentType } from 'src/app/models/equipment.model';

@Component({
  selector: 'app-gerenciar-equipamentos',
  templateUrl: './gerenciar-equipamentos.page.html',
  styleUrls: ['./gerenciar-equipamentos.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GerenciarEquipamentosPage implements OnInit {
  equipamentos: Equipment[] = [];
  novoTipo: EquipmentType = 'projector';
  novoCodigo = '';
  novoNome = '';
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
    this.carregarEquipamentos();
  }

  carregarEquipamentos() {
    this.isLoading = true;
    this.errorMessage = '';
    this.apiService
      .getEquipments()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (data) => {
          this.equipamentos = data;
        },
        error: () => {
          this.errorMessage = 'Não foi possível carregar os equipamentos.';
        },
      });
  }

  tipoLabel(type: EquipmentType): string {
    return type === 'projector' ? 'Projetor' : 'Caixa de Som';
  }

  criarEquipamento() {
    const code = this.novoCodigo.trim().toUpperCase();
    const name = this.novoNome.trim();

    if (code.length < 2 || name.length < 2 || this.isSaving) {
      void this.notificationService.showToast(
        'Informe código e nome válidos (mín. 2 caracteres).',
        'warning'
      );
      return;
    }

    this.isSaving = true;
    this.apiService
      .createEquipment({ code, name, type: this.novoTipo, active: 1 })
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: async () => {
          this.novoCodigo = '';
          this.novoNome = '';
          await this.notificationService.showToast(
            'Equipamento cadastrado com sucesso!',
            'success'
          );
          this.carregarEquipamentos();
        },
        error: async (err) => {
          const msg = err?.error?.message || err?.error?.error || 'Erro ao cadastrar equipamento.';
          await this.notificationService.showToast(msg, 'danger');
        },
      });
  }

  async editarEquipamento(eq: Equipment) {
    const alert = await this.alertController.create({
      header: 'Editar equipamento',
      inputs: [
        {
          name: 'code',
          type: 'text',
          value: eq.code,
          placeholder: 'Código (ex.: P1, C1)',
        },
        {
          name: 'name',
          type: 'text',
          value: eq.name,
          placeholder: 'Nome do equipamento',
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: (data) => {
            const code = String(data?.code || '')
              .trim()
              .toUpperCase();
            const name = String(data?.name || '').trim();
            if (code.length < 2 || name.length < 2) {
              void this.notificationService.showToast(
                'Código e nome devem ter ao menos 2 caracteres.',
                'warning'
              );
              return false;
            }

            this.apiService
              .updateEquipment(eq.id, {
                code,
                name,
                type: eq.type,
                active: eq.active ?? 1,
                description: eq.description ?? null,
              })
              .subscribe({
                next: async () => {
                  await this.notificationService.showToast(
                    'Equipamento atualizado com sucesso!',
                    'success'
                  );
                  this.carregarEquipamentos();
                },
                error: async (err) => {
                  const msg =
                    err?.error?.message || err?.error?.error || 'Erro ao atualizar equipamento.';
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

  alternarManutencao(eq: Equipment) {
    const novoStatus = (eq.active ?? 1) === 1 ? 0 : 1;
    this.apiService
      .updateEquipment(eq.id, {
        code: eq.code,
        name: eq.name,
        type: eq.type,
        active: novoStatus,
        description: eq.description ?? null,
      })
      .subscribe({
        next: async () => {
          await this.notificationService.showToast(
            novoStatus === 1
              ? 'Equipamento liberado para reservas!'
              : 'Equipamento colocado em manutenção.',
            'success'
          );
          this.carregarEquipamentos();
        },
        error: async (err) => {
          const msg = err?.error?.message || 'Erro ao atualizar status do equipamento.';
          await this.notificationService.showToast(msg, 'danger');
        },
      });
  }

  async excluirEquipamento(eq: Equipment) {
    const confirmed = await this.notificationService.confirm({
      header: 'Excluir equipamento',
      message: `Deseja excluir "${eq.code} — ${eq.name}"? Equipamentos com reservas vinculadas não podem ser excluídos.`,
      confirmText: 'Excluir',
      destructive: true,
    });

    if (!confirmed) {
      return;
    }

    this.apiService.deleteEquipment(eq.id).subscribe({
      next: async () => {
        await this.notificationService.showToast('Equipamento excluído com sucesso!', 'success');
        this.carregarEquipamentos();
      },
      error: async (err) => {
        const msg = err?.error?.message || err?.error?.error || 'Erro ao excluir equipamento.';
        await this.notificationService.showToast(msg, 'danger');
      },
    });
  }

  voltar() {
    this.location.back();
  }
}
