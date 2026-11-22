/*
    READ-ONLY audit for legacy CMS/content tables.
    Safe to execute against the target SQL Server database.
    This script does not update, delete, or create database objects.
*/
SET NOCOUNT ON;

DECLARE @Candidates TABLE (TableName sysname PRIMARY KEY);
INSERT INTO @Candidates (TableName)
VALUES
    (N'ProductGroups'),
    (N'Products'),
    (N'ProductSpecifications'),
    (N'ProductFaqs'),
    (N'HeroSlides'),
    (N'SiteSettings'),
    (N'CustomerFeedback'),
    (N'CustomerProfiles'),
    (N'Orders'),
    (N'OrderItems'),
    (N'OrderStatusHistory'),
    (N'Surveys'),
    (N'SurveyQuestions'),
    (N'SurveyResponses'),
    (N'SurveyAnswers');

-- 1. Existence and approximate row counts.
SELECT
    c.TableName,
    CASE WHEN t.object_id IS NULL THEN N'MISSING' ELSE N'EXISTS' END AS TableStatus,
    COALESCE(SUM(ps.row_count), 0) AS ApproximateRows
FROM @Candidates AS c
LEFT JOIN sys.tables AS t ON t.name = c.TableName
LEFT JOIN sys.dm_db_partition_stats AS ps
    ON ps.object_id = t.object_id
   AND ps.index_id IN (0, 1)
GROUP BY c.TableName, t.object_id
ORDER BY c.TableName;

-- 2. Foreign keys where a candidate table is either the parent or child.
SELECT
    fk.name AS ForeignKeyName,
    OBJECT_SCHEMA_NAME(fk.parent_object_id) AS ChildSchema,
    OBJECT_NAME(fk.parent_object_id) AS ChildTable,
    pc.name AS ChildColumn,
    OBJECT_SCHEMA_NAME(fk.referenced_object_id) AS ParentSchema,
    OBJECT_NAME(fk.referenced_object_id) AS ParentTable,
    rc.name AS ParentColumn,
    fk.delete_referential_action_desc AS OnDeleteAction
FROM sys.foreign_keys AS fk
JOIN sys.foreign_key_columns AS fkc ON fkc.constraint_object_id = fk.object_id
JOIN sys.columns AS pc
    ON pc.object_id = fkc.parent_object_id
   AND pc.column_id = fkc.parent_column_id
JOIN sys.columns AS rc
    ON rc.object_id = fkc.referenced_object_id
   AND rc.column_id = fkc.referenced_column_id
WHERE OBJECT_NAME(fk.parent_object_id) IN (SELECT TableName FROM @Candidates)
   OR OBJECT_NAME(fk.referenced_object_id) IN (SELECT TableName FROM @Candidates)
ORDER BY ChildTable, ForeignKeyName;

-- 3. Explicit product/order references that block dropping Products.
SELECT
    OBJECT_NAME(fkc.parent_object_id) AS ChildTable,
    pc.name AS ChildColumn,
    OBJECT_NAME(fkc.referenced_object_id) AS ParentTable,
    rc.name AS ParentColumn,
    fk.delete_referential_action_desc AS OnDeleteAction
FROM sys.foreign_keys AS fk
JOIN sys.foreign_key_columns AS fkc ON fkc.constraint_object_id = fk.object_id
JOIN sys.columns AS pc
    ON pc.object_id = fkc.parent_object_id
   AND pc.column_id = fkc.parent_column_id
JOIN sys.columns AS rc
    ON rc.object_id = fkc.referenced_object_id
   AND rc.column_id = fkc.referenced_column_id
WHERE OBJECT_NAME(fkc.referenced_object_id) = N'Products'
   OR OBJECT_NAME(fkc.parent_object_id) IN (N'OrderItems', N'ProductSpecifications', N'ProductFaqs')
ORDER BY ChildTable, ChildColumn;
