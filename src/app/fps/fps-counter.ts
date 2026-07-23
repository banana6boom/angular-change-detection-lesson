import {
  ChangeDetectionStrategy,
  Component,
  inject,
  NgZone,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { logRender } from '../shared/log';

@Component({
  selector: 'app-fps-counter',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './fps-counter.html',
})
export class FpsCounterComponent implements OnInit, OnDestroy {
  // обычное поле, не signal: запись в signal будит CD и вне зоны (гибридный планировщик)
  protected fps = 0;
  private readonly zone = inject(NgZone);
  private frames = 0;
  private timer?: ReturnType<typeof setInterval>;
  private uiTimer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    // частые тики вне зоны: zone.js молчит, CD не запускается, шаблон замер
    this.zone.runOutsideAngular(() => {
      this.timer = setInterval(() => {
        this.frames++;
      }, 16);

      // раз в секунду возвращаемся в зону — Angular узнаёт об изменении
      this.uiTimer = setInterval(() => {
        this.zone.run(() => (this.fps = this.frames));
      }, 1000);
    });
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    if (this.uiTimer) clearInterval(this.uiTimer);
  }

  protected renderCount(): string {
    logRender('FpsCounterComponent', '#00838f');
    return '';
  }
}
