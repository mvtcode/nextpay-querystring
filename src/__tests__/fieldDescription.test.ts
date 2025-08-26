import { FieldDescription, FieldDescriptionContainer } from '../models/fieldDescription';
import { Token, TokenType } from '../models/tokens';
import DataType from '../models/literalDataTypes';

describe('FieldDescription', () => {
  describe('FieldDescription Interface', () => {
    it('should create valid FieldDescription', () => {
      const fieldDesc: FieldDescription = {
        field: 'title',
        required: true,
        dataType: DataType.STRING,
        maxOccurrence: 5,
        mapTo: 'title',
      };

      expect(fieldDesc.field).toBe('title');
      expect(fieldDesc.required).toBe(true);
      expect(fieldDesc.dataType).toBe(DataType.STRING);
      expect(fieldDesc.maxOccurrence).toBe(5);
      expect(fieldDesc.mapTo).toBe('title');
    });
  });

  describe('FieldDescriptionContainer', () => {
    let container: FieldDescriptionContainer;
    const fieldDescriptions: FieldDescription[] = [
      {
        field: 'title',
        required: true,
        dataType: DataType.STRING,
        maxOccurrence: 3,
        mapTo: 'title',
      },
      {
        field: 'id',
        required: false,
        dataType: DataType.INTEGER,
        maxOccurrence: 2,
        mapTo: 'id',
      },
      {
        field: 'status',
        required: true,
        dataType: DataType.STRING,
        maxOccurrence: 1,
        mapTo: 'status',
      },
    ];

    beforeEach(() => {
      container = new FieldDescriptionContainer(...fieldDescriptions);
    });

    it('should initialize with field descriptions', () => {
      expect(container.rules.size).toBe(3);
      expect(container.fieldCounter.size).toBe(3);
      
      expect(container.rules.has('title')).toBe(true);
      expect(container.rules.has('id')).toBe(true);
      expect(container.rules.has('status')).toBe(true);
    });

    it('should initialize field counters to zero', () => {
      expect(container.fieldCounter.get('title')).toBe(0);
      expect(container.fieldCounter.get('id')).toBe(0);
      expect(container.fieldCounter.get('status')).toBe(0);
    });

    it('should get field description for valid variable', () => {
      const variable: Token = {
        type: TokenType.VARIABLE,
        lexeme: '{title}',
      };

      const fieldDesc = container.getFieldDescription(variable);
      expect(fieldDesc).toBeDefined();
      expect(fieldDesc!.field).toBe('title');
      expect(fieldDesc!.dataType).toBe(DataType.STRING);
    });

    it('should throw error for non-existent field', () => {
      const variable: Token = {
        type: TokenType.VARIABLE,
        lexeme: '{nonExistent}',
      };

      expect(() => {
        container.getFieldDescription(variable);
      }).toThrow('field nonExistent is not in FieldDescriptionContainer');
    });

    it('should increment occurrence for valid field', () => {
      const variable: Token = {
        type: TokenType.VARIABLE,
        lexeme: '{title}',
      };

      container.incOccurrence(variable);
      expect(container.fieldCounter.get('title')).toBe(1);

      container.incOccurrence(variable);
      expect(container.fieldCounter.get('title')).toBe(2);
    });

    it('should increment occurrence for multiple variables', () => {
      const variables: Token[] = [
        { type: TokenType.VARIABLE, lexeme: '{title}' },
        { type: TokenType.VARIABLE, lexeme: '{id}' },
        { type: TokenType.VARIABLE, lexeme: '{status}' },
      ];

      container.incOccurrence(...variables);

      expect(container.fieldCounter.get('title')).toBe(1);
      expect(container.fieldCounter.get('id')).toBe(1);
      expect(container.fieldCounter.get('status')).toBe(1);
    });

    it('should throw error when incrementing non-existent field', () => {
      const variable: Token = {
        type: TokenType.VARIABLE,
        lexeme: '{nonExistent}',
      };

      expect(() => {
        container.incOccurrence(variable);
      }).toThrow('field nonExistent is not in FieldDescriptionContainer');
    });

    it('should handle field name extraction correctly', () => {
      const variable: Token = {
        type: TokenType.VARIABLE,
        lexeme: '{complexFieldName}',
      };

      expect(() => {
        container.getFieldDescription(variable);
      }).toThrow('field complexFieldName is not in FieldDescriptionContainer');
    });

    it('should handle empty container', () => {
      const emptyContainer = new FieldDescriptionContainer();
      expect(emptyContainer.rules.size).toBe(0);
      expect(emptyContainer.fieldCounter.size).toBe(0);
    });

    it('should handle duplicate field definitions', () => {
      const duplicateFields: FieldDescription[] = [
        {
          field: 'title',
          required: true,
          dataType: DataType.STRING,
          maxOccurrence: 3,
          mapTo: 'title',
        },
        {
          field: 'title', // Duplicate field
          required: false,
          dataType: DataType.STRING,
          maxOccurrence: 5,
          mapTo: 'title_alt',
        },
      ];

      const containerWithDuplicates = new FieldDescriptionContainer(...duplicateFields);
      
      // Should only have one entry (the last one overwrites)
      expect(containerWithDuplicates.rules.size).toBe(1);
      expect(containerWithDuplicates.fieldCounter.size).toBe(1);
      
      const fieldDesc = containerWithDuplicates.rules.get('title');
      expect(fieldDesc!.mapTo).toBe('title_alt'); // Should be the last definition
    });
  });
});
