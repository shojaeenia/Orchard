# Work Log

## 2026-11-22 — REQ-014: OrchardCore GraphQL access and dynamic CMS migration

### Scope
- Correct the public read permission required for OrchardCore Content Item GraphQL queries.
- Keep OrchardCore as the source of truth for site content, content definitions, localization, and media.
- Keep transactional/operational data in SQL Server.
- Do not delete legacy SQL tables until all data and code dependencies have been migrated and verified.

### Investigation
- Reviewed `MyWebApp/PROJECT_TRACKER.md`, the main landing-site Recipe, the content module startup, the GraphQL module project reference, the management page, and the existing content/admin endpoints.
- Confirmed the project references `OrchardCore.ContentManagement.GraphQL` 3.0.1 and `OrchardCore.Apis.GraphQL` 3.0.1.
- Verified against OrchardCore v3.0.1 source that content GraphQL schema registration is wired by the `OrchardCore.Contents` module's GraphQL Startup, guarded by `OrchardCore.Apis.GraphQL`. There is no separate Recipe feature ID named `OrchardCore.ContentManagement.GraphQL`; adding that guessed feature ID would be incorrect.
- Verified the GraphQL permissions: `ExecuteGraphQL` permits executing GraphQL, while content reads also require `ApiViewContent`. The Anonymous role in the Recipe had only the former.
- Confirmed that the Next.js management page still contains a fixed section list and legacy endpoints. Existing SQL-backed content endpoints and frontend consumers mean tables cannot safely be dropped yet.

### Changes made
- Updated `MyWebApp/Modules/MyWebApp.Content/Recipes/MyWebAppLandingSite.recipe.json`:
  - Added `ApiViewContent` to the Anonymous role permissions alongside `ExecuteGraphQL`.
  - Incremented Recipe version from `2.2.0` to `2.3.0`.
- Updated `MyWebApp/PROJECT_TRACKER.md` with REQ-014 and tasks TASK-068 through TASK-073.

### Validation
- Parsed the Recipe as JSON during the edit and confirmed the Anonymous permissions contain both `ExecuteGraphQL` and `ApiViewContent`.
- Repository-side build, Recipe import, GraphQL introspection/query execution, and browser tests were not available in this editing session. The HTTP 400 is therefore not declared fully resolved until a real query is tested on the target Tenant.

### Pending work
1. Import Recipe 2.3.0 on the target OrchardCore Tenant.
2. Test GraphQL introspection and the exact content query. If it still fails, capture the submitted query and server-side exception; the current HTTP response is too generic to identify a query/schema issue.
3. Implement a role-protected generic Content Definition/Content Item API and replace the fixed Next.js content-management sections with a schema-driven editor.
4. Audit all references and foreign keys for legacy content tables, migrate any remaining records to OrchardCore, and only then create a reviewed SQL migration to remove unused tables.
5. Preserve SQL tables for orders, order items, order status history, customer profiles linked to orders, and operational CRM data unless a separate migration plan explicitly replaces them.

### Data safety
No SQL table, row, or migration was deleted or modified during this work.


## 2026-11-22 — REQ-015: schema-driven OrchardCore content manager

### Start log
- **Request:** complete the remaining work: generic OrchardCore content-definition/item management in Next.js, remove fixed content-type allowlists from CMS operations, audit legacy SQL tables, and safely migrate/remove only when proven safe.
- **Pre-change checks:** confirmed the management UI still uses hard-coded content sections and fixed NewCms endpoints; Orchard content endpoints still whitelist content types. Confirmed operational SQL entities have FK dependencies (Orders -> CustomerProfiles; OrderItems -> Products; ProductSpecifications/ProductFaqs -> Products; CustomerFeedback -> CustomerProfiles and optionally Orders; survey responses/answers -> CRM/customer/order/question).
- **Plan:** add role-protected generic Content Definition and Content Item endpoints based on `IContentDefinitionManager` and `IContentManager`; add a schema-driven section to the management UI while retaining operational order/customer/CRM sections; audit legacy tables and create no destructive migration until data and FK references are fully migrated.
- **Status:** In Progress. No database changes or table deletions.


### Implementation update — 2026-11-22
- Added `MyWebApp/Server/Api/OrchardContentManagementEndpoints.cs`:
  - `GET /api/cms/definitions` returns live Content Type / Part / Field definitions and settings from `IContentDefinitionManager`.
  - `GET /api/cms/items/{contentType}` and `GET /api/cms/items/{contentType}/{id}` read Orchard Content Items.
  - `POST`, `PUT`, and `DELETE /api/cms/items/{contentType}[/{id}]` use `IContentManager`; access is restricted to Administrator and SiteManager.
  - The API validates supplied part names and custom field names against the selected Orchard Definition, caps payload size, and supports draft/published state.
- Registered the generic endpoint in `Program.cs`.
- Added `MyWebApp/Frontend/app/management/DynamicContentManager.tsx` and mounted it in `/management`. The page obtains the content schema from Orchard, lists types and fields, and provides generic item create/edit/publish/remove operations.
- Removed the fixed Products / Groups / Hero Slides / Site Settings navigation entries from the management UI; order, customer, feedback, survey, and contact-message operations remain separate.
- Removed the old fixed allowlist CRUD routes from `SiteContentEndpoints`; the generic API now owns content-item management.
- Added `MyWebApp/DATA_MIGRATION_AUDIT.md` with table-by-table dependency findings and a safe migration sequence.
- CI observation: the first .NET build reported an ambiguous `ISession` reference in the new endpoint. Corrected it to `YesSql.ISession`. The subsequent run `45012650974` passed TypeScript validation and static frontend build; .NET build was still running at the last check.
- **Still blocked:** no target SQL Server connection or database backup was supplied to this repository session, so live row counts, content import, runtime API tests, and destructive table cleanup cannot be performed safely.


