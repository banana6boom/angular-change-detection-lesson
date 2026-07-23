import {
  ChangeDetectionStrategy,
  Component,
  inject,
  NgZone,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';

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

  ngOnInit(): void {
    // частые тики не должны запускать change detection
    this.zone.runOutsideAngular(() => {
      this.timer = setInterval(() => {
        this.frames++;
        this.drawFrame();
      }, 16);
    });
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  private drawFrame(): void {
    this.fps.set(this.frames);
  }

  protected renderCount(): string {
    console.log('FpsCounterComponent');
    return '';
  }
}
