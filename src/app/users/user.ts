import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { User } from '../shared/user.model';
import { logRender } from '../shared/log';

@Component({
  selector: 'app-user',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user.html',
})
export class UserComponent {
  user = input.required<User>();

  protected readonly hits = signal(0);

  // объект в сигнале: ловушка update с той же ссылкой (LIVE 2)
  protected readonly profile = signal<User>({ id: 100, name: 'Линус' });
  // computed кэширует: пересчитается, только если profile реально сработал
  protected readonly upperName = computed(() => this.profile().name.toUpperCase());

  private readonly profileNames = ['Линус', 'Бьёрн', 'Деннис'];
  private profileCursor = 0;

  constructor() {
    effect(() => console.log('%ceffect', 'color:#f57c00;font-weight:600', 'profile →', this.profile().name));
  }

  protected mutateInUpdate(): void {
    this.profileCursor = (this.profileCursor + 1) % this.profileNames.length;
    this.profile.update(p => {
      // та же ссылка: Object.is считает значение равным → сигнал молчит
      p.name = this.profileNames[this.profileCursor];
      return p;
    });
  }

  protected newRefInUpdate(): void {
    this.profileCursor = (this.profileCursor + 1) % this.profileNames.length;
    // новая ссылка: сигнал срабатывает, computed и effect пересчитываются
    this.profile.update(p => ({ ...p, name: this.profileNames[this.profileCursor] }));
  }

  protected renderCount(): string {
    logRender('UserComponent', '#f57c00');
    return '';
  }

  protected bump(): void {
    this.hits.set(this.hits() + 1);
  }
}
