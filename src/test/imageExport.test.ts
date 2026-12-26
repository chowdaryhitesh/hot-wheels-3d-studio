import { describe, expect, it } from 'vitest';
import { sanitizeFileName } from '../utils/imageExport';

describe('imageExport utilities', () => {
  it('sanitizes path traversal, special characters, and whitespace', () => {
    expect(sanitizeFileName('../../etc/passwd')).toBe('etc-passwd');
    expect(sanitizeFileName('Crimson Apex GT-R #07!')).toBe('crimson-apex-gt-r-07');
    expect(sanitizeFileName('   My__Custom\\Car:V8?   ')).toBe('my-custom-car-v8');
    expect(sanitizeFileName('---///---')).toBe('diecast-car');
    expect(sanitizeFileName('')).toBe('diecast-car');
  });
});
