import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReservaEquipamentosPageRoutingModule } from './reserva-equipamentos-routing.module';
import { ReservaEquipamentosPage } from './reserva-equipamentos.page';
import { ReservarEquipamentoModalComponent } from './components/reservar-equipamento-modal/reservar-equipamento-modal.component';
import { CancelarEquipamentoModalComponent } from './components/cancelar-equipamento-modal/cancelar-equipamento-modal.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ReservaEquipamentosPageRoutingModule,
    SharedModule,
  ],
  declarations: [
    ReservaEquipamentosPage,
    ReservarEquipamentoModalComponent,
    CancelarEquipamentoModalComponent,
  ],
})
export class ReservaEquipamentosPageModule {}
