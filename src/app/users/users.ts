import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { User } from '../shared/user.model';
import { logRender } from '../shared/log';
import { UserComponent } from './user';
import { UserPreviewComponent } from './user-preview';

@Component({
  selector: 'app-users',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users.html',
  imports: [UserComponent, UserPreviewComponent],
})
export class UsersComponent {
  // обычное поле, не signal: мутабельность нужна ловушке OnPush (LIVE 2)
  protected user: User = { id: 1, name: 'Ада' };

  private readonly names = ['Ада', 'Грейс', 'Маргарет'];
  private cursor = 0;

  protected mutateName(): void {
    // мутация того же объекта: ссылка не меняется
    this.cursor = (this.cursor + 1) % this.names.length;
    this.user.name = this.names[this.cursor];
  }

  protected newReference(): void {
    // новый объект: ссылка меняется
    this.cursor = (this.cursor + 1) % this.names.length;
    this.user = { id: this.user.id + 1, name: this.names[this.cursor] };
  }

  protected mutateInTimeout(): void {
    // мутация вне синхронного контекста: в zoneless некому запустить CD → UI молчит
    setTimeout(() => {
      this.user.name = this.user.name + '!';
    }, 0);
  }

  protected readonly counter = signal(0);
  protected bumpInTimeout(): void {
    // signal.set() уведомляет Angular напрямую → точечная перерисовка даже в zoneless
    setTimeout(() => {
      this.counter.set(this.counter() + 1);
    }, 0);
  }

  protected renderCount(): string {
    logRender('UsersComponent', '#2e7d32');
    return '';
  }
}
