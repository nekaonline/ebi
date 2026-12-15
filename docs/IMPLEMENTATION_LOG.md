# دفتر اجرای پروژه و یادداشت تحویل

**آخرین به‌روزرسانی:** ۱۵ دسامبر ۲۰۲۶
**شاخه کاری:** `arena/35a46917-ebi`
**هدف سند:** ثبت مرحله‌های انجام‌شده، نتیجه آزمون‌ها، تصمیم‌های باز و قدم بعدی؛ پیش از شروع هر کار جدید این سند و کد فعلی بررسی شود تا کار تکراری انجام نشود.

## روش نگهداری دفتر

- هر مرحله باید یک شناسه یکتا (`Sxx`) داشته باشد و پس از پایان، نتیجه، فایل‌های اصلی، کنترل‌های اجراشده و محدودیت‌های باقیمانده همین‌جا ثبت شود.
- مرحله ناتمام با وضعیت «در حال انجام» بماند؛ نتیجه آزمون اجرا‌نشده را موفق فرض نکنید.
- پیش از تکرار هر کار، وضعیت جدول و بخش «کارهای باز» را بررسی و ابتدا کد مخزن را بازبینی کنید.
- پس از هر مرحله، هم جدول وضعیت و هم یادداشت زمانی انتهای سند به‌روزرسانی شود.
- تصمیم‌های معماری یا فرض‌های پرهزینه در `docs/decisions/` ثبت شوند؛ نیازمندی رسمی دانشگاه باید از صاحب صلاحیت تأیید شود.

## وضعیت مرحله‌ها

