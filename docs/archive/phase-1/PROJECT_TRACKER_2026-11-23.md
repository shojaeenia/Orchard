

## Request log — 2026-11-15

### REQ-006 — ایجاد جداول عملیاتی MyWebApp و نگهداری Work Log
- **درخواست کاربر:** ساخت جداول موردنیاز MyWebApp بر مبنای پیاده‌سازی فعلی OrchardCore و ذخیره/به‌روزرسانی Work Log طبق توافق قبلی.
- **وضعیت:** `In Progress` — فایل migration در مخزن ثبت شده؛ ایجاد واقعی جداول در SQL Server هنوز انجام نشده است.
- **مبنای طراحی:** Orchard Core مالک جداول CMS، کاربران، رمزها، نقش‌ها و کوکی‌های احراز هویت است. جداول عملیاتی تحت مالکیت `MyWebAppDbContext` و اتصال `ConnectionStrings:MyWebApp` هستند.
- **تسک‌ها:**
  - [x] `TASK-014` — بررسی README، WORK_LOG، مدل‌ها، DbContext، APIها و ماژول محتوای Orchard.
  - [x] `TASK-015` — افزودن migration اولیه برای جداول عملیاتی و کلیدها/ایندکس‌ها.
  - [x] `TASK-016` — ثبت نتیجه و محدودیت‌ها در WORK_LOG.md.
  - [ ] `TASK-017` — رفع تعارض Roslyn در EF design-time tooling و تولید/تأیید ModelSnapshot.
  - [ ] `TASK-018` — اجرای migration روی SQL Server آزمایشیِ مورد تأیید و بررسی جداول/قیود.
- **جداول migration:** `Products`, `CustomerProfiles`, `Orders`, `OrderItems`, `OrderStatusHistory`, `Surveys`, `SurveyQuestions`, `SurveyResponses`, `SurveyAnswers`.
- **Work Log:** لاگ توسعه در فایل ریشه‌ی `WORK_LOG.md` نسخه‌بندی می‌شود؛ وضعیت درخواست‌ها و تسک‌ها در همین `PROJECT_TRACKER.md` ثبت می‌شود. این‌ها با داده‌های عملیاتی برنامه اشتباه گرفته نمی‌شوند.
- **فایل جدید:** `MyWebApp/Data/Migrations/20261115150000_InitialOperationalSchema.cs`
- **وضعیت تست و اجرا:** build، تست و اجرای SQL انجام نشده‌اند. رشته اتصال موجود placeholder است؛ هیچ دیتابیسی تغییر نکرده است.
- **مانع:** طبق WORK_LOG، تولید migration با EF CLI به‌دلیل ناسازگاری نسخه‌های Roslyn/Workspaces متوقف بوده است. migration فعلی به‌صورت فایل source افزوده شده و باید پس از رفع تعارض، از نظر مدل و snapshot بازبینی شود.


## Request log — 2026-11-17

### REQ-007 — انتقال صفحه اصلی به ریشه و ارتقای طراحی و کاتالوگ محصول
- **درخواست کاربر:** نمایش صفحه اصلی در `/` به‌جای `/ui`؛ طراحی الهام‌گرفته از The Frequency Architect؛ افکت تصویری Hero با الهام از SISA؛ مشخصات اختصاصی و چند تصویر برای هر کالا.
- **وضعیت:** `In Progress` — تغییرات کد و Recipe ثبت شده‌اند؛ Build و تست مرورگر هنوز اجرا نشده است.
- **مسیر ریشه:** حذف `basePath: "/ui"` و کپی خروجی static export به `MyWebApp/wwwroot` به‌جای `wwwroot/ui`؛ مسیر قدیمی `/ui` و `/ui/` با redirect دائمی به `/` هدایت می‌شود. مسیرهای API زیر `/api` باقی می‌مانند.
- **طراحی:** چیدمان روایی/Editorial و فضای تنفس از مرجع اول؛ Hero فناوری‌محور با افکت انتزاعی متحرک اختصاصی؛ رعایت `prefers-reduced-motion`.
- **مدل محصول OrchardCore:** فیلدهای `Description`، `ImagesJson` و `SpecificationsJson` به `SiteProduct` افزوده شدند؛ `ImageUrl` قدیمی برای سازگاری حفظ شده است.
- **رابط محصول:** پنجره جزئیات، گالری تصاویر، thumbnail، پیمایش تصاویر و فهرست مشخصات.
- **عدم نیاز به migration SQL:** کاتالوگ عمومی در ContentItemهای OrchardCore ذخیره می‌شود، نه در جدول عملیاتی `Products`.
- **تست‌ها:** npm build، dotnet build، import recipe و بررسی route ریشه هنوز انجام نشده است.
- **گام بعدی:** اجرای buildها، بررسی مسیر `/` و API، و واردکردن Recipe در tenant آزمایشی OrchardCore.

- [x] `TASK-019` — حذف Next.js `basePath=/ui` و انتشار خروجی در ریشه `wwwroot`.
- [x] `TASK-020` — redirect دائمی مسیرهای قدیمی `/ui` و `/ui/` به `/`.
- [x] `TASK-021` — افزودن فیلدهای چندتصویری/مشخصات به Recipe و نمایش گالری/جزئیات محصول.
- [ ] `TASK-022` — اجرای npm build و dotnet publish و بررسی UI و Recipe در OrchardCore.


## Request log — 2026-11-17

### REQ-008 — جداسازی پنل مدیریت سایت، پروفایل، ورود و انتخاب زبان
- **درخواست کاربر:** پنل مدیریت سایت در `/adminpage` مستقل از پنل OrchardCore؛ پروفایل در `/profile`؛ انتخاب زبان و ورود در منوی بالا؛ لینک تنظیمات در پنل سایت برای رفتن به مدیریت OrchardCore.
- **وضعیت:** `In Progress` — صفحات و منو پیاده‌سازی و ثبت شده‌اند؛ build و آزمون واقعی احراز هویت باقی است.
- [x] `TASK-023` — صفحه ورود `/login` با استفاده از API احراز هویت OrchardCore.
- [x] `TASK-024` — صفحه پروفایل `/profile` با استفاده از API پروفایل و خروج.
- [x] `TASK-025` — صفحه مستقل مدیریت سایت `/adminpage` با کنترل نقش و داشبورد.
- [x] `TASK-026` — بخش تنظیمات پنل سایت با لینک به مسیر مدیریت OrchardCore یعنی `/Admin`.
- [x] `TASK-027` — افزودن انتخاب زبان FA/EN و لینک ورود/پروفایل/مدیریت به هدر.
- [ ] `TASK-028` — اجرای npm build و dotnet publish و بررسی مسیرها، ورود، نقش‌ها و دسترسی‌ها.
- **نکته زبان:** در این مرحله انتخاب زبان برچسب‌های منو و جهت/زبان سند را تغییر می‌دهد؛ ترجمه کامل متن‌های سایت نیازمند محتوای انگلیسی در OrchardCore و localization سایر اجزاست.
- **نکته دسترسی:** دسترسی پنل سایت و API داشبورد برای نقش‌های `Administrator` و `SiteManager` تعریف شده است؛ نقش‌های واقعی Tenant باید در محیط مقصد بررسی شوند.
- **جداسازی Orchard:** مسیر پیش‌فرض `/Admin` دست‌نخورده باقی می‌ماند و فقط از Settings پنل سایت لینک می‌شود.


## Request log — 2026-11-17

### REQ-009 — فونت محلی و بازطراحی محسوس صفحه اصلی
- **درخواست کاربر:** حذف دریافت Vazirmatn از Google Fonts و بارگذاری محلی؛ نزدیک‌شدن واقعی UI به زبان بصری The Frequency Architect و استفاده از جهت هنری بخش اول SISA برای Hero.
- **وضعیت:** `In Progress` — تغییرات CSS/دارایی فونت/لینک‌ها ثبت شده‌اند؛ build و بررسی مرورگر هنوز باقی است.
- [x] TASK-029 — حذف Google Fonts و استفاده از فایل‌های WOFF2 محلی در frontend/public/fonts/webfonts.
- [x] TASK-030 — بازطراحی Hero و کل سیستم بصری صفحه با فضای Editorial/Architectural و انیمیشن اختصاصی coin/rings.
- [x] TASK-031 — اصلاح لینک Footer از مسیر قدیمی /ui/ به /.
- [ ] TASK-032 — اجرای npm build، dotnet publish و بررسی واقعی desktop/mobile در مرورگر.
- **دارایی فونت:** پنج وزن موجود در مخزن (400، 500، 600، 700، 800) استفاده شده‌اند؛ برای وزن‌های مستقل 100، 200، 300 و 900 فایل باینری در مخزن موجود نبود.
- **محدودیت تأیید:** تا اجرای build و مشاهده سایت منتشرشده، اعمال موفق در مرورگر تأییدشده محسوب نمی‌شود.


