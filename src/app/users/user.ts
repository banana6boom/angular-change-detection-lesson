import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { User } from '../shared/user.model';

@Component({
  selector: 'app-user',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user.html',
})
export class UserComponent {
  user = input.required<User>();

  protected renderCount(): string {
    console.log('UserComponent');
    return '';
  }
}
