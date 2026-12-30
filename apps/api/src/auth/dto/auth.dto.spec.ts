import { describe, expect, it } from 'vitest';
import { RegisterDto } from './auth.dto.js';

const accepts = (userName: string) =>
  RegisterDto.schema.safeParse({
    name: 'Ada',
    userName,
    email: 'ada@example.com',
    password: 'long-enough',
  }).success;

describe('RegisterDto userName', () => {
  it.each(['ada', 'ada_99', 'a-b', '42', 'me'])('accepts %j', (userName) => {
    expect(accepts(userName)).toBe(true);
  });

  it.each(['Ada', 'a b', 'a.b', '..', '@ada', 'a/b', 'adé', 'ada\n', 'a'])(
    'rejects %j',
    (userName) => {
      expect(accepts(userName)).toBe(false);
    },
  );
});
