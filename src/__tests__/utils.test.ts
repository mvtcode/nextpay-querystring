import stringToData from '../utils/stringToData';
import { formattedFieldName } from '../utils/mongo';
import DataType from '../models/literalDataTypes';
import { Token, TokenType } from '../models/tokens';

describe('Utils', () => {
  describe('stringToData', () => {
    describe('String conversion', () => {
      it('should convert string token to quoted string', () => {
        const token: Token = {
          type: TokenType.STRING,
          lexeme: "'''hello world'''",
        };

        const result = stringToData(DataType.STRING)(token);
        expect(result).toBe('"hello world"');
      });

      it('should handle empty string', () => {
        const token: Token = {
          type: TokenType.STRING,
          lexeme: "''''''",
        };

        const result = stringToData(DataType.STRING)(token);
        expect(result).toBe('""');
      });

      it('should handle string with special characters', () => {
        const token: Token = {
          type: TokenType.STRING,
          lexeme: "'''hello'world\"test'''",
        };

        const result = stringToData(DataType.STRING)(token);
        expect(result).toBe('"hello\'world\"test"');
      });
    });

    describe('Integer conversion', () => {
      it('should convert integer token to number', () => {
        const token: Token = {
          type: TokenType.INT,
          lexeme: '123',
        };

        const result = stringToData(DataType.INTEGER)(token);
        expect(result).toBe(123);
      });

      it('should handle zero', () => {
        const token: Token = {
          type: TokenType.INT,
          lexeme: '0',
        };

        const result = stringToData(DataType.INTEGER)(token);
        expect(result).toBe(0);
      });

      it('should handle negative numbers', () => {
        const token: Token = {
          type: TokenType.INT,
          lexeme: '-456',
        };

        const result = stringToData(DataType.INTEGER)(token);
        expect(result).toBe(-456);
      });
    });

    describe('Double conversion', () => {
      it('should convert double token to number', () => {
        const token: Token = {
          type: TokenType.DOUBLE,
          lexeme: '123.45',
        };

        const result = stringToData(DataType.DOUBLE)(token);
        expect(result).toBe(123.45);
      });

      it('should handle zero decimal', () => {
        const token: Token = {
          type: TokenType.DOUBLE,
          lexeme: '0.0',
        };

        const result = stringToData(DataType.DOUBLE)(token);
        expect(result).toBe(0.0);
      });

      it('should handle negative decimals', () => {
        const token: Token = {
          type: TokenType.DOUBLE,
          lexeme: '-123.456',
        };

        const result = stringToData(DataType.DOUBLE)(token);
        expect(result).toBe(-123.456);
      });

      it('should handle scientific notation', () => {
        const token: Token = {
          type: TokenType.DOUBLE,
          lexeme: '1.23e-4',
        };

        const result = stringToData(DataType.DOUBLE)(token);
        expect(result).toBe(1.23e-4);
      });
    });

    describe('Boolean conversion', () => {
      it('should convert true token to boolean', () => {
        const token: Token = {
          type: TokenType.BOOLEAN,
          lexeme: 'true',
        };

        const result = stringToData(DataType.BOOLEAN)(token);
        expect(result).toBe(true);
      });

      it('should convert false token to boolean', () => {
        const token: Token = {
          type: TokenType.BOOLEAN,
          lexeme: 'false',
        };

        const result = stringToData(DataType.BOOLEAN)(token);
        expect(result).toBe(false);
      });
    });

    describe('Date conversion', () => {
      it('should convert date token to timestamp', () => {
        const token: Token = {
          type: TokenType.DATE,
          lexeme: '#2025-01-15#',
        };

        const result = stringToData(DataType.DATE)(token);
        const expectedDate = new Date('2025-01-15').getTime();
        expect(result).toBe(expectedDate);
      });

      it('should handle date with time', () => {
        const token: Token = {
          type: TokenType.DATE,
          lexeme: '#2025-01-15T10:30:00#',
        };

        const result = stringToData(DataType.DATE)(token);
        const expectedDate = new Date('2025-01-15T10:30:00').getTime();
        expect(result).toBe(expectedDate);
      });

      it('should handle ISO date format', () => {
        const token: Token = {
          type: TokenType.DATE,
          lexeme: '#2025-01-15T10:30:00.000Z#',
        };

        const result = stringToData(DataType.DATE)(token);
        const expectedDate = new Date('2025-01-15T10:30:00.000Z').getTime();
        expect(result).toBe(expectedDate);
      });
    });

    describe('Error cases', () => {
      it('should throw error for unsupported data type', () => {
        const token: Token = {
          type: TokenType.STRING,
          lexeme: "'''test'''",
        };

        expect(() => {
          // @ts-ignore - Testing invalid data type
          stringToData('INVALID_TYPE')(token);
        }).toThrow('not existed case');
      });

      it('should handle invalid date format', () => {
        const token: Token = {
          type: TokenType.DATE,
          lexeme: '#invalid-date#',
        };

        const result = stringToData(DataType.DATE)(token);
        expect(isNaN(result as number)).toBe(true);
      });
    });
  });

  describe('formattedFieldName', () => {
    it('should format simple field name', () => {
      const result = formattedFieldName('title');
      expect(result).toBe('"title"');
    });

    it('should format field name with underscore', () => {
      const result = formattedFieldName('user_name');
      expect(result).toBe('"user_name"');
    });

    it('should format field name with numbers', () => {
      const result = formattedFieldName('field123');
      expect(result).toBe('"field123"');
    });

    it('should format field name with special characters', () => {
      const result = formattedFieldName('field-name');
      expect(result).toBe('"field-name"');
    });

    it('should format empty field name', () => {
      const result = formattedFieldName('');
      expect(result).toBe('""');
    });

    it('should format field name with spaces', () => {
      const result = formattedFieldName('field name');
      expect(result).toBe('"field name"');
    });
  });
});
