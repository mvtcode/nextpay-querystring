import CustomException from '../exceptions';
import { FieldDescriptionContainer } from '../models/fieldDescription';
import DataType from '../models/literalDataTypes';
import { Filter } from '../models/nodes';
import { Token } from '../models/tokens';
import ValidationResult from '../models/validations';
import { dataTypeNotSupportedException } from '../utils/exceptions';
import stringToData from '../utils/stringToData';

class FmFilter extends Filter {
  supportedTypes: DataType[] = [DataType.STRING];

  variables: Token[];

  word: Token;

  constructor(variables: Token[], word: Token) {
    super();
    this.variables = variables;
    this.word = word;
  }

  validate(fdCon: FieldDescriptionContainer): ValidationResult {
    try {
      // eslint-disable-next-line no-restricted-syntax
      for (const v of this.variables) {
        const type = fdCon.getFieldDescription(v)!.dataType;
        if (!this.supportedTypes.includes(type)) {
          throw dataTypeNotSupportedException(type);
        }
        fdCon.incOccurrence(v);
      }

      // FmFilter only works with STRING
      stringToData(DataType.STRING)(this.word);
      return new ValidationResult(true, undefined);
    } catch (err: any) {
      const exception = new CustomException(`FmFilter: ${err.message}`);
      return new ValidationResult(false, exception);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  toMongoCriteria(_fdCon: FieldDescriptionContainer): string {
    throw new Error('Method not implemented.');
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  toMySqlCriteria(_fdCon: FieldDescriptionContainer): string {
    throw new Error('Method not implemented.');
  }
}

export { FmFilter };