### CI verification — 2026-11-22
- The CI run for commit `fa548dcd6834d183cd7019d7fbdff2a1b40f6de3` completed successfully: TypeScript validation, static Next.js build, .NET solution build, ASP.NET publish, idempotent EF migration script generation, and publish-output verification all passed. Run: https://github.com/shojaeenia/Orchard/actions/runs/45012820525.
- The prior build exposed that `ContactStatusRequest` was removed with the retired allowlist block even though the contact-message status endpoint still uses it. Restored the record; the successful run above includes this correction.
- After restoring the temporary SQL order-catalog controls in the navigation, CI run `45012945036` had also passed TypeScript validation and static frontend build at the time of this log update; its .NET steps were still running. The change was limited to the frontend navigation.
- A read-only SQL audit query was added at `MyWebApp/Data/Migrations/20261122_LegacyContentTableAudit.sql`; it reports table row counts and foreign-key dependencies without modifying the database.
- No production database, Orchard Tenant, or live SQL data was accessed. No destructive SQL migration was created or executed.


### Compatibility correction — 2026-11-22
- A final frontend dependency audit found that `/orders` still loads products from `/api/newcms/products` and order submission still validates SQL `ProductId`. To avoid removing the ability to maintain the live order catalog, the existing Product Group and Product sections were restored in the navigation with explicit `(موقت)` labels. Hero Slides and Site Settings remain managed through the generic OrchardCore content manager.
- The new OrchardCore content manager is the target for the published site catalogue, but the legacy SQL product list remains a separate order-entry compatibility source until TASK-082 changes the order contract and stores ContentItemId-based product snapshots.
- CI run `45012945036` passed TypeScript validation, static frontend build, .NET solution build, and ASP.NET publish; EF CLI/migration-script steps were still running at the last check.


## 2026-11-22 — REQ-016: Finalize OrchardCore product catalog and order contract

### Start log (written before implementation)
- **User decision:** this is the final implementation stage; do not add new product features after it. The SQL Server environment is empty, so no product/order data import or historical row conversion is required.
- **Architecture target:** OrchardCore Content Items (existing `SiteProduct` definition) own products and product taxonomy/content; SQL Server owns only operational entities (customers, orders, order items, order status history, feedback, surveys and answers). Next.js remains a renderer/client.
- **Required changes:** inspect and update the main Orchard Recipe/version where required; change order submission to accept `OrchardContentItemId`; validate published products from OrchardCore; persist immutable order-line snapshots (title/code/description/unit price/currency as available); remove SQL product/catalog tables and old catalog endpoints/admin controls; update tracker and run CI.
- **Safety:** no live SQL connection or tenant was available in this session. Do not claim a migration was executed against SQL Server or that a real tenant Recipe import/runtime test passed. Any destructive schema migration must be generated and validated from the checked-in EF model/migration chain; since the database is stated empty, the final deployment should apply the consolidated schema to a fresh database.
- **Status:** In Progress. No database changes executed.


### Implementation update — REQ-016 — 2026-11-22
- Updated `MyWebAppLandingSite.recipe.json` from 2.3.0 to 2.4.0. Reused the existing Recipe `Product` Content Type and added `UnitPrice` (NumericField) and `CurrencyCode` (TextField) to the existing Product part; no duplicate Content Type was added.
- Corrected the mismatch where the public CMS endpoints queried `SiteProduct` although the Recipe defines `Product`. Both the homepage content endpoint and order catalog now query published OrchardCore `Product` Content Items and read fields from the Product part.
- Changed `POST /api/orders` contract from integer `ProductId` to string `OrchardContentItemId`. The server validates that each item is currently published in OrchardCore before creating the order.
- Added immutable order-line snapshots: OrchardContentItemId (nullable only to preserve unmapped historical rows), ProductCode, ProductName, ProductDescription, UnitPrice, CurrencyCode, and Quantity. Customer and admin order reads return the snapshot rather than querying the current product.
- Updated the order form to load `/api/products` and submit `orchardContentItemId` values.
- Retired SQL catalog/site-content APIs from `NewCmsEndpoints`, removed legacy Product/Group/Specification/FAQ/HeroSlide/SiteSetting entity models and DbSets/configuration, and removed legacy catalog entries from the management navigation. Customer profile, feedback, customer, order, and survey workflows remain.
- Added `MyWebApp/Server/Data/Migrations/20261122_FinalizeOrchardCatalog.sql`. It removes the ProductId FK/column, adds snapshot/reference columns, and drops only the retired catalog/site-content tables. It preserves Orders and OrderItems snapshot fields.
- Updated `DATA_MIGRATION_AUDIT.md` with the final ownership contract and deployment steps.
- **Validation limits:** Recipe JSON was parsed successfully during update. No SQL Server connection or OrchardCore Tenant was available; the SQL script was not executed and Recipe import/runtime tests were not possible. GitHub Actions status was not exposed by the repository status endpoint at the time of this log entry. Build/CI and smoke tests remain required before declaring deployment complete.
- **No data import:** per user confirmation, the target system is empty; no SQL-to-Orchard data transfer or record matching was needed.


### Final source consistency pass — 2026-11-22
- Parsed the final Recipe JSON and verified version 2.4.0, the existing Product Content Type, and UnitPrice field presence. Product field display positions were normalized to unique sequential positions.
- Verified source-level invariants: order DTO uses OrchardContentItemId; OperationalEndpoints contains no ProductId or SQL Product DbSet usage; homepage and order catalog query the Recipe's Product type; operational DbContext/entity files contain no SQL catalog DbSets/classes; NewCmsEndpoints no longer exposes product/catalog routes; the order form sends orchardContentItemId.
- Hardened the SQL retirement script to drop any non-PK/non-unique indexes containing OrderItems.ProductId before dropping that column.
- GitHub commit status endpoint returned no status checks for the latest source commit. Do not interpret this as a passing build. TASK-091 remains open until GitHub Actions reports a successful build/publish and the target environment passes smoke tests.


