import { afterEach, describe, expect, it, vi } from 'vitest';
import { readText } from './read-text';

describe('readText', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns text sources verbatim', async () => {
    await expect(readText({ kind: 'text', text: '# hi' })).resolves.toBe('# hi');
  });

  it('fetches and reads url sources', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('from url'));
    await expect(readText({ kind: 'url', url: 'https://example.test/a.md' })).resolves.toBe(
      'from url',
    );
    expect(fetchMock).toHaveBeenCalledWith('https://example.test/a.md');
  });

  it('reads blob sources', async () => {
    const blob = new Blob(['blob body'], { type: 'text/markdown' });
    await expect(readText({ kind: 'blob', blob })).resolves.toBe('blob body');
  });

  it('decodes bytes sources', async () => {
    const bytes = new TextEncoder().encode('byte body');
    await expect(readText({ kind: 'bytes', bytes })).resolves.toBe('byte body');
  });
});
