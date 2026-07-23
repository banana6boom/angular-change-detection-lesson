import { ChangeDetectionStrategy, Component } from '@angular/core';
import { logRender } from '../shared/log';

@Component({
  selector: 'app-user-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-preview.html',
})
export class UserPreviewComponent {
  protected renderCount(): string {
    logRender('UserPreviewComponent', '#ad1457');
    return ''; // рендерит пусто: возвращать растущий счётчик нельзя — NG0100
  }
}
