import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch() // sin argumento: atrapa CUALQUIER excepción, no solo HttpException
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    let status: number;
    let message: string | string[];

    // Primero verificamos el tipo, ANTES de asumir que tiene getStatus()
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      // getResponse() puede ser un string simple (cuando tú lanzas
      // new UnauthorizedException('texto')) o un objeto (cuando es el
      // default de Nest/Passport/ValidationPipe, ej: { message, error, statusCode }).
      // Nos quedamos solo con el texto real, sin el statusCode/error duplicado.
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as { message: string | string[] }).message;
    } else {
      // Error inesperado (TypeORM, bcrypt, un bug cualquiera) — no tiene
      // getStatus() ni forma conocida, así que nunca debe filtrarse tal cual
      // al cliente. Lo logueamos completo para nosotros y respondemos genérico.
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Internal server error';

      this.logger.error(
        exception instanceof Error ? exception.stack : exception,
      );
    }

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.path,
    });
  }
}
