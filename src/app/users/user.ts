import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { User } from '../shared/user.model';
import { logRender } from '../shared/log';

@Component({
  selector: 'app-user',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user.html',
})
export class UserComponent {
  user = input.required<User>();

  protected renderCount(): string {
    logRender('UserComponent', '#f57c00');
    return '';
  }
}
