/**
 * Setup verification test
 * 
 * This test verifies that the testing infrastructure is working correctly.
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

describe('Project Setup', () => {
  it('should have vitest working', () => {
    expect(true).toBe(true);
  });

  it('should have fast-check working', () => {
    fc.assert(
      fc.property(fc.integer(), (n) => {
        return n + 0 === n;
      }),
      { numRuns: 100 }
    );
  });
});