| شناسه | مرحله | وضعیت | خلاصه |
| :--- | :--- | :--- | :--- |
| S00 | دامنه و راهنمای محصول | انجام‌شده | دامنه HR/اتوماسیون، محدودیت HIS، فرض مقیاس، اصول امنیت و نیازمندی‌های باز مستند شده‌اند. |
| S01 | نمونه نمایشی وب | انجام‌شده؛ فقط دمو | مسیرهای اصلی Next.js/React فارسی و RTL با داده مصنوعی و تعاملات حافظه‌ای ساخته شده‌اند. |
| S02 | بهبودهای نمونه وب | انجام‌شده؛ فقط دمو | سازمان منعطف، مرکز پیش‌فرض، قالب‌های نامه، گردش قابل شبیه‌سازی، گزارش‌ها و اصلاحات محدوده در رابط موجودند. |
| S03 | اسکلت API | انجام‌شده؛ بسیار محدود | NestJS با `GET /api/v1/health` و تنظیمات پایه راه‌اندازی شده؛ API کسب‌وکاری وجود ندارد. |
| S04 | تثبیت build و اجرای محلی | انجام‌شده | ESM/TypeScript 6 و اجرای توسعه اصلاح شدند؛ lint، typecheck، build و بررسی HTTP موفق بوده‌اند. |
| S05 | دفتر پیگیری پایدار | انجام‌شده | این سند و ارجاع به آن از راهنمای اصلی اضافه شده است. |
| S06 | قرارداد دامنه و سیاست پایه | انجام‌شده؛ فقط کتابخانه خالص | `@ebi/contracts` مرزبندی دامنه و ارزیاب نقش+scope/subject دارد؛ ۱۰ آزمون خودکار، بدون اتصال به API/DB/IdP. |
| S07 | طرح persistence | انجام‌شده؛ موتور منتخب، مدل پیشنهادی | PostgreSQL در گفتگو در سطح موتور اصلی انتخاب شد؛ schema/ORM، نسخه و میزبانی، DDL، migration و عملیات هنوز تأیید/پیاده‌سازی نشده‌اند. |
| S08 | احراز هویت OIDC پایه | انجام‌شده؛ verifier محدود | اعتبارسنجی امضا و claimهای JWT، guard سراسری fail-closed و ۱۷ آزمون API؛ IdP دانشگاه، claim mapping و مجوزدهی هنوز باقی است. |
| S09 | برش عمودی سازمان/کارکنان | در حال انجام؛ فقط قرارداد ساختاری | به درخواست کاربر، `validateDirectorySnapshot` برای snapshot مصنوعی از نظر ساختاری پیاده‌سازی و آزمون شد؛ هیچ persistence، importer، API، IdP یا policy دسترسی اضافه نشده است. گیت برش عملیاتی همچنان باز است؛ [چک‌لیست](./S09_READINESS_CHECKLIST.md) و [پیشنهاد برش](./decisions/0003-s09-read-only-directory-proposal.md) تصمیم‌های ناقص را ثبت می‌کنند. |
| S10 | نامه، گردش، مرخصی، شیفت و حضور و غیاب عملیاتی | باز | رابط‌ها نمایشی‌اند؛ قواعد و فرایندهای رسمی باید با واحدهای دانشگاه تأیید و سپس اجرا شوند. |
| S11 | دستگاه حضور و غیاب | باز؛ مستقل از HIS | مدل/firmware/پروتکل و شبکه مرکزها هنوز دریافت و تأیید نشده‌اند. |
| S12 | بار، امنیت و بهره‌برداری | باز | آزمون بار برای مقیاس هدف، آزمون امنیت مستقل، backup/restore و آمادگی عملیاتی انجام نشده‌اند. |
| S13 | نمونه ویرایشگر متن نامه | انجام‌شده؛ فقط دمو | ویرایشگر TipTap سمت مرورگر با JSON در state حافظه‌ای، ابزار قالب‌بندی و پیش‌نمایش امن؛ مستقل از S09 و بدون قالب رسمی، PDF، امضا یا اتصال API. |
| S14 | بسته‌بندی build وب برای استقرار | انجام‌شده؛ فقط artifact | خروجی Next standalone و smoke تولیدی وب اعتبارسنجی شد؛ بدون انتخاب زیرساخت/میزبانی و بدون ادعای آماده‌بودن محصول برای بهره‌برداری. |
| S15 | smoke تکرارپذیر artifact وب | انجام‌شده؛ فقط کنترل فنی | اسکریپت Node مسیرهای UI، headerهای پایه و assetهای CSS/JS را بررسی می‌کند؛ به معنی deployment یا پذیرش production نیست. |
| S16 | liveness وب برای runtime probes | انجام‌شده؛ فقط liveness | `/healthz` حداقل پاسخ زنده‌بودن می‌دهد؛ هیچ dependency، DB یا آمادگی کسب‌وکاری را بررسی نمی‌کند. |
| S17 | CI خودکار و مستقل از پلتفرم | انجام‌شده؛ CI موفق | GitHub Actions lint/typecheck/test/build و smoke standalone را با action runtimeهای Node 24 اجرا کرد؛ deployment یا release ندارد. |
| S18 | بررسی آسیب‌پذیری وابستگی‌ها در CI | انجام‌شده؛ audit موفق | `npm audit --audit-level=high` در CI اجرا شد؛ audit محلی lockfile فعلی صفر آسیب‌پذیری گزارش کرد و این بررسی جایگزین آزمون نفوذ نیست. |
| S19 | مبنای اجرای وب روی Linux VM | انجام‌شده؛ پیکربندی نمونه | Ubuntu 24.04، Node 22.x و SSH tunnel داخلی طبق پاسخ کاربر ثبت شد؛ unit/runbook در local و CI اعتبارسنجی شدند، اما روی VM واقعی اجرا نشده‌اند. |
| S20 | بسته‌بندی release آزمایشی VM | انجام‌شده؛ artifact CI آماده | tarball و checksum ساخته، از حالت extract smoke شده و در GitHub Actions برای ۱۴ روز upload شدند؛ روی VM واقعی نصب نشده‌اند. |

## سابقه کارهای ثبت‌شده

### S00 — دامنه، مستندات و تصمیم‌های باز

- مستندات فارسی `README.md`، `docs/PROJECT_GUIDE.md` و `docs/ROADMAP.md` برای دامنه محصول، معماری پیشنهادی، امنیت، داده، نقش‌ها و گام‌ها تهیه/به‌روزرسانی شدند.
- مستندات پایه پیش‌تر در commit `0e5d8cc` و PR شماره ۱ ادغام شده‌اند؛ **PR ادغام‌شده را دوباره ایجاد نکنید**.
- مقرر شد HIS و داده بالینی بیمار خارج از نسخه فعلی باشد؛ اتصال دستگاه حضور و غیاب، در صورت تأیید، مسیر مستقلی است.
- مرکز نمونه پیش‌فرض بیمارستان بوعلی‌سینا ساری است؛ چارت و داده کارکنان آن صرفاً مصنوعی است.
- برآورد ۵۰۰ مرکز و حدود ۷۰۰ هزار پرونده پرسنلی فرض اولیه است و برای برنامه‌ریزی نهایی نیاز به تأیید دانشگاه دارد.

### S01 — نمونه نمایشی وب

- `apps/web` با Next.js App Router، React و TypeScript، رابط فارسی/RTL، پوسته پاسخ‌گو و صفحات داشبورد، سازمان، کارکنان، نامه‌ها، گردش کار، مرخصی، حضور و غیاب، شیفت، گزارش و تنظیمات ساخته شد.
- داده نمونه سلسله‌مراتبی، انواع قابل تعریف سازمان، واحدهای تودرتو، کارکنان، نقش‌ها و تخصیص‌های نمایشی در `apps/web/lib/demo-data.ts` قرار گرفت.
- مرکز پیش‌فرض رابط و سربرگ نمونه، بوعلی‌سینا ساری است؛ این مقدار قید سخت محصول نیست.
- عملیات فرم‌ها و وضعیت‌ها در state مرورگر انجام می‌شود و با reload از بین می‌رود؛ API یا ذخیره‌سازی به رابط وصل نیست.

### S02 — تکمیل تعاملات و ارائه دمو

- صفحات نمونه نامه و قالب، ویرایش/شبیه‌سازی گردش، مرخصی، حضور و غیاب، شیفت جلالی، گزارش و تنظیمات اضافه شدند.
- چند قالب نامه و نمودارهای مصنوعی برای نیروی فعال/فهرست‌شده و شیفت برنامه‌ریزی‌شده/پوشش‌داده‌شده اضافه شدند.
- نمایش دستگاه‌های حضور و غیاب به مرکز انتخاب‌شده وابسته شد؛ انتخاب کارکنان در شیفت و محدوده سازمانی اصلاح شد.
- این رفتارها داده عملیاتی یا اتصال واقعی به دستگاه/فرآیند نیستند.

### S03 — اسکلت API و پیکربندی پایه

- `apps/api` با NestJS و مسیر تنها‌ی `GET /api/v1/health` ساخته شد.
- تنظیمات پایه شامل Helmet، originهای دقیق CORS، محدودکننده نرخ نمونه (۹۰ درخواست در دقیقه)، `ValidationPipe` و توقف ایمن process است.
- این موارد **احراز هویت، مجوزدهی، پایگاه داده یا امنیت کامل نیستند**؛ از API داده‌ای جز health ارائه نمی‌شود.

### S04 — رفع خطاهای build/اجرای API و بررسی قبلی

- تنظیم ESM با `NodeNext` و پسوند `.js` در importهای داخلی حل شد.
- روش `ts-node/esm` به‌علت ناسازگاری حل‌نشده در resolver پکیج‌های Nest کنار گذاشته شد. اجرای توسعه فعلی با build/`tsc --watch` و `node --watch` کار می‌کند؛ **روش شکست‌خورده را دوباره برنگردانید**.
- `.gitignore` برای وابستگی‌ها، build output، فایل‌های env و `AGENTS.md` تولیدشده تنظیم شد.
- در آخرین بررسی قبل از شروع S06، `npm run lint`، `npm run typecheck` و `npm run build` موفق بودند؛ API health پاسخ HTTP 200 داد؛ تمام ۱۰ مسیر وب پاسخ HTTP 200 دادند؛ origin مجاز CORS بررسی شد؛ نصب وابستگی‌ها ۰ آسیب‌پذیری گزارش کرد.
- تست خودکار دامنه/API، آزمون مرورگر تعاملی، تست نفوذ و تست بار هنوز وجود ندارد.

### S05 — ثبت درخواست کاربر برای جلوگیری از تکرار

- این دفتر به‌عنوان مرجع پایدار تاریخچه و قدم بعد اضافه شد.
- `README.md` و `docs/PROJECT_GUIDE.md` به این دفتر ارجاع می‌دهند؛ دستور «ثبت پس از هر مرحله» به راهنمای ادامه توسعه افزوده شد.
- از این پس هر مرحله باید طبق روش بالای سند ثبت و وضعیت Sxx به‌روزرسانی شود.

### S06 — قرارداد دامنه مشترک و قواعد پایه دسترسی

