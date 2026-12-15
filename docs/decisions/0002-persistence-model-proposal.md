# ADR-0002: طرح اولیه مدل persistence سازمان و نیروی انسانی

- **وضعیت:** PostgreSQL در گفتگو از سوی مالک تصمیم در سطح انتخاب موتور اصلی تأیید شد؛ مدل، ORM و جزئیات بهره‌برداری همچنان پیشنهادی/بازند.
- **تاریخ:** ۲۰۲۶-۱۲-۱۵
- **مرحله:** S07
- **دامنه:** سازمان، کارکنان، حساب ورود، تخصیص شغلی/دسترسی، زمینه نمایندگی و audit؛ نه ماژول‌های نامه/مرخصی/حضور

> این سند انتخاب نهایی DB/ORM یا migration نیست. نام‌ها و قیدها طرح بازبینی‌پذیرند و تا تأیید دانشگاه نباید به schema production تبدیل شوند.

## مسئله و فرض‌های فعلی

- ساختار سازمانی باید چندریشه‌ای/چندسطحی و قابل افزودن نوع و واحد جدید باشد؛ نام‌های فعلی seed رسمی نیستند.
- حدود ۵۰۰ مرکز و ۷۰۰ هزار پرونده برآورد اولیه و نیازمند تأیید است. تعداد واحدها، همزمانی و الگوی گزارش‌گیری هنوز اندازه‌گیری نشده‌اند.
- Employee بدون حساب کاربری پشتیبانی می‌شود؛ حساب ورود و کارمند یک موجودیت نیستند.
- نقش کاربری باید به account و محدوده سازمانی تخصیص یابد؛ انتساب شغلی کارمند جداست.
- actor از session/token تأییدشده سمت سرور می‌آید؛ subject ممکن است Employee بدون account باشد.
- مالک تصمیم در گفتگو PostgreSQL را در سطح انتخاب موتور اصلی تأیید کرد؛ این انتخاب، پذیرش schema مفهومی همین ADR یا تعیین نسخه/محیط میزبانی، ORM، migration، عملیات DBA، IdP، retention یا منبع HR نیست. این جزئیات همچنان بازند.

## گزینه‌ها

1. PostgreSQL با مدل رابطه‌ای و migrationهای نسخه‌دار — گزینه پیشنهادی برای تراکنش، FK و قیدهای یکتا؛ نیازمند DBA و آزمون بار.
2. مدل سندی یا storage اختصاصی — فعلاً شواهدی برای ترجیح آن وجود ندارد؛ می‌تواند برای فایل یا جستجو جداگانه بررسی شود، نه منبع اصلی بدون تحلیل تراکنش.
3. انتخاب ORM — باز است؛ ابتدا باید migration، کنترل‌های SQL، transaction، queryهای scope و توان تیم با نمونه واقعی مقایسه شود. در این مرحله Prisma/Drizzle/ORM دیگری انتخاب نمی‌شود.

## طرح مفهومی پیشنهادی (نه DDL قطعی)

### دیکشنری و سلسله‌مراتب

- `organization_unit_types`: شناسه پایدار، کد پیکربندی‌شده، نام نمایشی، category اختیاری، وضعیت و بازه اعتبار.
- `organization_units`: شناسه داخلی پایدار، type، parent اختیاری، کد/نام، وضعیت و زمان‌های اعتبار. نوع‌های headquarters، معاونت، دانشگاه، بیمارستان و مرکز بهداشت داده پیکربندی‌اند؛ enum بسته در schema نباشند.
- مدل اولیه parent-child adjacency list باشد؛ FK والد و index روی `parent_id` و `type_id` لازم است. چند ریشه مجازند.
- closure table، `ltree`، partitioning یا read replica تا benchmark و تحلیل تغییر چارت اضافه نشوند. Recursive CTE روی داده واقعی باید پیش از تصمیم scope/query آزمون شود.

### کارکنان، حساب و انتساب شغلی

- `employees`: شناسه داخلی؛ اطلاعات حداقلی موردنیاز. کد پرسنلی کلید اصلی نیست.
- `employee_identifiers`: `employee_id`، namespace/source، مقدار محافظت‌شده و وضعیت منبع. یکتایی نهایی فقط بعد از تأیید سامانه مرجع و قواعد هم‌نامی/تغییر شناسه تعیین شود.
- `employee_unit_assignments`: کارمند، واحد، عنوان/سمت، تاریخ شروع/پایان، primary/status و source؛ چند انتساب تاریخی حفظ شوند. سیاست هم‌پوشانی/primary نیازمند تأیید است.
- `user_accounts`: `issuer + subject` برای هویت OIDC، وضعیت و Employee اختیاری. cardinality اتصال account↔employee تا بررسی IdP/حساب‌های چندگانه قطعی نشود.
- هیچ رمز عبور، secret IdP یا credential دستگاه در رکورد Employee ذخیره نشود.

