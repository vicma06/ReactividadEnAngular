# Reactividad en Angular 18 con Signals

Autor: [Nombre del Alumno]
Fecha: 6 de noviembre de 2025
Asignatura: [Nombre de la asignatura]

---

## 1. Objetivo

Crear una aplicación mínima en Angular 18 que consuma una API (JSONPlaceholder) usando Signals, mostrando el resultado en un único componente hijo. Se utiliza Control Flow (@if, @for) y un servicio para gestionar el consumo de la API. Sin adornos visuales.

---

## 2. Versiones y dependencias

- Angular 18.2.x
- TypeScript 5.5.x
- RxJS 7.8.x (solo para dependencias internas)
- Zona: zone.js 0.14.x

---

## 3. Estructura del proyecto

```
src/app/
├─ components/
│  └─ posts/
│     ├─ posts.component.ts
│     ├─ posts.component.html
│     └─ posts.component.css
├─ services/
│  └─ posts.service.ts
├─ app.component.ts
├─ app.config.ts
└─ app.routes.ts (no se usa, el router fue retirado)
```

---

## 4. Configuración esencial: HttpClient Provider

Para evitar el error "No provider for HttpClient", en `src/app/app.config.ts`:

```ts
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(withFetch())
  ]
};
```

- No se usa HttpClientModule en standalone. Se usa `provideHttpClient()`.
- `withFetch()` habilita la API fetch del navegador.

---

## 5. Servicio con Signals (PostsService)

Archivo: `src/app/services/posts.service.ts`

Puntos clave:
- Estado con signals (posts, loading, error).
- Señales de solo lectura expuestas al componente.
- Carga de datos con HttpClient.
- `computed` para derivar el número de posts.

Código resumido:

```ts
@Injectable({ providedIn: 'root' })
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

  loadPosts(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    this.http.get<Post[]>(this.apiUrl).subscribe({
      next: data => { this.postsSignal.set(data); this.loadingSignal.set(false); },
      error: () => { this.errorSignal.set('Error al cargar los posts'); this.loadingSignal.set(false); }
    });
  }

  loadLimitedPosts(limit: number): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    this.http.get<Post[]>(`${this.apiUrl}?_limit=${limit}`).subscribe({
      next: data => { this.postsSignal.set(data); this.loadingSignal.set(false); },
      error: () => { this.errorSignal.set('Error al cargar los posts'); this.loadingSignal.set(false); }
    });
  }

  clearPosts(): void {
    this.postsSignal.set([]);
    this.errorSignal.set(null);
  }
}
```

---

## 6. Componente hijo (PostsComponent)

Archivo: `src/app/components/posts/posts.component.ts`

- Usa `inject(PostsService)` para acceder a los signals.
- Signal local `displayLimit` (ejemplo de envolver/combinar signals).
- Un `effect` de logging (ejemplo de efecto secundario reactivo).

HTML con Control Flow:

```html
<h3>Posts desde JSONPlaceholder</h3>
<button (click)="loadPosts()">Cargar Posts</button>
<button (click)="loadLimitedPosts()">Cargar {{ displayLimit() }} Posts</button>
<button (click)="clearPosts()">Limpiar</button>
<p>Límite:
  <button (click)="changeLimit(5)">5</button>
  <button (click)="changeLimit(10)">10</button>
  <button (click)="changeLimit(20)">20</button>
</p>
<p><strong>Total posts:</strong> {{ postsService.postsCount() }}</p>
@if (postsService.loading()) { <p>Cargando...</p> }
@if (postsService.error()) { <p style="color:red">{{ postsService.error() }}</p> }
@if (postsService.posts().length > 0 && !postsService.loading()) {
  <ul>
    @for (post of postsService.posts(); track post.id) {
      <li>
        <strong>{{ post.id }}. {{ post.title }}</strong>
        <p>{{ post.body }}</p>
      </li>
    }
  </ul>
}
```

---

## 7. Componente principal mínimo

`src/app/app.component.ts`:

```ts
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PostsComponent],
  template: `<app-posts></app-posts>`
})
export class AppComponent {}
```

- Se eliminó el router para simplificar: solo se muestra el componente hijo.

---

## 8. Reactividad con Signals al consumir APIs

- Cuando llega la respuesta de `HttpClient`, se hace `postsSignal.set(data)`.
- Esto dispara automáticamente:
  - Re-render del template donde se lee `postsService.posts()`.
  - Re-cálculo de `computed` como `postsCount`.
  - Ejecución de `effect` definidos que dependan de esos signals.
- No se necesitan suscripciones manuales ni `detectChanges()`.

---

## 9. Incidencias y resolución

- Error: `No provider for HttpClient` → Solución: `provideHttpClient(withFetch())` en `app.config.ts`.
- Control Flow no funciona → Verificar Angular 18 y que la plantilla use `@if` y `@for`.
- Señales que no actualizan → Asegurarse de invocar signals con `()` en el template: `postsService.posts()`.

---

## 10. Ciclo de vida: componentes vs servicios

- Componentes: `constructor` → `ngOnInit` → (vida útil) → `ngOnDestroy`.
- Servicios `providedIn: 'root'`: singleton, su constructor se ejecuta una vez y viven toda la app.

---

## 11. Cómo ejecutar

```cmd
npm install
npm start
```

Abrir: http://localhost:4200

---

## 12. Enlace a GitHub del proyecto

Pegar aquí el enlace al repositorio una vez subido.

---

## 13. Conclusiones

- Signals simplifican la reactividad y el consumo de APIs.
- El Control Flow hace las plantillas más legibles.
- Mantener la lógica de datos en servicios favorece la escalabilidad y testeo.
