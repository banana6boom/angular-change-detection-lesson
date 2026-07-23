import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-ticker',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './ticker.html',
})
export class TickerComponent implements OnInit, OnDestroy {
  protected tick = 0;
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    // поле растёт каждые 500 мс; видно ли обновление — зависит от того, проверяется ли view
    this.timer = setInterval(() => (this.tick = this.tick + 1), 500);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  protected renderCount(): string {
    console.log('TickerComponent');
    return '';
  }
}
