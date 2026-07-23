import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Book, BOOKS } from '../shared/books.data';
import { logRender } from '../shared/log';

@Component({
  selector: 'app-books',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './books.html',
})
export class BooksComponent {
  protected readonly books: Book[] = BOOKS;

  protected renderCount(): string {
    logRender('BooksComponent', '#1976d2');
    return '';
  }
}
