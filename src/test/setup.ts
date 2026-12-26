import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Mock URL / ResizeObserver / matchMedia in jsdom
if (typeof window.ResizeObserver === 'undefined') {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (typeof window.matchMedia === 'undefined') {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

// Avoid jsdom "Not implemented: HTMLCanvasElement.prototype.getContext" stderr noise
HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(null);

// Clear localStorage before each test
beforeEach(() => {
  window.localStorage.clear();
});
