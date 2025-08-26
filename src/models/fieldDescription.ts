/* eslint-disable max-classes-per-file */
import { fieldNotExistedException } from '../utils/exceptions';
import DataType from './literalDataTypes';
import { Token } from './tokens';

export interface FieldDescription {
  readonly field: string;
  readonly required: boolean;
  readonly dataType: DataType;
  readonly maxOccurrence: number;
  readonly mapTo: string;
}

export class FieldDescriptionContainer {
  readonly rules: Map<string, FieldDescription> = new Map();

  readonly fieldCounter: Map<string, number> = new Map();

  constructor(...fieldDescriptions: FieldDescription[]) {
    fieldDescriptions.forEach(fd => {
      this.rules.set(fd.field, fd);
      this.fieldCounter.set(fd.field, 0);
    });
  }

  getFieldDescription(variable: Token): FieldDescription | undefined {
    const fieldName = variable.lexeme.slice(1, variable.lexeme.length - 1);
    if (!this.rules.has(fieldName)) {
      throw fieldNotExistedException(fieldName);
    }
    return this.rules.get(fieldName);
  }

  incOccurrence(...variables: Token[]) {
    variables.forEach(v => {
      const fieldName = v.lexeme.slice(1, v.lexeme.length - 1);
      if (!this.fieldCounter.has(fieldName)) {
        throw fieldNotExistedException(fieldName);
      }
      const value = this.fieldCounter.get(fieldName) || 0;
      this.fieldCounter.set(fieldName, value + 1);
    });
  }
}
