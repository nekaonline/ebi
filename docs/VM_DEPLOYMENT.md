# اجرای محدود وب روی ماشین مجازی Linux

**وضعیت:** راهنمای استقرار داخلی/آزمایشی؛ نه مجوز بهره‌برداری production.
**هدف فعلی:** اجرای artifact مستقل Next.js زیر systemd روی VM لینوکس، فقط روی loopback.
**محدودیت مهم:** رابط هنوز دادهٔ مصنوعی و state حافظه‌ای دارد؛ API هنوز فقط health check دارد. دادهٔ واقعی کارکنان وارد نکنید.

## مرز و پیش‌نیازها

- این راهنما برای Linux دارای systemd و Node.js 22.x است. Node را به‌شکل system-wide و از منبع تأییدشدهٔ سازمان نصب کنید؛ نصب با nvm داخل home برای این unit مناسب نیست.
- مسیر نمونهٔ release برابر `/opt/ebi` است. اگر مسیر دیگری استفاده می‌شود، `WorkingDirectory`، `ExecStartPre`، `ReadWritePaths` و دستورهای پایین را هماهنگ تغییر دهید.
- فقط یک revision بازبینی‌شده را کپی/build کنید؛ شاخهٔ فعال توسعه را بدون فرایند release تأییدشده در معرض کاربران قرار ندهید.
- سرویس به `127.0.0.1:3001` bind می‌شود. پورت ۳۰۰۱ را در firewall عمومی باز نکنید. reverse proxy، دامنه، TLS و تنظیمات firewall در این مرحله انتخاب یا پیکربندی نشده‌اند.
- فایل unit در [`deploy/systemd/ebi-web.service.example`](../deploy/systemd/ebi-web.service.example) نمونه است؛ اجرای واقعی روی VM در این محیط انجام نشده است.

## ساخت artifact و آماده‌سازی دسترسی

با حساب deploy مجاز، source مربوط به revision بازبینی‌شده را در `/opt/ebi` قرار دهید. سپس:

```bash
cd /opt/ebi
node --version                 # باید 22.x باشد
npm ci
npm run build:web
```

پس از build، این فایل باید وجود داشته باشد:

```text
/opt/ebi/apps/web/.next/standalone/apps/web/server.js
```

حساب سرویس بدون login را بسازید؛ اگر از قبل وجود دارد از ساخت دوباره صرف‌نظر کنید:

```bash
getent passwd ebi-web >/dev/null || sudo useradd --system --user-group --no-create-home --shell /usr/sbin/nologin ebi-web
sudo chown -R "$USER":ebi-web /opt/ebi
sudo find /opt/ebi -type d -exec chmod 2750 {} +
sudo find /opt/ebi -type f -exec chmod g+r,o-rwx {} +
sudo install -d -o ebi-web -g ebi-web -m 0750 \
  /opt/ebi/apps/web/.next/standalone/apps/web/.next/cache
```

این دسترسی‌ها اجازهٔ خواندن release را به گروه سرویس می‌دهند؛ فقط cache زمان اجرا برای `ebi-web` قابل‌نوشتن است. دستورهای مالکیت را با مسیر واقعی خود تطبیق دهید.

## نصب و اجرای systemd unit

```bash
sudo install -m 0644 deploy/systemd/ebi-web.service.example \
  /etc/systemd/system/ebi-web.service
sudo systemd-analyze verify /etc/systemd/system/ebi-web.service
sudo systemctl daemon-reload
sudo systemctl enable --now ebi-web.service
sudo systemctl status ebi-web.service --no-pager
```

بررسی محلی سرویس:

```bash
curl --fail --silent --show-error http://127.0.0.1:3001/healthz
WEB_BASE_URL=http://127.0.0.1:3001 npm run smoke:web
sudo journalctl -u ebi-web.service -n 100 --no-pager
```

`/healthz` فقط زنده‌بودن process را اعلام می‌کند؛ DB یا وابستگی‌های دیگر را نمی‌سنجد. smoke تکرارپذیر صفحه‌ها، headerهای پایه و assetهای CSS/JS را نیز بررسی می‌کند.

برای مشاهدهٔ موقت از ایستگاه کاری، در صورت مجازبودن SSH tunnel سازمانی می‌توان از این الگو استفاده کرد:

```bash
ssh -L 3001:127.0.0.1:3001 <account>@<vm-host>
```

سپس مرورگر محلی را به `http://127.0.0.1:3001` باز کنید. placeholderها را با مقادیر واقعی محیط خود جایگزین کنید؛ هیچ credential را در مخزن یا command history ذخیره نکنید.

## توقف و محدودیت استقرار

```bash
sudo systemctl disable --now ebi-web.service
```

این unit فقط وب نمایشی را اجرا می‌کند؛ API در آن اجرا یا به UI وصل نمی‌شود. این پیاده‌سازی هنوز release خودکار، reverse proxy/TLS، backup/restore، alerting، پایلوت، آزمون بار یا rollback خودکار ندارد. پیش از بهره‌برداری عمومی باید مالک VM، مسیر ارتقای امن، سیاست شبکه/TLS، پایش و بازیابی مشخص و آزموده شوند. تصمیم‌های S09 دربارهٔ منبع HR، persistence، identity/access و audit نیز همچنان پیش‌نیاز هر استفاده با دادهٔ واقعی‌اند.
