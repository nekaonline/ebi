# اجرای محدود وب روی ماشین مجازی Linux

**وضعیت:** راهنمای استقرار داخلی/آزمایشی؛ نه مجوز بهره‌برداری production.
**هدف فعلی:** Ubuntu 24.04 VM؛ نمونهٔ unit برای systemd است و وضعیت واقعی systemd باید روی میزبان بررسی شود. کاربر گزارش کرده Node.js 22.x به‌صورت system-wide نصب است؛ نسخه/مسیر روی خود VM هنوز مشاهده نشده. اجرای artifact مستقل Next.js فقط روی loopback و دسترسی داخلی از SSH tunnel است.
**محدودیت مهم:** هیچ نصب یا اجرای دستوری روی VM انجام نشده است. رابط هنوز دادهٔ مصنوعی و state حافظه‌ای دارد؛ API هنوز فقط health check دارد. دادهٔ واقعی کارکنان وارد نکنید.

## مرز و پیش‌نیازها

- هدف انتخاب‌شده Ubuntu 24.04 است؛ نمونهٔ این راهنما به systemd متکی است. کاربر نصب system-wide Node.js 22.x را گزارش کرده؛ پیش از استقرار نسخه/مسیر Node و اجرای systemd را روی VM تأیید کنید. نصب با nvm داخل home برای این unit مناسب نیست.
- مسیر نمونهٔ release برابر `/opt/ebi` است. اگر مسیر دیگری استفاده می‌شود، `WorkingDirectory`، `ExecStartPre`، `ReadWritePaths` و دستورهای پایین را هماهنگ تغییر دهید.
- فقط یک revision بازبینی‌شده را کپی/build کنید؛ شاخهٔ فعال توسعه را بدون فرایند release تأییدشده در معرض کاربران قرار ندهید.
- سرویس به `127.0.0.1:3001` bind می‌شود؛ دسترسی موردنظر داخلی و از SSH tunnel است. پورت ۳۰۰۱ را در firewall عمومی باز نکنید. reverse proxy، دامنه و TLS در این مسیر داخلی پیکربندی نمی‌شوند.
- فایل unit در [`deploy/systemd/ebi-web.service.example`](../deploy/systemd/ebi-web.service.example) نمونه است؛ اجرای واقعی روی VM در این محیط انجام نشده است.

## پیش‌بررسی میزبان

این فرمان‌ها را روی VM اجرا کنید تا نسخهٔ سیستم، Node و systemd را پیش از نصب بررسی کنید:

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

اگر شرط Ubuntu 24.04، Node.js 22.x یا systemd برقرار نیست، این unit را بدون بازبینی تنظیمات اجرا نکنید.

## ساخت artifact و آماده‌سازی دسترسی

دستورها را از حساب deploy مجاز اجرا کنید، نه از shell ریشه. ابتدا گروه/حساب سرویس و مسیر release را آماده کنید:

```bash
getent group ebi-web >/dev/null || sudo groupadd --system ebi-web
getent passwd ebi-web >/dev/null || sudo useradd --system --gid ebi-web --no-create-home --shell /usr/sbin/nologin ebi-web
sudo install -d -o "$USER" -g ebi-web -m 2750 /opt/ebi
```

source مربوط به یک revision بازبینی‌شده را با روش مصوب سازمان در `/opt/ebi` قرار دهید. سپس artifact را با Node.js 22.x بسازید:

```bash
cd /opt/ebi
node --version                 # باید 22.x باشد
umask 0027
npm ci
npm run build:web
```

پس از build، این فایل باید وجود داشته باشد:

```text
/opt/ebi/apps/web/.next/standalone/apps/web/server.js
```

پس از build، مالکیت و مجوزهای فایل‌ها را طوری تنظیم کنید که حساب سرویس فقط خواندن release و نوشتن cache را داشته باشد:

```bash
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

برای مشاهدهٔ داخلی از ایستگاه کاری، از SSH tunnel مجاز سازمانی استفاده کنید؛ tunnel پورت سمت VM را به loopback محدود نگه می‌دارد:

```bash
ssh -L 3001:127.0.0.1:3001 <account>@<vm-host>
```

سپس مرورگر محلی را به `http://127.0.0.1:3001` باز کنید. placeholderها را با مقادیر واقعی محیط خود جایگزین کنید؛ هیچ credential را در مخزن یا command history ذخیره نکنید.

## توقف و محدودیت استقرار

```bash
sudo systemctl disable --now ebi-web.service
```

این unit فقط وب نمایشی را اجرا می‌کند؛ API در آن اجرا یا به UI وصل نمی‌شود. این پیاده‌سازی هنوز release خودکار، reverse proxy/TLS، backup/restore، alerting، پایلوت، آزمون بار یا rollback خودکار ندارد. پیش از بهره‌برداری عمومی باید مالک VM، مسیر ارتقای امن، سیاست شبکه/TLS، پایش و بازیابی مشخص و آزموده شوند. تصمیم‌های S09 دربارهٔ منبع HR، persistence، identity/access و audit نیز همچنان پیش‌نیاز هر استفاده با دادهٔ واقعی‌اند.
