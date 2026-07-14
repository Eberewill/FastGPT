import { describe, expect, it } from 'vitest';
import {
  createPrimaryColorScale,
  isPrimaryNavigationVisible,
  shouldShowSaas
} from '@/web/common/system/presentation';
import type { FastGPTFeConfigsType } from '@fastgpt/global/common/system/types';

const baseConfig: FastGPTFeConfigsType = {
  uploadFileMaxAmount: 1000,
  uploadFileMaxSize: 1000
};

describe('presentation config', () => {
  it('preserves FastGPT visibility defaults when presentation config is absent', () => {
    expect(isPrimaryNavigationVisible('chat', baseConfig)).toBe(true);
    expect(isPrimaryNavigationVisible('studio')).toBe(true);
    expect(shouldShowSaas(baseConfig)).toBe(true);
    expect(shouldShowSaas()).toBe(true);
  });

  it('applies configured navigation and SaaS visibility', () => {
    const config: FastGPTFeConfigsType = {
      ...baseConfig,
      presentation: {
        showSaas: false,
        navigation: {
          studio: false,
          datasets: true
        }
      }
    };

    expect(isPrimaryNavigationVisible('studio', config)).toBe(false);
    expect(isPrimaryNavigationVisible('datasets', config)).toBe(true);
    expect(isPrimaryNavigationVisible('account', config)).toBe(true);
    expect(shouldShowSaas(config)).toBe(false);
  });
});

describe('createPrimaryColorScale', () => {
  it('returns undefined for absent or invalid colors', () => {
    expect(createPrimaryColorScale()).toBeUndefined();
    expect(createPrimaryColorScale('purple')).toBeUndefined();
    expect(createPrimaryColorScale('#123')).toBeUndefined();
  });

  it('creates a complete normalized palette from the AfriTax primary color', () => {
    expect(createPrimaryColorScale('#7D4EA2')).toEqual({
      1: 'rgba(125, 78, 162, 0.1)',
      '015': 'rgba(125, 78, 162, 0.15)',
      3: 'rgba(125, 78, 162, 0.3)',
      5: 'rgba(125, 78, 162, 0.5)',
      7: 'rgba(125, 78, 162, 0.7)',
      9: 'rgba(125, 78, 162, 0.9)',
      50: '#f7f4f9',
      100: '#ede6f2',
      200: '#dbcde5',
      300: '#bea7d1',
      400: '#9e7ab9',
      500: '#8d63ad',
      600: '#7d4ea2',
      700: '#6a428a',
      800: '#583771',
      900: '#452b59'
    });
  });
});