### 2026-11-22 — Deployment execution request (Recipe import + SQL apply)
- User assigned CI/build verification to themselves and requested that Recipe 2.4.0 be imported into OrchardCore and the SQL finalization script be executed with an order smoke test in this session.
- Inspected repository runtime configuration: `appsettings.json` contains placeholder SQL Server host/database/user/password values, not a usable target connection. No OrchardCore tenant URL, authenticated admin session, SQL Server connection, deployment environment, or database execution connector is available in this session.
- Therefore **Recipe import was not executed** and **SQL script was not executed**; no real order smoke test could be run. No claim of successful runtime deployment is made.
- Corrected `20261122110000_InitialOperationalSchema.cs` so a fresh/empty database is created directly with the final operational schema: no SQL Products/ProductGroups/ProductSpecifications/ProductFaqs/HeroSlides/SiteSettings tables, and OrderItems uses nullable OrchardContentItemId plus immutable ProductCode/ProductName/ProductDescription/UnitPrice/CurrencyCode/Quantity snapshots. This avoids creating obsolete tables in the first place.
- Retained the idempotent SQL retirement script for an existing empty/legacy schema. On the clean initial migration it should be safe to run as a no-op for already-final columns and absent catalog tables; it still needs execution against the actual target SQL Server.
- Recipe 2.4.0 is committed and available for import, but importing requires the target OrchardCore Tenant and an authorized admin session. A real order smoke test additionally requires a test customer account, captcha interaction, and the running application.
- **Blocking inputs for actual execution:** a reachable staging/tenant URL with an authorized OrchardCore administrator session, and a secure SQL Server connection path (do not post database passwords in chat). After access is available, import the Recipe, run the SQL script, and test a multi-item order plus historical snapshot rendering.


## 2026-11-22 — REQ-021: اصلاح ساختار Query در GraphQL صفحه اصلی

### شروع کار
- **گزارش کاربر:** درخواست POST به `/api/graphql` با HTTP 400 و خطاهای اعتبارسنجی `FIELDS_ON_CORRECT_TYPE` برای `siteConfiguration`، `siteMenuItem`، `heroSlide`، `product` و `testimonial` داخل selection setهای تودرتو.
- **تشخیص:** GraphQL OrchardCore برای هر Content Type فیلدهای Part را مستقیماً روی نوع خروجی همان Content Type منتشر می‌کند؛ Query فرانت‌اند به‌اشتباه دوباره نام Content Part هم‌نام Content Type را درخواست کرده بود. همچنین فیلدهای SiteMenuItem مستقیماً روی fragment type قرار دارند.
- **دامنه اصلاح:** حذف wrapperهای تکراری از Query و هم‌راستاسازی mapping پاسخ در Next.js با ساختار مستقیم فیلدها. قرارداد داده/مالکیت OrchardCore و localization سمت سرور بدون تغییر می‌ماند.
- **محدودیت تست:** بدون اجرای Tenant محلی کاربر، نتیجه runtime قطعی نیست؛ build/CI طبق توافق توسط کاربر انجام می‌شود.

### تغییرات
- Query صفحه اصلی برای SiteConfiguration، HeroSlide، Product و Testimonial به شکل مستقیم فیلدهای Content Type را انتخاب می‌کند.
- Fragment مربوط به SiteMenuItem فیلدهای label/url/target را مستقیم می‌خواند.
- mapping داده‌های پاسخ نیز از ساختار تو‌در‌توی اشتباه به ساختار مستقیم تغییر کرد.
- **عدم تغییر:** هیچ Recipe، دیتابیس، Migration یا محتوای Tenant تغییر داده نشده است.


## 2026-11-22 — REQ-022: اصلاح نوع فیلدهای GraphQL صفحه اصلی

### شروع کار
- **گزارش کاربر:** پاسخ کامل GraphQL شامل 213 خطای اعتبارسنجی است؛ فیلدهای متنی با selection set اشتباه `{ text }` درخواست شده‌اند.
- **شواهد Schema از پاسخ Tenant:** فیلدهای تنظیمات، منو، Hero، Product و Testimonial از نوع `String` هستند؛ بنابراین باید بدون زیرانتخاب درخواست شوند. `sku` نیز روی نوع `Product` وجود ندارد. مسیرهای رسانه‌ای `media { files { url } }` و `poster/avatar/primaryImage` در این پاسخ خطای اعتبارسنجی گزارش نکرده‌اند و فعلاً دست‌نخورده می‌مانند.
- **برنامه:** ابتدا ثبت لاگ و Tracker؛ سپس اصلاح Query و mapper برای دریافت String مستقیم، حذف `sku` نامعتبر، و حفظ خواندن سازگار با مقدار String و ساختار قدیمی `{ text }` در helper.
- **محدودیت اعتبارسنجی:** این پاسخ فقط خطاهای اعتبارسنجی GraphQL است؛ پس از اصلاح سورس، اجرای واقعی Query روی Tenant و Build/CI همچنان لازم است.

### اجرای اصلاح سورس — 2026-11-22
- اصلاح شد: تمام selectionهای `{ text }` برای فیلدهای Scalar به درخواست مستقیم فیلد تبدیل شدند؛ `sku` از Query محصول حذف شد.
- `textField` اکنون String مستقیم را می‌خواند و برای سازگاری، آبجکت دارای `text` را نیز پشتیبانی می‌کند.
- mapping توضیحات Product به فیلدهای مستقیم `description/summary` اصلاح شد؛ ارجاع منسوخ `item.product` حذف شد.
- selectionهای رسانه‌ای `media/poster/primaryImage/avatar { files { url } }` حفظ شدند؛ پاسخ Tenant برای آن‌ها خطایی گزارش نکرده بود.
- بررسی استاتیک متن فایل پس از تغییر: صفر مورد `{ text }` باقی‌مانده، `sku` حذف شده، helper رشته مستقیم را پشتیبانی می‌کند، selection رسانه‌ای حفظ شده و ارجاع `item.product` وجود ندارد.
- Commit سورس: `7d4d796d499a23f82a67c3117c77e3ec8d8ab238`.
- **اعتبارسنجی محدود:** این بررسی، آزمون استاتیک سورس است؛ Build/CI و اجرای Query روی Tenant انجام نشده‌اند و باید پس از دریافت نسخه جدید بررسی شوند.


