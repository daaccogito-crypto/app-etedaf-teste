import { describe, expect, it } from 'vitest';
import { environment as devEnv } from '../src/environments/environment';
import { environment as prodEnv } from '../src/environments/environment.prod';

describe('Frontend smoke tests', () => {
  it('defines valid development environment configuration', () => {
    expect(devEnv.production).toBe(false);
    expect(devEnv.apiUrl).toMatch(/^https?:\/\//);
  });

  it('defines valid production environment configuration', () => {
    expect(prodEnv.production).toBe(true);
    expect(prodEnv.apiUrl).toMatch(/^https:\/\//);
  });
});