- workspace مستقل `packages/contracts` با مدل‌های configurable برای `OrganizationUnitType`/`OrganizationUnit`، `EmployeeRecord`، `EmployeeUnitAssignment`، `UserAccount`، نقش/تخصیص نقش حساب، درخواست نمایندگی، context سمت سرور و رویداد audit اضافه شد.
- کارمند، حساب ورود، انتساب شغلی و مجوز حساب موجودیت‌های جدا هستند. درخواست نمایندگی فیلد actor ندارد؛ evaluator هویت actor را از ورودی جداگانه‌ای می‌گیرد که باید فقط سرور تأمین کند.
- اعتبارسنج ساختار، چند ریشه و نوع سفارشی را می‌پذیرد و شناسه تکراری، نوع/والد ناموجود، self-parent و cycle را گزارش می‌کند. helperهای ancestor/descendant از UI به همان package منتقل و در دمو استفاده شدند.
- `evaluateDelegatedAction` یک evaluator خالص و fail-closed برای مجوز/زمان/محدوده نقش و تخصیص فعال کارمند در scope است؛ ۱۰ آزمون دامنه و منفی اضافه شد.
- **این evaluator هنوز از Nest/API فراخوانی نمی‌شود** و به IdP/DB/رابطه واقعی مدیر-زیرمجموعه/audit متصل نیست؛ به‌تنهایی کنترل دسترسی محصول یا production نیست. قواعد permission، الزام دلیل نیابت، زمان/تقویم و separation-of-duties هنوز باید تأیید شوند.
- ADR مهندسی موقت در `docs/decisions/0001-shared-domain-contracts.md` ثبت شد؛ PostgreSQL، ORM، IdP یا نقش رسمی انتخاب نشد.
- Root scripts اکنون `@ebi/contracts` را در build/lint/typecheck وارد و `npm test` را برای آزمون‌های قرارداد تعریف می‌کنند. پیش از اجرای dev، قراردادها build می‌شوند.
- کنترل‌های نهایی S06: `npm test` (۱۰/۱۰ موفق)، `npm run lint`، `npm run typecheck` و `npm run build` موفق؛ تمام ۱۰ مسیر وب HTTP 200؛ health API HTTP 200؛ preflight مجاز CORS HTTP 204؛ نصب وابستگی‌ها ۰ آسیب‌پذیری.

### S07 — طرح پیشنهادی persistence

- `docs/decisions/0002-persistence-model-proposal.md` افزوده شد؛ طرح مفهومی شامل دیکشنری و سلسله‌مراتب قابل‌پیکربندی، شناسه‌های کارکنان، انتساب تاریخ‌دار، حساب جدا، تخصیص نقش حساب به scope، ثبت actor/subject، audit و ملاحظات query/index است.
- در زمان ثبت S07، PostgreSQL تنها گزینهٔ پیشنهادی برای بازبینی بود. در گفتگو در ۲۰۲۶-۱۲-۱۵، مالک تصمیم آن را در سطح موتور اصلی انتخاب کرد؛ نسخه/میزبانی، ORM، DDL، ابزار/مسئول migration، backup/restore و benchmark همچنان بازند و هیچ اتصال runtime ساخته نشده است.
- سؤال‌های تکمیلی DBA/محصول/امنیت ثبت شدند: منبع HR و شناسه، cardinality حساب/کارمند، IdP/role grants، قواعد نیابت، retention و بار/query.
- عمداً هیچ business endpoint یا migration عملیاتی بدون جزئیات لازم auth/DB اضافه نشد.
- ADR هنوز طرح مفهومی است؛ انتخاب موتور به‌تنهایی schema را تأیید یا گیت S09 را باز نمی‌کند.

### S08 — verifier عمومی OIDC bearer token

- پکیج runtime `jose` و سرویس `OidcTokenVerifier` اضافه شد؛ signature، allowlist الگوریتم نامتقارن، issuer، audience، expiry و subject بررسی می‌شوند. پاسخ principal محدود به issuer/subject/audience/expiry است؛ نقش از claim ناشناخته استخراج نمی‌شود.
- `OidcBearerAuthGuard` به‌عنوان guard سراسری ثبت شد. فقط route با decorator `@Public()` عمومی است؛ health عمداً public است. در `AUTH_MODE=disabled` هر route محافظت‌شده 503 می‌گیرد؛ bearer نامعتبر/غایب در OIDC mode رد می‌شود و هویت از request body/header کپی نمی‌شود.
- اعتبارسنجی environment اضافه شد: production نیازمند OIDC و CORS صریح است؛ issuer/JWKS در production HTTPS و algorithms در allowlist نامتقارن هستند. `.env.example` فقط AUTH_MODE توسعه را خاموش می‌گذارد؛ IdP واقعی هنوز پیکربندی نشده است.
- `apps/api/test` شامل آزمون‌های محیط، guard، امضای واقعی RSA/JWKS محلی، issuer/audience/expiry، token جعلی/منقضی و fail-closed است. همچنین خطای در دسترس نبودن/پاسخ ناموفق JWKS از token نامعتبر تفکیک می‌شود: اولی 503 و دومی 401.
- **مرز باقی‌مانده:** verifier کاربر را با account DB تطبیق نمی‌دهد؛ OIDC login/MFA/session، IdP دانشگاه، claim mapping، inactive-account revocation، RBAC/ABAC، scope/رابطه مدیر-زیرمجموعه و audit هنوز وجود ندارند. API هنوز فقط health دارد و وب وصل نیست.
- کنترل‌های S08: `npm test` مجموعاً ۲۷/۲۷ (۱۰ contracts + ۱۷ API)، `npm run lint`, `npm run typecheck`, `npm run build` موفق؛ health واقعی با guard عمومی HTTP 200؛ CORS مجاز بررسی شد؛ تمام ۱۰ route وب HTTP 200؛ `npm install` صفر آسیب‌پذیری گزارش کرد.

