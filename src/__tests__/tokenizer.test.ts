import tokenize from '../tokenizing/tokenizer';
import { TokenType } from '../models/tokens';

describe('Tokenizer', () => {
  describe('Basic Tokens', () => {
    it('should tokenize variables', () => {
      const tokens = tokenize('{title}');
      expect(tokens).toHaveLength(1);
      expect(tokens[0]).toEqual({
        type: TokenType.VARIABLE,
        lexeme: '{title}',
      });
    });

    it('should tokenize string literals', () => {
      const tokens = tokenize("'''hello world'''");
      expect(tokens).toHaveLength(1);
      expect(tokens[0]).toEqual({
        type: TokenType.STRING,
        lexeme: "'''hello world'''",
      });
    });

    it('should tokenize integer literals', () => {
      const tokens = tokenize('123');
      expect(tokens).toHaveLength(1);
      expect(tokens[0]).toEqual({
        type: TokenType.INT,
        lexeme: '123',
      });
    });

    it('should tokenize double literals', () => {
      const tokens = tokenize('123.45');
      expect(tokens).toHaveLength(1);
      expect(tokens[0]).toEqual({
        type: TokenType.DOUBLE,
        lexeme: '123.45',
      });
    });

    it('should tokenize boolean literals', () => {
      const tokens = tokenize('true');
      expect(tokens).toHaveLength(1);
      expect(tokens[0]).toEqual({
        type: TokenType.BOOLEAN,
        lexeme: 'true',
      });

      const tokens2 = tokenize('false');
      expect(tokens2).toHaveLength(1);
      expect(tokens2[0]).toEqual({
        type: TokenType.BOOLEAN,
        lexeme: 'false',
      });
    });

    it('should tokenize date literals', () => {
      const tokens = tokenize('#2025-01-15#');
      expect(tokens).toHaveLength(1);
      expect(tokens[0]).toEqual({
        type: TokenType.DATE,
        lexeme: '#2025-01-15#',
      });
    });
  });

  describe('Operators', () => {
    it('should tokenize equality operators', () => {
      const tokens = tokenize('== != ===');
      expect(tokens).toHaveLength(3);
      expect(tokens[0]?.type).toBe(TokenType.DOUBLE_EQUALS);
      expect(tokens[1]?.type).toBe(TokenType.BANG_EQUAL);
      expect(tokens[2]?.type).toBe(TokenType.TRIPLE_EQUALS);
    });

    it('should tokenize comparison operators', () => {
      const tokens = tokenize('< <= > >=');
      expect(tokens).toHaveLength(4);
      expect(tokens[0]?.type).toBe(TokenType.LESS);
      expect(tokens[1]?.type).toBe(TokenType.LESS_EQUAL);
      expect(tokens[2]?.type).toBe(TokenType.GREATER);
      expect(tokens[3]?.type).toBe(TokenType.GREATER_EQUAL);
    });

    it('should tokenize array operators', () => {
      const tokens = tokenize('in nin between');
      expect(tokens).toHaveLength(3);
      expect(tokens[0]?.type).toBe(TokenType.IN);
      expect(tokens[1]?.type).toBe(TokenType.NIN);
      expect(tokens[2]?.type).toBe(TokenType.RANGE);
    });

    it('should tokenize like operators', () => {
      const tokens = tokenize('like% like %like');
      expect(tokens).toHaveLength(3);
      expect(tokens[0]?.type).toBe(TokenType.PREFIX_LIKE);
      expect(tokens[1]?.type).toBe(TokenType.MIDDLE_LIKE);
      expect(tokens[2]?.type).toBe(TokenType.SUFFIX_LIKE);
    });
  });

  describe('Clauses', () => {
    it('should tokenize logical operators', () => {
      const tokens = tokenize('and or not');
      expect(tokens).toHaveLength(3);
      expect(tokens[0]?.type).toBe(TokenType.AND);
      expect(tokens[1]?.type).toBe(TokenType.OR);
      expect(tokens[2]?.type).toBe(TokenType.NOT);
    });
  });

  describe('Brackets and Parentheses', () => {
    it('should tokenize brackets and parentheses', () => {
      const tokens = tokenize('() []');
      expect(tokens).toHaveLength(4);
      expect(tokens[0]?.type).toBe(TokenType.LEFT_PAREN);
      expect(tokens[1]?.type).toBe(TokenType.RIGHT_PAREN);
      expect(tokens[2]?.type).toBe(TokenType.LEFT_BRACKET);
      expect(tokens[3]?.type).toBe(TokenType.RIGHT_BRACKET);
    });
  });

  describe('Complex Queries', () => {
    it('should tokenize simple equality query', () => {
      const tokens = tokenize("{title} == '''hello'''");
      expect(tokens).toHaveLength(3);
      expect(tokens[0]?.type).toBe(TokenType.VARIABLE);
      expect(tokens[1]?.type).toBe(TokenType.DOUBLE_EQUALS);
      expect(tokens[2]?.type).toBe(TokenType.STRING);
    });

    it('should tokenize AND clause', () => {
      const tokens = tokenize("{title} == '''hello''' and {id} == 1");
      expect(tokens).toHaveLength(7);
      expect(tokens[0]?.type).toBe(TokenType.VARIABLE);
      expect(tokens[1]?.type).toBe(TokenType.DOUBLE_EQUALS);
      expect(tokens[2]?.type).toBe(TokenType.STRING);
      expect(tokens[3]?.type).toBe(TokenType.AND);
      expect(tokens[4]?.type).toBe(TokenType.VARIABLE);
      expect(tokens[5]?.type).toBe(TokenType.DOUBLE_EQUALS);
      expect(tokens[6]?.type).toBe(TokenType.INT);
    });

    it('should tokenize IN operator with array', () => {
      const tokens = tokenize("{status} in ['''open''', '''closed''']");
      expect(tokens).toHaveLength(6);
      expect(tokens[0]?.type).toBe(TokenType.VARIABLE);
      expect(tokens[1]?.type).toBe(TokenType.IN);
      expect(tokens[2]?.type).toBe(TokenType.LEFT_BRACKET);
      expect(tokens[3]?.type).toBe(TokenType.STRING);
      expect(tokens[4]?.type).toBe(TokenType.STRING);
      expect(tokens[5]?.type).toBe(TokenType.RIGHT_BRACKET);
    });

    it('should handle whitespace correctly', () => {
      const tokens = tokenize("  {title}  ==  '''hello'''  ");
      expect(tokens).toHaveLength(3);
      expect(tokens[0]?.type).toBe(TokenType.VARIABLE);
      expect(tokens[1]?.type).toBe(TokenType.DOUBLE_EQUALS);
      expect(tokens[2]?.type).toBe(TokenType.STRING);
    });
  });

  describe('Error Cases', () => {
    it('should throw error for invalid token', () => {
      expect(() => {
        tokenize('@invalid');
      }).toThrow();
    });

    it('should throw error for malformed variable', () => {
      expect(() => {
        tokenize('{title');
      }).toThrow();
    });

    it('should throw error for malformed string', () => {
      expect(() => {
        tokenize("'''unclosed");
      }).toThrow();
    });

    it('should throw error for malformed date', () => {
      expect(() => {
        tokenize('#unclosed');
      }).toThrow();
    });
  });
});
