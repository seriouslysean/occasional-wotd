import { describe, expect, it } from 'vitest';

import { getWordRedirects } from '#utils/word-redirects';

describe('getWordRedirects', () => {
  it('sends the address a word had without its accented letter to the page it has now', () => {
    expect(getWordRedirects(['ice cream', 'sacr\u00e9 bleu'], '/blog'))
      .toEqual({ '/word/sacr-bleu': '/blog/word/sacre-bleu/' });
  });

  it.each([
    ['whose old address is the page of another word', ['caf\u00e9', 'caf']],
    ['that had no address but the word list\'s own', ['\u00e0']],
  ])('redirects no word %s', (_kind, words) => {
    expect(getWordRedirects(words, '/')).toEqual({});
  });
});
