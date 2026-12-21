import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ReservaEquipamentosPage } from './reserva-equipamentos.page';

const routes: Routes = [
  {
    path: '',
    component: ReservaEquipamentosPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReservaEquipamentosPageRoutingModule {}
