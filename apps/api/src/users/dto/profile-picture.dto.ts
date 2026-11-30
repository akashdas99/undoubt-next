import { z } from '@workspace/validations/zod';
import { createZodDto } from 'nestjs-zod';

export class ProfilePictureDto extends createZodDto(
  z.object({
    pathname: z.string().min(1),
  }),
) {}
