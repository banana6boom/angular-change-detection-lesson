import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BooksComponent } from './books/books';
import { UsersComponent } from './users/users';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.html',
  imports: [BooksComponent, UsersComponent],
})
export class AppComponent {
  protected renderCount(): string {
    console.log('AppComponent');
    return '';
  }

  protected onMove(): void {
    console.log('mousemove → App CD');
  }
}
