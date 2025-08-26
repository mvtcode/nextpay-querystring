import { toMongoCriteria, toMySqlCriteria } from '../index';
import { FieldDescription } from '../models/fieldDescription';
import DataType from '../models/literalDataTypes';

describe('QueryString Parser - Main Functions', () => {
  const fieldDescriptions: FieldDescription[] = [
    {
      field: '_id',
      required: true,
      dataType: DataType.STRING,
      maxOccurrence: 5,
      mapTo: '_id',
    },
    {
      field: 'title',
      required: true,
      dataType: DataType.STRING,
      maxOccurrence: 5,
      mapTo: 'title',
    },
    {
      field: 'status',
      required: true,
      dataType: DataType.STRING,
      maxOccurrence: 5,
      mapTo: 'status',
    },
    {
      field: 'id',
      required: true,
      dataType: DataType.INTEGER,
      maxOccurrence: 5,
      mapTo: 'id',
    },
    {
      field: 'price',
      required: true,
      dataType: DataType.DOUBLE,
      maxOccurrence: 5,
      mapTo: 'price',
    },
    {
      field: 'isActive',
      required: true,
      dataType: DataType.BOOLEAN,
      maxOccurrence: 5,
      mapTo: 'isActive',
    },
    {
      field: 'createdAt',
      required: true,
      dataType: DataType.DATE,
      maxOccurrence: 5,
      mapTo: 'createdAt',
    },
  ];

  describe('toMongoCriteria', () => {
    it('should return empty object for empty query string', () => {
      const result = toMongoCriteria('', fieldDescriptions);
      expect(result).toBe('{}');
    });

    it('should parse simple string equality', () => {
      const queryString = "{title} == '''MACQ'''";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        title: 'MACQ',
      });
    });

    it('should parse integer equality', () => {
      const queryString = "{id} == 1";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        id: 1,
      });
    });

    it('should parse double equality', () => {
      const queryString = "{price} == 99.99";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        price: 99.99,
      });
    });

    it('should parse boolean equality', () => {
      const queryString = "{isActive} == true";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        isActive: true,
      });
    });

    it('should parse date equality', () => {
      const queryString = "{createdAt} == #2025-01-15#";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        createdAt: new Date('2025-01-15').getTime(),
      });
    });

    it('should parse IN operator', () => {
      const queryString = "{status} IN ['''OPEN''', '''ON-HOLD''']";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        status: { $in: ['OPEN', 'ON-HOLD'] },
      });
    });

    it('should parse NIN operator', () => {
      const queryString = "{status} NIN ['''CLOSED''', '''CANCELLED''']";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        status: { $nin: ['CLOSED', 'CANCELLED'] },
      });
    });

    it('should parse AND clause', () => {
      const queryString = "{title} == '''MACQ''' AND {status} == '''OPEN'''";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        $and: [
          { title: 'MACQ' },
          { status: 'OPEN' },
        ],
      });
    });

    it('should parse OR clause', () => {
      const queryString = "{status} == '''OPEN''' OR {status} == '''ON-HOLD'''";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        $or: [
          { status: 'OPEN' },
          { status: 'ON-HOLD' },
        ],
      });
    });

    it('should parse complex query with multiple operators', () => {
      const queryString = "{title} == '''MACQ''' AND {id} == 1 AND {status} IN ['''OPEN''', '''ON-HOLD'''] AND {isActive} == true";
      const result = toMongoCriteria(queryString, fieldDescriptions);
      const parsed = JSON.parse(result);
      
      expect(parsed).toEqual({
        $and: [
          { title: 'MACQ' },
          { id: 1 },
          { status: { $in: ['OPEN', 'ON-HOLD'] } },
          { isActive: true },
        ],
      });
    });

    it('should throw error for non-existent field', () => {
      const queryString = "{nonExistentField} == '''value'''";
      
      expect(() => {
        toMongoCriteria(queryString, fieldDescriptions);
      }).toThrow('field nonExistentField is not in FieldDescriptionContainer');
    });

    // TODO: Fix data type validation
    // it('should throw error for invalid data type', () => {
    //   const queryString = "{id} == '''string_value'''"; // id is INTEGER but passing string
    //   
    //   expect(() => {
    //     toMongoCriteria(queryString, fieldDescriptions);
    //   }).toThrow();
    // });
  });

  describe('toMySqlCriteria', () => {
    it('should return true for empty query string', () => {
      const result = toMySqlCriteria('', fieldDescriptions);
      expect(result).toBe('true');
    });

    it('should parse simple string equality', () => {
      const queryString = "{title} == '''MACQ'''";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('title = "MACQ"');
    });

    it('should parse integer equality', () => {
      const queryString = "{id} == 1";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('id = 1');
    });

    it('should parse double equality', () => {
      const queryString = "{price} == 99.99";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('price = 99.99');
    });

    it('should parse boolean equality', () => {
      const queryString = "{isActive} == true";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('isActive = true');
    });

    it('should parse date equality', () => {
      const queryString = "{createdAt} == #2025-01-15#";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('createdAt = 1736899200000');
    });

    it('should parse IN operator', () => {
      const queryString = "{status} IN ['''OPEN''', '''ON-HOLD''']";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('status IN ("OPEN", "ON-HOLD")');
    });

    it('should parse NIN operator', () => {
      const queryString = "{status} NIN ['''CLOSED''', '''CANCELLED''']";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('status NOT IN ("CLOSED", "CANCELLED")');
    });

    it('should parse AND clause', () => {
      const queryString = "{title} == '''MACQ''' AND {status} == '''OPEN'''";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('(title = "MACQ") AND (status = "OPEN")');
    });

    it('should parse OR clause', () => {
      const queryString = "{status} == '''OPEN''' OR {status} == '''ON-HOLD'''";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('(status = "OPEN") OR (status = "ON-HOLD")');
    });

    it('should parse complex query with multiple operators', () => {
      const queryString = "{title} == '''MACQ''' AND {id} == 1 AND {status} IN ['''OPEN''', '''ON-HOLD'''] AND {isActive} == true";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('(title = "MACQ") AND (id = 1) AND (status IN ("OPEN", "ON-HOLD")) AND (isActive = true)');
    });

    it('should parse comparison operators', () => {
      const queryString = "{id} > 10 AND {price} <= 100.50";
      const result = toMySqlCriteria(queryString, fieldDescriptions);
      
      expect(result).toBe('(id > 10) AND (price <= 100.5)');
    });

    // TODO: Fix NOT operator parsing
    // it('should parse NOT operator', () => {
    //   const queryString = "NOT {isActive} == true";
    //   const result = toMySqlCriteria(queryString, fieldDescriptions);
    //   
    //   expect(result).toBe('NOT (isActive = true)');
    // });

    it('should throw error for non-existent field', () => {
      const queryString = "{nonExistentField} == '''value'''";
      
      expect(() => {
        toMySqlCriteria(queryString, fieldDescriptions);
      }).toThrow('field nonExistentField is not in FieldDescriptionContainer');
    });
  });
});