### پیش‌نیازهای S09 — تصمیم‌های اولیه و گیت پیاده‌سازی

- `docs/S09_READINESS_CHECKLIST.md` تصمیم‌های باز را از مالک‌های محصول، HR، DBA/زیرساخت و امنیت/هویت گردآوری می‌کند؛ [پیشنهاد S09](./decisions/0003-s09-read-only-directory-proposal.md) انتخاب‌های اولیهٔ گفتگو را از تصمیم‌های ناقص و نیازمند سند جدا می‌کند.
- مالک تصمیم در گفتگو برش فهرست‌خواندنی و منبع دستی کنترل‌شده را انتخاب کرد، PostgreSQL را در سطح موتور تأیید کرد، اعلام کرد جزئیات DB و ماتریس دسترسی مصوب وجود دارند (اما متن/ارجاعی نفرستاد)، و مسیر SAML یا broker را انتخاب کرد (بدون نام IdP/broker یا metadata). برای روش منبع و پیشنهاد حریم خصوصی/Audit پیش‌نویس خواسته شد.
- پیشنهاد S09 اکنون گزینه‌های کم‌دامنه برای ورود کنترل‌شدهٔ snapshot، فهرست فیلد کاندید، Audit پیشنهادی و مسیر SAML→OIDC از broker مصوب را صرفاً برای بازبینی ثبت می‌کند. این موارد policy یا تصمیم اجراشده نیستند.
- نام/قرارداد منبع و متولی، جزئیات مصوب PostgreSQL، نام/protocol/metadata هویت، متن ماتریس، allowlist نهایی، Audit/retention و معیار پذیرش هنوز در workspace نیستند. migration، business API یا اتصال IdP اضافه نشد.
- به درخواست کاربر، `packages/contracts/src/directory.ts` تابع pure `validateDirectorySnapshot` را اضافه کرد: شناسه‌های خالی/تکراری، ساختار سلسله‌مراتب و referenceهای assignment به employee/unit را بررسی می‌کند؛ هیچ فیلد رسمی، قاعدهٔ زمانی یا permission جدید تعیین نمی‌کند. آزمون‌ها فقط دادهٔ مصنوعی‌اند.
- کنترل محلی: `npm test` با ۳۲/۳۲ (۱۵ contracts + ۱۷ API)، `npm run lint`، `npm run typecheck` و `npm run build` همگی موفق شدند؛ CI برای commit کد `f6591df` نیز در run `49640531714` با lint، typecheck، test، build، بسته‌بندی و smoke موفق شد.
- S09 در حال انجام است **فقط در حد قرارداد و اعتبارسنجی ساختاری**؛ برش عملیاتی همچنان پشت گیت تصمیم‌هاست. پس از دریافت جزئیات و ثبت مرجع می‌توان DB/API read-only را آغاز کرد.

### S13 — نمونه ویرایشگر متن نامه (فقط دمو)

