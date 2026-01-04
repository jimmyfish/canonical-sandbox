import {
  BadRequestException,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';

const logger = new Logger();

export interface SuccessResponse<T = any> {
  status: string;
  data: T | undefined;
  meta?: {
    pagination?: {
      page: number;
      perPage: number;
      totalPages: number;
      total: number;
    };
    country?: {
      id: string;
      name: string;
      isoCode: string;
      pic: string;
      accent: string;
      pdfLink?: string;
      description?: string;
      regionalCode?: number;
      picCircle?: string;
    };
    lang?: string;
    language?: string;
    categories?: {
      active?: number;
      upcoming?: number;
      archived?: number;
      all?: number;
      paid?: number;
      pending?: number;
      cancelled?: number;
    };
    navigation?: {
      offset: number;
      periodStart: string;
      periodEnd: string;
    };
    chip?: number;
    cards?: any;
  };
}

export interface FailureResponse {
  status: string;
  code: number;
  message: string;
}

export const createSuccessResponse = <T = any>(
  data?: T,
  meta?: {
    pagination?: {
      page: number;
      perPage: number;
      totalPages: number;
      total: number;
    };
    country?: {
      id: string;
      name: string;
      isoCode: string;
      pic: string;
      accent: string;
      pdfLink?: string;
      description?: string;
      regionalCode?: number;
      picCircle?: string;
    };
    lang?: string;
    language?: string;
    categories?: {
      active?: number;
      upcoming?: number;
      archived?: number;
      all?: number;
      paid?: number;
      pending?: number;
      cancelled?: number;
    };
    navigation?: {
      offset: number;
      periodStart: string;
      periodEnd: string;
    };
    chip?: number;
    cards?: any;
  },
): SuccessResponse<T> => {
  return {
    status: 'success',
    data,
    meta,
  };
};

export const createUnauthorizedResponse = (
  message: string,
  code: number,
): FailureResponse => {
  logger.error('createUnauthorizedResponse', message, code);
  throw new UnauthorizedException({
    status: 'error',
    message,
    code,
  });
};

export const createBadRequestResponse = (returns: {
  code: number;
  message: string | { path: (string | number)[]; message: string }[];
}): FailureResponse => {
  const { message, code } = returns;

  throw new BadRequestException({
    status: 'error',
    message,
    code,
  });
};

export const createInternalServerErrorResponse = (): FailureResponse => {
  throw new InternalServerErrorException();
};

