import { describe, it, expect } from 'vitest';
import { priceLabel, formatCount, isValidHttpUrl } from './format';

describe('priceLabel', () => {
  it('shows Free for FREE tools regardless of price', () => {
    expect(priceLabel({ pricingModel: 'FREE', startingPrice: '9.99' })).toBe('Free');
  });

  it('shows the starting price when present (string Decimal from the API)', () => {
    expect(priceLabel({ pricingModel: 'PAID', startingPrice: '9.99' })).toBe('From $9.99');
  });

  it('falls back to the pricing model label', () => {
    expect(priceLabel({ pricingModel: 'FREEMIUM' })).toBe('Freemium');
    expect(priceLabel({ pricingModel: 'PAID', startingPrice: '' })).toBe('Paid');
  });
});

describe('formatCount', () => {
  it('compacts thousands', () => {
    expect(formatCount(1500)).toBe('1.5K');
  });

  it('treats null/undefined as zero', () => {
    expect(formatCount(null)).toBe('0');
    expect(formatCount(undefined)).toBe('0');
  });
});

describe('isValidHttpUrl', () => {
  it('accepts http and https', () => {
    expect(isValidHttpUrl('https://example.com')).toBe(true);
    expect(isValidHttpUrl('http://example.com/path?q=1')).toBe(true);
  });

  it('rejects other protocols and garbage', () => {
    expect(isValidHttpUrl('ftp://example.com')).toBe(false);
    expect(isValidHttpUrl('not a url')).toBe(false);
    expect(isValidHttpUrl('')).toBe(false);
  });
});