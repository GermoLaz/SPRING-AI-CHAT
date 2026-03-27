import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8081';

  sendMessage(message: string): Observable<string> {
    const params = new HttpParams().set('message', message.trim());
    return this.http
      .get(this.API_URL, { params, responseType: 'text' })
      .pipe(catchError((error: HttpErrorResponse) => this.handleError(error)));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const message =
      error.status === 0
        ? 'No se pudo conectar con el servidor. Verifica que esté corriendo en localhost:8081.'
        : `Error ${error.status}: ${error.statusText || 'Error desconocido'}`;
    return throwError(() => new Error(message));
  }
}
