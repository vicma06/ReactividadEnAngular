import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

@Injectable({
  providedIn: 'root'
})
export class PostsService {
  private http = inject(HttpClient);
  private apiUrl = 'https://jsonplaceholder.typicode.com/posts';

  private postsSignal = signal<Post[]>([]);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);

  posts = this.postsSignal.asReadonly();
  loading = this.loadingSignal.asReadonly();
  error = this.errorSignal.asReadonly();

  postsCount = computed(() => this.postsSignal().length);

  constructor() {
    console.log('PostsService inicializado');
  }

  loadPosts(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.http.get<Post[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.postsSignal.set(data);
        this.loadingSignal.set(false);
      },
      error: (error) => {
        this.errorSignal.set('Error al cargar los posts');
        this.loadingSignal.set(false);
      }
    });
  }

  loadLimitedPosts(limit: number): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.http.get<Post[]>(`${this.apiUrl}?_limit=${limit}`).subscribe({
      next: (data) => {
        this.postsSignal.set(data);
        this.loadingSignal.set(false);
      },
      error: (error) => {
        this.errorSignal.set('Error al cargar los posts');
        this.loadingSignal.set(false);
      }
    });
  }

  clearPosts(): void {
    this.postsSignal.set([]);
    this.errorSignal.set(null);
  }
}
