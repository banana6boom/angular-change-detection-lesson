import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-user-preview',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './user-preview.html',
})
export class UserPreviewComponent {
  protected renderCount(): string {
    console.log('UserPreviewComponent');
    return ''; // рендерит пусто: возвращать растущий счётчик нельзя — NG0100
  }
}