## Request log — 2026-11-17

### REQ-010 — ارتقای حرفه‌ای صفحه اصلی، جزئیات محصول، FAQ و مدیریت اسلایدها
- **وضعیت:** `In Progress` — کد و Recipe ثبت شده‌اند؛ build، import Recipe و تست واقعی باقی است.
- [x] TASK-033 — پروفایل نداشتن مدیران و انتقال آنان به /adminpage.
- [x] TASK-034 — بازطراحی صفحه اصلی و انتخاب زبان.
- [x] TASK-035 — صفحه جزئیات محصول سازگار با Static Export.
- [x] TASK-036 — FAQ مستقل برای هر محصول.
- [x] TASK-037 — اسلایدر چنداسلایدی قابل مدیریت از OrchardCore با افکت‌های متفاوت.
- [x] TASK-038 — میانبرهای مدیریت محتوا در داشبورد.
- [ ] TASK-039 — npm build، dotnet build/publish، import recipe و تست نقش/مرورگر.
- **روش مدیریت اسلاید:** OrchardCore > Content Items > HeroSlide؛ ایجاد/حذف Content Item، انتشار/لغو انتشار و مرتب‌سازی با DisplayOrder.
- **تست نشده:** مسیر دقیق فیلتر ContentItems، build و رفتار مرورگر هنوز تأیید نشده است.

- **Recipe ارتقا برای Tenant موجود:** `MyWebApp.Content/Recipes/MyWebAppSlidesAndProductFaqUpgrade.recipe.json`؛ فقط HeroSlide و FaqJson و سه اسلاید اولیه را اضافه می‌کند و از ایجاد مجدد LandingPage/محصولات نمونه جلوگیری می‌کند.

## Request log — 2026-11-17

### REQ-011 — تبدیل داشبورد به فضای مدیریت مستقل سایت
- **درخواست:** ادامه توسعه پنل /adminpage و جایگزینی داشبورد صرفاً لینک‌محور با ابزارهای مدیریتی داخل سایت.
- **وضعیت:** In Progress — فضای مدیریتی و APIهای اولیه سفارش‌ها و پیام‌ها پیاده‌سازی شده‌اند؛ build و آزمون tenant باقی است.
- [x] TASK-040 — بازطراحی /adminpage با منوی داخلی واکنش‌گرا و بخش‌های نمای کلی، سفارش‌ها، پیام‌ها، مشتریان و محتوای سایت.
- [x] TASK-041 — توسعه فهرست سفارش‌ها با اقلام، اطلاعات مشتری و تغییر وضعیت از پنل.
- [x] TASK-042 — ثبت تاریخچه هر تغییر وضعیت سفارش با کاربر مدیر، وضعیت قبلی/جدید و زمان.
- [x] TASK-043 — افزودن صندوق پیام‌های ارتباط با ما با خواندن پیام‌های ContactMessage ذخیره‌شده در OrchardCore.
- [x] TASK-044 — نمایش فهرست مشتریان و دسترسی به ابزار محتوایی OrchardCore.
- [ ] TASK-045 — اجرای npm build و dotnet build/publish و رفع خطاهای احتمالی.
- [ ] TASK-046 — آزمون APIها با نقش Administrator و SiteManager و آزمون پیام‌های Draft در OrchardCore.
- [ ] TASK-047 — توسعه CRUD داخلی محصولات و اسلایدها در صورت تثبیت مسیرهای مدیریتی OrchardCore و مدل ذخیره‌سازی.
- **مرزبندی داده:** سفارش/مشتری/تاریخچه در SQL Server عملیاتی؛ پیام‌ها/محصولات/اسلایدها در OrchardCore. در این مرحله فرم ویرایش محتوای Orchard هنوز در خود پنل ساخته نشده و لینک‌های CMS حفظ شده‌اند.

## Request log — 2026-11-17

