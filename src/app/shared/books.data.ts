export interface Book {
  id: number;
  title: string;
  author: string;
}

export const BOOKS: Book[] = [
  { id: 1, title: 'Структура и интерпретация компьютерных программ', author: 'Абельсон, Сассман' },
  { id: 2, title: 'Искусство программирования', author: 'Дональд Кнут' },
  { id: 3, title: 'Введение в алгоритмы', author: 'Кормен и др.' },
  { id: 4, title: 'Мифический человеко-месяц', author: 'Фредерик Брукс' },
];
