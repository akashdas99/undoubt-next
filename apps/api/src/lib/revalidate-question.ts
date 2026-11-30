import { Logger } from '@nestjs/common';
import { REVALIDATE_SECRET_HEADER } from '@workspace/constants';

const logger = new Logger('RevalidateQuestion');

export async function revalidateQuestion(webOrigin: string, slug: string) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    logger.warn('REVALIDATE_SECRET is not set; question cache not revalidated');
    return;
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(`${webOrigin}/api/revalidate`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          [REVALIDATE_SECRET_HEADER]: secret,
        },
        body: JSON.stringify({ slug }),
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) return;
    } catch {
      // retried below
    }
  }
  logger.warn(`Failed to revalidate question cache for slug "${slug}"`);
}
