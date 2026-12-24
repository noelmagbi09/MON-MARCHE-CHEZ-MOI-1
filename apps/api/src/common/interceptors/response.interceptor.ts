import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ok } from '../response';

/**
 * Enveloppe toutes les réponses de succès dans le format standardisé
 * { success, data, meta }. Les erreurs sont gérées par AllExceptionsFilter.
 */
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, any> {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        if (data && typeof data === 'object' && 'success' in data) {
          return data; // déjà enveloppé
        }
        return ok(data);
      }),
    );
  }
}
