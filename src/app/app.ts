import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BooksComponent } from './books/books';
import { FpsCounterComponent } from './fps/fps-counter';
import { TickerComponent } from './ticker/ticker';
import { UsersComponent } from './users/users';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.html',
  imports: [BooksComponent, UsersComponent, FpsCounterComponent, TickerComponent],
})
export class AppComponent {
  protected renderCount(): string {
    console.log('AppComponent');
    return '';
  }
}