## 2026-11-22 — REQ-023: بازبینی اصلاح GraphQL و حذف مجدد فیلد نامعتبر Product.sku

### شروع کار و کشف مغایرت
- **گزارش جدید Tenant:** Query صفحه اصلی همچنان با خطای `Cannot query field 'sku' on type 'Product'` رد می‌شود.
- **بازبینی شاخه main پیش از تغییر:** برخلاف ثبت قبلی REQ-022، نسخه فعلی `MyWebApp/Frontend/app/page.tsx` هنوز selection شامل `sku` دارد. بنابراین نتیجه ثبت‌شده قبلی با محتوای فعلی شاخه هم‌خوان نیست؛ علت این مغایرت بدون بررسی تاریخچه بیشتر فرض نمی‌شود.
- **دامنه اصلاح:** ابتدا ثبت این گزارش؛ سپس حذف `sku` از Query فعال و بازبینی mapper برای اطمینان از عدم وابستگی به آن. هیچ فیلد دیگری بدون خطای Schema حذف نمی‌شود.
- **اعتبارسنجی:** فقط بررسی استاتیک فایل و diff در این محیط؛ Build/CI و اجرای مجدد Query روی Tenant بر عهده کاربر/محیط اجراست.

### نتیجه اصلاح — 2026-11-22
- حذف شد: فیلد `sku` از selection مربوط به `product` در Query فعال `page.tsx`.
- بررسی استاتیک نسخه تازه‌خوانی‌شده از شاخه main: هیچ رخداد `sku` در فایل باقی نمانده است؛ selectionهای `summary`, `description`, `badge`, `displayOrder` و `primaryImage` حفظ شده‌اند.
- Commit سورس: `83a0e483a4669a9a96a4e8f29b2ff57116858988`.
- **تأیید نشده:** Build/CI و اجرای Query روی Tenant واقعی؛ این موارد باید پس از دریافت آخرین commit اجرا شوند.


## 2026-11-22 — REQ-024: رفع توقف پردازش GraphQL در صفحه اصلی

### شروع کار — پیش از تغییر کد
- **گزارش کاربر:** پاسخ GraphQL صحیح است؛ ایراد در مصرف پاسخ در `Frontend/app/page.tsx` قرار دارد.
- **یافته اولیه:** وقتی `siteConfiguration` خالی باشد، `config` مقدار `undefined` می‌گیرد؛ دسترسی مستقیم `config.headerMenu` خطای runtime ایجاد می‌کند. چون خطا با `.catch(()=>{})` بی‌صدا نادیده گرفته می‌شود، ادامه پردازش از جمله نگاشت `heroSlide`، `product` و `testimonial` متوقف می‌شود.
- **دامنه اصلاح:** ایمن‌سازی دسترسی به `headerMenu` در نبود SiteConfiguration، حفظ پردازش مستقل مجموعه‌های GraphQL، و جلوگیری از بلعیدن بی‌صدای خطاهای پردازش در صفحه اصلی. قرارداد GraphQL، OrchardCore، Recipe، Localization سمت سرور و دیتابیس تغییر نمی‌کنند.
- **برنامه اعتبارسنجی:** بررسی استاتیک diff و اجرای بررسی TypeScript/Build در صورت امکان؛ اجرای واقعی مرورگر و Tenant در محیط کاربر باقی می‌ماند.
- **وضعیت آغاز:** In Progress؛ این لاگ پیش از تغییر کد ثبت شد.


### نتیجه اصلاح — 2026-11-22
- `config.headerMenu` به `config?.headerMenu` تغییر کرد؛ نبود SiteConfiguration دیگر مانع اجرای mapperهای HeroSlide/Product/Testimonial نمی‌شود.
- پاسخ GraphQL اکنون با `payload?.data || {}` خوانده می‌شود تا نبود data باعث خطای دسترسی نشود؛ خطاهای GraphQL در Console ثبت می‌شوند و خطاهای HTTP/پردازش نیز دیگر بی‌صدا بلعیده نمی‌شوند.
- تغییر فقط در `MyWebApp/Frontend/app/page.tsx` انجام شد؛ هیچ تغییری در Query/schema، OrchardCore، Recipe، Localization سمت سرور یا دیتابیس ایجاد نشد.
- Commit کد: `5b21994dd6f81541d6dc185af5c38f64f73cb6c2`.
- GitHub Actions run `45039082221` برای همین commit هنگام ثبت این نتیجه در حال اجرا بود؛ نتیجه Build هنوز تأیید نشده است. اجرای Tenant و تست مرورگر نیز در این محیط انجام نشده‌اند.


## 2026-11-22 — REQ-025: تکمیل Recipe محتوای سایت و انتقال متن صفحات به OrchardCore

