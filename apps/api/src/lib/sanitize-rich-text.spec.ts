import { BadRequestException } from '@nestjs/common';
import { afterEach, describe, expect, it } from 'vitest';
import { sanitizeNonEmpty, sanitizeRichText } from './sanitize-rich-text.js';

const original = process.env.NEXT_PUBLIC_CDNURL;
const image =
  '<img src="https://cdn.example.com/a.png" alt="pic" width="80" height="80">';

afterEach(() => {
  if (original === undefined) delete process.env.NEXT_PUBLIC_CDNURL;
  else process.env.NEXT_PUBLIC_CDNURL = original;
});

describe('sanitizeRichText', () => {
  it('reads the CDN host when the function runs', () => {
    delete process.env.NEXT_PUBLIC_CDNURL;
    expect(sanitizeRichText(image)).not.toContain('cdn.example.com');

    process.env.NEXT_PUBLIC_CDNURL = 'https://cdn.example.com';
    expect(sanitizeRichText(image)).toContain('https://cdn.example.com/a.png');
  });

  it('rejects an image from a different host', () => {
    process.env.NEXT_PUBLIC_CDNURL = 'https://cdn.example.com';
    expect(
      sanitizeRichText('<img src="https://evil.example/a.png" alt="">'),
    ).not.toContain('evil.example');
  });
});

describe('sanitizeNonEmpty', () => {
  it.each([
    '',
    '<p></p>',
    '<p> <br></p><ul><li></li></ul>',
    '<p>&nbsp;&#160;</p>',
    '<p>&#8203;&zwnj;&shy;</p>',
    '<script>alert(1)</script>',
    '<p><img src="https://evil.example/a.png" alt="pic"></p>',
  ])('rejects %j', (html) => {
    process.env.NEXT_PUBLIC_CDNURL = 'https://cdn.example.com';
    expect(() => sanitizeNonEmpty(html, 'Comment')).toThrow(
      BadRequestException,
    );
  });

  it.each(['<p>hi</p>', '<p>&lt;</p>', '<p>&amp;nbsp;</p>', '<p>👍</p>'])(
    'keeps %j',
    (html) => {
      expect(sanitizeNonEmpty(html, 'Comment')).toBe(html);
    },
  );

  it('keeps an allowed image without text', () => {
    process.env.NEXT_PUBLIC_CDNURL = 'https://cdn.example.com';
    expect(sanitizeNonEmpty(`<p>${image}</p>`, 'Comment')).toContain(
      'https://cdn.example.com/a.png',
    );
  });
});
