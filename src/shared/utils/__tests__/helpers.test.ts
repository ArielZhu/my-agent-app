import {
  debounce,
  deepClone,
  formatDate,
  generateRandomString,
  throttle,
  validateEmail,
  validatePhone,
} from '../helpers';

describe('Utility Functions', () => {
  describe('formatDate', () => {
    it('should format date with default YYYY-MM-DD format', () => {
      const date = new Date('2025-08-29T10:30:00Z');
      const result = formatDate(date);
      expect(result).toBe('2025-08-29');
    });

    it('should format date with MM/DD/YYYY format', () => {
      const date = new Date('2025-08-29T10:30:00Z');
      const result = formatDate(date, 'MM/DD/YYYY');
      expect(result).toBe('08/29/2025');
    });

    it('should format date with DD-MM-YYYY format', () => {
      const date = new Date('2025-08-29T10:30:00Z');
      const result = formatDate(date, 'DD-MM-YYYY');
      expect(result).toBe('29-08-2025');
    });

    it('should format timestamp', () => {
      const timestamp = Date.UTC(2025, 7, 29); // August is month 7 (0-indexed)
      const result = formatDate(timestamp);
      expect(result).toBe('2025-08-29');
    });

    it('should throw error for invalid date', () => {
      expect(() => formatDate(new Date('invalid'))).toThrow('Invalid date provided');
    });
  });

  describe('validateEmail', () => {
    it('should return true for valid email addresses', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@domain.co.uk')).toBe(true);
      expect(validateEmail('test+tag@example.org')).toBe(true);
    });

    it('should return false for invalid email addresses', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('test..test@example.com')).toBe(false);
      expect(validateEmail('')).toBe(false);
    });

    it('should return false for non-string input', () => {
      expect(validateEmail(null as any)).toBe(false);
      expect(validateEmail(undefined as any)).toBe(false);
      expect(validateEmail(123 as any)).toBe(false);
    });

    it('should handle emails with spaces', () => {
      expect(validateEmail(' test@example.com ')).toBe(true);
      expect(validateEmail('test @example.com')).toBe(false);
    });
  });

  describe('validatePhone', () => {
    it('should return true for valid Chinese phone numbers', () => {
      expect(validatePhone('13812345678')).toBe(true);
      expect(validatePhone('15987654321')).toBe(true);
      expect(validatePhone('18600000000')).toBe(true);
    });

    it('should return false for invalid phone numbers', () => {
      expect(validatePhone('12812345678')).toBe(false); // starts with 12
      expect(validatePhone('1381234567')).toBe(false); // too short
      expect(validatePhone('138123456789')).toBe(false); // too long
      expect(validatePhone('abc12345678')).toBe(false); // contains letters
      expect(validatePhone('')).toBe(false);
    });

    it('should handle phone numbers with spaces', () => {
      expect(validatePhone('138 1234 5678')).toBe(true);
      expect(validatePhone(' 13812345678 ')).toBe(true);
    });

    it('should return false for non-string input', () => {
      expect(validatePhone(null as any)).toBe(false);
      expect(validatePhone(undefined as any)).toBe(false);
      expect(validatePhone(13812345678 as any)).toBe(false);
    });
  });

  describe('deepClone', () => {
    it('should clone primitive values', () => {
      expect(deepClone(42)).toBe(42);
      expect(deepClone('hello')).toBe('hello');
      expect(deepClone(true)).toBe(true);
      expect(deepClone(null)).toBe(null);
      expect(deepClone(undefined)).toBe(undefined);
    });

    it('should clone arrays', () => {
      const original = [1, 2, { a: 3 }];
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned[2]).not.toBe(original[2]);
    });

    it('should clone objects', () => {
      const original = {
        name: 'test',
        age: 25,
        nested: {
          value: 'nested',
        },
      };
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned.nested).not.toBe(original.nested);
    });

    it('should clone dates', () => {
      const original = new Date('2025-08-29');
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned instanceof Date).toBe(true);
    });
  });

  describe('generateRandomString', () => {
    it('should generate string of specified length', () => {
      expect(generateRandomString(10)).toHaveLength(10);
      expect(generateRandomString(5)).toHaveLength(5);
    });

    it('should generate string with letters only by default', () => {
      const result = generateRandomString(100, false, false);
      expect(/^[A-Za-z]+$/.test(result)).toBe(true);
    });

    it('should include numbers when specified', () => {
      const result = generateRandomString(100, true, false);
      expect(/^[A-Za-z0-9]+$/.test(result)).toBe(true);
    });

    it('should include symbols when specified', () => {
      const result = generateRandomString(100, true, true);
      // Should only contain letters, numbers, and specified symbols
      expect(/^[A-Za-z0-9!@#$%^&*()_+\-=\[\]{}|;:,.<>?]+$/.test(result)).toBe(true);
    });

    it('should generate different strings on multiple calls', () => {
      const result1 = generateRandomString(20);
      const result2 = generateRandomString(20);
      expect(result1).not.toBe(result2);
    });
  });

  describe('throttle', () => {
    jest.useFakeTimers();

    afterEach(() => {
      jest.clearAllTimers();
    });

    it('should call function immediately on first call', () => {
      const mockFn = jest.fn();
      const throttledFn = throttle(mockFn, 1000);

      throttledFn('arg1');
      expect(mockFn).toHaveBeenCalledWith('arg1');
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('should throttle subsequent calls', () => {
      const mockFn = jest.fn();
      const throttledFn = throttle(mockFn, 1000);

      throttledFn('arg1');
      throttledFn('arg2');
      throttledFn('arg3');

      expect(mockFn).toHaveBeenCalledTimes(1);
      expect(mockFn).toHaveBeenCalledWith('arg1');
    });

    it('should call function after delay', () => {
      const mockFn = jest.fn();
      const throttledFn = throttle(mockFn, 1000);

      throttledFn('arg1');
      throttledFn('arg2');

      jest.advanceTimersByTime(1000);

      expect(mockFn).toHaveBeenCalledTimes(2);
      expect(mockFn).toHaveBeenLastCalledWith('arg2');
    });
  });

  describe('debounce', () => {
    jest.useFakeTimers();

    afterEach(() => {
      jest.clearAllTimers();
    });

    it('should not call function immediately', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 1000);

      debouncedFn('arg1');
      expect(mockFn).not.toHaveBeenCalled();
    });

    it('should call function after delay', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 1000);

      debouncedFn('arg1');
      jest.advanceTimersByTime(1000);

      expect(mockFn).toHaveBeenCalledWith('arg1');
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('should reset delay on subsequent calls', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 1000);

      debouncedFn('arg1');
      jest.advanceTimersByTime(500);
      debouncedFn('arg2');
      jest.advanceTimersByTime(500);

      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(500);
      expect(mockFn).toHaveBeenCalledWith('arg2');
      expect(mockFn).toHaveBeenCalledTimes(1);
    });
  });
});
