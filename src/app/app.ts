import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BooksComponent } from './books/books';
import { UsersComponent } from './users/users';
import { logRender } from './shared/log';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.html',
  imports: [BooksComponent, UsersComponent],
})
export class AppComponent {
  protected renderCount(): string {
    logRender('AppComponent', '#7c4dff');
    return '';
  }
}
