import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ModalController } from '@ionic/angular/lazy';
import { firstValueFrom } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { AULAS_DISPONIVEIS } from 'src/app/constants/horarios.constants';
import { Sala } from 'src/app/models/sala.model';
import { Reservation } from 'src/app/models/reservation.model';
import { PublicTeacher } from 'src/app/models/user.model';
import { formatIsoDateBr, parseTimeSlots } from 'src/app/utils/date.util';

@Component({
  selector: 'app-detalhes-modal',
  templateUrl: './detalhes-modal.component.html',
  styleUrls: ['./detalhes-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DetalhesModalComponent implements OnInit {
  @Input() sala!: Sala;
  @Input() data!: string;
  @Input() reservas: Reservation[] = [];

  aulas = [...AULAS_DISPONIVEIS];
  resultados: { aula: string; professor: string }[] = [];

  constructor(
    private api: ApiService,
    private modalController: ModalController
  ) {}

  async ngOnInit() {
    const reservasSalaData = (this.reservas || []).filter(
      (res) => res.classId === this.sala.id && res.date === this.data
    );

    const needsTeacherLookup = reservasSalaData.some((res) => !res.teacherName);
    let professores: PublicTeacher[] = [];

    if (needsTeacherLookup) {
      try {
        const professoresResponse = await firstValueFrom(this.api.getProfessores());
        professores = professoresResponse.data || [];
      } catch {
        professores = [];
      }
    }

    this.resultados = this.aulas.map((aula) => {
      const reserva = reservasSalaData.find((res) => parseTimeSlots(res.time).includes(aula));
      if (reserva) {
        const professorNome =
          reserva.teacherName ||
          professores.find((u) => u.id === reserva.teacherId)?.name ||
          'Desconhecido';
        return { aula, professor: professorNome };
      }

      return { aula, professor: 'Disponível' };
    });
  }

  formatarData(dataISO: string): string {
    return formatIsoDateBr(dataISO);
  }

  fechar() {
    this.modalController.dismiss();
  }
}