- وابستگی‌های TipTap نسخه 3.35.2 در `apps/web` اضافه شد؛ `apps/web/components/letter-editor.tsx` یک ویرایشگر RTL با پررنگ/ایتالیک/زیرخط، عنوان، فهرست، چینش متن و undo/redo فراهم می‌کند. لینک در schema ویرایشگر غیرفعال است.
- فرم نامه `apps/web/app/letters/page.tsx` محتوای JSON ویرایشگر را فقط در state حافظه‌ای نگه می‌دارد؛ پیش‌نمایش و جزئیات از JSON با renderer محدود React ساخته می‌شوند، نه `dangerouslySetInnerHTML`. نام قالب‌ها صریحاً نمونه است و تأیید قالب رسمی نیست.
- این قابلیت **فقط نمونه** است: نه API، DB، ذخیره پس از refresh، شماره‌گذاری رسمی، PDF، امضا یا گردش کار واقعی دارد. آزمون مرورگر تعاملی/پذیرش محصول اجرا نشده است.
- کنترل‌های S13: `npm test` (۲۷/۲۷)، `npm run lint`، `npm run typecheck`، `npm run build` موفق؛ health API و هر ۱۰ مسیر وب HTTP 200؛ نصب TipTap با صفر آسیب‌پذیری گزارش‌شده.

### S14 — بسته‌بندی standalone وب (فقط artifact قابل اجرا)

- `apps/web/next.config.ts` خروجی `standalone` و ریشه tracing مخزن را تنظیم می‌کند؛ script پس از build، static/public را به artifact مستقل کپی می‌کند و `start:standalone` آن را با Node اجرا می‌کند.
- کنترل‌ها: `npm run build:web` موفق؛ اجرای artifact با `NODE_ENV=production` روی Node و smoke هر ۱۰ مسیر HTTP 200؛ headerهای امنیتی پایه بررسی شدند.
- **مرز:** هیچ Docker/OCI image یا platform deployment ساخته/آزمون نشد (Docker/Podman در محیط موجود نبود). این فقط بسته‌بندی وب نمایشی است؛ API هنوز health-only، UI حافظه‌ای و IdP/DB/authorization/زیرساخت تولیدی حل‌نشده‌اند. این مرحله به معنی production-ready یا تأیید میزبانی نیست.

### S15 — smoke تکرارپذیر standalone web

- `apps/web/scripts/smoke-standalone.mjs` و فرمان ریشه `npm run smoke:web` افزوده شد؛ `WEB_BASE_URL` را برای origin سرویس اجراشده می‌پذیرد و مسیرهای UI، content-type، پنج header پایه و یک CSS/JS خروجی Next را بررسی می‌کند.
- کنترل‌های نهایی پس از S15: `npm run lint`، `npm run typecheck`، `npm test` (۲۷/۲۷) و `npm run build` موفق؛ smoke در `NODE_ENV=production` روی artifact standalone با ۱۰ مسیر HTTP 200، دو asset HTTP 200 و ۵ header در هر مسیر موفق شد.
- **مرز:** این فقط smoke فنی و بدون داده/API است؛ اثبات استقرار، احراز هویت، پایداری state، امنیت مستقل یا آمادگی عملیات محسوب نمی‌شود.

### S16 — liveness endpoint وب (مستقل از target)

- `apps/web/app/healthz/route.ts` یک پاسخ حداقلی `{"status":"ok"}` با `Cache-Control: no-store` می‌دهد تا runtime بتواند زنده‌بودن process را probe کند؛ پاسخ هیچ تنظیم، داده یا وضعیت dependency افشا نمی‌کند.
- smoke `npm run smoke:web` اکنون `/healthz`، JSON status و no-store را نیز بررسی می‌کند؛ این endpoint **liveness-only** است، نه readiness, health وابستگی‌ها یا پذیرش محصول.
- کنترل‌های پس از S16: `npm run lint`، `npm run typecheck`، `npm test` (۲۷/۲۷) و `npm run build` موفق؛ اجرای standalone با `NODE_ENV=production` پاسخ HTTP 200 برای `/healthz`، هر ۱۰ صفحه، دو asset و headerهای پایه داد.
- target میزبانی هنوز انتخاب نشده و S09 همچنان بدون تصمیم‌های رسمی مسدود است؛ این کار هیچ DB، API کسب‌وکاری یا policy دسترسی اضافه نمی‌کند.

### S17 — CI خودکار، بدون deployment

- `.github/workflows/ci.yml` برای push، pull request و اجرای دستی افزوده شد؛ Node.js 22 و `npm ci` را استفاده می‌کند و lint، typecheck، test، build و smoke artifact standalone وب را اجرا می‌کند.
- اجرای نخست GitHub Actions (`49623625652`) موفق شد، اما runner هشدار داد actionهای v4 با runtime قدیمی Node 20 اجرا می‌شوند. `actions/checkout@v7` و `actions/setup-node@v7` که از `node24` استفاده می‌کنند جایگزین شدند؛ اجرای دوم (`49623917543`) lint، typecheck، test، build و smoke را با موفقیت و بدون هشدار Node 20 گذراند. YAML و shell script نیز محلی parse شدند.
- workflow فقط کنترل کیفیت است: secret لازم ندارد، image نمی‌سازد و چیزی deploy یا release نمی‌کند.

