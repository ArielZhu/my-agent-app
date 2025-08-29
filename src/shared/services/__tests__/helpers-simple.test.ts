import {
  deepClone,
  formatDate,
  generateRandomString,
  validateEmail,
  validatePhone,
} from '../../utils/helpers';

// 简单的Jest类型声明
declare global {
  function describe(name: string, fn: () => void): void;
  function it(name: string, fn: () => void): void;
  function expect(actual: any): {
    toBe(expected: any): void;
    toEqual(expected: any): void;
    toHaveLength(expected: number): void;
    toThrow(expected?: string): void;
    toHaveBeenCalledTimes(expected: number): void;
    toHaveBeenCalledWith(...args: any[]): void;
    toHaveBeenLastCalledWith(...args: any[]): void;
    not: {
      toBe(expected: any): void;
      toHaveBeenCalled(): void;
    };
    toBeTruthy(): void;
    toBeFalsy(): void;
  };
  function beforeEach(fn: () => void): void;
  function afterEach(fn: () => void): void;

  namespace jest {
    function fn(): any;
    function useFakeTimers(): void;
    function clearAllTimers(): void;
    function advanceTimersByTime(ms: number): void;
  }
}

describe('工具函数测试套件', () => {
  describe('formatDate 日期格式化', () => {
    it('应该正确格式化日期为 YYYY-MM-DD 格式', () => {
      const date = new Date('2025-08-29T10:30:00Z');
      const result = formatDate(date);
      expect(result).toBe('2025-08-29');
    });

    it('应该正确格式化日期为 MM/DD/YYYY 格式', () => {
      const date = new Date('2025-08-29T10:30:00Z');
      const result = formatDate(date, 'MM/DD/YYYY');
      expect(result).toBe('08/29/2025');
    });

    it('应该正确格式化日期为 DD-MM-YYYY 格式', () => {
      const date = new Date('2025-08-29T10:30:00Z');
      const result = formatDate(date, 'DD-MM-YYYY');
      expect(result).toBe('29-08-2025');
    });

    it('应该正确处理时间戳', () => {
      const timestamp = Date.UTC(2025, 7, 29); // 8月是第7个月 (从0开始)
      const result = formatDate(timestamp);
      expect(result).toBe('2025-08-29');
    });

    it('应该对无效日期抛出错误', () => {
      expect(() => formatDate(new Date('invalid'))).toThrow('Invalid date provided');
    });
  });

  describe('validateEmail 邮箱验证', () => {
    it('应该验证有效的邮箱地址', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@domain.co.uk')).toBe(true);
      expect(validateEmail('test+tag@example.org')).toBe(true);
      expect(validateEmail('123@test.io')).toBe(true);
    });

    it('应该拒绝无效的邮箱地址', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('test..test@example.com')).toBe(false);
      expect(validateEmail('')).toBe(false);
      expect(validateEmail('test@domain')).toBe(false);
    });

    it('应该处理带空格的邮箱', () => {
      expect(validateEmail(' test@example.com ')).toBe(true);
      expect(validateEmail('test @example.com')).toBe(false);
    });

    it('应该处理非字符串输入', () => {
      expect(validateEmail(null as any)).toBe(false);
      expect(validateEmail(undefined as any)).toBe(false);
      expect(validateEmail(123 as any)).toBe(false);
    });
  });

  describe('validatePhone 手机号验证', () => {
    it('应该验证有效的中国手机号', () => {
      expect(validatePhone('13812345678')).toBe(true);
      expect(validatePhone('15987654321')).toBe(true);
      expect(validatePhone('18600000000')).toBe(true);
      expect(validatePhone('17712345678')).toBe(true);
      expect(validatePhone('19912345678')).toBe(true);
    });

    it('应该拒绝无效的手机号', () => {
      expect(validatePhone('12812345678')).toBe(false); // 开头不是1[3-9]
      expect(validatePhone('1381234567')).toBe(false); // 太短
      expect(validatePhone('138123456789')).toBe(false); // 太长
      expect(validatePhone('abc12345678')).toBe(false); // 包含字母
      expect(validatePhone('')).toBe(false);
      expect(validatePhone('10012345678')).toBe(false); // 第二位不是3-9
    });

    it('应该处理带空格的手机号', () => {
      expect(validatePhone('138 1234 5678')).toBe(true);
      expect(validatePhone(' 13812345678 ')).toBe(true);
      expect(validatePhone('138-1234-5678')).toBe(false); // 包含短横线
    });
  });

  describe('deepClone 深度克隆', () => {
    it('应该克隆基本类型', () => {
      expect(deepClone(42)).toBe(42);
      expect(deepClone('hello')).toBe('hello');
      expect(deepClone(true)).toBe(true);
      expect(deepClone(null)).toBe(null);
      expect(deepClone(undefined)).toBe(undefined);
    });

    it('应该克隆数组', () => {
      const original = [1, 2, { a: 3 }];
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned[2]).not.toBe(original[2]);

      // 修改克隆的数组不应该影响原数组
      cloned[0] = 99;
      expect(original[0]).toBe(1);
    });

    it('应该克隆对象', () => {
      const original = {
        name: 'test',
        age: 25,
        nested: {
          value: 'nested',
          arr: [1, 2, 3],
        },
      };
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned.nested).not.toBe(original.nested);
      expect(cloned.nested.arr).not.toBe(original.nested.arr);

      // 修改克隆的对象不应该影响原对象
      cloned.name = 'modified';
      cloned.nested.value = 'modified';
      expect(original.name).toBe('test');
      expect(original.nested.value).toBe('nested');
    });

    it('应该克隆日期对象', () => {
      const original = new Date('2025-08-29');
      const cloned = deepClone(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned instanceof Date).toBe(true);
    });
  });

  describe('generateRandomString 随机字符串生成', () => {
    it('应该生成指定长度的字符串', () => {
      expect(generateRandomString(10)).toHaveLength(10);
      expect(generateRandomString(5)).toHaveLength(5);
      expect(generateRandomString(20)).toHaveLength(20);
    });

    it('默认应该只包含字母', () => {
      const result = generateRandomString(50, false, false);
      expect(/^[A-Za-z]+$/.test(result)).toBe(true);
    });

    it('应该包含数字（当指定时）', () => {
      const result = generateRandomString(100, true, false);
      expect(/^[A-Za-z0-9]+$/.test(result)).toBe(true);

      // 生成足够长的字符串，应该包含数字
      const longResult = generateRandomString(1000, true, false);
      expect(/\d/.test(longResult)).toBe(true);
    });

    it('应该包含符号（当指定时）', () => {
      const result = generateRandomString(100, true, true);
      expect(/^[A-Za-z0-9!@#$%^&*()_+\-=\[\]{}|;:,.<>?]+$/.test(result)).toBe(true);
    });

    it('每次调用应该生成不同的字符串', () => {
      const result1 = generateRandomString(20);
      const result2 = generateRandomString(20);
      expect(result1).not.toBe(result2);
    });

    it('应该处理边界情况', () => {
      expect(generateRandomString(0)).toHaveLength(0);
      expect(generateRandomString(1)).toHaveLength(1);
    });
  });
});
