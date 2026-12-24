import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { fail } from '../response';

interface PrismaLikeError {
  code?: string;
  message?: string;
}

/**
 * Filtre global : normalise les erreurs dans l'enveloppe API et n'expose
 * jamais de stack trace ou de secret au client.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpException');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = 'Erreur interne du serveur';
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      code = `HTTP_${status}`;
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const r = res as Record<string, any>;
        message = r.message ?? exception.message ?? message;
        if (Array.isArray(r.message)) details = r.message;
        if (typeof r.error === 'string') code = r.error;
      }
    } else if (this.isPrismaError(exception)) {
      if (exception.code === 'P2002') {
        status = HttpStatus.CONFLICT;
        code = 'CONFLICT';
        message = 'Une ressource avec ces valeurs uniques existe déjà';
      } else if (exception.code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        code = 'NOT_FOUND';
        message = 'Ressource introuvable';
      }
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    }

    if (status >= 500) {
      this.logger.error(message, (exception as Error)?.stack);
    }

    response.status(status).json(fail(code, message, details));
  }

  private isPrismaError(error: unknown): error is PrismaLikeError {
    return (
      typeof error === 'object' &&
      error !== null &&
      typeof (error as PrismaLikeError).code === 'string' &&
      (error as PrismaLikeError).code?.startsWith('P') === true
    );
  }
}