### S18 — dependency audit در CI

- پس از `npm ci`، workflow دستور `npm audit --audit-level=high` را اجرا می‌کند تا advisoryهای high/critical در درخت وابستگی lockfile، pipeline را fail کنند.
- اجرای محلی audit روی lockfile فعلی: صفر آسیب‌پذیری گزارش شد؛ اجرای GitHub Actions با این مرحله (`49624546011`) نیز موفق شد.
- **مرز:** این فقط audit وابستگی‌هاست؛ تحلیل کد، بررسی مجوزها، threat modeling یا آزمون نفوذ نیست و نتیجه‌اش production approval محسوب نمی‌شود.

### S19 — مبنای اجرای داخلی روی Linux VM

- مطابق انتخاب کاربر، محیط هدف Ubuntu 24.04 روی Linux VM، Node.js 22.x system-wide و دسترسی داخلی از SSH tunnel است؛ یک unit نمونهٔ systemd (فعال‌بودن آن روی VM هنوز باید بررسی شود) در `deploy/systemd/ebi-web.service.example` و دستورالعمل در `docs/VM_DEPLOYMENT.md` اضافه شد.
- unit از artifact standalone اجرا می‌کند، با کاربر سرویس جداگانه، `NODE_ENV=production`، bind به `127.0.0.1:3001`، restart policy و حداقل sandboxing systemd. فقط cache زمان اجرا writable است.
- کنترل‌ها: `systemd-analyze verify` روی unit کپی‌شده با نام `.service` در local و CI (`49629716690`) موفق شد؛ artifact با `HOSTNAME=127.0.0.1` روی Node اجرا شد و smoke برای هر ۱۰ صفحه، `/healthz` و دو asset HTTP 200 گرفت. unit روی VM واقعی/systemd service manager اجرا نشده است.
- **مرز:** این صرفاً راه‌اندازی داخلی/آزمایشی است؛ API اجرا/متصل نمی‌شود، دادهٔ واقعی مجاز نیست و reverse proxy، TLS، دامنه، firewall، backup/restore، پایش، rollback و پذیرش تولید هنوز تعریف/آزمون نشده‌اند. S09 همچنان تا تأییدهای رسمی مسدود است.

### S20 — بسته‌بندی artifact قابل‌انتقال برای VM

- `deploy/linux/package-web.sh` و فرمان `npm run package:web` tarball می‌سازند که فقط standalone runtime، smoke script، unit systemd و runbook را دارد؛ نام artifact بر اساس commit است، SHA-256 تولید می‌شود و بسته‌بندی فقط از working tree تمیز با Node 22.x مجاز است.
- CI پس از build، tarball را extract و smoke می‌کند؛ اجرای `49632989130` برای commit `63a14ec` موفق شد و artifact `ebi-web-demo-63a14ec33c5fd43385efb8368ff83bceae0d8943` همراه checksum برای ۱۴ روز upload شد. pull request آن را package/test می‌کند اما upload نمی‌کند.
- فایل‌های خروجی در `dist/` نادیده گرفته می‌شوند و وارد Git نمی‌شوند. این artifact فقط demo داخلی است؛ قبل از اجرا باید checksum بررسی و preflight Ubuntu 24.04 روی VM انجام شود. هیچ خودکارسازی deploy وجود ندارد.
- **مرز:** artifact از مسیر relocated در CI smoke شد؛ نصب روی VM واقعی انجام نشده، و artifact تأیید production یا مجوز استفاده از دادهٔ واقعی نیست.

## اصول ثابت و مرزهای دامنه

- هیچ اتصال به HIS یا نگهداری/پردازش داده بالینی بیمار در دامنه فعلی اضافه نشود.
- داده واقعی پرسنلی، شناسه یا فایل محرمانه وارد seed، دمو، آزمون یا log نشود.
- کارمند (`Employee`) از حساب ورود (`UserAccount`) جدا باشد؛ کارمند می‌تواند حساب نداشته باشد.
- در اقدام به نیابت، عامل واقعی از کارمندِ موضوع عمل جدا شود؛ actor فقط از هویت تأییدشده سمت سرور بیاید، scope و مجوز سمت سرور بررسی شود و نتیجه audit شود. هرگز credential کارمند به اشتراک گذاشته یا جعل نشود.
- نوع واحد، ساختار، نقش‌ها و قواعد گردش باید قابل پیکربندی باشند؛ نام/سلسله‌مراتب فعلی نمونه رسمی دانشگاه نیستند.
- هیچ claim درباره production-ready، گواهی امنیتی یا مقیاس ۵۰۰ مرکز/۷۰۰ هزار نفر مطرح نشود مگر بعد از پیاده‌سازی و آزمون مستقل.

