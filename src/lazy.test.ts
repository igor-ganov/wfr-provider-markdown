import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FileDescriptor } from '@web-file-reader/core';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { module } from './lazy';

vi.mock('marked', () => ({ marked: { parse: vi.fn(() => '<p>parsed UNSAFE</p>') } }));
vi.mock('dompurify', () => ({
  default: { sanitize: vi.fn((html: string) => html.replace('UNSAFE', '')) },
}));

const parseMock = vi.mocked(marked.parse);
const sanitizeMock = vi.mocked(DOMPurify.sanitize);

const markdownFile = (text: string): FileDescriptor => ({
  id: 'f',
  name: 'doc.md',
  source: { kind: 'text', text },
});

const htmlOf = async (file: FileDescriptor, view: string): Promise<string> => {
  const content = await module.render(file, { ...module.defaultSettings, view });
  if (content.kind !== 'single' || content.page.content.kind !== 'html') {
    throw new Error('expected a single html page');
  }
  return content.page.content.html;
};

describe('module.render rendered view', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('parses then sanitizes and returns a single html page', async () => {
    const html = await htmlOf(markdownFile('# Title'), 'rendered');
    expect(parseMock).toHaveBeenCalledOnce();
    expect(sanitizeMock).toHaveBeenCalledOnce();
    const [parseOrder] = parseMock.mock.invocationCallOrder;
    const [sanitizeOrder] = sanitizeMock.mock.invocationCallOrder;
    expect(parseOrder ?? 0).toBeLessThan(sanitizeOrder ?? 0);
    // The sanitize mock strips the UNSAFE marker, proving sanitization is applied.
    expect(html).toBe('<p>parsed </p>');
  });

  it('forwards gfm and breaks options to marked', async () => {
    await module.render(markdownFile('# Title'), {
      gfm: true,
      breaks: true,
      view: 'rendered',
    });
    expect(parseMock).toHaveBeenCalledWith('# Title', {
      gfm: true,
      breaks: true,
      async: false,
    });
  });
});

describe('module.render source view', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns escaped pre/code without invoking marked', async () => {
    const html = await htmlOf(markdownFile('<b>&"x"</b>'), 'source');
    expect(parseMock).not.toHaveBeenCalled();
    expect(html).toBe('<pre><code>&lt;b&gt;&amp;"x"&lt;/b&gt;</code></pre>');
  });
});

describe('module schema', () => {
  it('declares gfm, breaks and view fields with expected defaults', () => {
    expect(module.defaultSettings).toEqual({ gfm: true, breaks: false, view: 'rendered' });
  });
});
