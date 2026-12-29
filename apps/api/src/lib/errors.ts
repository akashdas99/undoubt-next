import { NotFoundException } from '@nestjs/common';

export function notFoundOrForbidden(
  entity: 'Question' | 'Answer' | 'Comment',
  action: string,
) {
  return new NotFoundException({
    statusCode: 404,
    error: `${entity.toUpperCase()}_NOT_FOUND_OR_FORBIDDEN`,
    message: `${entity} not found or you do not have permission to ${action} it`,
  });
}