## کارهای باز و وابستگی‌ها

موارد زیر همچنان انجام نشده‌اند و نباید در گزارش پیشرفت به‌عنوان قابلیت موجود ذکر شوند:

- تأیید چارت رسمی، منبع داده و شناسه‌های کارکنان؛
- تأیید IdP/SSO/MFA، روش اتصال، claimهای هویت و سیاست مدیریت حساب؛
- ماتریس مجوز و scope، تفکیک وظایف، جانشینی/نمایندگی، دلیل لازم و اطلاع‌رسانی به کارمند؛
- انتخاب DB/ORM، طرح نگهداری/آرشیو، دوره retention، طبقه‌بندی و سیاست دسترسی؛
- قوانین مرخصی، حضور، شیفت، تعطیلات، اسناد رسمی، امضا و شماره‌گذاری نامه؛
- مدل‌ها/firmware/protocol دستگاه‌ها؛
- پیاده‌سازی endpointهای سازمان/کارمند، persistence، audit پایدار، تولید PDF، فایل و گزارش‌های واقعی؛
- آزمون‌های واحد/یکپارچه/امنیتی، تست بار، backup/restore، پایلوت، آموزش و بهره‌برداری.

### وضعیت مرحله جاری و گام بعدی

S08 و S13–S20 کامل شده‌اند؛ CI یک artifact آزمایشی Ubuntu VM ساخته، checksum را بررسی و نسخهٔ extract‌شده را smoke کرده است. S19 راهنمای Ubuntu 24.04، Node.js 22.x و SSH tunnel داخلی را فراهم کرد؛ syntax unit در local و CI معتبر است. نصب روی VM واقعی انجام نشده و preflight، systemd، source/release و مسئول deploy باید روی میزبان تأیید شوند؛ دسترسی عمومی، reverse proxy و TLS خارج از مسیر داخلی انتخاب‌شده‌اند. S14 standalone artifact را ساخت، S15 smoke تکرارپذیر، S16 liveness-only، و S17–S18 CI و dependency audit را افزودند. وب همچنان دمو و حافظه‌ای است و API فقط health دارد. برای S09 مالک تصمیم read-only، منبع دستی، PostgreSQL و SAML/broker را انتخاب کرده و وجود جزئیات مصوب DB و ماتریس دسترسی را اعلام کرده، اما مشخصات/ارجاع اسناد هنوز ارائه نشده‌اند. پیشنهاد مسیر snapshot، فهرست فیلد و Audit/SAML→OIDC نیز فقط برای بازبینی ثبت شده است. پیاده‌سازی S09 اکنون فقط در حد قرارداد pure و اعتبارسنجی snapshot با دادهٔ مصنوعی شروع شده؛ برش عملیاتی هنوز gated است. منبع و متولی، جزئیات DB، نام/metadata IdP، متن ماتریس، allowlist نهایی، retention و معیارهای پذیرش باید دریافت شوند. `docs/S09_READINESS_CHECKLIST.md` و `docs/decisions/0003-s09-read-only-directory-proposal.md` مرز تصمیم‌های اعلام‌شده و موارد باز را ثبت می‌کنند.

تا دریافت تصمیم‌های مکتوب، DB/ORM/migration یا API کسب‌وکاری و وابسته به نقش/سازمان اضافه نشود. راهنمای Linux VM در `docs/VM_DEPLOYMENT.md` برای اجرای داخلی است؛ پیش از اجرای واقعی، preflight روی میزبان باید Ubuntu 24.04، Node.js 22.x و systemd فعال را تأیید کند و مسیر source/release و مسئول deploy نیز مشخص باشند. پیش از دسترسی عمومی، reverse proxy/TLS/firewall، پایش، rollback و مسئولیت عملیاتی باید جداگانه تصویب و آزموده شوند. برای آغاز S09 نیز چک‌لیست با مالکان صلاحیت‌دار تکمیل، تصمیم‌های S07/ADR-0002 تثبیت و دامنه/معیار پذیرش S09 تعیین شود.
