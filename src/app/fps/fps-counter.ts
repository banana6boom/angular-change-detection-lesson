import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from '@angular/core';

@Component({
  selector: 'app-fps-counter',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './fps-counter.html',
})
export class FpsCounterComponent implements OnInit, OnDestroy {
  protected readonly fps = signal(0);
  private frames = 0;
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    // тик каждые ~16 мс: внутри зоны — каждый setInterval запускает CD → лог-шторм
    this.timer = setInterval(() => {
      this.frames++;
      this.drawFrame();
    }, 16);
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
