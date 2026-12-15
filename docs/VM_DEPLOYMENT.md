# اجرای محدود وب روی ماشین مجازی Linux

**وضعیت:** راهنمای اجرای داخلی/آزمایشی؛ نه مجوز بهره‌برداری production.
**هدف:** Ubuntu 24.04 VM، Node.js 22.x و دسترسی داخلی با SSH tunnel. سرویس فقط روی loopback گوش می‌دهد.
**محدودیت مهم:** کاربر Node 22.x را system-wide نصب‌شده گزارش کرده؛ نسخه/مسیر و systemd باید روی خود VM بررسی شوند. هیچ نصب یا اجرای دستوری روی VM انجام نشده است. رابط دادهٔ مصنوعی و state حافظه‌ای دارد؛ API هنوز فقط health check دارد. دادهٔ واقعی کارکنان وارد نکنید.

## مرز و پیش‌نیازها

- unit نمونه به systemd متکی است؛ پیش‌بررسی زیر باید روی VM موفق شود.
- artifact فقط از اجرای موفق CI در GitHub Actions ساخته و به‌مدت ۱۴ روز نگهداری می‌شود. در بخش Artifacts اجرای push مربوط به commit بازبینی‌شده، فایل `ebi-web-demo-<full-sha>` را دریافت کنید؛ داخل آن tarball و فایل checksum هستند.
- فقط یک revision بازبینی‌شده را نصب کنید؛ artifact نام‌دار «demo» است و شامل API، DB، تنظیمات اسرار یا دادهٔ واقعی نیست.
- مسیر نمونه برابر `/opt/ebi` است. سرویس به `127.0.0.1:3001` bind می‌شود؛ پورت ۳۰۰۱ را در firewall عمومی باز نکنید. دسترسی موردنظر از SSH tunnel است؛ reverse proxy، دامنه و TLS در این مسیر داخلی پیکربندی نمی‌شوند.
- فایل [`deploy/systemd/ebi-web.service.example`](../deploy/systemd/ebi-web.service.example) نمونه است؛ اجرای واقعی روی VM در این محیط انجام نشده است.

## پیش‌بررسی میزبان

این فرمان‌ها را روی VM اجرا کنید:

```bash
set -eu
. /etc/os-release
test "$ID" = ubuntu
test "$VERSION_ID" = 24.04
node_version="$(node --version)"
case "$node_version" in v22.*) ;; *) echo "Expected Node.js 22.x, found $node_version" >&2; exit 1 ;; esac
command -v node
systemd-analyze --version
test "$(ps -p 1 -o comm=)" = systemd
```

اگر Ubuntu 24.04، Node.js 22.x یا systemd فعال تأیید نشد، unit را بدون بازبینی تنظیمات اجرا نکنید. از منبع نصب Node مورد تأیید سازمان استفاده کنید؛ نصب با nvm داخل home برای این unit مناسب نیست.

## دریافت و استخراج artifact

دو فایل tarball و `.sha256` را از همان اجرای موفق CI به VM منتقل کنید. در پوشه‌ای که هر دو فایل قرار دارند، نام tarball دقیق را تنظیم و checksum را بررسی کنید:

```bash
artifact='ebi-web-demo-012345abcdef.tar.gz'  # با نام فایل دریافت‌شده جایگزین کنید
sha256sum --check "${artifact}.sha256"
```

سپس از حساب deploy مجاز (نه shell ریشه) گروه/حساب سرویس و مسیر release را آماده کنید:

```bash
getent group ebi-web >/dev/null || sudo groupadd --system ebi-web
getent passwd ebi-web >/dev/null || sudo useradd --system --gid ebi-web --no-create-home --shell /usr/sbin/nologin ebi-web
sudo install -d -o "$USER" -g ebi-web -m 2750 /opt/ebi
```

Artifact را در مسیر `/opt/ebi` استخراج کنید و دسترسی خواندن را به گروه سرویس بدهید:

```bash
umask 0027
tar -xzf "$artifact" -C /opt/ebi
sudo chown -R "$USER":ebi-web /opt/ebi
sudo find /opt/ebi -type d -exec chmod 2750 {} +
sudo find /opt/ebi -type f -exec chmod g+r,o-rwx {} +
sudo install -d -o ebi-web -g ebi-web -m 0750 \
  /opt/ebi/apps/web/.next/standalone/apps/web/.next/cache
```

فایل اصلی server باید در `/opt/ebi/apps/web/.next/standalone/apps/web/server.js` باشد. حساب deploy مالک release می‌ماند؛ سرویس فقط از طریق گروه `ebi-web` فایل‌ها را می‌خواند و فقط cache برای آن writable است.

## نصب و اجرای systemd unit

از ریشهٔ release یعنی `/opt/ebi`:

```bash
sudo install -m 0644 deploy/systemd/ebi-web.service.example \
  /etc/systemd/system/ebi-web.service
sudo systemd-analyze verify /etc/systemd/system/ebi-web.service
sudo systemctl daemon-reload
sudo systemctl enable --now ebi-web.service
sudo systemctl status ebi-web.service --no-pager
```

بررسی سرویس:

```bash
cd /opt/ebi
curl --fail --silent --show-error http://127.0.0.1:3001/healthz
WEB_BASE_URL=http://127.0.0.1:3001 node apps/web/scripts/smoke-standalone.mjs
sudo journalctl -u ebi-web.service -n 100 --no-pager
```

`/healthz` فقط زنده‌بودن process را اعلام می‌کند؛ DB یا وابستگی‌های دیگر را نمی‌سنجد. smoke صفحه‌ها، headerهای پایه و assetهای CSS/JS را بررسی می‌کند.

برای مشاهدهٔ داخلی از ایستگاه کاری، از SSH tunnel مجاز سازمانی استفاده کنید:

```bash
ssh -L 3001:127.0.0.1:3001 <account>@<vm-host>
```

سپس مرورگر محلی را به `http://127.0.0.1:3001` باز کنید. هیچ credential را در مخزن یا command history ذخیره نکنید.

## توقف و محدودیت استقرار

```bash
sudo systemctl disable --now ebi-web.service
```

برای ارتقا، پیش از جایگزینی release سرویس را متوقف و روش backup/rollback را با مسئول VM تعیین کنید؛ rollback خودکار در این نسخه وجود ندارد. این unit فقط وب نمایشی را اجرا می‌کند؛ API به UI وصل نیست. reverse proxy/TLS، backup/restore، alerting، پایلوت، آزمون بار و بهره‌برداری عمومی هنوز تعریف/آزمون نشده‌اند. تصمیم‌های S09 دربارهٔ منبع HR، persistence، identity/access و audit نیز پیش‌نیاز هر استفاده با دادهٔ واقعی‌اند.
