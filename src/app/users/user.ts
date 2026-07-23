import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { User } from '../shared/user.model';

@Component({
  selector: 'app-user',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user.html',
})
export class UserComponent {
  user = input.required<User>();

  protected readonly hits = signal(0);

  protected renderCount(): string {
    console.log('UserComponent');
    return '';
  }

  protected bump(): void {
    this.hits.set(this.hits() + 1);
  }
}
