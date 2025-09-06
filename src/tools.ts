import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getDbConnection } from "./database.js";

export function registerTools(server: McpServer): void {
  // Tool to test the database connection
  server.registerTool(
    "test_connection",
    {
      title: "Test Database Connection",
      description: "Tests the connection to the SQL Server database",
      inputSchema: {},
    },
    async () => {
      try {
        const connection = getDbConnection();
        const result = await connection.request().query("SELECT 1 as test");
        return {
          content: [
            {
              type: "text",
              text: `✅ Connection successful! SQL Server connection test passed: ${JSON.stringify(result.recordset)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Connection error: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool to execute a SQL query
  server.registerTool(
    "execute_query",
    {
      title: "Execute SQL Query",
      description: "Executes a SQL query on the database",
      inputSchema: {
        query: z.string().describe("The SQL query to execute"),
      },
    },
    async ({ query }: { query: string }) => {
      try {
        const connection = getDbConnection();
        const request = connection.request();

        const result = await request.query(query);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  rowsAffected: result.rowsAffected,
                  recordset: result.recordset,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error executing query: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool to retrieve detailed information about a table
  server.registerTool(
    "get_table_info",
    {
      title: "Get Table Information",
      description: "Retrieves detailed information about a specific table (columns, types, constraints, descriptions)",
      inputSchema: {
        tableName: z.string(),
      },
    },
    async ({ tableName }: { tableName: string }) => {
      try {
        const connection = getDbConnection();
        const request = connection.request();

        request.input("tableName", tableName);
        const result = await request.query(`
          SELECT 
            c.COLUMN_NAME,
            c.DATA_TYPE,
            c.IS_NULLABLE,
            c.COLUMN_DEFAULT,
            c.CHARACTER_MAXIMUM_LENGTH,
            c.NUMERIC_PRECISION,
            c.NUMERIC_SCALE,
            c.ORDINAL_POSITION,
            ep.value AS COLUMN_DESCRIPTION
          FROM INFORMATION_SCHEMA.COLUMNS c
          LEFT JOIN sys.tables t ON t.name = c.TABLE_NAME
          LEFT JOIN sys.columns sc ON sc.object_id = t.object_id AND sc.name = c.COLUMN_NAME
          LEFT JOIN sys.extended_properties ep ON ep.major_id = sc.object_id 
            AND ep.minor_id = sc.column_id 
            AND ep.name = 'MS_Description'
          WHERE c.TABLE_NAME = @tableName
          ORDER BY c.ORDINAL_POSITION
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving table information: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool to list available tables
  server.registerTool(
    "get_database_tables",
    {
      title: "Database Tables",
      description: "Lists all available tables in the database",
      inputSchema: {},
    },
    async () => {
      try {
        const connection = getDbConnection();
        const result = await connection.request().query(`
          SELECT 
            TABLE_SCHEMA,
            TABLE_NAME,
            TABLE_TYPE
          FROM INFORMATION_SCHEMA.TABLES 
          WHERE TABLE_TYPE = 'BASE TABLE'
          ORDER BY TABLE_SCHEMA, TABLE_NAME
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving tables: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool for available views
  server.registerTool(
    "get_database_views",
    {
      title: "Database Views",
      description: "Lists all available views in the database",
      inputSchema: {},
    },
    async () => {
      try {
        const connection = getDbConnection();
        const result = await connection.request().query(`
          SELECT 
            TABLE_SCHEMA,
            TABLE_NAME as VIEW_NAME,
            VIEW_DEFINITION
          FROM INFORMATION_SCHEMA.VIEWS
          ORDER BY TABLE_SCHEMA, TABLE_NAME
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving views: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool for stored procedures
  server.registerTool(
    "get_database_procedures",
    {
      title: "Stored Procedures",
      description: "Lists all stored procedures in the database",
      inputSchema: {},
    },
    async () => {
      try {
        const connection = getDbConnection();
        const result = await connection.request().query(`
          SELECT 
            ROUTINE_SCHEMA,
            ROUTINE_NAME,
            ROUTINE_TYPE,
            DATA_TYPE,
            CREATED,
            LAST_ALTERED
          FROM INFORMATION_SCHEMA.ROUTINES
          WHERE ROUTINE_TYPE = 'PROCEDURE'
          ORDER BY ROUTINE_SCHEMA, ROUTINE_NAME
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving stored procedures: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool to retrieve user-defined functions
  server.registerTool(
    "get_database_functions",
    {
      title: "Database Functions",
      description: "Lists all user-defined functions in the database",
      inputSchema: {},
    },
    async () => {
      try {
        const connection = getDbConnection();
        const result = await connection.request().query(`
          SELECT 
            ROUTINE_SCHEMA,
            ROUTINE_NAME,
            ROUTINE_TYPE,
            DATA_TYPE,
            CREATED,
            LAST_ALTERED
          FROM INFORMATION_SCHEMA.ROUTINES
          WHERE ROUTINE_TYPE = 'FUNCTION'
          ORDER BY ROUTINE_SCHEMA, ROUTINE_NAME
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving functions: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool to retrieve indexes of a table
  server.registerTool(
    "get_table_indexes",
    {
      title: "Get Table Indexes",
      description: "Retrieves all indexes of a specific table",
      inputSchema: {
        tableName: z.string().describe("The name of the table"),
      },
    },
    async ({ tableName }: { tableName: string }) => {
      try {
        const connection = getDbConnection();
        const request = connection.request();
        request.input("tableName", tableName);

        const result = await request.query(`
          SELECT 
            i.name AS IndexName,
            i.type_desc AS IndexType,
            i.is_unique AS IsUnique,
            i.is_primary_key AS IsPrimaryKey,
            STRING_AGG(c.name, ', ') WITHIN GROUP (ORDER BY ic.key_ordinal) AS Columns
          FROM sys.indexes i
          INNER JOIN sys.index_columns ic ON i.object_id = ic.object_id AND i.index_id = ic.index_id
          INNER JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
          INNER JOIN sys.tables t ON i.object_id = t.object_id
          WHERE t.name = @tableName
          GROUP BY i.name, i.type_desc, i.is_unique, i.is_primary_key
          ORDER BY i.name
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving indexes: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Outil pour récupérer les contraintes d'une table
  server.registerTool(
    "get_table_constraints",
    {
      title: "Get Table Constraints",
      description: "Retrieves all constraints of a table (primary keys, foreign keys, check, etc.)",
      inputSchema: {
        tableName: z.string().describe("The name of the table"),
      },
    },
    async ({ tableName }: { tableName: string }) => {
      try {
        const connection = getDbConnection();
        const request = connection.request();
        request.input("tableName", tableName);

        const result = await request.query(`
          SELECT 
            tc.CONSTRAINT_NAME,
            tc.CONSTRAINT_TYPE,
            kcu.COLUMN_NAME,
            rc.REFERENCED_TABLE_NAME,
            rc.REFERENCED_COLUMN_NAME,
            cc.CHECK_CLAUSE
          FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
          LEFT JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu 
            ON tc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
          LEFT JOIN INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc 
            ON tc.CONSTRAINT_NAME = rc.CONSTRAINT_NAME
          LEFT JOIN INFORMATION_SCHEMA.CHECK_CONSTRAINTS cc 
            ON tc.CONSTRAINT_NAME = cc.CONSTRAINT_NAME
          WHERE tc.TABLE_NAME = @tableName
          ORDER BY tc.CONSTRAINT_TYPE, tc.CONSTRAINT_NAME
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving constraints: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool to retrieve statistics of a table
  server.registerTool(
    "get_table_stats",
    {
      title: "Get Table Statistics",
      description: "Retrieves statistics of a table (row count, size, etc.)",
      inputSchema: {
        tableName: z.string().describe("The name of the table"),
      },
    },
    async ({ tableName }: { tableName: string }) => {
      try {
        const connection = getDbConnection();
        const request = connection.request();
        request.input("tableName", tableName);

        const result = await request.query(`
          SELECT 
            t.name AS [TableName],
            s.name AS [SchemaName],
            p.rows AS [RowCount],
            a.total_pages * 8 AS [TotalSpaceKB],
            a.used_pages * 8 AS [UsedSpaceKB],
            (a.total_pages - a.used_pages) * 8 AS [UnusedSpaceKB],
            a.data_pages * 8 AS [DataSpaceKB]
          FROM sys.tables t
          INNER JOIN sys.schemas s ON t.schema_id = s.schema_id
          INNER JOIN sys.indexes i ON t.object_id = i.object_id
          INNER JOIN sys.partitions p ON i.object_id = p.object_id AND i.index_id = p.index_id
          INNER JOIN sys.allocation_units a ON p.partition_id = a.container_id
          WHERE t.name = @tableName
            AND i.object_id > 255
            AND i.index_id <= 1
          GROUP BY t.name, s.name, p.rows, a.total_pages, a.used_pages, a.data_pages
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving statistics: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool to retrieve triggers
  server.registerTool(
    "get_database_triggers",
    {
      title: "Database Triggers",
      description: "Lists all triggers in the database",
      inputSchema: {},
    },
    async () => {
      try {
        const connection = getDbConnection();
        const result = await connection.request().query(`
          SELECT 
            t.name AS TriggerName,
            ta.name AS TableName,
            s.name AS SchemaName,
            t.type_desc AS TriggerType,
            t.is_disabled AS IsDisabled,
            t.create_date AS CreateDate,
            t.modify_date AS ModifyDate
          FROM sys.triggers t
          INNER JOIN sys.tables ta ON t.parent_id = ta.object_id
          INNER JOIN sys.schemas s ON ta.schema_id = s.schema_id
          ORDER BY s.name, ta.name, t.name
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving triggers: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool to retrieve the complete database schema
  server.registerTool(
    "get_database_schema",
    {
      title: "Database Schema Overview",
      description: "Retrieves a complete overview of the database schema",
      inputSchema: {},
    },
    async () => {
      try {
        const connection = getDbConnection();
        const result = await connection.request().query(`
          SELECT 
            'TABLE' AS ObjectType,
            TABLE_SCHEMA AS SchemaName,
            TABLE_NAME AS ObjectName,
            NULL AS Description
          FROM INFORMATION_SCHEMA.TABLES 
          WHERE TABLE_TYPE = 'BASE TABLE'
          
          UNION ALL
          
          SELECT 
            'VIEW' AS ObjectType,
            TABLE_SCHEMA AS SchemaName,
            TABLE_NAME AS ObjectName,
            NULL AS Description
          FROM INFORMATION_SCHEMA.VIEWS
          
          UNION ALL
          
          SELECT 
            'PROCEDURE' AS ObjectType,
            ROUTINE_SCHEMA AS SchemaName,
            ROUTINE_NAME AS ObjectName,
            NULL AS Description
          FROM INFORMATION_SCHEMA.ROUTINES
          WHERE ROUTINE_TYPE = 'PROCEDURE'
          
          UNION ALL
          
          SELECT 
            'FUNCTION' AS ObjectType,
            ROUTINE_SCHEMA AS SchemaName,
            ROUTINE_NAME AS ObjectName,
            NULL AS Description
          FROM INFORMATION_SCHEMA.ROUTINES
          WHERE ROUTINE_TYPE = 'FUNCTION'
          
          ORDER BY ObjectType, SchemaName, ObjectName
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving schema: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );

  // Tool to search database objects
  server.registerTool(
    "search_database_objects",
    {
      title: "Search Database Objects",
      description: "Searches all database objects (tables, views, procedures, functions) by name",
      inputSchema: {
        searchTerm: z.string().describe("The term to search for in object names"),
      },
    },
    async ({ searchTerm }: { searchTerm: string }) => {
      try {
        const connection = getDbConnection();
        const request = connection.request();
        request.input("searchTerm", `%${searchTerm}%`);

        const result = await request.query(`
          SELECT 
            'TABLE' AS ObjectType,
            TABLE_SCHEMA AS SchemaName,
            TABLE_NAME AS ObjectName
          FROM INFORMATION_SCHEMA.TABLES 
          WHERE TABLE_TYPE = 'BASE TABLE' AND TABLE_NAME LIKE @searchTerm
          
          UNION ALL
          
          SELECT 
            'VIEW' AS ObjectType,
            TABLE_SCHEMA AS SchemaName,
            TABLE_NAME AS ObjectName
          FROM INFORMATION_SCHEMA.VIEWS
          WHERE TABLE_NAME LIKE @searchTerm
          
          UNION ALL
          
          SELECT 
            'PROCEDURE' AS ObjectType,
            ROUTINE_SCHEMA AS SchemaName,
            ROUTINE_NAME AS ObjectName
          FROM INFORMATION_SCHEMA.ROUTINES
          WHERE ROUTINE_TYPE = 'PROCEDURE' AND ROUTINE_NAME LIKE @searchTerm
          
          UNION ALL
          
          SELECT 
            'FUNCTION' AS ObjectType,
            ROUTINE_SCHEMA AS SchemaName,
            ROUTINE_NAME AS ObjectName
          FROM INFORMATION_SCHEMA.ROUTINES
          WHERE ROUTINE_TYPE = 'FUNCTION' AND ROUTINE_NAME LIKE @searchTerm
          
          ORDER BY ObjectType, SchemaName, ObjectName
        `);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.recordset, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error searching: ${error instanceof Error ? error.message : "Unknown error"}`,
            },
          ],
        };
      }
    }
  );
}
