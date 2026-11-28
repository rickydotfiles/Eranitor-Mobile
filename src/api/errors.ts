import type { AxiosError } from 'axios';
import type { ApiErrorBody } from './types';

export class ApiRequestError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
  retryAfterSeconds?: number;

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string> = {},
    retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function parseFieldErrors(errors?: string[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const entry of errors ?? []) {
    const index = entry.indexOf(':');
    if (index === -1) continue;
    const field = entry.slice(0, index).trim();
    const message = entry.slice(index + 1).trim();
    if (field) result[field] = message;
  }
  return result;
}

const fallbackByStatus: Record<number, string> = {
  400: 'Alguns dados estão inválidos. Revise e tente novamente.',
  401: 'Sua sessão expirou. Entre novamente.',
  403: 'Você não tem permissão para acessar este recurso.',
  404: 'Não encontramos o que você procura.',
  409: 'Já existe um registro com essas informações.',
  500: 'Não foi possível concluir agora. Tente novamente.',
  503: 'Serviço indisponível no momento. Tente em instantes.',
};

export function normalizeApiError(error: unknown): ApiRequestError {
  if (error instanceof ApiRequestError) return error;

  if (isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const data = error.response?.data as ApiErrorBody | string | undefined;
    const body = typeof data === 'object' && data !== null ? data : undefined;
    const message =
      body?.message ??
      (status ? fallbackByStatus[status] : undefined) ??
      'Não foi possível conectar. Verifique sua internet.';
    const retryAfter = Number(error.response?.headers?.['retry-after']);
    return new ApiRequestError(
      status,
      message,
      parseFieldErrors(body?.errors),
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
    );
  }

  if (error instanceof Error) {
    return new ApiRequestError(0, error.message);
  }

  return new ApiRequestError(0, 'Ocorreu um erro inesperado.');
}

function isAxiosError(error: unknown): error is AxiosError {
  return typeof error === 'object' && error !== null && 'isAxiosError' in error;
}

export function errorMessage(error: unknown): string {
  return normalizeApiError(error).message;
}
