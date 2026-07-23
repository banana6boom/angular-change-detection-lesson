import {
  ChangeDetectionStrategy,
  Component,
  inject,
  NgZone,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';

declare const Zone: { current: { name: string } };

@Component({
  selector: 'app-fps-counter',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './fps-counter.html',
})
export class FpsCounterComponent implements OnInit, OnDestroy {
  protected readonly fps = signal(0);
  private readonly zone = inject(NgZone);
  private frames = 0;
  private timer?: ReturnType<typeof setInterval>;
  private uiTimer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    // частые тики не должны запускать change detection
    this.zone.runOutsideAngular(() => {
      this.timer = setInterval(() => {
        this.frames++;
        this.drawFrame();
      }, 16);

      // раз в секунду возвращаемся в зону — Angular узнаёт об изменении
      this.uiTimer = setInterval(() => {
        this.zone.run(() => this.fps.set(this.frames));
      }, 1000);
    });
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    if (this.uiTimer) clearInterval(this.uiTimer);
  }

  private drawFrame(): void {
    this.fps.set(this.frames);
  }

  protected renderCount(): string {
    console.log('FpsCounterComponent');
    return '';
  }

  protected whereAmI(): void {
    // из шаблона (внутри зоны) → 'angular'; можно сравнить с вызовом из runOutsideAngular
    console.log('isInAngularZone:', NgZone.isInAngularZone(), '| Zone:', Zone.current.name);
    this.zone.runOutsideAngular(() => {
      console.log('outside → isInAngularZone:', NgZone.isInAngularZone(), '| Zone:', Zone.current.name);
    });
  }
}
