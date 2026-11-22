/*
    Finalize OrchardCore product catalog ownership.

    Run once against the MyWebApp SQL Server database after taking a backup.
    This script preserves Orders and OrderItems snapshots. It removes only the
    obsolete SQL catalog/site-content tables and the legacy ProductId FK/column.
    OrchardCore Content Items remain in Orchard's own YesSQL store.
*/
SET XACT_ABORT ON;
BEGIN TRANSACTION;

IF OBJECT_ID(N'dbo.OrderItems', N'U') IS NOT NULL
BEGIN
    DECLARE @dropOrderProductFks nvarchar(max) = N'';
    SELECT @dropOrderProductFks = @dropOrderProductFks +
        N'ALTER TABLE dbo.OrderItems DROP CONSTRAINT ' + QUOTENAME(fk.name) + N';'
    FROM sys.foreign_keys fk
    WHERE fk.parent_object_id = OBJECT_ID(N'dbo.OrderItems')
      AND fk.referenced_object_id = OBJECT_ID(N'dbo.Products');

    IF LEN(@dropOrderProductFks) > 0
        EXEC sys.sp_executesql @dropOrderProductFks;

    IF COL_LENGTH(N'dbo.OrderItems', N'OrchardContentItemId') IS NULL
        ALTER TABLE dbo.OrderItems ADD OrchardContentItemId nvarchar(256) NULL;

    IF COL_LENGTH(N'dbo.OrderItems', N'ProductDescription') IS NULL
        ALTER TABLE dbo.OrderItems ADD ProductDescription nvarchar(4000) NULL;

    IF COL_LENGTH(N'dbo.OrderItems', N'UnitPrice') IS NULL
        ALTER TABLE dbo.OrderItems ADD UnitPrice decimal(18,2) NULL;

    IF COL_LENGTH(N'dbo.OrderItems', N'CurrencyCode') IS NULL
        ALTER TABLE dbo.OrderItems ADD CurrencyCode nvarchar(8) NOT NULL
            CONSTRAINT DF_OrderItems_CurrencyCode DEFAULT N'IRR';

    IF COL_LENGTH(N'dbo.OrderItems', N'ProductId') IS NOT NULL
    BEGIN
        DECLARE @dropProductIdIndexes nvarchar(max) = N'';
        SELECT @dropProductIdIndexes = @dropProductIdIndexes +
            N'DROP INDEX ' + QUOTENAME(i.name) + N' ON dbo.OrderItems;'
        FROM sys.indexes i
        INNER JOIN sys.index_columns ic
            ON ic.object_id = i.object_id AND ic.index_id = i.index_id
        INNER JOIN sys.columns col
            ON col.object_id = ic.object_id AND col.column_id = ic.column_id
        WHERE i.object_id = OBJECT_ID(N'dbo.OrderItems')
          AND i.is_primary_key = 0
          AND i.is_unique_constraint = 0
          AND col.name = N'ProductId';

        IF LEN(@dropProductIdIndexes) > 0
            EXEC sys.sp_executesql @dropProductIdIndexes;

        ALTER TABLE dbo.OrderItems DROP COLUMN ProductId;
    END;
END;

IF OBJECT_ID(N'dbo.ProductFaqs', N'U') IS NOT NULL DROP TABLE dbo.ProductFaqs;
IF OBJECT_ID(N'dbo.ProductSpecifications', N'U') IS NOT NULL DROP TABLE dbo.ProductSpecifications;
IF OBJECT_ID(N'dbo.Products', N'U') IS NOT NULL DROP TABLE dbo.Products;
IF OBJECT_ID(N'dbo.ProductGroups', N'U') IS NOT NULL DROP TABLE dbo.ProductGroups;
IF OBJECT_ID(N'dbo.HeroSlides', N'U') IS NOT NULL DROP TABLE dbo.HeroSlides;
IF OBJECT_ID(N'dbo.SiteSettings', N'U') IS NOT NULL DROP TABLE dbo.SiteSettings;

COMMIT TRANSACTION;
