import { Routes } from '@angular/router';
import { PostsComponent } from './components/posts/posts.component';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: PostsComponent },
  { path: 'posts', component: PostsComponent },
  { path: '**', redirectTo: '/home' }
];
