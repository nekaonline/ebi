# API پایه

این workspace با NestJS ساخته شده و فعلاً فقط مسیر `GET /api/v1/health` دارد. رابط وب هنوز به API وصل نیست و هیچ داده کسب‌وکاری در آن ذخیره نمی‌شود.

## اجرا

از ریشه مخزن:

```bash
npm install
npm run dev:api
```

مسیر سلامت: `http://localhost:4000/api/v1/health`؛ health عمومی است. سرور توسعه API را از TypeScript build و با تغییر فایل‌ها restart می‌کند.

برای تنظیم محلی، `apps/api/.env.example` را به `apps/api/.env` کپی کنید. CORS فقط originهای دقیق و جداشده با ویرگول می‌پذیرد؛ wildcard (`*`) رد می‌شود.

## اعتبارسنجی bearer token

یک لایه provider-neutral برای اعتبارسنجی OIDC JWT اضافه شده است؛ این لایه **صفحه ورود/SSO browser flow، account provisioning یا authorization نیست**.

- در توسعه، `AUTH_MODE=disabled` و health همچنان عمومی است. هر route محافظت‌شده در این حالت `503` می‌دهد؛ غیرفعال‌بودن auth مجوز دسترسی ایجاد نمی‌کند.
- در production، `AUTH_MODE=oidc` اجباری است و API بدون `OIDC_ISSUER`، `OIDC_AUDIENCE`، `OIDC_JWKS_URI` و CORS دقیق بالا نمی‌آید.
- issuer/JWKS در production باید HTTPS باشند؛ الگوریتم‌های JWT فقط از allowlist نامتقارنِ `OIDC_ALLOWED_ALGORITHMS` پذیرفته می‌شوند (پیش‌فرض `RS256`).
- principal احراز‌شده فقط issuer، subject، audience و expiry توکن را دارد. نقش‌ها و scope از claimهای ناشناخته حدس زده نمی‌شوند.
- bearer غایب/نامعتبر/منقضی یا claim نامنطبق `401` می‌گیرد؛ timeout، خطای انتقال یا پاسخ نامعتبر/ناموفق JWKS به‌صورت `503` گزارش می‌شود تا اختلال منبع کلید به خطای کاربر نسبت داده نشود.

تنظیم OIDC را فقط بعد از انتخاب/تأیید IdP دانشگاه انجام دهید. مقادیر نمونه را در محیط عملیاتی استفاده نکنید.

## کنترل کیفیت

```bash
npm run lint:api
npm run typecheck --workspace @ebi/api
npm test --workspace @ebi/api
npm run build:api
```

## محدودیت‌های امنیتی و محصولی

Helmet، CORS دقیق، محدودیت نرخ نمونه ۹۰ درخواست در دقیقه، `ValidationPipe` و اعتبارسنجی JWT در bootstrap/API foundation وجود دارند. هنوز APIهای کسب‌وکاری، پایگاه داده، وضعیت/لغو حساب، RBAC/ABAC، scope سازمانی، رابطه مسئول/زیرمجموعه، اجرای evaluator نمایندگی، audit پایدار، فایل، workflow یا اتصال دستگاه پیاده نشده‌اند. OIDC verifier به تنهایی سامانه را امن یا production-ready نمی‌کند؛ تست مستقل امنیت/بار و تأیید دانشگاه هم انجام نشده‌اند.
