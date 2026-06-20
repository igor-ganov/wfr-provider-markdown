import { describe, expect, it, vi } from 'vitest';
import type { FileDescriptor, FileSource } from '@web-file-reader/core';
import { descriptor } from './index';

vi.mock('marked', () => ({ marked: { parse: () => '' } }));
vi.mock('dompurify', () => ({ default: { sanitize: (html: string) => html } }));

const emptySource: FileSource = { kind: 'text', text: '' };

const file = (parts: Partial<FileDescriptor>): FileDescriptor => ({
  id: 'f',
  name: 'file',
  source: emptySource,
  ...parts,
});

describe('descriptor.canHandle', () => {
  it.each(['md', 'markdown', 'txt', 'text'])('accepts the %s extension', (extension) => {
    expect(descriptor.canHandle(file({ name: `doc.${extension}`, extension }))).toBe(true);
  });

  it.each(['pdf', 'png'])('rejects the %s extension', (extension) => {
    expect(descriptor.canHandle(file({ name: `doc.${extension}`, extension }))).toBe(false);
  });

  it.each(['text/markdown', 'text/plain'])('accepts the %s mime type', (mimeType) => {
    expect(descriptor.canHandle(file({ name: 'blob', mimeType }))).toBe(true);
  });

  it('rejects an unknown mime type with no usable extension', () => {
    expect(descriptor.canHandle(file({ name: 'blob', mimeType: 'image/png' }))).toBe(false);
  });
});

describe('descriptor.load', () => {
  it('resolves a module with render and schema', async () => {
    const loaded = await descriptor.load();
    expect(typeof loaded.render).toBe('function');
    expect(Array.isArray(loaded.settingsSchema)).toBe(true);
    expect(loaded.defaultSettings).toBeDefined();
  });
});
