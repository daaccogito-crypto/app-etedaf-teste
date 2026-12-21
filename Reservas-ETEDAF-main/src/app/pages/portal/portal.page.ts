import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-portal',
  templateUrl: './portal.page.html',
  styleUrls: ['./portal.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PortalPage {
  readonly tagUrl = 'https://tag.etedaf.com.br';
}
