import { Component } from '@angular/core';
import { PostsComponent } from './components/posts/posts.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PostsComponent],
  template: `<app-posts></app-posts>`,
  styles: [`:host { display: block; padding: 8px; }`]
})
export class AppComponent {
  // Componente mínimo que solo muestra el componente hijo
}
