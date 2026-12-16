import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AppUpdateService } from './services/app-update.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit {
  constructor(private appUpdateService: AppUpdateService) {}

  async ngOnInit(): Promise<void> {
    await this.appUpdateService.initialize();
  }
}
