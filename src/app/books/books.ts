import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Book, BOOKS } from '../shared/books.data';

@Component({
  selector: 'app-books',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './books.html',
})
export class BooksComponent {
  protected readonly books: Book[] = BOOKS;

  protected renderCount(): string {
    console.log('BooksComponent');
    return '';
  }
}
