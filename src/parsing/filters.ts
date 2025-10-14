import { FmFilter } from './specialFilters';
import {
  EqFilter,
  NeFilter,
  LtFilter,
  LteFilter,
  GtFilter,
  GteFilter,
  PrefixLikeFilter,
  MiddleLikeFilter,
  SuffixLikeFilter,
  NLikeFilter,
  NPrefixLikeFilter,
  NSuffixLikeFilter,
  IsNullFilter,
  IsNotNullFilter,
} from './compareFilters';
import { InFilter, NinFilter, RangeFilter, NRangeFilter } from './arrayFilters';
import { Token, TokenType } from '../models/tokens';
import {
  invalidArrayFilterException,
  invalidCompareFilterException,
} from '../utils/exceptions';

const compareFilterFactory = (op: Token) => (variable: Token, value: Token) => {
  switch (op.type) {
    case TokenType.DOUBLE_EQUALS:
      return new EqFilter(variable, value);
    case TokenType.BANG_EQUAL:
      return new NeFilter(variable, value);
    case TokenType.LESS:
      return new LtFilter(variable, value);

    case TokenType.LESS_EQUAL:
      return new LteFilter(variable, value);
    case TokenType.GREATER:
      return new GtFilter(variable, value);
    case TokenType.GREATER_EQUAL:
      return new GteFilter(variable, value);

    case TokenType.PREFIX_LIKE:
      return new PrefixLikeFilter(variable, value);
    case TokenType.MIDDLE_LIKE:
      return new MiddleLikeFilter(variable, value);
    case TokenType.SUFFIX_LIKE:
      return new SuffixLikeFilter(variable, value);
    case TokenType.NLIKE:
      return new NLikeFilter(variable, value);
    case TokenType.NLIKE_PREFIX:
      return new NPrefixLikeFilter(variable, value);
    case TokenType.NLIKE_SUFFIX:
      return new NSuffixLikeFilter(variable, value);
    default:
      throw invalidCompareFilterException(op);
  }
};

const nullFilterFactory = (op: Token) => (variable: Token) => {
  switch (op.type) {
    case TokenType.IS_NULL:
      return new IsNullFilter(variable);
    case TokenType.IS_NOT_NULL:
      return new IsNotNullFilter(variable);
    default:
      throw invalidCompareFilterException(op);
  }
};

const arrayFilterFactory =
  (op: Token) => (variable: Token, values: Token[]) => {
    switch (op.type) {
      case TokenType.IN:
        return new InFilter(variable, values);
      case TokenType.NIN:
        return new NinFilter(variable, values);
      case TokenType.RANGE:
        return new RangeFilter(variable, values);
      case TokenType.NBETWEEN:
        return new NRangeFilter(variable, values);
      default:
        throw invalidArrayFilterException(op);
    }
  };

export { FmFilter, compareFilterFactory, arrayFilterFactory, nullFilterFactory };