### شروع کار — پیش از تغییر کد
- **درخواست:** ارائه Recipe کامل Content Type/Content Item با فرهنگ پیش‌فرض فارسی و حذف داده‌ها/متن‌های ثابت از صفحات طراحی‌شده در `Frontend/app/`؛ Next.js فقط نمایش‌دهنده باشد و OrchardCore مالک محتوا و Localization بماند.
- **بررسی اولیه:** Recipe فعلی `MyWebAppLandingSite.recipe.json` نسخه 2.4.0 است؛ `LocalizationSettings.DefaultCulture` از قبل `fa` و فرهنگ‌های پشتیبانی‌شده `fa/en/ar` هستند. Recipe فعلی 16 Content Type و 48 Content Item (16 آیتم برای هر فرهنگ) دارد؛ اما برای Testimonial محتوای Seed وجود ندارد و بعضی صفحات فرعی هنوز متن‌های ثابت و endpoint قدیمی دارند.
- **صفحات بررسی‌شده:** `/`, `/products`, `/login`, `/register`, `/change-password`, `/orders`, `/profile`, `/management` و مسیرهای locale `/en`, `/ar`.
- **یافته‌های معماری:** کاتالوگ صفحه `/products` هنوز از `/api/newcms/products` و `/api/newcms/product-groups` استفاده می‌کند، در حالی که Product در OrchardCore است؛ صفحه سفارش از `/api/products` استفاده می‌کند. صفحات ورود/ثبت‌نام/تغییر رمز/سفارش/پروفایل متن‌های UI ثابت دارند. مدیریت شامل متن‌های داخلی ثابت و داده‌های عملیاتی است و نباید محتوای عملیاتی (سفارش/CRM) به CMS منتقل شود.
- **برنامه:** Recipe را با seedهای محتوای نمایشی/گواهی مشتری و فیلدهای متنی لازم برای صفحات توسعه می‌دهم؛ مصرف صفحات عمومی/کاتالوگ/احراز هویت/سفارش/پروفایل را از تنظیمات localized OrchardCore می‌خوانم. APIهای عملیاتی و داده‌های خصوصی کاربران همچنان از API سمت سرور می‌آیند. منطق احراز هویت، سفارش و CRM به Next منتقل نمی‌شود.
- **اعتبارسنجی:** JSON Recipe، سازگاری فیلدها و mapping صفحات به‌صورت استاتیک بررسی می‌شود؛ Import روی Tenant و تست مرورگر واقعی در این محیط در دسترس نیست.
- **وضعیت آغاز:** In Progress؛ این ثبت پیش از هر تغییر سورس انجام شد.


### Implementation update — REQ-025 — 2026-11-22
- Recipe `MyWebAppLandingSite.recipe.json` ارتقا یافت: نسخه `2.5.2`، حفظ `DefaultCulture=fa` و فرهنگ‌های `fa/en/ar`.
- Recipe اکنون 16 Content Type و 60 Content Item نمونه localized دارد. برای هر سه فرهنگ، ProductCategory، Testimonial، GallerySection و TestimonialsSection اضافه شد؛ HomePage به بخش‌های گالری/دیدگاه‌ها ارجاع می‌دهد و Product به دسته‌بندی localized متصل است. ContentMessage عمداً Seed نمی‌شود چون داده عملیاتی واقعی مشتری است.
- 79 فیلد متنی localized برای کاتالوگ، ورود/ثبت‌نام، تغییر رمز، سفارش و پروفایل به SiteConfiguration افزوده شد و برای هر سه فرهنگ مقداردهی شدند.
- ایجاد `Frontend/lib/site-content.ts`: دریافت فرهنگ جاری از `/api/site/culture` و دریافت متن/برند از SiteConfiguration در GraphQL؛ عنوان سند و `lang/dir` نیز بر اساس محتوای OrchardCore تنظیم می‌شوند.
- `/products` از APIهای قدیمی `/api/newcms/products` و `/api/newcms/product-groups` جدا شد و اکنون Product، دسته، تصویر، مشخصات و FAQ را از GraphQL OrchardCore می‌خواند.
- صفحات `/login`, `/register`, `/change-password`, `/orders`, `/profile` به متن‌های localized در SiteConfiguration متصل شدند. داده‌های حساب، سفارش، کپچا، بازخورد و CRM همچنان از APIهای سرور دریافت می‌شوند.
- `/api/products` اکنون Content Itemهای Product را بر اساس Culture درخواست سمت سرور فیلتر می‌کند تا فرم سفارش محصول زبان جاری را نشان دهد؛ قرارداد ثبت سفارش و مالکیت داده تغییر نکرد.
- اعتبارسنج Recipe توسعه یافت تا DefaultCulture، زبان‌ها، Content Typeها، فیلدهای UI جدید، Seedهای هر Content Type و ارجاعات ContentPicker را بررسی کند. اجرای CI تا زمان ثبت این یادداشت هنوز نهایی نشده بود.
- مدیریت OrchardCore (`/management`) همچنان پوسته مدیریتی ثابت دارد؛ این بخش رابط کاربری ابزار مدیریت است، نه محتوای عمومی وب‌سایت. فهرست و محتوای واقعی آن از Content Definition/Content Itemهای سرور خوانده می‌شود. سفارش‌ها و CRM نیز در API عملیاتی باقی می‌مانند.
- **محدودیت اجرا:** Recipe روی Tenant واقعی Import نشده و GraphQL Queryهای کاتالوگ/صفحات فرعی در Tenant زنده و مرورگر کاربر smoke-test نشده‌اند؛ این مراحل پس از Import نسخه 2.5.2 لازم‌اند.


## 2026-11-22 — REQ-026: تفکیک Recipe تنظیمات محتوا از داده آزمایشی فارسی

### شروع کار
- **درخواست:** بازبینی فایل‌های JSON ماژول‌ها؛ نگه‌داشتن یک فایل برای تنظیمات/تعریف محتوا و یک فایل جدا برای داده آزمایشی با Culture=fa؛ حذف Recipeهای تکراری و غیرضروری.
- **بررسی پیش از تغییر:** در ماژول MyWebApp.Content سه Recipe JSON وجود داشت. Recipe اصلی نسخه 2.5.2 تنظیمات، 16 Content Type و 60 Content Item در سه فرهنگ fa/en/ar را مخلوط کرده بود؛ دو Recipe افزایشی قدیمی نیز بخشی از تعریف‌ها/داده‌های قبلی را تکرار می‌کردند.
- **برنامه:** تفکیک feature/settings/roles/ContentDefinition از content؛ نگه‌داشتن فقط 20 آیتم نمونه فارسی در فایل دوم؛ حفظ validator و مستند تست Tenant؛ حذف Recipeهای superseded.

