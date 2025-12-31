import { describe, it, expect } from 'vitest';
import { rollDice, getModifier, formatModifier } from '../utils/dice';

describe('Dice Utilities', () => {
  describe('rollDice', () => {
    it('should roll a single d20', () => {
      const result = rollDice('1d20');

      expect(result.notation).toBe('1d20');
      expect(result.rolls).toHaveLength(1);
      expect(result.rolls[0]).toBeGreaterThanOrEqual(1);
      expect(result.rolls[0]).toBeLessThanOrEqual(20);
      expect(result.total).toBe(result.rolls[0]);
    });

    it('should roll multiple dice', () => {
      const result = rollDice('3d6');

      expect(result.notation).toBe('3d6');
      expect(result.rolls).toHaveLength(3);
      result.rolls.forEach(roll => {
        expect(roll).toBeGreaterThanOrEqual(1);
        expect(roll).toBeLessThanOrEqual(6);
      });
    });

    it('should handle modifiers (addition)', () => {
      const result = rollDice('1d6+3');

      expect(result.notation).toBe('1d6+3');
      expect(result.rolls).toHaveLength(1);
      expect(result.total).toBe(result.rolls[0] + 3);
    });

    it('should handle modifiers (subtraction)', () => {
      const result = rollDice('1d6-2');

      expect(result.notation).toBe('1d6-2');
      expect(result.rolls).toHaveLength(1);
      expect(result.total).toBe(result.rolls[0] - 2);
    });

    it('should default to 1 die if count is omitted', () => {
      const result = rollDice('d20');

      expect(result.rolls).toHaveLength(1);
      expect(result.rolls[0]).toBeGreaterThanOrEqual(1);
      expect(result.rolls[0]).toBeLessThanOrEqual(20);
    });

    it('should throw error for invalid notation', () => {
      expect(() => rollDice('invalid')).toThrow('Invalid dice notation');
    });

    it('should handle complex rolls', () => {
      const result = rollDice('2d20+5');

      expect(result.rolls).toHaveLength(2);
      expect(result.total).toBe(result.rolls[0] + result.rolls[1] + 5);
    });
  });

  describe('getModifier', () => {
    it('should calculate positive modifier correctly', () => {
      expect(getModifier(16)).toBe(3);
      expect(getModifier(18)).toBe(4);
      expect(getModifier(20)).toBe(5);
    });

    it('should calculate negative modifier correctly', () => {
      expect(getModifier(8)).toBe(-1);
      expect(getModifier(6)).toBe(-2);
      expect(getModifier(4)).toBe(-3);
    });

    it('should return 0 for scores 10-11', () => {
      expect(getModifier(10)).toBe(0);
      expect(getModifier(11)).toBe(0);
    });
  });

  describe('formatModifier', () => {
    it('should format positive modifiers with +', () => {
      expect(formatModifier(16)).toBe('+3');
      expect(formatModifier(18)).toBe('+4');
    });

    it('should format negative modifiers', () => {
      expect(formatModifier(8)).toBe('-1');
      expect(formatModifier(6)).toBe('-2');
    });

    it('should format zero modifier with +', () => {
      expect(formatModifier(10)).toBe('+0');
      expect(formatModifier(11)).toBe('+0');
    });
  });
});
