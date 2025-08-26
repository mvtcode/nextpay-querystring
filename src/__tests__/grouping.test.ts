import { toMongoCriteria, toMySqlCriteria } from '../index';
import { FieldDescription } from '../models/fieldDescription';
import DataType from '../models/literalDataTypes';

describe('QueryString Grouping Tests', () => {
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
      field: 'priority',
      required: false,
      dataType: DataType.INTEGER,
      maxOccurrence: 5,
      mapTo: 'priority',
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
    {
      field: 'category',
      required: false,
      dataType: DataType.STRING,
      maxOccurrence: 5,
      mapTo: 'category',
    },
    {
      field: 'price',
      required: false,
      dataType: DataType.DOUBLE,
      maxOccurrence: 5,
      mapTo: 'price',
    },
  ];

  describe('Simple Grouping', () => {
    it('should handle simple OR group', () => {
      const queryString = "({id} == 1 OR {id} == 2)";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $or: [
          { id: 1 },
          { id: 2 },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('(id = 1) OR (id = 2)');
    });

    it('should handle simple AND group', () => {
      const queryString = "({status} == '''ACTIVE''' AND {isActive} == true)";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          { status: 'ACTIVE' },
          { isActive: true },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('(status = "ACTIVE") AND (isActive = true)');
    });
  });

  describe('Complex Grouping', () => {
    it('should handle AND with OR group', () => {
      const queryString = "{status} == '''ACTIVE''' AND ({id} == 1 OR {title} LIKE '''tan''')";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          { status: 'ACTIVE' },
          {
            $or: [
              { id: 1 },
              { title: { $regex: 'tan', $options: 'i' } },
            ],
          },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('(status = "ACTIVE") AND ((id = 1) OR (title LIKE %"tan"%))');
    });

    it('should handle OR with AND group', () => {
      const queryString = "{status} == '''ACTIVE''' OR ({id} == 1 AND {title} LIKE '''tan''')";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $or: [
          { status: 'ACTIVE' },
          {
            $and: [
              { id: 1 },
              { title: { $regex: 'tan', $options: 'i' } },
            ],
          },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('(status = "ACTIVE") OR ((id = 1) AND (title LIKE %"tan"%))');
    });

    it('should handle nested groups', () => {
      const queryString = "({status} == '''ACTIVE''' AND ({id} == 1 OR {id} == 2)) OR ({category} == '''VIP''')";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $or: [
          {
            $and: [
              { status: 'ACTIVE' },
              {
                $or: [
                  { id: 1 },
                  { id: 2 },
                ],
              },
            ],
          },
          { category: 'VIP' },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('((status = "ACTIVE") AND ((id = 1) OR (id = 2))) OR (category = "VIP")');
    });
  });

  describe('Multiple Groups', () => {
    it('should handle multiple OR groups', () => {
      const queryString = "({id} == 1 OR {id} == 2) AND ({status} == '''ACTIVE''' OR {status} == '''PENDING''')";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          {
            $or: [
              { id: 1 },
              { id: 2 },
            ],
          },
          {
            $or: [
              { status: 'ACTIVE' },
              { status: 'PENDING' },
            ],
          },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('((id = 1) OR (id = 2)) AND ((status = "ACTIVE") OR (status = "PENDING"))');
    });

    it('should handle complex nested groups', () => {
      const queryString = "({status} == '''ACTIVE''' AND ({id} == 1 OR {id} == 2)) AND ({priority} >= 3 OR ({category} == '''VIP''' AND {isActive} == true))";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          {
            $and: [
              { status: 'ACTIVE' },
              {
                $or: [
                  { id: 1 },
                  { id: 2 },
                ],
              },
            ],
          },
          {
            $or: [
              { priority: { $gte: 3 } },
              {
                $and: [
                  { category: 'VIP' },
                  { isActive: true },
                ],
              },
            ],
          },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('((status = "ACTIVE") AND ((id = 1) OR (id = 2))) AND ((priority >= 3) OR ((category = "VIP") AND (isActive = true)))');
    });
  });

  describe('Group with IN/NIN Operators', () => {
    it('should handle group with IN operator', () => {
      const queryString = "({id} == 1 OR {id} == 2) AND {status} IN ['''ACTIVE''', '''PENDING''']";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          {
            $or: [
              { id: 1 },
              { id: 2 },
            ],
          },
          { status: { $in: ['ACTIVE', 'PENDING'] } },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('((id = 1) OR (id = 2)) AND (status IN ("ACTIVE", "PENDING"))');
    });

    it('should handle group with NIN operator', () => {
      const queryString = "({status} == '''ACTIVE''' OR {status} == '''PENDING''') AND {category} NIN ['''DELETED''', '''ARCHIVED''']";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          {
            $or: [
              { status: 'ACTIVE' },
              { status: 'PENDING' },
            ],
          },
          { category: { $nin: ['DELETED', 'ARCHIVED'] } },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('((status = "ACTIVE") OR (status = "PENDING")) AND (category NOT IN ("DELETED", "ARCHIVED"))');
    });
  });

  describe('Group with Comparison Operators', () => {
    it('should handle group with comparison operators', () => {
      const queryString = "({id} > 10 AND {id} < 100) OR ({priority} >= 5 AND {priority} <= 10)";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $or: [
          {
            $and: [
              { id: { $gt: 10 } },
              { id: { $lt: 100 } },
            ],
          },
          {
            $and: [
              { priority: { $gte: 5 } },
              { priority: { $lte: 10 } },
            ],
          },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('((id > 10) AND (id < 100)) OR ((priority >= 5) AND (priority <= 10))');
    });

    it('should handle group with date comparison', () => {
      const queryString = "({createdAt} >= #2024-01-01# AND {createdAt} <= #2024-12-31#) AND {status} == '''ACTIVE'''";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          {
            $and: [
              { createdAt: { $gte: new Date('2024-01-01').getTime() } },
              { createdAt: { $lte: new Date('2024-12-31').getTime() } },
            ],
          },
          { status: 'ACTIVE' },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('((createdAt >= 1704067200000) AND (createdAt <= 1735603200000)) AND (status = "ACTIVE")');
    });
  });

  describe('Edge Cases', () => {
    it('should handle single element in group', () => {
      const queryString = "({id} == 1) AND {status} == '''ACTIVE'''";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          { id: 1 },
          { status: 'ACTIVE' },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('(id = 1) AND (status = "ACTIVE")');
    });

    it('should handle empty group', () => {
      const queryString = "() AND {status} == '''ACTIVE'''";
      
      // This should throw an error or handle gracefully
      expect(() => {
        toMongoCriteria(queryString, fieldDescriptions);
      }).toThrow();

      expect(() => {
        toMySqlCriteria(queryString, fieldDescriptions);
      }).toThrow();
    });

    it('should handle deeply nested groups', () => {
      const queryString = "((({id} == 1 OR {id} == 2) AND {status} == '''ACTIVE''') OR {category} == '''VIP''')";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $or: [
          {
            $and: [
              {
                $or: [
                  { id: 1 },
                  { id: 2 },
                ],
              },
              { status: 'ACTIVE' },
            ],
          },
          { category: 'VIP' },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('(((id = 1) OR (id = 2)) AND (status = "ACTIVE")) OR (category = "VIP")');
    });
  });

  describe('Real-world Scenarios', () => {
    it('should handle user search with multiple conditions', () => {
      const queryString = "{status} == '''ACTIVE''' AND ({id} == 1 OR {title} LIKE '''admin''') AND ({priority} >= 3 OR {category} == '''VIP''')";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          { status: 'ACTIVE' },
          {
            $or: [
              { id: 1 },
              { title: { $regex: 'admin', $options: 'i' } },
            ],
          },
          {
            $or: [
              { priority: { $gte: 3 } },
              { category: 'VIP' },
            ],
          },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('(status = "ACTIVE") AND ((id = 1) OR (title LIKE %"admin"%)) AND ((priority >= 3) OR (category = "VIP"))');
    });

    it('should handle product filtering with complex logic', () => {
      const queryString = "({category} == '''electronics''' OR {category} == '''computers''') AND ({price} >= 100 OR {isActive} == true) AND {status} IN ['''IN_STOCK''', '''AVAILABLE''']";
      
      // MongoDB
      const mongoResult = toMongoCriteria(queryString, fieldDescriptions);
      const mongoParsed = JSON.parse(mongoResult);
      
      expect(mongoParsed).toEqual({
        $and: [
          {
            $or: [
              { category: 'electronics' },
              { category: 'computers' },
            ],
          },
          {
            $or: [
              { price: { $gte: 100 } },
              { isActive: true },
            ],
          },
          { status: { $in: ['IN_STOCK', 'AVAILABLE'] } },
        ],
      });

      // MySQL
      const mysqlResult = toMySqlCriteria(queryString, fieldDescriptions);
      expect(mysqlResult).toBe('((category = "electronics") OR (category = "computers")) AND ((price >= 100) OR (isActive = true)) AND (status IN ("IN_STOCK", "AVAILABLE"))');
    });
  });
});
