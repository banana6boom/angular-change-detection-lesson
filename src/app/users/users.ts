import { ChangeDetectionStrategy, Component } from '@angular/core';
import { User } from '../shared/user.model';
import { logRender } from '../shared/log';
import { UserComponent } from './user';
import { UserPreviewComponent } from './user-preview';

@Component({
  selector: 'app-users',
  changeDetection: ChangeDetectionStrategy.Eager,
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

  protected renderCount(): string {
    logRender('UsersComponent', '#2e7d32');
    return '';
  }

  protected slowComputation(): string {
    // тяжёлый цикл в шаблоне: гоняется на каждой CD-проверке → интерфейс лагает
    let acc = 0;
    for (let i = 0; i < 5e7; i++) { acc += i % 3; }
    return ''; // подобрать 5e7 под машину лектора: лаг заметен, не фриз
  }
}