### REQ-012 — بازطراحی مطابق Yummy / Logis / Strategy و تکمیل ابزارهای پنل مدیریت
- **درخواست:** صفحه اصلی مطابق Yummy، بخش درباره ما مطابق Logis، جزئیات محصول مطابق Strategy و تکمیل مدیریت محصولات/اسلایدها/پیام‌ها در پنل داخلی.
- **وضعیت:** In Progress — طراحی و قابلیت‌های CRUD در کد ثبت شده‌اند؛ build نهایی و آزمون Tenant واقعی باقی است.
- [x] TASK-048 — بازبینی ساختار سه مرجع ارائه‌شده و استخراج الگوهای چیدمان متناسب با RTL.
- [x] TASK-049 — بازطراحی Header/Hero/کارت‌های محصولات و سیستم رنگی صفحه اصلی با رویکرد Yummy.
- [x] TASK-050 — بازطراحی About با تصویر بزرگ، متن، مزیت‌ها و آمار به سبک Logis.
- [x] TASK-051 — بازطراحی صفحه محصول به سبک Portfolio Details شامل گالری، پنل اطلاعات، توضیحات، مشخصات و FAQ.
- [x] TASK-052 — API نقش‌محور برای ایجاد/ویرایش/انتشار/حذف SiteProduct و HeroSlide از طریق IContentManager.
- [x] TASK-053 — فرم‌های داخلی پنل برای مدیریت محصولات، گالری تصاویر، مشخصات و FAQ.
- [x] TASK-054 — فرم داخلی مدیریت اسلایدها، متن‌ها، CTA، تصویر/ویدئو و ترتیب نمایش.
- [x] TASK-055 — وضعیت پیام‌ها: خوانده‌نشده، خوانده‌شده و بایگانی؛ همراه با فیلد Orchard و API نقش‌محور.
- [ ] TASK-056 — تأیید GitHub Actions Build/Publish روی آخرین commit (رفع خطاهای escape در TS/C# ثبت شده؛ run شماره 44060266886 در حال اجرا است).
- [ ] TASK-057 — import Recipe افزایشی روی Tenant موجود و آزمون CRUD/انتشار/حذف محتوای Orchard.
- [ ] TASK-058 — آزمون دستی مرورگر در اندازه‌های Desktop/Mobile و بررسی کامل RTL و فرم‌ها.
- **مرجع‌ها:** Yummy برای ساختار صفحه اصلی؛ Logis برای About؛ Strategy Portfolio Details برای صفحه جزئیات. پیاده‌سازی جدید کدنویسی اختصاصی است و فایل/تصویر قالب تجاری کپی نشده است.
- **نکته Tenant موجود:** پس از انتشار، Recipe افزایشی MyWebAppSlidesAndProductFaqUpgrade.recipe.json باید یک بار import شود تا فیلد AdminStatus به ContactMessage اضافه گردد.
- **عدم تغییر SQL:** مدل عملیاتی SQL و migrationها تغییر نکرده‌اند؛ داده‌های محصولات/اسلایدها/پیام‌ها در OrchardCore باقی مانده‌اند.


### پیگیری Build — 2026-11-17
- [x] رفع رشته `\\n` ناخواسته در importهای `adminpage/page.tsx` و بدنه `SiteContentEndpoints.cs`.
- [ ] تأیید اجرای کامل Build/Publish در GitHub Actions؛ run: https://github.com/shojaeenia/ehs-erp/actions/runs/44060266886.


## Request log — 2026-11-17

### REQ-013 — بازسازی ساختار Yummy، نقشه نشان، گالری Orchard و نظرسنجی امن
- **درخواست:** نزدیک شدن کامل‌تر ساختار و ظاهر سایت به Yummy؛ انتخاب موقعیت نقشه نشان در پنل؛ انتخاب تمام تصاویر از گالری OrchardCore؛ ویزارد برای لیست‌های JSON؛ صفحه مستقل ثبت نظر با کپچا و توقف نمایش ۲۴ ساعته پس از موفقیت.
- **وضعیت:** پیاده‌سازی کد ثبت شده؛ تأیید Build، تنظیم کلیدهای سرویس و آزمون Tenant/مرورگر باقی است.
- [x] TASK-059 — بازآرایی صفحه عمومی با ترتیب Hero، About، Why Us، Menu/Products، دعوت به ثبت نظر، Gallery و Contact و استایل واکنش‌گرای Yummy-inspired.
- [x] TASK-060 — افزودن Neshan MapLibre به Contact و انتخاب نقطه با کلیک/Drag marker در پنل مدیریت؛ ذخیره مختصات در LandingPage.
- [x] TASK-061 — افزودن MediaFieldهای Orchard برای تصویر About، گالری صفحه، اسلایدها و تصاویر محصولات؛ حذف ورودی URL/JSON تصویر از فرم سفارشی و ارجاع به ویرایشگر بومی Orchard.
- [x] TASK-062 — تبدیل مشخصات و FAQ محصول از JSON خام به ویزارد افزودن/حذف/ویرایش آیتم‌ها.
- [x] TASK-063 — صفحه عمومی `/survey/`، ثبت ناشناس پاسخ، اعتبارسنجی سمت سرور Cloudflare Turnstile و کوکی HttpOnly برای مخفی‌سازی فرم و دعوت به مدت ۲۴ ساعت.
- [x] TASK-064 — تأیید نهایی GitHub Actions Build/Publish؛ run شماره 44066455143 با نتیجه success و Artifact بارگذاری‌شده.
- [ ] TASK-065 — اجرای Recipe افزایشی روی Tenant موجود و آزمون انتخاب MediaField از گالری OrchardCore و نمایش مسیرها در فرانت‌اند.
- [ ] TASK-066 — آزمون مرورگر Desktop/Mobile، انتخاب نقطه نشان، کپچا، ارسال فرم و cooldown پس از تنظیم کلیدها.
- **کلیدهای لازم:** GitHub Actions Secret با نام `NESHAN_WEB_KEY` (کلید Web محدودشده به دامنه سایت)، و تنظیمات runtime با نام‌های `Captcha__Turnstile__SiteKey` و `Captcha__Turnstile__SecretKey`. برای build محلی `NEXT_PUBLIC_NESHAN_WEB_KEY` لازم است.
- **Recipeها:** `MyWebAppLandingSite.recipe.json` نسخه 1.2.0 و `MyWebAppSlidesAndProductFaqUpgrade.recipe.json` نسخه 1.1.0.
- **عدم تغییر SQL:** نقشه و تصاویر در Content Fields اورچارد ذخیره می‌شوند؛ مدل عملیاتی SQL و migrationها تغییر نکرده‌اند.


### وضعیت Build و آخرین اصلاحات — 2026-11-17
- آخرین commit کد: `34ac1d8f46b321c44e03ce9c6b1aaad07ea54049`.
- GitHub Actions run: `44065325344` — در صف اجرا؛ هنوز نتیجه Build/Publish در دسترس نیست.
- تصاویر پیش‌فرض خارجی از Recipeها حذف شده‌اند؛ فرانت‌اند برای تصاویر فقط MediaFieldهای OrchardCore را می‌خواند.
- کپچا پس از mount شدن فرم نظرسنجی render می‌شود و نقشه نشان در پنل با تغییر مختصات بدون بازسازی نقشه به‌روزرسانی می‌شود.

- [x] TASK-067 — افزودن اسلایدر Testimonials مشابه Yummy با مدیریت متن/نام/سمت/امتیاز/آواتار در OrchardCore و مخفی‌سازی CTA در دوره cooldown.
- **Recipe نهایی:** `MyWebAppLandingSite.recipe.json` نسخه 1.3.0 و `MyWebAppSlidesAndProductFaqUpgrade.recipe.json` نسخه 1.2.0.
- **Build قبلی:** run `44066098578` با موفقیت از Publish Next.js و .NET عبور کرد و Artifact را بارگذاری کرد؛ اجرای جدید بعد از اصلاح CTA و ثبت لاگ‌ها باید تأیید شود.

- **آخرین commit کد/مستندات:** `6b23612eb424663412abdb3b9f360259e5fd6690`.
- **آخرین CI:** [run 44066455143](https://github.com/shojaeenia/ehs-erp/actions/runs/44066455143) در حال اجرا؛ run قبلی `44066098578` برای Build/Publish و Artifact موفق بود.

- **CI نهایی:** [Build/Publish موفق — run 44066455143](https://github.com/shojaeenia/ehs-erp/actions/runs/44066455143).
- **Commit نهایی تغییرات کد و لاگ:** `6b23612eb424663412abdb3b9f360259e5fd6690`. به‌روزرسانی Tracker در commit بعدی ثبت شد.


## Request log — 2026-11-17

### REQ-014 — ثبت سفارش مشتری، وضعیت سفارش و تقویم جلالی
- **درخواست:** امکان ثبت سفارش چندمحصولی برای هر مشتری، انتخاب تعداد هر کالا، توضیحات، نمایش شماره سفارش، تاریخ شمسی، مدیریت وضعیت سفارش و کپچا؛ پس از ثبت موفق، محدودیت ۱۵ دقیقه‌ای برای سفارش بعدی (نه ۲۴ ساعت).
- **وضعیت:** پیاده‌سازی کد و Migration افزایشی ثبت شده؛ Build/Publish و اجرای Migration و آزمون Tenant واقعی باقی است.
- [x] TASK-068 — افزودن صفحه /orders/ برای انتخاب چند محصول، تعداد مستقل، توضیحات و نمایش شماره سفارش.
- [x] TASK-069 — اعتبارسنجی کپچای Cloudflare Turnstile در سمت سرور برای هر ثبت سفارش.
- [x] TASK-070 — محدودیت ۱۵ دقیقه‌ای ثبت مجدد بر اساس CustomerProfile در SQL Server، مستقل از نظرسنجی.
- [x] TASK-071 — اتصال محصولات منتشرشده OrchardCore به کاتالوگ عملیاتی سفارش و نمایش جزئیات اقلام.
- [x] TASK-072 — نمایش تاریخ شمسی در صفحه مشتری و جدول مدیریت؛ ارائه تاریخچه تغییر وضعیت و توضیحات عمومی.
- [x] TASK-073 — افزودن لینک سفارش‌ها به منوی سایت و Migration افزایشی 20261117120000_AddCustomerOrderCooldown.
- [ ] TASK-074 — اجرای GitHub Actions Build/Publish و رفع خطاهای احتمالی.
- [ ] TASK-075 — اجرای Migration روی SQL Server آزمایشی و آزمون ثبت سفارش/کپچا/قفل ۱۵ دقیقه‌ای در Tenant واقعی.
- **نکته تنظیمات:** برای کپچا همان تنظیمات runtime موجود لازم است: Captcha__Turnstile__SiteKey و Captcha__Turnstile__SecretKey. کلیدها نباید در مخزن ثبت شوند.
- **نکته محصولات:** endpoint عمومی /api/products، محتوای منتشرشده SiteProduct در OrchardCore را به جدول عملیاتی Products همگام می‌کند؛ برای نمایش محصولات در فرم سفارش، محصولات باید Published باشند.


## TASK-070 — کپچای داخلی و مستقل از سرویس خارجی
- [x] سرویس کپچای محاسباتی سمت سرور با توکن تصادفی، انقضای پنج‌دقیقه‌ای و مصرف یک‌باره.
- [x] جایگزینی اعتبارسنجی Cloudflare در ثبت سفارش و نظرسنجی با اعتبارسنجی محلی.
- [x] افزودن API عمومی دریافت چالش و حفظ مسیر قدیمی نظرسنجی به‌عنوان alias سازگاری.
- [x] جایگزینی ویجت خارجی در صفحات سفارش و نظرسنجی با پرسش/پاسخ داخلی و ارسال token/answer.
- [x] محدودسازی نرخ صدور چالش و ثبت پاسخ بر اساس IP.
- [x] تأیید Build کامل .NET و Next.js در GitHub Actions؛ اجرای موفق `44072711115` و تولید artifact با نام `MyWebApp`.


## Request log — 2026-11-21

### REQ-015 — ایجاد NewCms مستقل و تکمیل معماری عملیاتی/مدیریتی
- **درخواست کاربر:** frontend جدید NewCms بدون تغییر frontend قبلی؛ ثبت Work Log پیش از شروع کار؛ توسعه مدل‌های SQL مستقل، Migration، APIها و پنل مدیریت برای گروه/محصول/مشخصات/FAQ، سفارش و وضعیت، پروفایل مشتری، بازخورد CRM، Hero چندرسانه‌ای و تنظیمات تماس/شبکه‌های اجتماعی.
- **وضعیت:** In Progress — نسخه اولیه UI و Workflow مستقل در feature/newcms ثبت شده‌اند؛ ثبت اولیه Work Log در این commit انجام می‌شود. طراحی مدل، Migration، API و CRUD هنوز شروع نشده‌اند.
- **Commit نسخه اولیه UI:** 70ba21799cf1f2ed70150e1186c05cf890647080.
- **Commit Workflow:** 2ce27136b400d00ee7b86a8281a6ef274d99aabf.
- [x] TASK-076 — بررسی وجود Work Log و Project Tracker؛ استفاده از فایل‌های ریشه موجود به‌جای ایجاد لاگ موازی.
- [x] TASK-077 — ثبت مستند نسخه اولیه NewCms، معماری هدف، محدودیت‌ها و وضعیت CI در WORK_LOG.
- [x] TASK-078 — ثبت REQ-015 و برنامه مراحل در PROJECT_TRACKER.
- [x] TASK-079 — بازبینی کامل مدل/DbContext/Migration موجود و طراحی مدل نهایی بدون جداول تکراری.
- [x] TASK-080 — افزودن مدل گروه محصول، مشخصات ساختاریافته، FAQ، HeroSlide، تنظیمات سایت و بازخورد CRM؛ تکمیل مدل‌ها و DbContext.
- [ ] TASK-081 — Migration منبع SQL و هم‌ترازی mappingها افزوده شد؛ ModelSnapshot، build و بررسی سازگاری SQL Server باقی است.
- [x] TASK-082 — افزودن APIهای عمومی و محافظت‌شده با کنترل مالکیت مشتری و نقش‌های مدیر؛ build/runtime verification باقی است.
- [x] TASK-083 — اتصال endpointهای موجود Login/Register/Change Password به Orchard Core Identity؛ افزودن شماره موبایل ثبت‌نام و API تکمیل پروفایل. UI و آزمون باقی است.
- [x] TASK-084 — UI مدیریت API-connected برای گروه/محصول/مشخصات/FAQ، سفارش و وضعیت، مشتریان، بازخورد CRM، Hero، تنظیمات و پیام‌های تماس پیاده‌سازی شد؛ آزمون باقی است.
- [x] TASK-085 — اتصال صفحه اصلی، کاتالوگ، حساب، ورود/ثبت‌نام/تغییر رمز، سفارش و پنل مدیریت به APIها؛ ترجمه/بازبینی کامل انگلیسی و آزمون باقی است.
- [ ] TASK-086 — اجرای TypeScript/Next.js/.NET build، تست API و بررسی Migration؛ در انتظار اجرای واقعی CI. هنوز تأیید نشده است.
- **مرزبندی داده:** Orchard Core مالک کاربران/Identity، نقش‌ها و محتوای CMS است. اطلاعات تراکنشی و CRM در جداول SQL مستقل و تحت DbContext عملیاتی نگهداری می‌شود. هیچ ContentItem به‌عنوان جایگزین جدول عملیاتی استفاده نمی‌شود.
- **قاعده:** قبل از هر مرحله توسعه، Work Log و Tracker به‌روزرسانی می‌شوند. MyWebApp/frontend و شاخه main نباید تغییر کنند.


## UI route note — 2026-11-21
- NewCms admin is exposed at /management/ rather than /admin/ because Orchard Core reserves /Admin. The Orchard administration route remains unchanged.


## Destination porting status — 2026-11-22

- [x] PORT-001 — Create destination solution and port Orchard Core host, API, EF entities/DbContext, design-time factory, CAPTCHA service and source migrations.
- [x] PORT-002 — Port Orchard content module, Manifest and both content Recipes.
- [x] PORT-003 — Preserve source Project Tracker under `MyWebApp/PROJECT_TRACKER.md`.
- [x] PORT-004 — Port the complete tracked `NewCms/` frontend into `MyWebApp/Frontend/`; keep legacy frontend excluded.
- [ ] PORT-005 — Add destination CI and verify Next.js typecheck/static export plus .NET restore/build.
- [ ] PORT-006 — Generate and review EF ModelSnapshot; validate migration chain and SQL Server mappings without applying to a live database.
- [ ] PORT-007 — Review Recipe import, Orchard identity, role authorization, API integration and deployment/static-file paths.
- **Destination commits:** backend/module `7b3e3fa1cda4c66277cb2f9a4f4dd0fa4909fa4e`; frontend `5ba82f308eee0ed019c5d96ac98dbed51cee5661`.
- **Important:** source transfer is complete for the files listed above; builds, runtime tests, Recipe import and database migration remain unverified.

- [x] TASK-097 — حذف endpointهای عمومی/ناشناس نظرسنجی و CAPTCHA/کول‌داون مرتبط؛ داده‌های قبلی به‌صورت Legacy حفظ و از جریان CRM جدید جدا شدند.


## REQ-016 — اصلاح Identity، نظرسنجی CRM و بازطراحی Squadfree
- [x] TASK-087 — حذف وابستگی مستقیم Login/Register به IUserService و استفاده از UserManager برای عملیات Identity.
- [x] TASK-088 — افزودن Feature شناسه OrchardCore.Users به Recipe اصلی و Recipe افزایشی برای Tenant موجود.
- [x] TASK-089 — مدل مشتری‌محور CRM با شاخص‌های NPS/CSAT/CES، انواع پرسش، گزینه‌ها، مقیاس و triggerهای Manual/Periodic/AfterOrderDelivered.
- [x] TASK-090 — Migration افزایشی برای ارتقای جداول Survey موجود؛ حفظ داده‌های قبلی، آرشیو نظرسنجی‌های عمومی قبلی به‌صورت LEGACY و افزودن اتصال CustomerProfile/Order. Migration اجرا نشده است.
- [x] TASK-091 — APIهای احراز هویت‌شده مشتری و مدیر، پنل CRM برای ساخت نظرسنجی و فرم پاسخ در پروفایل مشتری.
- [x] TASK-092 — حذف endpointهای عمومی/ناشناس نظرسنجی و CAPTCHA/cooldown مرتبط؛ داده‌های Legacy حفظ و از CRM جدید جدا شده‌اند.
- [x] TASK-093 — اصلاح sticky header، scroll-away برای top strip، تم translucent light در اسکرول و min-height:100vh برای سکشن‌های صفحه اصلی.
- [x] TASK-094 — نزدیک‌سازی صفحه اصلی به ساختار/هویت Squadfree با Services، Portfolio/Products و Testimonials.
- [x] TASK-095 — تأیید CI برای commit `d01fa0df18e0d317bff4ffd7ec87bfce269248f8`؛ run #8 با موفقیت کامل شد: TypeScript، Next.js static build، .NET restore/build، ASP.NET publish و بررسی DLL.
- [ ] TASK-096 — آزمون runtime روی Tenant واقعی، فعال‌سازی OrchardCore.Users و تست ورود/ثبت‌نام و سناریوهای CRM.
- [ ] TASK-097 — بازبینی ModelSnapshot و Migration chain؛ اجرای SQL فقط روی دیتابیس آزمایشی با مجوز صریح.
- **Recipe مخصوص Tenant موجود:** `MyWebAppUsersFeatureUpgrade`. از اجرای مجدد Recipe اصلی Landing Site روی Tenant فعال خودداری کنید تا محتوای موجود تکراری نشود.
- **CI:** اجرای قبلی .NET Build/Publish موفق بود اما upload artifact به‌علت quota GitHub شکست خورد؛ upload حذف و به‌جای آن بررسی وجود DLL اضافه شده است.


## پیگیری مرحله بعد — 2026-11-22
- [x] TASK-095 — CI کامل و موفق؛ run: https://github.com/shojaeenia/Orchard/actions/runs/44987397850.
- [x] TASK-098 — بازبینی endpoint انجام شد؛ احراز هویت/مالکیت CustomerProfile و سفارش بررسی شد؛ JSON نامعتبر، انتخاب خالی/تکراری/نامعتبر MultiChoice رد می‌شود و NPS به مقیاس استاندارد ۰ تا ۱۰ محدود شد.
- [ ] TASK-099 — اصلاح nullable بودن OrchardUserId و هم‌ترازی FK SurveyResponse با Restrict در migration افزایشی commit شد؛ تولید/بازبینی ModelSnapshot و بررسی داده‌های orphan پیش از اجرا باقی است.
- [ ] TASK-100 — تأیید مسیر فعال‌سازی OrchardCore.Users و Recipe افزایشی برای Tenant موجود؛ اجرای Recipe فقط پس از تأیید کاربر در محیط هدف.
- [ ] TASK-101 — اجرای Migration و آزمون runtime فقط روی SQL Server آزمایشیِ مشخص و دارای backup/مجوز؛ هیچ دیتابیسی در این مرحله تغییر نکرده است.
- **یادآوری:** موفقیت CI صرفاً build/publish را تأیید می‌کند؛ runtime، import Recipe و صحت Migration هنوز تأیید نشده‌اند.

## Request log — 2026-11-22

### REQ-013 — بازسازی Migrationهای EF Core از ابتدا
- **درخواست:** حذف Migrationهای قبلی که اسکریپت‌هایشان خطا می‌دهند و ساخت یک Migration اولیه تمیز و هماهنگ با مدل فعلی.
- **وضعیت:** In Progress — چهار Migration قبلی حذف و یک Migration اولیه واحد جایگزین شده است؛ CI و تولید اسکریپت SQL و آزمون دیتابیس آزمایشی باقی است.
- **فایل جدید:** `MyWebApp/Server/Data/Migrations/20261122110000_InitialOperationalSchema.cs`.
- **دامنه:** فقط جداول عملیاتی MyWebApp تحت مالکیت `MyWebAppDbContext`؛ هیچ Recipe یا جدول داخلی OrchardCore تغییر نمی‌کند.
- **ایمنی:** هیچ دیتابیسی متصل یا تغییر داده نشده و جدول تاریخچه Migration حذف نشده است.
- **مانع باقی‌مانده:** `MyWebAppDbContextModelSnapshot` در مخزن وجود ندارد؛ تا تولید/اعتبارسنجی Snapshot و اجرای اسکریپت روی SQL Server دورریختنی، Migration برای محیط عملیاتی تأییدشده نیست.
- [x] TASK-102 — بررسی زنجیره قبلی، مدل جاری و روابط/ایندکس‌ها.
- [x] TASK-103 — جایگزینی زنجیره قبلی با Migration اولیه واحد.
- [ ] TASK-104 — تأیید CI و تولید idempotent SQL script.
- [ ] TASK-105 — تولید/اعتبارسنجی EF ModelSnapshot و آزمون روی دیتابیس آزمایشی.


## Request log — 2026-11-22

### REQ-017 — ممیزی و هم‌راستاسازی مهاجرت به Orchard-first Headless CMS
- **درخواست:** اجرای گام بعدی پیشنهادی؛ انتقال مالکیت محتوای عمومی و چیدمان سایت به Orchard Core، حفظ SQL برای عملیات و CRM، و تبدیل Next.js به Renderer متصل به GraphQL با پشتیبانی fa/en/ar.
- **وضعیت:** In Progress — ممیزی و طرح مهاجرت امن تکمیل و در docs/HEADLESS-MIGRATION-PLAN.md ثبت شد؛ اجرای cutover نیازمند همسان‌سازی Recipe و تأیید Tenant آزمایشی است.
- [x] TASK-106 — خواندن Work Log و Tracker و ثبت دامنه/محدودیت‌های ایمنی قبل از تغییر.
- [x] TASK-107 — ردیابی وابستگی Product/Group/Specification/FAQ/HeroSlide/SiteSetting و API/Frontend؛ ناسازگاری دو مدل SQL/Orchard و REST/GraphQL مستند شد.
- [x] TASK-108 — طراحی انتقال افزایشی OrderItem به ContentItemId با حفظ ProductId قدیمی و snapshot نام/کد برای سفارش‌های موجود.
- [x] TASK-109 — ممیزی CRM؛ Survey/SurveyQuestion فعلاً به‌دلیل FK و منطق اعتبارسنجی در SQL می‌مانند؛ Response/Answer عملیاتی باقی می‌مانند.
- [ ] TASK-110 — طراحی/پیاده‌سازی GraphQL runtime renderer و routeهای سه‌زبانه بدون محتوای ثابت در Next.js.
- [ ] TASK-111 — build/typecheck و بررسی Recipe/GraphQL/Localization؛ آزمون tenant و دیتابیس فقط در محیط واقعی و با مجوز.
- **ایمنی:** هیچ دیتابیس یا tenant اجرا/تغییر داده نشده؛ حذف جدول یا Migration تا اثبات مسیر مهاجرت و سازگاری ممنوع است.

- **مستند طرح:** `docs/HEADLESS-MIGRATION-PLAN.md`؛ هیچ جدول/داده/Recipe اجرایی تغییر نکرده است.


## Request log — 2026-11-22

### REQ-018 — یکپارچه‌سازی Recipe و MediaField در سیستم جدید
- **توضیح کاربر:** سیستم جدید است و داده قبلی برای مهاجرت وجود ندارد؛ برنامه مهاجرت داده‌های قدیمی لازم نیست.
- **وضعیت:** In Progress — Work Log پیش از تغییر کد به‌روزرسانی شد.
- [x] TASK-112 — یکپارچه‌سازی Content Typeها در Recipe نهایی؛ FAQ محصول و ContactMessage اضافه و DisplayOrder اسلاید/نظر تکمیل شد.
- [x] TASK-113 — تمام ۱۱ فیلد رسانه در Recipe از MediaField استفاده می‌کنند؛ فیلدهای چندرسانه‌ای Gallery editor دارند و هیچ URL/JSON دستی در Content Partها نیست.
- [x] TASK-114 — validator تکرارپذیر اضافه و ساختار Recipe/شناسه‌ها/روابط/locale/media بررسی شد؛ بدون خطای ساختاری.
- [ ] TASK-115 — اجرای Recipe روی Tenant آزمایشی و بررسی Content Types، Localization، GraphQL و Media picker؛ **مسدود به‌دلیل نبود Tenant قابل‌دسترسی/نشست Admin در این محیط**.
- [ ] TASK-116 — پس از تأیید Recipe، پاک‌سازی clean schema از جداول محتوایی SQL و تغییر OrderItem به ContentItemId + snapshot؛ چون سیستم جدید است هیچ data migration لازم نیست.
- **ایمنی:** هیچ دیتابیس یا Tenant در این مرحله تغییر نکرده است.

- **Recipe:** `MyWebApp/Modules/MyWebApp.Content/Recipes/MyWebAppLandingSite.recipe.json` نسخه `2.1.0`؛ ۱۶ Content Type و ۳۰ seed item سه‌زبانه.
- **اعتبارسنجی:** `MyWebApp/Modules/MyWebApp.Content/Recipes/validate-recipe.mjs`
- **چک‌لیست Tenant:** `MyWebApp/Modules/MyWebApp.Content/Recipes/TENANT-VERIFICATION.md`
- **محدودیت صریح:** اجرای واقعی Recipe و build ماژول انجام نشده؛ فقط اعتبارسنجی ساختاری/رابطه‌ای منبع انجام شده است.


## Request log — 2026-11-22

### REQ-019 — رفع خطای Build ماژول MyWebApp.Content
- **گزارش:** خطای CS0246 برای `GraphQLContentOptions` در `Startup.cs`؛ پروژه اصلی هم ۱۴ هشدار Build دارد.
- **تشخیص اولیه:** namespace صحیح `OrchardCore.ContentManagement.GraphQL.Options` و package لازم `OrchardCore.ContentManagement.GraphQL` نسخه 3.0.1 است؛ package فعلی `OrchardCore.Apis.GraphQL` به‌تنهایی کافی نیست.
- [x] TASK-117 — بررسی Work Log/Tracker و ثبت خطا پیش از تغییر.
- [x] TASK-118 — افزودن reference پکیج GraphQL ContentManagement نسخه 3.0.1 و اصلاح namespace؛ commitهای `8da3ae8` و `c5da265`.
- [ ] TASK-119 — Build هنوز تأیید نشده؛ Workflow run قابل‌مشاهده‌ای برای commit اصلاح برنگشت و اجرای محلی dotnet build در این محیط ممکن نبود. متن کامل ۱۴ هشدار برای تحلیل لازم است.
- **ایمنی:** هیچ Tenant، Recipe، دیتابیس یا Migration تغییر نمی‌کند.


## Request log — 2026-11-22

### REQ-020 — انتقال Localization و زبان‌بندی به OrchardCore
- **درخواست:** اجرای اصل معماری توافق‌شده؛ OrchardCore مالک انتخاب Culture، ترجمه‌ها، محتوای چندزبانه و ترتیب/چیدمان صفحه باشد و Next.js فقط Renderer/Theme باقی بماند.
- **وضعیت:** In Progress — بخش اصلی Localization صفحه عمومی پیاده‌سازی شده؛ CI و آزمون Tenant واقعی باقی است و سایر routeها/چیدمان پویا مرحله بعد هستند.
- [x] TASK-120 — خواندن Work Log/Tracker و ممیزی Recipe، صفحه اصلی Next.js، layout و مدل فعلی Localization.
- [x] TASK-121 — تکمیل Recipe نسخه 2.2.0: فیلدهای localized برای UI/contact/social، منوی Orchard با شش آیتم در هر culture، و 48 seed item سه‌زبانه؛ validator نیز برای این ساختار گسترش یافت.
- [x] TASK-122 — افزودن /api/site/culture سمت سرور؛ حذف language toggle مستقل و اتصال انتخاب زبان به ContentCulturePicker؛ lang/dir از Culture پاسخ سرور مشتق می‌شود. مسیرهای static /en و /ar نیز اضافه شدند و Culture سرور مسیر را با SupportedUICultures اعتبارسنجی و cookie استاندارد را تنظیم می‌کند.
- [x] TASK-123 — انتقال homepage labels، navigation، HeroSlide، Product، Testimonial و SiteConfiguration به Orchard GraphQL؛ حذف copy dictionary و REST content calls قدیمی از صفحه اصلی.
- [ ] TASK-124 — اجرای Recipe validator در CI موفق شد؛ typecheck/build در Workflowهای متوالی هنوز در حال اجرا/تأیید است. آزمون واقعی GraphQL و Culture Picker روی Tenant آزمایشی همچنان لازم است.
- [ ] TASK-125 — انتقال localization و داده CMS به routeهای catalog/orders/profile/login/register/management و اعمال ترتیب/چیدمان بخش‌های صفحه از HomePage.Sections؛ این موارد خارج از pass فعلی هستند.
- **محدودیت معماری فعلی:** Frontend روی Next.js 15 با static export میزبانی می‌شود؛ homepage runtime GraphQL را از همان ASP.NET/Orchard origin مصرف می‌کند. Query و Culture Picker باید با schema واقعی Orchard 3.0.1 در Tenant بررسی شوند.
- **ایمنی:** هیچ Tenant، دیتابیس، Migration یا داده عملیاتی تغییر نکرده است.


- **Commits / اجرای CI برای REQ-020:** Recipe a46de36 / 54b8704 / 3e614a6 / 5e53a96 / 91ccdb6; server culture aa2aaef / 7e0c7a4; homepage GraphQL/UI f42f32e / b60614c / 692a44f / 9245651 / f805ea3; validator b1336f8 / 198c498 / ac4d185; CI bb08961; README 545bdda. Work Log result entry committed as 4ce06f9.

- **Locale route commits:** en `39a9e6f`, ar `01987a4`, server validation/cookie `e7e51ab`, route forwarding `5e8f57e`, README `3c434cb`; Work Log supplemental entry `d71c99d`.

## Request log — 2026-11-22

### REQ-014 — رفع دسترسی GraphQL عمومی و آغاز گذار به مدیریت پویای OrchardCore
- **درخواست کاربر:** رفع خطای HTTP 400 در `/api/graphql`، استفاده کامل از Content Typeها و Recipeهای OrchardCore برای سایت و پنل مدیریت Next.js، و حذف جدول‌های محتوایی اضافی فقط پس از انتقال امن.
- **وضعیت:** `In Progress` — اصلاح مجوز دسترسی خواندن GraphQL در Recipe ثبت می‌شود؛ گذار کامل پنل مدیریت و حذف جدول‌ها نیازمند مراحل انتقال و آزمون جداگانه است.
- [x] TASK-068 — بررسی واقعی سورس OrchardCore نسخه 3.0.1 برای مسیر GraphQL؛ مشخص شد GraphQL محتوایی توسط Startup زیرمجموعه ماژول `OrchardCore.Contents` و با شرط `OrchardCore.Apis.GraphQL` ثبت می‌شود و Feature مستقلی با شناسه `OrchardCore.ContentManagement.GraphQL` برای فعال‌سازی در Recipe وجود ندارد.
- [x] TASK-069 — افزودن مجوز `ApiViewContent` به نقش `Anonymous` در Recipe؛ مجوز `ExecuteGraphQL` به‌تنهایی برای خواندن Content Itemها کافی نیست. نسخه Recipe به `2.3.0` ارتقا یافت.
- [ ] TASK-070 — اجرای Recipe روی Tenant آزمایشی و آزمون Introspection و Query واقعی برای هر Content Type؛ خطای 400 تا زمان ثبت متن Query و پاسخ GraphQL در runtime قطعی تلقی نمی‌شود.
- [ ] TASK-071 — طراحی و پیاده‌سازی API عمومیِ نقش‌محور برای فهرست Content Definitionها و CRUD عمومی Content Itemها، بدون whitelist ثابت.
- [ ] TASK-072 — بازنویسی پنل Next.js به‌صورت Dynamic Content Manager بر پایه Content Definition و Field Settings دریافتی از OrchardCore؛ حفظ صفحات عملیات سفارش/مشتری/CRM در مسیر مستقل.
- [ ] TASK-073 — تهیه گزارش وابستگی تمام جداول SQL، انتقال/تطبیق داده‌های موجود، و حذف مرحله‌ای جداول فقط پس از حذف تمام مصرف‌کننده‌ها و تأیید migration.
- **مرزبندی داده:** محتوای سایت (صفحات، محصولات، گروه‌ها، اسلایدها، تنظیمات و رسانه‌ها) متعلق به OrchardCore است. سفارش‌ها، اقلام سفارش، تاریخچه وضعیت، پروفایل مشتری مرتبط با سفارش‌ها و داده‌های عملیاتی CRM در SQL باقی می‌مانند.
- **ایمنی داده:** در این درخواست هیچ جدول یا داده‌ای حذف نشده است. حذف جدول‌های `Products` و وابستگان آن نیز تا تکمیل انتقال و آزمون end-to-end مجاز نیست.
- **تست:** Recipe از نظر ساختار JSON در فرایند ویرایش parse شده است؛ اجرای Tenant، آزمون GraphQL، build .NET و build Next.js در این محیط اجرا نشده‌اند.



## Request log — 2026-11-22

### REQ-015 — تکمیل مدیریت پویای OrchardCore و ممیزی جداول legacy
- **درخواست:** تکمیل کارهای باقی‌مانده شامل مدیریت پویا بر اساس Content Definitionها، حذف وابستگی UI به فهرست ثابت محتوا، انتقال مسئولیت محتوا به OrchardCore و بررسی حذف جدول‌های اضافی.
- **وضعیت:** `In Progress` — API عمومی مدیریت پویا و رابط Next.js اضافه شده‌اند؛ ممیزی جداول انجام شده؛ مهاجرت داده و حذف SQL تا دسترسی به دیتابیس واقعی و تأیید row countها مسدود است.
- [x] TASK-074 — ثبت شروع کار در `WORK_LOG.md` پیش از تغییرات.
- [x] TASK-075 — افزودن API نقش‌محور `/api/cms/definitions` برای خواندن Content Type، Part، Field، Field Type و Settings مستقیماً از `IContentDefinitionManager`.
- [x] TASK-076 — افزودن CRUD عمومی `/api/cms/items/{contentType}` بر پایه `IContentManager` و اعتبارسنجی نام Part/Field بر اساس Definition واقعی Orchard؛ بدون allowlist ثابت.
- [x] TASK-077 — افزودن بخش «مدیریت پویای محتوا» به پنل Next.js؛ انتخاب Content Type، نمایش ساختار Part/Field، فهرست آیتم‌ها و فرم JSON مبتنی بر Schema برای ایجاد/ویرایش/انتشار/حذف.
- [x] TASK-078 — حذف منوهای ثابت مدیریت گروه/محصول/اسلاید/تنظیمات از مسیر اصلی پنل؛ بخش‌های عملیاتی سفارش، مشتری و CRM حفظ شدند.
- [x] TASK-079 — حذف مسیرهای CRUD دارای whitelist ثابت از `SiteContentEndpoints`؛ API عمومی جدید جایگزین شد.
- [x] TASK-080 — ممیزی روابط جداول و ثبت تصمیم‌ها در `MyWebApp/DATA_MIGRATION_AUDIT.md`.
- [ ] TASK-081 — Import داده‌های واقعی SQL به Orchard Content Itemها و مقایسه تعداد/Checksum؛ نیازمند اتصال و Backup دیتابیس هدف.
- [ ] TASK-082 — تغییر سفارش‌گذاری از `ProductId` SQL به `OrchardContentItemId` همراه با حفظ Snapshot تاریخی اقلام سفارش.
- [ ] TASK-083 — حذف جداول محتوایی فقط پس از استقرار نسخه سازگار، آزمون end-to-end و Migration تأییدشده.
- [ ] TASK-084 — آزمون runtime API و UI روی Tenant واقعی و بررسی مجوزهای Administrator/SiteManager.
- **تصمیم داده:** جدول‌های Products/ProductGroups و ProductSpecifications/ProductFaqs فعلاً حذف نمی‌شوند؛ `OrderItems.ProductId` به جدول Products وابسته است و ثبت سفارش فعلی همچنان محصول SQL را lookup می‌کند. CustomerFeedback نیز وابستگی CRM به CustomerProfiles و Orders دارد. HeroSlides و SiteSettings نامزد انتقال/حذف‌اند اما تا تأیید داده‌های زنده و مصرف‌کننده‌های runtime حفظ می‌شوند.
- **عدم حذف داده:** در این مرحله هیچ جدول، رکورد یا Migration تخریبی SQL تغییر نکرده است.


## Request log — 2026-11-22

### REQ-016 — مرحله نهایی: یکپارچه‌سازی کاتالوگ OrchardCore و قرارداد سفارش
- **درخواست کاربر:** با توجه به خالی بودن دیتابیس، نیازی به انتقال رکورد نیست؛ قرارداد سفارش از ProductId به OrchardContentItemId تغییر کند، Snapshot تاریخی سفارش حفظ شود، جداول و کدهای کاتالوگ SQL حذف شوند و این مرحله پایان توسعه قابلیت‌ها باشد.
- **تصمیم معماری:** Recipe اصلی OrchardCore مرجع Content Type موجود SiteProduct است؛ OrchardCore مالک محصول/گروه‌بندی/مشخصات/FAQ/رسانه/Localization است. SQL فقط داده‌های عملیاتی را نگه می‌دارد. Next.js فقط مصرف‌کننده API است.
- **تسک‌ها:**
  - [x] TASK-085 — تثبیت و نسخه‌بندی Recipe نهایی 2.4.0؛ استفاده از Content Type موجود Product و افزودن فیلدهای قیمت/واحد پول.
  - [x] TASK-086 — حذف ProductId و FK مدل از OrderItem و تعریف OrchardContentItemId؛ مرجع برای سوابق تاریخی nullable است.
  - [x] TASK-087 — اعتبارسنجی محصول منتشرشده از OrchardCore و ذخیره Snapshot عنوان/کد/توضیح/قیمت/واحد پول هنگام ثبت سفارش.
  - [x] TASK-088 — حذف APIهای کاتالوگ SQL و ورودی‌های ناوبری قدیمی؛ اتصال فرم سفارش به Content Item ID.
  - [x] TASK-089 — حذف Entity/DbSetهای قدیمی و تهیه اسکریپت نهایی حذف جداول؛ اجرای اسکریپت روی SQL Server هدف همچنان نیازمند استقرار است.
  - [x] TASK-090 — حفظ مدل‌ها و APIهای CRM/Feedback و جداول عملیاتی وابسته.
  - [ ] TASK-091 — اجرای TypeScript build، .NET build/publish، EF migration script و CI نهایی؛ هنوز در این نشست تأیید نشده است.
  - [ ] TASK-092 — بستن پروژه از نظر توسعه قابلیت پس از عبور از CI و تست استقرار؛ بعد از آن فقط رفع باگ/عملیات استقرار.
- **قید داده:** کاربر اعلام کرده هیچ داده‌ای ذخیره نشده است؛ import/تطبیق داده انجام نمی‌شود. تست واقعی SQL Server و import Recipe روی Tenant تنها در محیط قابل دسترس قابل تأیید است.
- **Work Log:** REQ-016 در ریشه WORK_LOG.md پیش از شروع تغییرات ثبت شده است.


### استقرار نهایی — وضعیت دسترسی در 2026-11-22
- [ ] TASK-093 — Import واقعی Recipe نسخه 2.4.0 روی Tenant مقصد OrchardCore؛ نیازمند URL و نشست Administrator معتبر.
- [ ] TASK-094 — اجرای `20261122_FinalizeOrchardCatalog.sql` روی SQL Server مقصد؛ نیازمند دسترسی امن به دیتابیس.
- [ ] TASK-095 — تست واقعی ثبت سفارش چندمحصولی و بررسی Snapshot تاریخی؛ نیازمند برنامه در حال اجرا و حساب تست.
- **توضیح:** این نشست به Tenant مقصد یا SQL Server متصل نیست و مقادیر appsettings صرفاً placeholder هستند؛ بنابراین اجرای واقعی موارد بالا انجام نشده است. Migration اولیه اصلاح شده تا دیتابیس خالی مستقیماً با مدل نهایی ساخته شود و دیگر جداول کاتالوگ SQL را ایجاد نکند.
- **مسئول CI/Build:** کاربر طبق درخواست خودش.


## Request log — 2026-11-22

### REQ-021 — رفع خطای GraphQL صفحه اصلی
- **گزارش:** POST `/api/graphql` با HTTP 400؛ Orchard GraphQL خطای `FIELDS_ON_CORRECT_TYPE` برای فیلدهای تکراری Content Part.
- **تشخیص:** نوع‌های `SiteConfiguration`، `HeroSlide`، `Product` و `Testimonial` فیلدهای Content Part هم‌نام را به‌صورت فیلد مستقیم در schema دارند؛ در Query نباید wrapper هم‌نام دیگری درون آن‌ها درخواست شود. فیلدهای `SiteMenuItem` نیز مستقیم روی fragment قرار دارند.
- [x] TASK-126 — بازبینی Work Log/Tracker و ثبت درخواست پیش از تغییر.
- [x] TASK-127 — اصلاح Query صفحه اصلی و mapping پاسخ برای ساختار مستقیم GraphQL.
- [ ] TASK-128 — اجرای Query اصلاح‌شده روی Tenant و تأیید پاسخ داده؛ نیازمند اجرای برنامه و Recipe روی Tenant محلی.
- [ ] TASK-129 — تأیید build/typecheck توسط کاربر طبق تقسیم مسئولیت CI/Build.
- **ایمنی:** هیچ Recipe، Tenant، دیتابیس یا داده‌ای تغییر نکرده است.


## Request log — 2026-11-22

### REQ-022 — اصلاح نوع فیلدهای GraphQL صفحه اصلی
- **درخواست/گزارش:** کاربر خروجی کامل خطاهای HTTP 400 مربوط به Query صفحه اصلی را ارسال کرد.
- **تشخیص مستند به پاسخ Tenant:** 213 خطای GraphQL؛ 106 مورد `Cannot query field 'text' on type 'String'` و خطاهای متناظر `SCALAR_LEAFS` برای فیلدهای متنی. همچنین `sku` روی نوع `Product` تعریف نشده است.
- **اصلاح برنامه‌ریزی‌شده:** حذف زیرانتخاب `{ text }` از همه فیلدهای Scalar؛ حذف `sku`؛ تغییر mapper/helper برای مصرف String مستقیم، با حفظ سازگاری backward برای آبجکت دارای `text`. Selection مربوط به فایل‌های رسانه‌ای چون در پاسخ ارسالی خطا نداشته، تغییر داده نمی‌شود.
- **وضعیت:** In Progress؛ اصلاح سورس و بررسی استاتیک بعد از ثبت این لاگ انجام می‌شود.
- [x] TASK-096 — اصلاح Query و mapping صفحه اصلی بر اساس Schema گزارش‌شده.
- [ ] TASK-097 — اجرای Build/CI و تست Query در Tenant واقعی؛ نیازمند اجرای کاربر/محیط متصل.

- [x] TASK-096 — Query و mapping صفحه اصلی اصلاح شد؛ commit: `7d4d796d499a23f82a67c3117c77e3ec8d8ab238`.
- [ ] TASK-097 — Build/CI و اجرای Query روی Tenant واقعی؛ هنوز انجام نشده است.


### REQ-023 — بازبینی خطای تکرارشده Product.sku در GraphQL
- **گزارش:** Tenant همچنان `Cannot query field 'sku' on type 'Product'` برمی‌گرداند.
- **یافته پیش از اصلاح:** فایل فعلی `Frontend/app/page.tsx` در شاخه main هنوز `sku` را درخواست می‌کرد، با وجود اینکه REQ-022 آن را حذف‌شده ثبت کرده بود.
- [x] TASK-130 — ثبت Work Log و Tracker پیش از اصلاح سورس و بازبینی نسخه جاری فایل.
- [ ] TASK-131 — حذف `sku` از Query فعال و بررسی عدم وابستگی mapper به آن.
- [ ] TASK-132 — کاربر Build/CI و اجرای مجدد Query روی Tenant را تأیید کند.
- **محدودیت:** فقط اصلاح و بررسی استاتیک مخزن؛ runtime و CI در این نشست اجرا نشده‌اند.

- [x] TASK-131 — `sku` از Query فعال حذف شد؛ بررسی استاتیک نسخه شاخه main صفر رخداد `sku` را تأیید کرد. Commit: `83a0e483a4669a9a96a4e8f29b2ff57116858988`.
- [ ] TASK-132 — Build/CI و اجرای مجدد Query روی Tenant؛ هنوز انجام نشده است.


## Request log — 2026-11-22

### REQ-024 — رفع توقف پردازش پاسخ GraphQL در صفحه اصلی
- **گزارش:** پاسخ GraphQL معتبر است، اما صفحه اصلی محتوای دریافتی را نمایش نمی‌دهد.
- **تشخیص:** در نبود `siteConfiguration`، دسترسی مستقیم به `config.headerMenu` باعث توقف زنجیره پردازش می‌شود؛ `.catch(()=>{})` خطا را مخفی می‌کند و مانع نگاشت HeroSlide و سایر مجموعه‌ها می‌شود.
- [x] TASK-126 — بررسی Work Log، Tracker و مسیر دریافت/نگاشت داده در `Frontend/app/page.tsx`؛ علت توقف مشخص شد.
- [x] TASK-127 — اصلاح دسترسی اختیاری به SiteConfiguration؛ نبود تنظیمات/منو دیگر مانع نگاشت مستقل Hero/Product/Testimonial نمی‌شود. خطاهای HTTP و پردازش نیز در Console ثبت می‌شوند.
- [ ] TASK-128 — GitHub Actions run `45039082221` در زمان ثبت، در حال اجرا بود؛ تأیید Build و آزمون runtime روی Tenant/مرورگر مقصد باقی است.
- **مرزبندی:** هیچ تغییری در GraphQL schema/query، OrchardCore، Recipe، Localization سمت سرور یا دیتابیس موردنظر نیست.


## Request log — 2026-11-22

### REQ-025 — Recipe جامع و حذف محتوای ثابت صفحات فرانت‌اند
- **وضعیت:** `In Progress`
- [x] TASK-129 — بررسی Work Log، Recipe فعلی، Content Typeها/Content Itemها و صفحات طراحی‌شده در `Frontend/app/`.
- [x] TASK-130 — Recipe نسخه 2.5.2؛ 16 Content Type، 60 Content Item localized، 79 فیلد UI برای fa/en/ar؛ DefaultCulture=fa؛ دسته‌ها/دیدگاه‌ها/گالری و ارجاعات HomePage Seed شدند.
- [x] TASK-131 — helper مشترک GraphQL ساخته شد؛ Home، کاتالوگ، ورود، ثبت‌نام، تغییر رمز، سفارش و پروفایل متن/برند را از OrchardCore می‌خوانند؛ داده‌های خصوصی/عملیاتی از API سرور می‌آیند.
- [x] TASK-132 — صفحه کاتالوگ از endpointهای قدیمی SQL جدا و به GraphQL OrchardCore متصل شد؛ `/api/products` نیز به فرهنگ درخواست محدود شد تا سفارش زبان صحیح را نمایش دهد.
- [ ] TASK-133 — اعتبارسنج Recipe و JSON بررسی شده؛ CI برای آخرین commit در حال اجراست. Import Recipe روی Tenant و smoke test مرورگر پس از استقرار باقی است.
- **مرزبندی:** OrchardCore مالک Content Item، ترجمه، رسانه و متن UI است؛ API سرور MyWebApp مالک هویت، سفارش، اطلاعات مشتری، نظرسنجی و عملیات است. Next.js فقط UI و تعاملات client را اجرا می‌کند.


## REQ-026 — تفکیک Recipe تنظیمات و داده آزمایشی فارسی
- [x] TASK-134 — بررسی تمام Recipeهای JSON ماژول MyWebApp.Content و ثبت وضعیت پیش از تغییر در Work Log.
- [x] TASK-135 — ساخت Recipe مستقل تنظیمات و تعریف 16 Content Type بدون Seed کردن Content Item.
- [x] TASK-136 — ساخت Recipe داده آزمایشی با 20 Content Item و Culture=fa؛ حفظ ارجاعات داخلی فارسی.
- [x] TASK-137 — حذف سه Recipe قدیمی/تکراری و به‌روزرسانی validator و راهنمای Import.
- [ ] TASK-138 — اجرای validator با Node، Import ترتیبی هر دو Recipe روی Tenant آزمایشی و تست GraphQL/runtime.
- **ترتیب Import:** ابتدا `MyWebAppContentSettings` و سپس `MyWebAppTestDataFa`.


## REQ-027 — رفع خطای ساخت GraphQL Schema
- [x] TASK-139 — بررسی Work Log/Tracker و Recipe فعال؛ شناسایی 79 تعریف TextField بدون FieldName.
- [x] TASK-140 — افزودن FieldName=TextField به 79 تعریف ناقص و سخت‌گیری Validator.
- [ ] TASK-141 — اجرای Node validator/CI و اجرای مجدد Query روی Tenant واقعی؛ بررسی استاتیک فایل‌ها موفق است، اما Runtime هنوز تأیید نشده.
- **علت:** فیلد FieldName=null در ContentPartFieldDefinition باعث ArgumentNullException در OrchardCore.ContentFields.GraphQL می‌شود.


## REQ-028 — تکمیل سه اسلاید Hero در Recipe داده آزمایشی فارسی
- [x] TASK-142 — بررسی Work Log، Tracker، Recipe داده فارسی و Content Definition نسخه فعلی؛ علت تعداد یک اسلاید مشخص شد.
- [x] TASK-143 — افزودن دو HeroSlide فارسی با شناسه یکتا و اتصال هر سه اسلاید به HeroSection.
- [x] TASK-144 — تقویت Validator برای کنترل سه اسلاید، نوع Content Item و DisplayOrder.
- [x] TASK-145 — اعتبارسنجی ساختاری JSON و سازگاری استاتیک با Content Definition؛ اجرای Node/CI و Import واقعی Tenant همچنان pending است.
- **قید:** Recipe تنظیمات/تعریف محتوا و سایر 19 داده آزمایشی موجود دست‌نخورده می‌مانند؛ هیچ داده‌ای از Tenant حذف نمی‌شود.


## REQ-029 — پنل مدیریت محتوا با همگامی کامل OrchardCore و Media Library
- **درخواست:** بازطراحی `/management/` به‌گونه‌ای که تغییر هر Content Item در پنل دقیقاً در OrchardCore اعمال شود و رسانه‌ها از انتخاب‌گر/Media Library خود OrchardCore انتخاب شوند؛ عدم استفاده از ورودی صرف URL و عدم ایجاد منبع داده موازی.
- [x] TASK-146 — بررسی Work Log و Tracker پیش از شروع؛ ثبت REQ-029 پیش از تغییر سورس.
- [x] TASK-147 — بررسی وضعیت فعلی UI و API: فرم‌ساز فعلی JSON خام دارد؛ فرم‌های legacy محصول/گروه/اسلاید هنوز endpointهای NewCms را مصرف می‌کنند؛ API مبتنی بر IContentManager برای Content Itemها موجود است.
- [x] TASK-148 — فرم‌ساز پویا بر اساس FieldDefinition/Settings برای Text/Numeric/Boolean/DateTime/HTML/Markdown/Link/Media/ContentPicker؛ نمایش Culture و حفظ LocalizationPart؛ فیلدهای ناشناخته بدون ویرایش JSON خام و با حفظ مقدار فعلی.
- [x] TASK-149 — انتخاب‌گر MediaField با API رسمی Media در OrchardCore 3.0.1، مرور پوشه‌ها و انتخاب فایل؛ اعمال MediaTypes/Multiple/AllowMediaText و ذخیره Paths/MediaTexts. آپلود از لینک صفحه رسمی /Admin/Media انجام می‌شود؛ آپلود داخل modal و جریان Editor=Attached در این مرحله پیاده‌سازی نشده‌اند.
- [x] TASK-150 — حذف فرم‌ها و مسیرهای UI موازی Product/Group/HeroSlide/SiteSettings؛ مدیریت این موارد از Content Itemهای OrchardCore و حفظ بخش‌های عملیاتی سفارش/مشتری/CRM/پیام.
- [ ] TASK-151 — اعتبارسنجی TypeScript/.NET build، آزمون API و بررسی همگامی CRUD/Media/Localization روی Tenant محلی.
- **معیار پذیرش:** تغییر در پنل از مسیر IContentManager روی Content Item واقعی ذخیره می‌شود؛ بازخوانی پنل داده آخر Orchard را می‌خواند؛ انتخاب فایل از Media Library مسیر واقعی را در Paths/MediaTexts ذخیره می‌کند؛ فرم‌های رسانه‌ای از ورودی صرف URL استفاده نمی‌کنند. آزمون runtime روی Tenant همچنان لازم است.
- **محدودیت:** Tenant محلی و مرورگر کاربر از این محیط قابل دسترسی نیستند؛ آزمون end-to-end محلی پس از دریافت commit نیازمند اجرای کاربر است.


### وضعیت اجرای REQ-029 — 2026-11-22
- **انجام‌شده:** TASK-148، TASK-149 و TASK-150؛ فرم‌ساز پویا، انتخاب‌گر رسانه متصل به API رسمی Orchard و حذف UI محتوای legacy در commitهای ثبت‌شده در WORK_LOG.md.
- **باز:** TASK-151 — TypeScript validation و static frontend build روی commit 870a15f36f41ad033101db8e12d685c9dc7e21a1 موفق شدند؛ .NET build/Publish و CI آخرین commitها هنوز در حال اجرا/انتظار است. آزمون عملی روی Tenant محلی نیز نیازمند اجرای محیط کاربر است.
- **محدودیت‌های ثبت‌شده:** آپلود از modal سفارشی انجام نمی‌شود و به صفحه رسمی Orchard Media واگذار شده است؛ Editor=Attached در صورت استفاده آتی نیازمند پیاده‌سازی جریان اختصاصی خودش است. Recipe فعلی از Standard و Gallery استفاده می‌کند. تنظیمات nested واقعی Orchard و DTO مسیر پوشه/فایل نیز بررسی و اعمال شده‌اند.
