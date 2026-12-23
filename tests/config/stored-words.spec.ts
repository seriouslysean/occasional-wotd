import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ctx = { wordsDir: '' };

const storeWord = (file: string, word: string, date: string): void => {
  const filePath = path.join(ctx.wordsDir, file);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify({
    word, date, adapter: 'manual', data: [{ text: 'a definition', partOfSpeech: 'noun' }],
  }));
};

describe('astro.config.ts and the stored words', () => {
  beforeEach(() => {
    ctx.wordsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wotd-stored-words-'));
    vi.resetModules();
    // The config writes its default for each of these that is not set
    for (const name of ['SITE_URL', 'SITE_TITLE', 'SITE_DESCRIPTION', 'SITE_ID']) {
      vi.stubEnv(name, 'https://example.com');
    }
    vi.doMock('#config/paths', () => ({ createPaths: () => ({ words: ctx.wordsDir }) }));
  });

  afterEach(() => {
    vi.doUnmock('#config/paths');
    vi.unstubAllEnvs();
    fs.rmSync(ctx.wordsDir, { recursive: true, force: true });
  });

  // The content collection gives both files the entry ID 2025/a and keeps one,
  // so a word was gone before any page or warning could show it
  it('stops with both words and their dates when two files share an address', async () => {
    storeWord('2025/a.json', 'resume', '20250101');
    storeWord('2025/a/index.json', 'r\u00e9sum\u00e9', '20250102');

    // No alias reaches the project root, where Astro wants its config
    // oxlint-disable-next-line import/no-relative-parent-imports
    await expect(import('../../astro.config.ts')).rejects.toThrow(
      '"resume" (20250101) and "r\u00e9sum\u00e9" (20250102) share the address /word/resume',
    );
  });
});
