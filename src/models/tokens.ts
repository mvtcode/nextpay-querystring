export interface Token {
  type: TokenType;
  lexeme: string;
}

export enum TokenType {
  // single-char tokens
  LEFT_PAREN,
  RIGHT_PAREN,
  LEFT_BRACKET,
  RIGHT_BRACKET,

  // literals
  VARIABLE,
  STRING,
  INT,
  DOUBLE,
  BOOLEAN,
  DATE,

  // special-char operators
  BANG_EQUAL,
  DOUBLE_EQUALS,
  TRIPLE_EQUALS,
  GREATER,
  GREATER_EQUAL,
  LESS,
  LESS_EQUAL,

  // clauses & operators
  AND,
  OR,
  NOT,
  IN,
  NIN,
  RANGE,
  PREFIX_LIKE,
  MIDDLE_LIKE,
  SUFFIX_LIKE,
  NLIKE,
  NLIKE_PREFIX,
  NLIKE_SUFFIX,
  NBETWEEN,
  IS_NULL,
  IS_NOT_NULL,
}
