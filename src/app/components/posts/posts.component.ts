import { Component, OnInit, OnDestroy, inject, signal, effect } from '@angular/core';
import { PostsService } from '../../services/posts.service';

@Component({
  selector: 'app-posts',
  standalone: true,
  imports: [],
  templateUrl: './posts.component.html',
  styleUrl: './posts.component.css'
})
export class PostsComponent implements OnInit, OnDestroy {
  postsService = inject(PostsService);
  displayLimit = signal<number>(10);
  
  logEffect = effect(() => {
    const count = this.postsService.postsCount();
    console.log(`Posts actuales: ${count}`);
  });

  constructor() {
    console.log('Constructor PostsComponent');
  }

  ngOnInit(): void {
    console.log('ngOnInit PostsComponent');
  }

  ngOnDestroy(): void {
    console.log('ngOnDestroy PostsComponent');
  }

  loadPosts(): void {
    this.postsService.loadPosts();
  }

  loadLimitedPosts(): void {
    this.postsService.loadLimitedPosts(this.displayLimit());
  }

  changeLimit(newLimit: number): void {
    this.displayLimit.set(newLimit);
  }

  clearPosts(): void {
    this.postsService.clearPosts();
  }
}
