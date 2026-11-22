# Final SQL / OrchardCore ownership audit

Updated: 2026-11-22  
Request: REQ-016  
Status: code refactor committed; database execution and live Tenant verification remain deployment checks.

## Final ownership

- OrchardCore / YesSQL owns all website content, including the existing `Product` and `ProductCategory` Content Types, product specifications, product FAQs, media, localization, hero content, and site settings.
- SQL Server / `MyWebAppDbContext` owns operational data only: customer profiles, orders, order items, order status history, customer feedback, surveys, survey questions, survey responses, and survey answers.
- Next.js consumes OrchardCore-backed APIs and does not define a second product catalog.

## Order contract

New order requests use:

```json
{
  "items": [
    {
      "orchardContentItemId": "the-Orchard-ContentItemId",
      "quantity": 2
    }
  ],
  "customerNote": "optional",
  "captchaToken": "…",
  "captchaAnswer": "…"
}
```

The server verifies every ID against a currently published OrchardCore `Product` Content Item. It then stores an immutable order-line snapshot in SQL: OrchardContentItemId (nullable for legacy historical rows), ProductCode, ProductName, ProductDescription, UnitPrice, CurrencyCode, and Quantity. Order history is rendered from these snapshots and does not depend on the current Orchard product.

## Recipe

The primary Recipe remains `MyWebAppLandingSite.recipe.json`, version `2.4.0`. It reuses the existing `Product` Content Type and adds `UnitPrice` (NumericField) and `CurrencyCode` (TextField) to its existing `Product` part. No parallel Product Content Type is introduced.

## SQL retirement

The old SQL catalog/site-content entities were removed from `MyWebAppDbContext` and the C# operational entity model:
- ProductGroups
- Products
- ProductSpecifications
- ProductFaqs
- HeroSlides
- SiteSettings

The order-line ProductId property and SQL Product FK were removed from the EF model. The SQL deployment script is:

`MyWebApp/Server/Data/Migrations/20261122_FinalizeOrchardCatalog.sql`

It adds the order snapshot/reference columns, removes the legacy ProductId FK/column, and drops only the retired content tables. It does not delete Orders, OrderItems, customers, feedback, or survey data. Existing ProductName/ProductCode snapshots are retained. OrchardContentItemId is nullable to preserve any historical order line that cannot be linked to an Orchard item.

**Deployment:** back up the target database, run the SQL script once, then deploy the matching application build. The user reports the database is empty, so no import/reconciliation step is required. This editing session had no connection to the target SQL Server and did not execute the script.

## Remaining verification (not new feature work)

1. Import Recipe 2.4.0 into the target OrchardCore Tenant and verify the Product fields.
2. Run the SQL retirement script on the target SQL Server after backup.
3. Run GitHub Actions build/publish and confirm EF tooling compatibility.
4. Smoke-test product listing, a multi-item order, and historical order rendering.
5. Confirm no runtime callers remain for retired `/api/newcms/admin/product*`, slide, or site-settings routes.

No additional product features are planned after these checks. Only deployment validation and bug fixes remain.
