import { BASE_PATHS, ROUTES } from '#constants/urls';
import { asciiSlug, slugify } from '#utils/text-utils';
import { joinBasePath } from '#utils/url-utils';

/**
 * Redirects from the addresses words had while an accented letter was left out
 * of them ("/word/sacr-bleu") to the ones they have now, for Astro's
 * `redirects`. They come from the words themselves, so each site gets its own.
 * An address that is another word's page now is that word's, and a word written
 * without one ASCII character had none.
 * @param words - Every word of the site
 * @param basePath - Base path, '/' for the root. Astro adds it to the route
 * redirected from, not to the URL redirected to
 * @returns The former route of each moved word, with the URL its page is served at
 */
export const getWordRedirects = (words: string[], basePath: string): Record<string, string> => {
  const slugs = new Set(words.map(slugify));
  return Object.fromEntries(words.flatMap((word): Array<[string, string]> => {
    const formerSlug = asciiSlug(word);
    return formerSlug && !slugs.has(formerSlug)
      ? [[`${BASE_PATHS.WORD}/${formerSlug}`, joinBasePath(ROUTES.WORD(word), basePath)]]
      : [];
  }));
};