### تغییرات
- ایجاد `MyWebAppContentSettings.recipe.json`: Featureها، LocalizationSettings با DefaultCulture=fa و SupportedCultures=fa/en/ar، نقش Anonymous با مجوزهای GraphQL و تمام 16 Content Type/Part/Field؛ بدون Content Item.
- ایجاد `MyWebAppTestData.fa.recipe.json`: فقط 20 Content Item با `LocalizationPart.Culture=fa` و ارجاعات داخلی همگی به آیتم‌های فارسی.
- حذف `MyWebAppLandingSite.recipe.json`، `MyWebAppSlidesAndProductFaqUpgrade.recipe.json` و `MyWebAppUsersFeatureUpgrade.recipe.json` به‌عنوان Recipeهای قدیمی/تکراری.
- بازنویسی `validate-recipe.mjs` برای اعتبارسنجی دو Recipe جدید، DefaultCulture، فهرست Content Typeها، تفکیک تنظیمات از داده، فرهنگ fa، ارجاعات ContentPicker و اتصال HomeRoute به HomePage فارسی.
- به‌روزرسانی `TENANT-VERIFICATION.md` با ترتیب Import جدید: ابتدا تنظیمات و سپس داده فارسی.

### اعتبارسنجی و محدودیت
- هر دو فایل JSON از مخزن دوباره خوانده و parse شدند.
- بررسی ساختاری: 16 Content Type، صفر Content Item در Recipe تنظیمات، 20 آیتم در Recipe داده، تنها فرهنگ fa، بدون Content Type فاقد داده نمونه (به‌جز ContactMessage عملیاتی)، بدون ارجاع شکسته و HomeRoute منطبق با HomePage فارسی.
- اجرای Node validator، Import روی Tenant واقعی، GraphQL runtime و آزمون مرورگر در این نشست انجام نشده‌اند؛ این موارد پس از checkout و اجرای محیط پروژه باید تأیید شوند.
- **ترتیب اجرا:** `MyWebAppContentSettings` سپس `MyWebAppTestDataFa`. اجرای Recipe دوم بدون Recipe اول پشتیبانی نمی‌شود.


## 2026-11-22 — REQ-027: رفع خطای ساخت GraphQL Schema در OrchardCore

- **گزارش:** درخواست GraphQL مربوط به SiteConfiguration با خطای HTTP/سرور و StackTrace شامل `ContentFieldsProvider.GetField` و `ArgumentNullException (key)` شکست می‌خورد.
- **بررسی پیش از تغییر:** Work Log و Project Tracker مرور شدند. Recipe تنظیمات محتوا بررسی شد؛ 79 فیلد جدید Text در SiteConfiguration فاقد خاصیت الزامی `FieldName` بودند. همه این موارد از نوع `TextFieldSettings` هستند.
- **علت ریشه‌ای:** OrchardCore هنگام ساخت GraphQL schema برای فیلدهای Content Part به نام فیلد (FieldName) نیاز دارد؛ مقدار null باعث شکست SchemaService قبل از اجرای Query می‌شود.
- **برنامه اصلاح:** مقدار `FieldName: TextField` به هر 79 تعریف اضافه شود؛ Validator برای جلوگیری از تکرار این نقص سخت‌گیرانه شود؛ JSON و تعداد/ساختار فیلدها پس از تغییر دوباره بررسی شود.
- **محدودیت:** تا قبل از این اصلاح، خطا از ساخت Schema بوده و نه از فیلدهای Query یا Culture=fa.

### Implementation update — REQ-027
- [x] 79 فیلد متنی ناقص در `SiteConfiguration` با `FieldName: "TextField"` اصلاح شدند.
- [x] Validator اکنون برای تمام ContentPartFieldDefinitionها وجود FieldName و Settings متناظر با نوع فیلد را اجباری می‌کند.
- [x] اعتبارسنجی استاتیک پس از اصلاح: دو JSON معتبر؛ 16 Content Type؛ 249 تعریف فیلد؛ صفر FieldName خالی/مفقود؛ 20 داده fa؛ صفر ارجاع ContentPicker شکسته.
- [ ] اجرای واقعی Node validator/CI و تست مجدد Query روی Tenant در دسترس این نشست نبود؛ پس از دریافت commit و استقرار باید دوباره Query اجرا شود.
- **Commitهای اصلاح:** Recipe: `32cf76f98a79c2fae1a7709c8f77f278d2699343`؛ Validator: `cbd7f8a5238e525d78dae3d6e6db88e7960f60f3`.


## 2026-11-22 — REQ-028: تکمیل سه اسلاید Hero در داده آزمایشی فارسی

### شروع کار و بررسی پیش از تغییر
- **درخواست:** Recipe داده آزمایشی فارسی باید سه اسلاید Hero بسازد و با آخرین Recipe تنظیمات/Content Definition همخوان باشد؛ سایر داده‌های آزمایشی فعلی حفظ شوند.
- **بررسی:** ابتدا Work Log و Project Tracker خوانده شدند. Recipe فعلی 20 Content Item داشت اما فقط یک `HeroSlide` می‌ساخت و `HeroSection.Slides` نیز فقط همان شناسه را ارجاع می‌داد.
- **مرجع سازگاری:** Content Definition فعلی `HeroSlide` شامل فیلدهای TextField و MediaField مشخص است؛ تعریف نوع محتوا و localization در Recipe تنظیمات باقی می‌ماند و در این درخواست تغییر نمی‌کند.
- **برنامه:** افزودن دو HeroSlide فارسی با شناسه‌های یکتا و مقادیر متمایز، اتصال هر سه به HeroSection، تقویت Validator برای تعداد/نوع/ترتیب ارجاعات و ثبت نتیجه در هر دو لاگ.