### نقش‌ها، محدوده و نمایندگی

- `role_definitions` و (در صورت نیاز) `permission_definitions` قابل پیکربندی‌اند؛ نقش رسمی/permission از این ADR ساخته نمی‌شود.
- `account_role_assignments`: account، role، scope unit، بازه اعتبار، grantor و وضعیت؛ نقش به Employee بدون حساب وصل نمی‌شود.
- اگر نیاز دانشگاه تأیید کند، مجوز نیابت پیشینی در موجودیت جدا ذخیره می‌شود؛ در غیر این صورت مدل هر عملیات باید حداقل actor account، subject employee، scope، permission/action، دلیل در صورت الزام سیاست، زمان، request ID و نتیجه را ثبت کند.
- scope در API از رابطه سازمانی و assignment معتبر محاسبه می‌شود؛ فرستادن `unitId`/`subjectEmployeeId` از client مجوز محسوب نمی‌شود.

### Audit و حفظ رویداد

- `audit_events` با `actor_account_id`، `subject_employee_id` اختیاری، action، target type/id، scope، timestamp UTC، request/correlation ID و outcome.
- ثبت audit باید هم‌تراکنش با عمل حساس یا از الگوی transactional outbox استفاده کند؛ failure نباید رویداد موفقِ بدون ردپا ایجاد کند.
- append-only در سطح API کافی نیست: نقش DB، trigger/permission، backup، retention، دسترسی حسابرس و مقاومت در برابر دستکاری باید جداگانه طراحی شوند.
- متن نامه، دلیل پزشکی و payload حساس را در audit metadata تکثیر نکنید؛ فقط شناسه/فیلد حداقلی ثبت شود.

## مقیاس، index و integrity پیشنهادی

- UUID داخلی یا شناسه پایدار معادل؛ کد پرسنلی کلید join بین همه جدول‌ها نباشد.
- index روی `organization_units(parent_id)`, `employee_unit_assignments(employee_id, effective_from, effective_until)`, `employee_unit_assignments(unit_id, effective_until)`, `account_role_assignments(account_id, scope_unit_id, effective_until)` و `audit_events(request_id, occurred_at)` پس از طراحی query واقعی ارزیابی شود.
- FK و `ON DELETE RESTRICT` برای سوابق حساس؛ حذف منطقی/ابطال با وضعیت و تاریخچه، نه cascade پاک‌کننده audit یا نامه نهایی.
- query فهرست کارکنان باید از scope سروری محدود و pagination keyset پشتیبانی کند؛ offset عمیق و load تمام ۷۰۰ هزار رکورد ممنوع.
- این پیشنهاد هنوز benchmark نشده است؛ ادعای ظرفیت ندارد. Partitioning بر مبنای `site_id` بدون مشاهده حجم، query plan و برنامه migration انتخاب نمی‌شود.

## سؤال‌های لازم پیش از پذیرش

1. DBA دانشگاه PostgreSQL و نسخه/محل استقرار، HA، backup، connection pooling و مجوزهای migration را تأیید می‌کند؟
2. منبع مرجع کارکنان/سازمان چیست و کدام شناسه پرسنلی پایدار، مجاز و یکتا است؟
3. آیا کارمند می‌تواند هم‌زمان چند انتساب، چند مرکز یا چند حساب داشته باشد؟ بازه‌های تاریخ و primary چگونه تعریف می‌شوند؟
4. آیا account-role به claimهای IdP متکی است یا از سامانه مدیریت دسترسی داخلی می‌آید؟ چه کسی grant/revoke می‌کند؟
5. آیا نیابت نیازمند grant مستقل/تأیید قبلی، دلیل اجباری یا اطلاع به کارمند است؟ چه جداسازی وظایفی لازم است؟
6. طبقه‌بندی اطلاعات، retention، آرشیو/حذف و سطح دسترسی DBA/حسابرس چیست؟
7. سناریوهای query و بار همزمان مورد انتظار برای تعیین index/closure/partition چیست؟

## نتیجه/شرط تبدیل به تصمیم پذیرفته‌شده

- تا دریافت پاسخ‌های بالا: وضعیت **پیشنهادی** می‌ماند؛ migration، DB module یا business endpoint با ادعای schema نهایی ساخته نمی‌شود.
- پس از تأیید، ADR جدید/به‌روزرسانی‌شده، ERD، DDL/migrations و تست‌های PostgreSQL واقعی/موقت با برنامه rollback اضافه شود.
