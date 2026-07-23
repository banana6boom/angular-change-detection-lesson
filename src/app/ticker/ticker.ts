import {
  ApplicationRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { logRender } from '../shared/log';

@Component({
  selector: 'app-ticker',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './ticker.html',
})
export class TickerComponent implements OnInit, OnDestroy {
  protected tick = 0;
  protected paused = false;
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly appRef = inject(ApplicationRef);
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    // поле растёт каждые 500 мс; видно ли обновление — зависит от того, проверяется ли view
    this.timer = setInterval(() => (this.tick = this.tick + 1), 500);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) this.cdr.detach(); // исключить view из проверок
    else this.cdr.reattach(); // вернуть view в дерево проверок
  }

  refresh(): void {
    this.cdr.detectChanges(); // проверить сейчас
  }

  markDirty(): void {
    this.cdr.markForCheck(); // пометить путь до корня
  }

  tickAll(): void {
    // ручной прогон всего приложения — например, после runOutsideAngular
    this.appRef.tick();
  }

  protected renderCount(): string {
    logRender('TickerComponent', '#c62828');
    return '';
  }
}