### وضعیت اولیه
- در این مرحله هنوز هیچ فایل اجرایی/Recipe تغییر نکرده است.


### Implementation update — REQ-028
- [x] Recipe داده فارسی از نسخه 1.0.0 به 1.1.0 ارتقا یافت؛ دو HeroSlide جدید با شناسه‌های یکتا و متن/CTA/انیمیشن متفاوت اضافه شدند.
- [x] HeroSection اکنون هر سه اسلاید را با ترتیب DisplayOrder برابر 1، 2 و 3 ارجاع می‌دهد؛ هر سه دارای LocalizationPart.Culture=fa هستند.
- [x] تعداد کل داده‌های آزمایشی از 20 به 22 رسید؛ سایر 19 آیتم قبلی و تنظیمات Recipe دست‌نخورده باقی ماندند.
- [x] Validator برای دقیقاً سه HeroSlide، یکتایی/سلامت ارجاع‌ها، فرهنگ fa، ترتیب نمایش و تطابق نام فیلدهای HeroSlide با Content Definition فعلی تقویت شد.
- [x] بررسی ساختاری با خواندن مجدد دو Recipe انجام شد: 22 آیتم، 16 Content Type، سه اسلاید با ترتیب 1..3، همه ارجاعات سالم و همه فیلدهای HeroSlide تعریف‌شده در Recipe تنظیمات.
- [ ] اجرای Node validator/CI و Import واقعی روی Tenant انجام نشده؛ نیازمند اجرای پروژه/محیط کاربر است. Recipe داده آزمایشی عملیات حذف آیتم‌های قدیمی Tenant را انجام نمی‌دهد.


## 2026-11-22 — REQ-029: بازطراحی مدیریت محتوا با همگامی کامل OrchardCore و انتخاب رسانه

### درخواست و تصمیم پیش از پیاده‌سازی
- **درخواست کاربر:** پنل `/management/` باید UI واقعی و قابل‌استفاده برای مدیریت Content Itemها داشته باشد؛ تغییرات آن دقیقاً در OrchardCore ثبت شود و وضعیت OrchardCore در پنل نمایش داده شود. برای فیلدهای رسانه‌ای، انتخاب فایل باید از Media Library/تنظیمات OrchardCore باشد، نه ورود صرف URL.
- **تأکید معماری:** OrchardCore تنها منبع حقیقت برای Content Type، Content Item، Localization، انتشار/پیش‌نویس، نسخه‌ها و رسانه است. پنل Next.js صرفاً رابط کاربری است. هیچ کپی یا مدل محتوایی موازی ایجاد نمی‌شود.
- **وضعیت فعلی بررسی‌شده:** `DynamicContentManager.tsx` ساختار Content Definition را از `/api/cms/definitions` می‌خواند اما برای ویرایش همه فیلدها JSON خام نشان می‌دهد. `page.tsx` هنوز فرم‌های محصول/گروه/اسلاید و تنظیمات legacy با endpointهای `/api/newcms/admin/*` دارد؛ این فرم‌ها منبع داده موازی با Content Itemهای OrchardCore هستند. API عمومی Orchard در `OrchardContentManagementEndpoints.cs` ایجاد/ویرایش/حذف Content Item را از طریق `IContentManager` انجام می‌دهد.
- **تصمیم پیاده‌سازی:** جایگزینی تجربه JSON خام با فرم‌ساز مبتنی بر FieldDefinition/Settings واقعی OrchardCore؛ افزودن انتخاب‌گر رسانه متصل به Media Library؛ حذف مسیرهای legacy برای مدیریت محتوای محصولات/گروه‌ها/اسلایدها از UI و استفاده از API محتوای Orchard. بخش‌های عملیاتی سفارش، مشتری، CRM و پیام‌ها در API عملیاتی باقی می‌مانند.
- **قید ایمنی:** داده‌های Tenant، Recipeها و Migrationها بدون ضرورت و تأیید جداگانه تغییر/حذف نمی‌شوند. هر عملیات ویرایش/انتشار/حذف از UI باید از API مجاز و ContentManager خود Orchard عبور کند.
- **اعتبارسنجی موردنیاز:** بررسی Content Definitionهای واقعی و Field Types، Media Library API و مجوزها؛ TypeScript/.NET build و تست عملیاتی Tenant در محیط محلی کاربر. این Work Log پیش از تغییر کد ثبت شده است.
- **محدودیت محیط:** در این نشست امکان اتصال به Tenant زنده `localhost:5000`، اجرای مرورگر محلی یا تأیید انتخاب/بارگذاری رسانه در محیط کاربر وجود ندارد؛ این تست‌ها نباید به‌عنوان انجام‌شده گزارش شوند.


### اجرای پیاده‌سازی — REQ-029 — 2026-11-22
- **TASK-148 — انجام شد:** DynamicContentManager.tsx از JSON editor به فرم‌ساز پویا تبدیل شد. کنترل‌های TextField، NumericField، BooleanField، DateTimeField، HtmlField، MarkdownField، LinkField، MediaField و ContentPickerField بر اساس Field Type و Settings تعریف Orchard ساخته شدند. برای فیلدهای ناشناخته، مقدار فعلی بدون تغییر حفظ می‌شود و پیام عدم پشتیبانی نشان داده می‌شود؛ JSON خام قابل ویرایش جایگزین فرم نشده است.
- **ContentPickerField:** فهرست Content Itemها از API خود Orchard دریافت می‌شود؛ DisplayedContentTypes و Multiple در ساخت انتخاب‌گر اعمال می‌شوند و شناسه‌های ContentItemId ذخیره می‌شوند.
- **MediaField:** انتخاب‌گر پوشه/فایل از API رسمی Media در OrchardCore 3.0.1 یعنی /api/media/GetDirectoryContent استفاده می‌کند. این API از MediaFileStore و مجوزهای خود Orchard عبور می‌کند؛ هیچ endpoint رسانه‌ای موازی ساخته نشده است. محدودیت‌های MediaTypes و Multiple و AllowMediaText از MediaFieldSettings اعمال می‌شوند؛ ساختار Paths و MediaTexts عین ساختار MediaField ذخیره می‌شود. حالت Standard/Gallery در UI مشخص است و انتخاب چندگانه مطابق Multiple عمل می‌کند. پیوند مدیریت/بارگذاری رسانه نیز به صفحه رسمی /Admin/Media افزوده شد.
- **Attached editor:** در صورت تعریف این Editor، فرم عمومی آن را به‌اشتباه به Media Library عمومی تبدیل نمی‌کند و هشدار می‌دهد؛ جریان Attached به پوشه اختصاصی Content Item و چرخه آپلود/انتقال مخصوص خود Orchard نیاز دارد. در Recipe فعلی MediaFieldهای بررسی‌شده از Standard و Gallery استفاده می‌کنند.
- **همگامی و Localization:** خواندن/نوشتن Content Item همچنان از endpoint موجود مبتنی بر IContentManager انجام می‌شود. فرم در هر بار بارگذاری، آخرین داده Orchard را می‌خواند؛ LocalizationPart دست‌نخورده حفظ می‌شود و Culture در فهرست آیتم‌ها نمایش داده می‌شود. ترجمه‌ها به‌صورت Content Itemهای localized مستقل Orchard در فهرست قابل مدیریت‌اند.
- **TASK-150 — انجام شد:** فرم‌ها و صفحه‌های CRUD قدیمی Product/Group/HeroSlide/SiteSettings و ورودی‌های URLمحور رسانه از UI مدیریت حذف شدند. صفحه‌های سفارش، مشتری، بازخورد، نظرسنجی و پیام تماس باقی ماندند.
- **CSS:** استایل‌های فرم پویا، گالری انتخاب رسانه، پنجره انتخاب پوشه و پیام فیلدهای پشتیبانی‌نشده افزوده شد.
- **عدم تغییر سرور/داده:** endpointهای عمومی Content Manager و مدل‌های Orchard/SQL، Recipeها، Tenant و Migrationها تغییر نکردند. از API رسمی Media موجود استفاده شد؛ هیچ کپی رسانه یا مدل داده محتوایی جدیدی ساخته نشد.
- **اعتبارسنجی:** سورس فایل‌های تغییرکرده مجدداً از GitHub خوانده شد و JSX/ساختار صفحه بازبینی شد. در این نشست محیط Node/.NET برای اجرای build در دسترس نبود؛ TypeScript build، .NET build، و تست مرورگر/Media permission روی Tenant واقعی انجام‌نشده و در TASK-151 باز است. بنابراین اجرای موفق runtime یا build ادعا نمی‌شود.
- **محدودیت فعلی:** آپلود فایل از داخل modal اختصاصی پیاده‌سازی نشده؛ برای بارگذاری، لینک به صفحه رسمی Orchard Media باز می‌شود و پس از بازگشت، دکمه بازخوانی فهرست پوشه را به‌روز می‌کند. همچنین Editor=Attached نیازمند پیاده‌سازی جداگانه جریان رسمی Attached است.
- **Commits:** فرم‌ساز 0a4f0046128bab5a91f493bf94611f46c1390145؛ استایل‌ها 8a1be640e507cdf61314a7aa3a66400e452db62d؛ حذف UI قدیمی 70828a75b311d8e826eda10a1b5e847ed30d29db؛ نمایش Culture و پیوند Media a850d75cd3c0bb07c77a70738dbdfc155718f3bd و 1a43d19605cff5bd29e996b68b92237b3a110d00.


### اصلاحات تکمیلی پس از بازبینی CI و API رسمی Media — REQ-029
- تنظیمات فیلدهای Orchard در پاسخ Definition داخل آبجکت‌های تو‌در‌توی نام‌دار قرار دارند؛ فرم‌ساز اصلاح شد تا MediaFieldSettings و ContentPickerFieldSettings و Required را از ساختار واقعی بخواند. نام نمایشی فیلد نیز از ContentPartFieldSettings.DisplayName خوانده می‌شود.
- مسیر پوشه در DTO رسمی Orchard در DirectoryPath قرار دارد و FilePath فقط برای فایل است؛ ناوبری پوشه‌ها مطابق DTO واقعی اصلاح شد.
- هنگام ساخت Content Item جدید، Partهای سیستمی بدون Content Field سفارشی دیگر با شیء خالی overwrite نمی‌شوند؛ فیلدهای ناشناخته نیز در ایجاد جدید به‌صورت داده خالی جعلی ارسال نمی‌شوند. این اصلاح از تخریب TitlePart/Partهای داخلی جلوگیری می‌کند.
- Required در فرم پیش از ارسال کنترل می‌شود؛ Standard به شکل فهرست و Gallery به شکل شبکه تصویری نمایش داده می‌شود.
- **CI:** اجرای 45050295112 روی commit 870a15f36f41ad033101db8e12d685c9dc7e21a1، TypeScript validation و static frontend build را با موفقیت گذرانده است؛ .NET build در زمان این ثبت هنوز در حال اجراست. اجرای نهایی روی آخرین commitهای UI و اصلاح ReadDisplayName نیز در صف/حال اجراست.
- Commitهای تکمیلی: اصلاح مسیر رسانه b89e9ce82b2b2de04a5a0062aa29aadb73e00fea؛ حفظ Partهای داخلی 0567b877d2809e92ca504c567c4a2c8c532269a0؛ تنظیمات تو‌در‌تو 870a15f36f41ad033101db8e12d685c9dc7e21a1؛ نام نمایشی فیلد سمت API 5a2990620e1f3c7bcd05675df524069ea28c415f؛ اصلاحات نمایش Standard/Gallery b8b0b37f999f385485701bb45a686796effc930d.
