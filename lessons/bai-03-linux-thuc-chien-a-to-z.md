# BÀI 3 (A–Z DEEP DIVE): Linux Thực chiến (RHEL / Rocky / CentOS) cho Kỹ sư Triển khai Imperva SI

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 1: Nền tảng Hạ tầng
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Dự án Ngân hàng (Imperva DAM `v14.19` / DSF)
- **Tài liệu liên quan trong máy:** [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>RHEL</strong> <em>(Red Hat Enterprise Linux)</em>: Hệ điều hành Linux doanh nghiệp phổ biến nhất trên máy chủ DB và Imperva Appliance.</li>
    <li><strong>OS</strong> <em>(Operating System)</em>: Hệ điều hành nền tảng quản lý phần cứng, bộ nhớ và tiến trình trên máy chủ.</li>
    <li><strong>CLI</strong> <em>(Command-Line Interface)</em>: Giao diện dòng lệnh thao tác trực tiếp trên màn hình terminal Linux.</li>
    <li><strong>SSH</strong> <em>(Secure Shell)</em>: Giao thức đăng nhập điều khiển máy chủ Linux từ xa có mã hóa (<code>TCP 22</code>).</li>
    <li><strong>Kernel</strong> <em>(Linux Kernel)</em>: Nhân lõi hệ điều hành; Imperva Agent phải khớp chính xác phiên bản Kernel mới chạy ổn định.</li>
    <li><strong>NAS / NFS / CIFS</strong> <em>(Network-Attached Storage / Network File System / Common Internet File System)</em>: Ổ lưu trữ mạng và 2 giao thức gắn đĩa mạng cho Archive Audit Log.</li>
    <li><strong>P1 / P2</strong> <em>(Priority 1 / Priority 2)</em>: Cấp độ ưu tiên sự cố nghiêm trọng khi mở Case với hãng hỗ trợ.</li>
    <li><strong>GetTechInfo</strong>: Công cụ dòng lệnh chuẩn của Imperva giúp gom trọn bộ log và cấu hình gửi hãng Support.</li>
  </ul>
</div>

Trong môi trường Ngân hàng, **90%+ máy chủ Database trọng yếu (Oracle, PostgreSQL, DB2)** và **100% thiết bị Imperva Appliance (`MX M180`, `Gateway X2530/X4530/X6530`, `DRA`, `DSF Hub`)** đều chạy trên hệ điều hành **Linux họ Red Hat (RHEL / Rocky Linux / Oracle Linux / CentOS)**.

Nếu bạn lúng túng trên màn hình dòng lệnh (CLI) Linux khi ngồi trong phòng Data Center hoặc qua phiên SSH vào máy chủ Core Banking Production:
- Quên kiểm tra **`uname -r` (Kernel version)** trước khi cài Agent → Agent không tương thích Kernel, không load được module giám sát, thậm chí gây **Kernel Panic (treo cứng máy chủ DB)**!
- Gõ nhầm lệnh `chmod 777` hoặc cấu hình sai `/etc/fstab` khi mount NAS Archive → mở toang lỗ hổng bảo mật hoặc làm máy chủ MX **treo màn hình đen ở lần reboot tiếp theo**.
- Không biết đọc `free -h`, `iostat`, `df -h` → khi DBA đổ lỗi *"Từ lúc cài Imperva Agent máy DB của anh bị hết RAM/chậm ổ cứng"*, bạn không có bằng chứng kỹ thuật để phân tích đúng nguyên nhân gốc rễ.
- Không biết dùng `grep`, `awk`, `tar`, `GetTechInfo` để trích xuất log → mở Case Support với hãng Imperva mất cả tuần qua lại mà không giải quyết được sự cố P1/P2.

**Học xong bài này, bạn sẽ làm chủ hoàn toàn Linux thực chiến dành riêng cho dân Imperva SI:**
1. Cấu trúc cây thư mục chuẩn Linux (`/etc`, `/var/log`, `/opt`, `/tmp`, `/mnt`, `/proc`) và vị trí các thư mục quan trọng của Imperva.
2. Mô hình phân quyền `rwx`, `chmod`, `chown`, `sudo` và cách tránh lỗi quyền chết người.
3. Quản lý tiến trình & dịch vụ bằng **`systemd`** (`systemctl`, `journalctl`).
4. Bộ công cụ đo tài nguyên **bảo vệ DB Production** (`top/htop`, `free -h`, `df -h / df -i`, `du -sh`, `iostat`, `vmstat`, `lsof`, `ps aux`).
5. Kiểm tra **Kernel Compatibility** (`uname -r`, `/etc/os-release`), **Mạng & OS Firewall** (`ip`, `ss`, `nc`, `tcpdump`, `firewall-cmd`), **Đồng bộ thời gian** (`chronyc`, `timedatectl`) và **Mount NFS/CIFS** (`/etc/fstab`).
6. Kỹ năng đọc/lọc/nén log tốc độ cao (`tail`, `grep`, `awk`, `tar`) và gom gói kỹ thuật gửi Imperva Support.

<div style="clear:both;"></div>

---

## 2. Giải phẫu Kiến thức Linux từ A–Z (Deep Dive)

![Bản đồ hệ thống Linux và bộ lệnh thực chiến của Kỹ sư Imperva SI](./assets/bai03-linux-si-toolkit.svg)

### 2.1. Cấu trúc Thư mục Linux (Filesystem Hierarchy) — Cái gì nằm ở đâu?

Khác với Windows chia ổ `C:\`, `D:\`, toàn bộ Linux chỉ có **1 gốc duy nhất là `/` (root)** và mọi ổ đĩa hay NAS mạng đều được gắn (*mount*) vào một thư mục con bên dưới `/`:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:18%;">Thư mục</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">Vai trò chuẩn trong Linux (RHEL/Rocky)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:44%;">Ứng dụng trực tiếp trên dự án Imperva SI</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/etc</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chứa toàn bộ file cấu hình hệ thống &amp; dịch vụ</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/etc/os-release</code>, <code>/etc/hosts</code>, <code>/etc/chrony.conf</code>, <code>/etc/fstab</code>, <code>/etc/resolv.conf</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/var/log</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kho chứa nhật ký hệ điều hành &amp; ứng dụng</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/var/log/messages</code> (lỗi hệ thống/kernel), <code>/var/log/secure</code> (SSH/sudo), <code>/var/log/audit/</code>. Hay bị phình đầy đĩa!</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/opt</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Thư mục cài đặt phần mềm bên thứ 3 (Optional)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Nơi cài đặt mặc định của <strong>Imperva Agent</strong> (vd <code>/opt/imperva/ragent/</code>) và các công cụ bổ trợ trên máy chủ DB.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/tmp</code> &amp; <code>/var/tmp</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Thư mục tạm để giải nén bộ cài, chứa file trung gian</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chép bộ cài Imperva Agent (<code>.bsx</code>/<code>.tar.gz</code>) vào đây — <strong>Cẩn thận:</strong> nhiều Bank mount <code>/tmp</code> với cờ <code>noexec</code> làm không chạy được file cài!</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/mnt</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Điểm gắn (Mount point) các ổ đĩa mạng NAS/NFS/SMB</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Mount thư mục NAS (vd <code>/mnt/imperva_archive</code>) để MX đẩy Audit Log dài hạn 1–5 năm.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/proc</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Hệ thống file ảo phản ánh trực tiếp trạng thái Kernel &amp; RAM</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/proc/cpuinfo</code>, <code>/proc/meminfo</code>, <code>/proc/&lt;PID&gt;/limits</code> (kiểm tra giới hạn file descriptor của tiến trình).</td>
    </tr>
  </tbody>
</table>

---

### 2.2. Mô hình Phân quyền Linux (`rwx`, `chmod`, `chown`, `sudo`)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>FS</strong> <em>(Filesystem)</em>: Hệ thống tệp tin tổ chức thư mục và quyền truy cập trên ổ đĩa Linux (vd <code>ext4</code>, <code>XFS</code>).</li>
    <li><strong>PID</strong> <em>(Process ID)</em>: Mã số định danh duy nhất mà Linux cấp cho mỗi tiến trình đang chạy.</li>
    <li><strong>rwx</strong> <em>(Read / Write / Execute)</em>: 3 quyền cơ bản trên file/thư mục tương ứng giá trị bát phân <code>4 / 2 / 1</code>.</li>
    <li><strong>CIS</strong> <em>(Center for Internet Security)</em>: Tổ chức ban hành chuẩn Hardening bảo mật hệ điều hành (CIS Benchmark) tại Ngân hàng.</li>
    <li><strong>SSL / TLS</strong> <em>(Secure Sockets Layer / Transport Layer Security)</em>: Chứng chỉ số (<code>.crt</code>) và khóa bí mật (<code>.key</code>) mã hóa kết nối (luôn siết quyền <code>600</code>).</li>
    <li><strong>systemd</strong> <em>(System Daemon)</em>: Trình quản lý khởi động và giám sát dịch vụ chạy ngầm (<code>daemon</code>) trên RHEL 7/8/9.</li>
  </ul>
</div>

Khi gõ `ls -la`, bạn sẽ thấy chuỗi 10 ký tự bên trái, ví dụ: `-rwxr-x--- 1 imperva secops 4096 Dec 08 10:00 agent_ctl.sh`

- Ký tự đầu tiên: `-` (file thường), `d` (thư mục), `l` (symlink).
- 9 ký tự tiếp theo chia thành **3 cụm quyền** cho **Owner (Chủ sở hữu)** — **Group (Nhóm)** — **Others (Người khác)**:
  - `r` (Read = **4**): đọc file / liệt kê thư mục.
  - `w` (Write = **2**): sửa file / tạo-xóa file trong thư mục.
  - `x` (Execute = **1**): chạy file thực thi (script/binary) / được phép `cd` vào thư mục.

**Bảng mã quyền bát phân (Octal) chuẩn Bảo mật Ngân hàng:**

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:14%;">Mã Octal</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:18%;">Ký hiệu</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:36%;">Ý nghĩa chính xác</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:32%;">Dùng ở đâu trong thực tế?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">600</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>rw-------</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ Owner đọc/ghi; Group &amp; Others hoàn toàn không thấy</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>SSH Private Key, TLS Private Key (<code>.key</code>), file chứa mật khẩu SMB/NAS!</strong></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">644</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>rw-r--r--</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Owner đọc/ghi; mọi người khác chỉ đọc</td>
      <td style="padding:8px 10px; border:1px solid #334155;">File cấu hình công khai (<code>/etc/hosts</code>, <code>.crt</code> Public Certificate)</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">755</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>rwxr-xr-x</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Owner toàn quyền; Group &amp; Others được đọc và chạy</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thư mục chuẩn &amp; file script cài đặt (vd <code>chmod +x installer.bsx</code>)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 8px; border-radius:4px; font-weight:700;">777</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>rwxrwxrwx</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bất kỳ user nào cũng sửa/xóa/chạy được!</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>CẤM TUYỆT ĐỐI!</strong> Đánh rớt kiểm toán CIS Benchmark ngay lập tức!</td>
    </tr>
  </tbody>
</table>

- **`chown user:group <file>`:** Đổi chủ sở hữu (thêm `-R` cho cả thư mục con). Ví dụ: sau khi chép file chứng chỉ SSL bằng `root`, phải `chown` lại cho đúng user chạy dịch vụ nếu cần.
- **`sudo` & `/etc/sudoers`:** Ở Ngân hàng, bạn **hầu như không bao giờ được đăng nhập thẳng bằng `root`** qua SSH (bị tắt `PermitRootLogin no`). Bạn sẽ SSH bằng tài khoản cá nhân định danh (vd `si_namnt`), rồi dùng `sudo <lệnh>` để nâng quyền có ghi vết vào `/var/log/secure` (tuân thủ Audit & SoD). Luôn gõ `sudo -l` đầu tiên khi vào máy khách hàng để biết mình được cấp quyền chạy lệnh gì!

---

### 2.3. Quản lý Dịch vụ với `systemd` & `journalctl`

Mọi dịch vụ chạy ngầm (*daemon*) trên RHEL 7/8/9 và Rocky Linux (`sshd`, `chronyd`, `firewalld`, Imperva Agent service...) đều do **`systemd`** quản lý:
- `systemctl status <service>`: Kiểm tra 2 trạng thái cực quan trọng:
  - **`active (running)`**: Hiện tại đang sống. (Nếu thấy `failed` hoặc `inactive (dead)` → đã chết!)
  - **`enabled` vs `disabled`**: Có **tự động khởi động lại sau khi reboot máy chủ** hay không! *(Rất nhiều dự án bị lỗi: cài Agent xong quên `enable`, đến khi Ngân hàng bảo trì reboot DB Server thì mất hoàn toàn giám sát Agent!)*
- `journalctl -u <service> -n 100 --no-pager`: Xem 100 dòng log gần nhất của riêng dịch vụ đó do `systemd` ghi lại.
- `journalctl -u <service> --since "10 minutes ago" -f`: Theo dõi log dịch vụ theo thời gian thực ngay khi vừa bấm `restart`.

---

### 2.4. Kiểm tra Tài nguyên Máy chủ để Bảo vệ DB Production

Khi cài **Imperva Agent** lên máy chủ DB Production, bạn có trách nhiệm **chứng minh bằng số liệu** rằng Agent không làm ảnh hưởng hiệu năng DB (mục tiêu chuẩn: **CPU < 3–7%**, RAM thấp, Disk không đầy):

1. **CPU & Load Average (`top` / `htop` / `uptime`):**
   - Trong `top`, chú ý 4 chỉ số CPU:
     - `%us` (user): CPU do ứng dụng/Oracle/Postgres ăn.
     - `%sy` (system): CPU do nhân Kernel ăn (nếu `%sy` tăng đột biến sau khi cài Agent → cần kiểm tra ngay hook Kernel của Agent!).
     - `%wa` (**iowait**): CPU phải ngồi chờ ổ cứng đọc/ghi! Nếu `%wa > 15–20%` là nghẽn Disk I/O, không phải thiếu CPU.
     - `%id` (idle): % CPU còn rảnh.
   - **Load Average (`1 phút`, `5 phút`, `15 phút`):** So sánh với số nhân CPU (`nproc`). Ví dụ máy có **16 CPU cores** mà Load Average là `4.0` → máy đang rất nhàn (25% tải); nếu Load Average là `24.0` → đang quá tải nghẽn hàng đợi!
2. **RAM — Cái bẫy kinh điển `free` vs `available` (`free -h`):**
   ```text
                 total        used        free      shared  buff/cache   available
   Mem:          125Gi        62Gi       2.1Gi       4.0Gi        61Gi        58Gi
   Swap:          16Gi       0.0Gi        16Gi
   ```
   - 👉 **Đừng bao giờ hoảng hốt khi thấy cột `free` chỉ còn `2.1Gi`!** Linux rất thông minh: nó mượn RAM dư làm bộ đệm ổ cứng (`buff/cache = 61Gi`) để đọc đĩa cực nhanh, và sẵn sàng trả lại ngay lập tức khi ứng dụng cần.
   - **Cột duy nhất phản ánh RAM thực sự còn trống là cột `available` (`58Gi`)!** Chỉ lo lắng khi `available` tụt dưới 10% hoặc **Swap bắt đầu bị ăn mạnh** (OOM Killer sắp ra tay giết tiến trình DB hoặc Agent!).

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>CPU</strong> <em>(Central Processing Unit)</em>: Bộ vi xử lý trung tâm (<code>%us</code>: ứng dụng, <code>%sy</code>: nhân Kernel, <code>%wa</code>: chờ đĩa I/O).</li>
    <li><strong>RAM</strong> <em>(Random Access Memory)</em>: Bộ nhớ chính; luôn nhìn cột <code>available</code> thay vì <code>free</code> trên Linux.</li>
    <li><strong>I/O</strong> <em>(Input/Output)</em>: Hoạt động đọc/ghi dữ liệu giữa hệ thống và ổ đĩa cứng (đo bằng <code>iostat</code>).</li>
    <li><strong>OOM</strong> <em>(Out Of Memory)</em>: Tình trạng cạn kiệt RAM kích hoạt <strong>OOM Killer</strong> tự xử tử tiến trình để cứu OS.</li>
    <li><strong>Inode</strong> <em>(Index Node)</em>: Bản ghi siêu dữ liệu của từng file trên Linux; cạn Inode vẫn báo đầy đĩa dù còn GB trống.</li>
    <li><strong>Web UI</strong> <em>(Web User Interface)</em>: Giao diện quản trị nền Web của Imperva MX (dễ treo khi phân vùng <code>/var</code> đầy 100%).</li>
  </ul>
</div>

3. **Ổ cứng & Cái bẫy Inode (`df -h`, `df -i`, `du -sh`):**
   - `df -h`: Xem % dung lượng từng phân vùng (`/`, `/var`, `/opt`, `/tmp`). Nếu phân vùng `/` hoặc `/var` đạt **100%**, MX sẽ treo Web UI và DB có thể dừng ghi transaction!
   - `df -i`: Xem % **Inode** (số lượng file tối đa). Có những lỗi cực dị: `df -h` mới đầy 40% nhưng hệ thống vẫn báo `No space left on device` vì có thư mục rác đẻ ra hàng triệu file 0 byte làm **cạn 100% Inode**!
   - `du -sh /var/log/* | sort -hr | head -n 10`: Truy tìm chính xác 10 thư mục/file đang chiếm dung lượng lớn nhất để xử lý.
4. **Disk I/O & Tiến trình (`iostat -xz 1`, `vmstat 1`, `ps aux`, `lsof`):**
   - `iostat -xz 1 5`: Xem cột `%util` (độ bận ổ đĩa, gần 100% là bão hòa) và `await` (độ trễ đọc/ghi tính bằng ms).
   - `lsof +L1`: **Tuyệt chiêu Senior!** Tìm các file đã bị `rm` xóa tên nhưng vẫn đang có tiến trình giữ mở (deleted open files) → giải thích tại sao bạn vừa xóa file log 50GB mà `df -h` vẫn báo đầy 100% (chỉ khi `restart` hoặc `truncate` file thì dung lượng mới được giải phóng!).

<div style="clear:both;"></div>

---

### 2.5. Kiểm tra Kernel Version — "Cửa ải sinh tử" trước khi cài Imperva Agent

Imperva DB Agent hoạt động bằng cách gắn **Kernel Module** (hoặc user-space library hook) vào hệ điều hành máy chủ DB để đọc cả lưu lượng Local IPC lẫn TLS. Vì cấu trúc nhân Linux thay đổi giữa từng bản vá Kernel nhỏ, **mỗi phiên bản Imperva Agent chỉ hỗ trợ một danh sách Kernel chính xác** trong **Imperva Agent Compatibility Matrix (Supported Kernels)**:

```bash
# 1. Xem chính xác phiên bản Kernel đang chạy
uname -r
# Ví dụ output: 4.18.0-513.24.1.el8_9.x86_64

# 2. Xem chính xác Hệ điều hành & Minor version
cat /etc/os-release
# Ví dụ: Red Hat Enterprise Linux 8.9 (Ootpa)

# 3. Kiểm tra kiến trúc CPU (x86_64 hay ppc64le/s390x)
uname -m
```

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>IPC</strong> <em>(Inter-Process Communication)</em>: Kết nối cục bộ trên máy DB (Shared Memory) mà Agent đọc nhờ Kernel Module.</li>
    <li><strong>KSP</strong> <em>(Kernel Support Pack)</em>: Gói bổ sung của Imperva giúp Agent hỗ trợ thêm các bản vá Kernel Linux mới.</li>
    <li><strong>CR</strong> <em>(Change Request)</em>: Phiếu xin phép thay đổi hệ thống bắt buộc trước khi cài đặt lên DB Production.</li>
    <li><strong>x86_64</strong>: Kiến trúc vi xử lý 64-bit phổ biến của Intel/AMD (phân biệt với <code>ppc64le</code> trên IBM Power).</li>
  </ul>
</div>

- **Chuyện thật ở Ngân hàng:** Nếu máy chủ DB chạy RHEL 8.9 với kernel `4.18.0-513.24.1.el8_9` nhưng bạn đem bộ cài Agent cũ chưa có bản hỗ trợ kernel này → quá trình cài sẽ báo `Unsupported Kernel` (hoặc cài vào nhưng Agent không hook được traffic, thậm chí không dám cho chạy ở chế độ Kernel mode).
- **Quy tắc bất di bất dịch:** Thu thập `uname -r` từ bước Site Survey → Tra trên cổng **Imperva Documentation / Supported Platforms** → Tải đúng gói Agent + **Kernel Support Pack (KSP)** tương ứng trước khi lên lịch CR!

<div style="clear:both;"></div>

---

### 2.6. Đồng bộ Thời gian (`chrony` / `timedatectl`) & Mount Lưu trữ Mạng (`NFS` / `CIFS`)

#### A. Tại sao lệch 5 phút đồng hồ là "thảm họa" trong DB Security?

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>NTP</strong> <em>(Network Time Protocol)</em>: Giao thức đồng bộ đồng hồ chuẩn toàn hệ thống qua cổng <code>UDP 123</code>.</li>
    <li><strong>Chrony</strong>: Dịch vụ đồng bộ NTP mặc định chính xác cao trên RHEL 8/9 và Rocky Linux (thay thế <code>ntpd</code>).</li>
    <li><strong>SIEM / SOC</strong> <em>(Security Info &amp; Event Management / Security Operations Center)</em>: Hệ thống gom log tập trung và trung tâm giám sát an ninh; lệch giờ làm hỏng ghép chuỗi sự cố.</li>
    <li><strong>AD</strong> <em>(Active Directory)</em>: Hệ thống quản lý tài khoản dùng Kerberos (lệch quá 5 phút sẽ từ chối đăng nhập).</li>
    <li><strong>TCP / UDP</strong> <em>(Transmission Control / User Datagram Protocol)</em>: Giao thức truyền tải tầng 4 — NFS/SMB chạy TCP, NTP chạy UDP.</li>
    <li><strong>NFS / CIFS (SMB)</strong> <em>(Network File System / Common Internet File System)</em>: Hai giao thức gắn ổ lưu trữ mạng NAS (<code>TCP 2049</code> / <code>445</code>) cho Audit Archiving.</li>
  </ul>
</div>

1. **Lệch Correlation trên SIEM:** Firewall báo tấn công lúc `14:00:00`, Imperva báo lúc `14:06:12` → SOC không ghép được chuỗi tấn công, bằng chứng điều tra bị tòa án/kiểm toán bác bỏ.
2. **Chết đăng nhập AD / Kerberos & TLS:** Kerberos mặc định từ chối xác thực nếu đồng hồ giữa MX và Active Directory lệch quá **5 phút**! Chứng chỉ TLS cũng báo lỗi `Not Yet Valid` nếu giờ máy chủ bị lùi.

Kiểm tra nhanh trong 5 giây bằng `timedatectl` và `chronyc`:
- Trong `chronyc sources -v`, phải thấy ký hiệu **`^*`** trước IP NTP Server nội bộ Ngân hàng (dấu `*` nghĩa là đang đồng bộ thành công; dấu `^?` nghĩa là không liên lạc được NTP — hãy kiểm tra ngay Firewall cổng `UDP 123`!).
- Trong `chronyc tracking`, xem dòng `System time`: độ lệch lý tưởng phải tính bằng **mili-giây (`0.000xxx seconds`)**.

#### B. Mount NFS / CIFS (SMB) lên NAS cho Audit Archiving
Imperva MX lưu Audit Log trên ổ đĩa nội bộ khoảng 30–90 ngày, còn yêu cầu NHNN/PCI-DSS đòi lưu **1–5 năm** → bắt buộc mount ổ **NAS** qua **NFS (`TCP 2049`)** hoặc **SMB/CIFS (`TCP 445`)**:

<div style="clear:both;"></div>

```bash
# 1. Kiểm tra NAS có mở export share cho IP của mình chưa
showmount -e 10.20.80.50

# 2. Tạo thư mục đích và gắn thử NFSv4
sudo mkdir -p /mnt/imperva_archive
sudo mount -t nfs4 10.20.80.50:/export/imperva_audit /mnt/imperva_archive

# 3. Xác minh đã gắn và có quyền ghi (test tạo file rồi xóa)
df -Th /mnt/imperva_archive
touch /mnt/imperva_archive/test_write.tmp && rm -f /mnt/imperva_archive/test_write.tmp

# 4. Cấu hình tự động mount sau khi reboot trong /etc/fstab:
#    LUÔN dùng tùy chọn "_netdev,nofail,soft,timeo=30" để nếu NAS chết,
#    máy chủ MX vẫn BOOT ĐƯỢC bình thường (không bị treo màn hình emergency!)
# 10.20.80.50:/export/imperva_audit  /mnt/imperva_archive  nfs4  defaults,_netdev,nofail,soft,timeo=30  0  0

# 5. LUÔN chạy "mount -a" để test cú pháp /etc/fstab trước khi dám reboot!
sudo mount -a
```

---

### 2.7. Giải phẫu Bản chất Hệ điều hành Linux từ Gốc rễ (First-Principles OS Internals)

Nhiều kỹ sư thuộc lòng hàng chục câu lệnh (`uname -r`, `free -h`, `df -i`, `lsof +L1`, `systemctl`) nhưng khi gặp sự cố lạ trên DB Production lại lúng túng vì chưa hiểu **cỗ máy Linux thực sự vận hành thế nào bên dưới**. Phần này sẽ bóc tách tận gốc rễ 4 cơ chế lõi của nhân Linux.

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>Ring 0 / Ring 3</strong>: Hai mức đặc quyền phần cứng CPU — <code>Ring 0</code> là đặc quyền tối cao của <strong>Kernel Space</strong>, <code>Ring 3</code> là vùng hạn chế của <strong>User Space</strong>.</li>
    <li><strong>Syscall</strong> <em>(System Call)</em>: Cổng giao tiếp chính thức để tiến trình User Space nhờ Kernel thao tác phần cứng (<code>open</code>, <code>read</code>, <code>write</code>, <code>connect</code>).</li>
    <li><strong>LKM / ABI</strong> <em>(Loadable Kernel Module / Application Binary Interface)</em>: Module nạp động vào nhân Linux và chuẩn giao tiếp nhị phân nội bộ của Kernel.</li>
    <li><strong>FD</strong> <em>(File Descriptor)</em>: Mã số nguyên đại diện cho một file/socket đang được tiến trình giữ mở (nằm tại <code>/proc/&lt;PID&gt;/fd/</code>).</li>
    <li><strong>cgroups</strong> <em>(Control Groups)</em>: Tính năng nhân Linux dùng để đo đếm và áp trần cứng CPU/RAM/I/O cho từng nhóm tiến trình dịch vụ.</li>
    <li><strong>PID 1</strong> <em>(Process ID 1)</em>: Tiến trình gốc đầu tiên (<code>systemd</code>) do Kernel khởi tạo khi bật máy, quản lý toàn bộ dịch vụ con.</li>
    <li><strong>UID / GID</strong> <em>(User ID / Group ID)</em>: Mã định danh số nguyên của người dùng và nhóm lưu bên trong Inode của mỗi tệp.</li>
  </ul>
</div>

#### A. User Space vs Kernel Space & System Calls (Ring 3 vs Ring 0) — Lý do gốc rễ khiến lệch Kernel là gãy Agent!

Hãy hình dung hệ điều hành Linux như một **Ngân hàng có 2 khu vực ngăn cách bởi lớp kính chống đạn**:
- **User Space (Ring 3 — Khu vực quầy giao dịch):** Là nơi chạy mọi chương trình ứng dụng thường (`oracle`, `postgres`, `sshd`, `python`, giao diện CLI của bạn...). CPU phần cứng **cấm tuyệt đối** code ở Ring 3 được tự ý chạm vào thanh ghi phần cứng, ổ đĩa vật lý, card mạng hay vùng nhớ của tiến trình khác. Nhờ vậy, nếu 1 chương trình bị lỗi (crash), nó chỉ chết một mình chứ không làm sập cả máy chủ.
- **Kernel Space (Ring 0 — Kho tiền lõi đặc quyền tối cao):** Là nơi chạy duy nhất **Nhân Linux (Linux Kernel)** và các driver thiết bị. Code ở Ring 0 có toàn quyền điều khiển 100% CPU, RAM vật lý, ổ đĩa và Card mạng.
- **System Call (`syscall`) — "Cửa sổ giao dịch" giữa Ring 3 và Ring 0:**
  - Khi tiến trình Oracle (ở Ring 3) muốn đọc dữ liệu từ file trên đĩa hay nhận gói SQL qua mạng, nó **không tự làm được** mà phải gọi một **System Call** chuẩn như `open()`, `read()`, `write()`, `connect()`, `recvfrom()`, `sendto()`.
  - Lúc này CPU thực hiện **Context Switch (Chuyển ngữ cảnh)**: tạm dừng tiến trình Ring 3 → chuyển sang Ring 0 → Kernel kiểm tra quyền (`UID/GID`, `rwx`, SELinux) → Kernel trực tiếp thao tác phần cứng/bộ nhớ → trả dữ liệu về lại Ring 3 cho tiến trình Oracle chạy tiếp!
- **Ánh xạ sống còn vào Imperva DB Agent — Tại sao Agent phải Hook vào Kernel & lệch `uname -r` là gãy?**
  1. Để giám sát được **cả Local IPC** (những cuộc nói chuyện `read()`/`write()` qua Pipe/Unix Socket/Shared Memory không hề đi ra card mạng) **lẫn kết nối mạng**, Imperva Agent phải nạp một **Loadable Kernel Module (LKM)** chạy thẳng trong **Ring 0** để móc (**hook**) vào đường đi của các System Call & Socket bên trong nhân Linux (kết hợp **User-Space Library Hook** móc vào hàm thư viện mã hóa như `libssl.so` / Oracle `libnnz` nhằm đọc câu SQL bản rõ ngay trước khi bị mã hóa TLS!).
  2. Trong **Ring 0**, mọi module chạy chung **một không gian bộ nhớ duy nhất không có tường lửa bảo vệ lẫn nhau**. Cấu trúc dữ liệu nội bộ bên trong nhân Linux (*kernel struct layout*, địa chỉ hàm trong bảng biểu tượng *symbol table*, *Kernel ABI*) có thể thay đổi ngay cả khi Red Hat tung ra một bản vá bảo mật nhỏ (vd từ `4.18.0-477` lên `4.18.0-513`).
  3. Nếu bạn ép nạp một module Agent biên dịch cho nhân cũ vào nhân mới, con trỏ bộ nhớ trong Ring 0 sẽ đọc/ghi lệch địa chỉ → **nhẹ thì Kernel từ chối nạp** (`Unsupported Kernel` / `vermagic mismatch`), **nặng thì làm hỏng vùng nhớ nhân gây Kernel Panic (treo cứng toàn bộ máy chủ DB Production!)**. Đó là lý do gốc rễ tại sao câu lệnh `uname -r` + đối chiếu **Compatibility Matrix / KSP** là quy tắc sinh tử số 1!

<div style="clear:both;"></div>

#### B. Bản chất Bộ nhớ RAM Linux (`free -h`: Used vs Buffers vs Page Cache vs Available vs Swap & OOM Killer)

Một hiểu lầm kinh điển nhất của người mới (và cả nhiều SysAdmin/DBA non tay) là nhìn cột `free` trong `free -h` tụt xuống gần 0 rồi hoảng hốt kết luận *"Imperva Agent làm tràn RAM máy chủ DB!"*. Để nhìn thấu sự thật, hãy hiểu triết lý cốt lõi của nhân Linux: **"RAM để không là RAM lãng phí (Unused RAM is Wasted RAM)"**.

- **Tốc độ chênh lệch khổng lồ:** Đọc dữ liệu từ **RAM** chỉ mất khoảng **~100 nano-giây**, trong khi đọc từ **SSD/SAN** mất từ **100,000 nano-giây đến vài triệu nano-giây** (chậm hơn **1,000× đến 10,000×**!).
- Vì vậy, bất cứ khi nào một tiến trình đọc/ghi file từ ổ cứng, nhân Linux **cố tình giữ lại bản sao các khối dữ liệu đó trong phần RAM đang rảnh** để nếu vài giây sau có ai đọc lại, nó trả thẳng từ RAM mà không cần chạm ổ đĩa:
  1. **`used`:** RAM đang được các tiến trình giữ chặt để làm việc (Heap, Stack, bộ nhớ SGA của Oracle, tiến trình `ragent`...). Kernel **không thể tự thu hồi** vùng này nếu tiến trình chưa trả.
  2. **`buff/cache` (gồm `Buffers` + `Page Cache`):**
     - **`Buffers`:** Bộ đệm lưu siêu dữ liệu cấu trúc đĩa cứng (bảng phân vùng, Inode metadata, block chưa xả).
     - **`Page Cache`:** Bộ đệm lưu nội dung file thực tế vừa đọc/ghi (chiếm phần lớn trong `buff/cache`). **Đây chính là lý do cột `free` trên máy chủ DB khỏe mạnh thường gần bằng 0!**
  3. **`available` (Chỉ số Vàng duy nhất để biết RAM thật còn bao nhiêu):** Được Kernel tính xấp xỉ theo công thức:
     $$\text{Available} \approx \text{Free} + \text{Reclaimable Page Cache} + \text{Reclaimable Slab}$$
     Ngay khoảnh khắc Oracle hoặc ứng dụng xin thêm 10GB RAM, nhân Linux lập tức "xả bỏ" 10GB `Page Cache` sạch chỉ trong vài micro-giây để cấp ngay mà **không hề cần đụng tới Swap**!
  4. **`Swap` (Vùng tráo đổi trên ổ đĩa):** Khi `available` cạn thực sự, Kernel buộc phải nén/chép các trang RAM ít dùng (*Anonymous pages*) đẩy tạm xuống ổ đĩa Swap để giải phóng chỗ cho dữ liệu nóng. Nếu máy DB bắt đầu tráo Swap liên tục (*Swap Thrashing*), hiệu năng hệ thống sụp đổ 100× vì RAM bị biến thành ổ đĩa chậm!
  5. **Cơ chế sinh tử — OOM Killer (Out-Of-Memory Killer):**
     - Khi **cả RAM lẫn Swap đều cạn sạch** (`available ≈ 0`, không còn trang cache nào thu hồi được), thay vì để cả hệ điều hành treo chết cứng, nhân Linux kích hoạt "đao phủ" **OOM Killer**.
     - Kernel chấm điểm từng tiến trình qua chỉ số **`oom_score`** (tính dựa trên tỷ lệ % RAM tiến trình đang ôm, cộng thêm trọng số điều chỉnh **`/proc/<PID>/oom_score_adj`** từ `-1000` đến `+1000`; tiến trình đặt `-1000` được "miễn tử").
     - Tiến trình nào có `oom_score` cao nhất sẽ bị nhân Linux bắn tín hiệu **`SIGKILL` (`kill -9`) xử tử ngay lập tức** để đòi lại RAM cứu máy, đồng thời để lại dòng bằng chứng rõ ràng trong `dmesg -T` (`Out of memory: Killed process <PID> (<name>)`).

#### C. Bản chất Hệ thống tệp Linux (Ext4 / XFS — Inode vs Data Block vs File Descriptor)

Hãy tưởng tượng ổ cứng Linux (định dạng `Ext4` hay `XFS`) giống như **một cuốn sách dày gồm 2 phần tách rời nhau**:
- **Phần Mục lục — Bảng Inode (*Index Node Table*):** Mỗi tệp hoặc thư mục chiếm **đúng 1 dòng mục lục (1 Inode)** lưu toàn bộ siêu dữ liệu: kích thước, chủ sở hữu (`UID/GID`), quyền `rwx`, dấu thời gian, bộ đếm **`Link Count`**, và **danh sách con trỏ** chỉ tới vị trí các khối dữ liệu. *(Điểm bất ngờ: Inode KHÔNG chứa tên file!)*
- **Phần Trang nội dung — Data Blocks:** Là các ô đĩa (thường 4KB/block) chứa các byte 0/1 nội dung thực sự của file.
- **Thư mục (*Directory*):** Thực chất chỉ là một tờ danh sách ánh xạ đơn giản dạng `Tên file → Số Inode` (ví dụ `alert.log → Inode #524891`).

Hiểu cấu trúc 3 tầng này giúp bạn **giải mã ngay 2 hiện tượng "ma ám" kinh điển** trên máy chủ Linux:
1. **Tại sao `df -h` báo đĩa còn 50% GB trống mà hệ thống vẫn báo lỗi `No space left on device`?**
   - Vì số lượng **Inode** được ấn định sẵn lúc format ổ đĩa (trên Ext4). Giả sử một script giám sát lỗi hoặc hàng đợi mail hỏng đẻ ra **2 triệu file rác rỗng 0 byte** trong `/var/spool/`. Tổng dung lượng Data Block tốn **0 GB** (đĩa vẫn trống 50%!), nhưng **100% số dòng mục lục Inode đã bị dùng hết sạch** → Kernel không còn Inode trống để cấp cho bất kỳ file mới nào → từ chối ghi và báo `No space left on device`! Chỉ cần chạy **`df -i`** là lòi ra ngay `IUse% = 100%`.
2. **Tại sao dùng `rm` xóa file log 50GB rồi mà `df -h` vẫn báo đầy 100%?**
   - Nhân Linux chỉ thực sự thu hồi Inode và trả lại 50GB **Data Blocks** về kho trống khi **CẢ HAI bộ đếm tham chiếu cùng về 0**:
     1. **`Link Count = 0`**: Không còn tên file nào trong thư mục trỏ tới Inode đó. Lệnh `rm big.log` thực chất chỉ gọi syscall **`unlink()`** — xóa dòng chữ `big.log` khỏi danh sách thư mục để đưa `Link Count` về 0 (nên `ls` và `du` không còn thấy file nữa).
     2. **`Open File Descriptor (FD) Count = 0`**: Không còn tiến trình nào đang giữ file mở trong bảng `/proc/<PID>/fd/`.
   - Nếu một dịch vụ (vd `ragent`, `java`, `oracle`) vẫn đang mở ghi vào `big.log` lúc bạn gõ `rm`, thì `Link Count = 0` nhưng **`FD Count = 1`**. Kernel **vẫn giữ nguyên toàn bộ 50GB Data Blocks trên đĩa** để tiến trình không bị sập khi ghi tiếp — đó là trạng thái **`(deleted)`** mà lệnh **`sudo lsof +L1`** vạch trần!
   - **Cách xử lý chuẩn bản chất:** Muốn xóa rỗng file log đang chạy mà trả lại 50GB ngay lập tức không cần khởi động lại dịch vụ, hãy dùng **`sudo truncate -s 0 /path/to/big.log`** (lệnh này giữ nguyên Inode & FD cho tiến trình, chỉ cắt số lượng Data Blocks về 0!). Còn nếu đã lỡ tay `rm`, bạn phải restart nhẹ dịch vụ đó (từ `lsof +L1`) để đóng FD.

#### D. Bản chất `systemd` (PID 1), `cgroups` & Nhật ký Nhị phân `journald`

- **`systemd` (`PID 1`) — "Nhạc trưởng" khởi động hệ điều hành:** Ngay khi Kernel khởi tạo xong phần cứng, tiến trình đầu tiên và duy nhất nó tự chạy là `/usr/lib/systemd/systemd` với **`PID = 1`**. Mọi dịch vụ khác đều là con cháu của `PID 1`. Thay vì chạy từng script khởi động nối đuôi nhau chậm chạp như kiểu cũ (`SysVinit`), `systemd` đọc các **Unit File** (`/usr/lib/systemd/system/*.service`), phân tích đồ thị phụ thuộc (`After=network-online.target`), khởi chạy song song cực nhanh và tự động hồi sinh dịch vụ bị crash (`Restart=on-failure`).
- **`cgroups` (*Control Groups*) — "Lồng cô lập tài nguyên" của nhân Linux:** `systemd` tự động đặt mỗi dịch vụ (như `sshd.service`, `imperva-agent.service`) vào một **cgroup** riêng (nằm dưới cây `/sys/fs/cgroup/`). Nhờ `cgroups`, nhân Linux:
  1. **Đo đạc chính xác và áp trần cứng tài nguyên:** Có thể giới hạn `CPUQuota=10%` hoặc `MemoryMax=2G` ngay ở tầng Kernel để đảm bảo 1 tiến trình phụ (như Agent hay backup script) **không bao giờ có thể ăn cạn CPU/RAM làm ảnh hưởng DB Production**!
  2. **Dọn sạch tiến trình con không sót rác:** Khi bạn chạy `systemctl stop <service>`, `systemd` biết chính xác mọi tiến trình con thuộc `cgroup` đó để dừng triệt để, không bao giờ để sót tiến trình "mồ côi" ngốn tài nguyên.
- **`journald` (Log nhị phân có chỉ mục):** Toàn bộ dòng xuất chuẩn (`stdout`/`stderr`) của các dịch vụ và thông điệp Kernel được `systemd-journald` gom lại thành **tệp nhị phân có chỉ mục (Indexed Binary Journal)** đính kèm sẵn siêu dữ liệu chuẩn hóa (`_PID`, `_UID`, `_SYSTEMD_UNIT`, dấu thời gian micro-giây). Nhờ chỉ mục này, lệnh `journalctl -u <service> --since "10 minutes ago"` truy xuất gần như tức thời thay vì phải duyệt tuyến tính từng dòng text của cả file log hàng GB!

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Cơ chế Lõi Linux</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:30%;">Bản chất hoạt động bên dưới</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:26%;">Sự cố thực tế hay gặp nhất</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Lệnh kiểm chứng tận gốc</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Ring 3 vs Ring 0 &amp; Syscall</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">App gọi Kernel qua Syscall; Agent nạp LKM vào Ring 0 để hook IPC/Socket.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lệch Kernel sau <code>yum update</code> → Agent không load hoặc Kernel Panic.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>uname -r</code>, <code>lsmod</code>, <code>dmesg -T</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Page Cache &amp; OOM Killer</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Linux mượn RAM dư làm Cache đọc đĩa; cạn cả RAM+Swap mới bắn tiến trình điểm <code>oom_score</code> cao.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tưởng nhầm <code>free</code> thấp là hết RAM; hoặc OOM Killer tự giết Agent/DB.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>free -h</code> (cột <code>available</code>), <code>dmesg -T | grep -i oom</code></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Inode vs Data Block vs FD</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">File chỉ trả đĩa khi <code>Link Count = 0</code> VÀ <code>FD Count = 0</code>; mỗi file dù 0 byte vẫn tốn 1 Inode.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Còn GB vẫn báo đầy đĩa (cạn Inode); xóa <code>rm</code> file log 50GB đĩa vẫn 100%.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>df -i</code>, <code>sudo lsof +L1</code>, <code>truncate -s 0</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>systemd</code> &amp; <code>cgroups</code></strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">PID 1 quản lý vòng đời dịch vụ, nhốt từng service vào cgroup giới hạn CPU/RAM &amp; ghi journal nhị phân.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Agent không tự chạy lại sau reboot; cần giới hạn trần CPU cho dịch vụ phụ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>systemctl status/is-enabled</code>, <code>systemd-cgls</code>, <code>journalctl -u</code></td>
    </tr>
  </tbody>
</table>

---

## 3. Ánh xạ Trực tiếp vào Imperva DAM / DSF & Hạ tầng Ngân hàng

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Tác vụ triển khai Imperva</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Máy chủ thực hiện</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:48%;">Kỹ năng Linux áp dụng trực tiếp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tiền kiểm trước khi cài Agent</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Oracle / PostgreSQL / DB2 Server</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>uname -r</code>, <code>cat /etc/os-release</code>, <code>df -h /opt /tmp</code>, <code>mount | grep /tmp</code> (check <code>noexec</code>), <code>nc -zv &lt;GW_IP&gt; 443</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Quản trị CLI trên Imperva Appliance</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Imperva MX (<code>M180</code>) &amp; Gateway (<code>X-series</code>)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Dùng lệnh đặc thù Imperva trên nền Linux: <code>impctl platform show</code>, <code>impctl server status</code>, <code>impctl gateway status</code>, <code>impctl network show</code></td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Quản trị Imperva DB Agent</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">DB Server (Linux)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kiểm tra service Agent (<code>/opt/imperva/ragent/bin/ragentcli status</code> hoặc <code>systemctl</code>), xem log Agent, đo CPU tiến trình <code>ragent</code> bằng <code>top -p &lt;PID&gt;</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Lưu trữ Audit dài hạn (Archive)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Imperva MX (<code>M180</code>) ↔ NAS</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cấu hình NFS/SMB share, test ghi file, kiểm tra <code>df -h</code>, kiểm tra <code>chronyc</code> đồng bộ giờ trước khi ký số log</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Mở Case Support Imperva (P1/P2)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">MX / Gateway / DB Agent</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chạy công cụ <strong><code>GetTechInfo</code></strong> (trên MX/GW) hoặc script gom log Agent, nén <code>tar -czvf</code>, kiểm tra <code>sha256sum</code> rồi tải lên Thales/Imperva Support Portal (xem [Support Guide 2024](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md)).</td>
    </tr>
  </tbody>
</table>

---

## 4. Bộ Lệnh Thực chiến Hằng ngày (Copy–Paste Ready + Cách Đọc Output)

### 4.1. Combo 60 Giây "Khám Sức Khỏe" Máy Chủ DB Trước Khi Cài Agent
```bash
# 1. Xác định OS & Kernel chính xác để đối chiếu Compatibility Matrix
uname -a && cat /etc/os-release | grep -E "^(NAME|VERSION)="

# 2. Kiểm tra CPU cores, Load Average và RAM thực tế còn trống (cột available)
nproc && uptime && free -h

# 3. Kiểm tra dung lượng đĩa, Inode và xem /tmp có bị cờ noexec không
df -h / /opt /var /tmp && df -i /opt /var && mount | grep " /tmp "

# 4. Kiểm tra Firewall cục bộ OS (firewalld) xem có chặn luồng Agent không
sudo firewall-cmd --state && sudo firewall-cmd --list-all

# 5. Kiểm tra đồng bộ thời gian NTP & thông mạng tới Imperva Gateway
chronyc tracking && nc -zv -w 3 10.20.99.21 443
```

### 4.2. Combo Điều tra Log, Lọc Lỗi & Đóng gói Gửi Hãng Support
```bash
# 1. Theo dõi log trực tiếp khi vừa restart dịch vụ hoặc đang test kết nối
sudo tail -f /var/log/messages

# 2. Lọc tất cả dòng lỗi (không phân biệt hoa thường) kèm 3 dòng ngữ cảnh xung quanh
grep -Ei -C 3 "error|fail|denied|timeout|oom" /var/log/messages | tail -n 60

# 3. Kiểm tra xem Kernel có vừa giết tiến trình nào do hết RAM (OOM Killer) không
dmesg -T | grep -Ei "killed process|out of memory|imperva|segfault"

# 4. Đếm top 10 IP đang cố gắng kết nối hoặc xuất hiện nhiều nhất trong log bằng awk
awk '{print $1}' /var/log/access.log | sort | uniq -c | sort -nr | head -n 10

# 5. Đóng gói thư mục log thành 1 file nén kèm ngày giờ để gửi Imperva Support
tar -czvf /tmp/imperva-agent-logs-$(hostname)-$(date +%Y%m%d_%H%M).tar.gz /opt/imperva/ragent/log/ /var/log/messages
```

### 4.3. Cách Đọc Nhanh Output Khỏe vs Bất Thường

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SELinux</strong> <em>(Security-Enhanced Linux)</em>: Cơ chế kiểm soát truy cập bắt buộc ở tầng nhân Linux, đôi khi chặn dịch vụ nếu sai ngữ cảnh.</li>
    <li><strong>RPM / YUM / DNF</strong> <em>(Red Hat Package Manager / Yellowdog Updater Modified / Dandified YUM)</em>: Định dạng gói phần mềm và trình cài đặt/vá lỗi trên RHEL (cẩn thận khi vá nâng Kernel!).</li>
    <li><strong>NIC</strong> <em>(Network Interface Card)</em>: Card mạng vật lý/ảo trên máy chủ Linux (kiểm tra bằng lệnh <code>ip a</code>).</li>
    <li><strong>IPMI</strong> <em>(Intelligent Platform Management Interface)</em>: Cổng quản trị phần cứng ngoài băng giúp cứu máy khi treo Emergency Mode.</li>
    <li><strong>CVE</strong> <em>(Common Vulnerabilities and Exposures)</em>: Mã định danh lỗ hổng bảo mật OS/Kernel khiến SysAdmin phải vá hệ thống định kỳ.</li>
  </ul>
</div>

- **`chronyc tracking`:** `Leap status : Normal` và `System time : 0.0004 seconds` → **Khỏe**. Nếu thấy `Leap status : Not synchronised` → **Lỗi NTP!**
- **`dmesg -T`:** Xuất hiện dòng `Out of memory: Killed process 18422 (ragent)` → **Máy chủ DB thiếu RAM**, Linux OOM Killer đã tự tay xử tử tiến trình Imperva Agent!
- **`df -h` vs `lsof +L1`:** `df -h` báo `/var` đầy 100%, nhưng `du -sh /var/*` cộng lại chỉ thấy 15GB/50GB → chạy ngay `sudo lsof +L1` để tìm tiến trình đang ôm file log 35GB đã bị xóa tên!

<div style="clear:both;"></div>

---

## 5. 6 "Cạm bẫy" Linux Thực tế & Cách Xử lý (Troubleshooting)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:26%;">Triệu chứng (Symptom)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:34%;">Nguyên nhân gốc rễ (Root Cause)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:35%;">Cách kiểm tra &amp; Khắc phục</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy file cài đặt Imperva Agent trong <code>/tmp</code> báo lỗi <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Permission denied</span> dù đã <code>chmod +x</code> và chạy bằng <code>sudo</code>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Theo chuẩn Hardening CIS của Ngân hàng, phân vùng <code>/tmp</code> bị mount với tùy chọn <strong><code>noexec</code></strong> (cấm thực thi mọi file bên trong <code>/tmp</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra bằng <code>mount | grep /tmp</code>. Khắc phục: chuyển bộ cài sang thư mục riêng được phép chạy (vd <code>/opt/install_imperva/</code>) và set biến <code>TMPDIR</code> nếu trình cài cần giải nén tạm.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cài Agent thất bại hoặc cài xong không bắt được Local IPC, log báo <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Unsupported Kernel</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">SysAdmin Ngân hàng vừa vá <code>yum update</code> nâng Kernel lên phiên bản mới hơn gói Agent/KSP hiện tại.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>uname -r</code> đối chiếu Compatibility Matrix; tải bản <strong>Kernel Support Pack (KSP)</strong> mới nhất từ Imperva Support Portal (hoặc mở Case yêu cầu hãng build KSP cho kernel đó).</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Vừa xóa file log 40GB trong <code>/var/log</code> nhưng <code>df -h</code> vẫn báo <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">100% Full</span>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Dùng lệnh <code>rm</code> xóa file khi tiến trình vẫn đang mở ghi vào file đó (<strong>deleted open file handle</strong>) → Linux chưa trả lại block đĩa.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>sudo lsof +L1</code> tìm PID đang giữ file và restart nhẹ dịch vụ đó. <strong>Mẹo:</strong> lần sau muốn làm rỗng file log đang chạy mà không cần restart, dùng <code>sudo truncate -s 0 &lt;file&gt;</code> thay vì <code>rm</code>!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đội Network đã mở Firewall tổng nhưng <code>nc -zv</code> tới cổng dịch vụ trên máy Linux vẫn báo <code>No route to host</code> / <code>Timeout</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quên kiểm tra <strong>OS Firewall cục bộ (<code>firewalld</code> / <code>iptables</code>)</strong> hoặc <strong>SELinux</strong> ngay trên máy Linux đích!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>sudo firewall-cmd --list-all</code> và <code>getenforce</code>. Mở đúng port cần thiết với <code>--permanent</code> rồi <code>firewall-cmd --reload</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Sau khi bảo trì NAS hoặc reboot máy chủ, Linux bị <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">treo ở Emergency Mode</span> không lên được OS!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khai báo mount NFS trong <code>/etc/fstab</code> nhưng <strong>thiếu tùy chọn <code>_netdev,nofail</code></strong> → lúc khởi động mạng chưa lên hoặc NAS tắt làm hệ thống chờ vô hạn.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Vào cổng IPMI Console sửa <code>/etc/fstab</code> thêm <code>_netdev,nofail,soft</code>; luôn kiểm tra bằng <code>sudo mount -a</code> trước khi kết thúc công việc.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Sau đợt bảo trì reboot máy chủ Oracle DB cuối tuần, Imperva MX báo <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">Agent Disconnected</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Dịch vụ Agent mới được <code>start</code> thủ công nhưng chưa <strong><code>enable</code></strong> trong <code>systemd</code> (hoặc script init bị lỗi quyền).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>systemctl is-enabled &lt;service&gt;</code>; bật bằng <code>systemctl enable --now &lt;service&gt;</code> và kiểm tra lại trong kịch bản UAT reboot!</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Tra cứu Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Lệnh / Thuật ngữ Linux</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Chức năng ngắn gọn dễ nhớ cho Kỹ sư Imperva SI</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>uname -r</code> &amp; <code>/etc/os-release</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Xem chính xác phiên bản Kernel và bản phân phối Linux để đối chiếu Imperva Agent Compatibility Matrix.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><code>chmod 600</code> / <code>chown</code> / <code>sudo -l</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Siết quyền file khóa bí mật, đổi chủ sở hữu file và kiểm tra danh sách lệnh được phép nâng quyền.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>systemctl</code> &amp; <code>journalctl</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Điều khiển dịch vụ (<code>status/restart/enable</code>) và đọc log dịch vụ <code>systemd</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><code>free -h</code> (cột <code>available</code>)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kiểm tra RAM thực sự còn dùng được (không nhầm lẫn với cột <code>free</code> vì Linux dùng RAM trống làm <code>buff/cache</code>).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>df -h</code> / <code>df -i</code> / <code>du -sh</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kiểm tra dung lượng phân vùng, kiểm tra cạn Inode, và truy tìm thư mục phình to nhất.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><code>iostat -xz 1</code> / <code>vmstat 1</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đo nghẽn Disk I/O (<code>%iowait</code>, <code>%util</code>, <code>await</code>) và tải tổng thể CPU/RAM/Swap theo từng giây.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>lsof +L1</code> &amp; <code>truncate -s 0</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tìm file đã xóa nhưng vẫn bị tiến trình giữ chiếm dung lượng đĩa; làm rỗng file log an toàn mà không cần <code>rm</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><code>chronyc tracking</code> / <code>sources</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kiểm tra đồng bộ thời gian NTP (phải thấy dấu <code>^*</code> và độ lệch tính bằng mili-giây).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>/etc/fstab</code> (<code>_netdev,nofail</code>)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cấu hình tự động gắn NFS/SMB NAS an toàn, tránh treo quá trình khởi động OS nếu NAS mất kết nối.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><code>OOM Killer</code> &amp; <code>dmesg -T</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cơ chế nhân Linux tự giết tiến trình khi cạn RAM; kiểm tra dấu vết bằng <code>dmesg -T</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>tar -czvf</code> &amp; <code>GetTechInfo</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Nén và thu thập gói thông tin kỹ thuật tiêu chuẩn để mở Case với đội Imperva Support.</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Cơ bản → Nâng cao)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>RSS</strong> <em>(Resident Set Size — <code>anon-rss</code>)</em>: Lượng RAM vật lý thực tế mà một tiến trình (vd <code>ragent</code>) đang chiếm dụng.</li>
    <li><strong>VM</strong> <em>(Virtual Memory — <code>total-vm</code>)</em>: Tổng không gian bộ nhớ ảo cấp cho tiến trình (luôn lớn hơn RAM thực dùng RSS).</li>
    <li><strong>OOM</strong> <em>(Out Of Memory)</em>: Cạn kiệt RAM hệ thống khiến Linux OOM Killer gửi <code>SIGKILL</code> giết tiến trình.</li>
    <li><strong>LVM</strong> <em>(Logical Volume Manager)</em>: Cơ chế quản lý phân vùng đĩa logic linh hoạt trên Linux (vd <code>/dev/mapper/vg-tmp</code>).</li>
    <li><strong>FD</strong> <em>(File Descriptor)</em>: Tay cầm tham chiếu tệp tin đang mở bởi một tiến trình (gây đầy đĩa ảo sau khi <code>rm</code>).</li>
    <li><strong>NFSv4 / NTP</strong> <em>(Network File System v4 / Network Time Protocol)</em>: Giao thức gắn ổ lưu trữ mạng NAS và đồng bộ đồng hồ chuẩn (<code>UDP 123</code>).</li>
  </ul>
</div>

1. **[Cơ bản — Kernel Compatibility]:** Trước khi lên lịch Change Request cài Imperva DB Agent lên 10 máy chủ Oracle chạy RHEL 8, bạn phải gửi yêu cầu cho đội SysAdmin chạy **2 lệnh Linux nào** để kiểm tra tính tương thích với **Imperva Agent Compatibility Matrix**, và điều gì xảy ra nếu bỏ qua bước này?
2. **[Cơ bản — Bẫy RAM `free -h`]:** Sau khi cài Imperva Agent xong 1 tiếng, đội DBA chụp màn hình `free -h` gửi vào nhóm chat dự án và la lớn: *"Cài Agent xong máy DB 128GB RAM của anh chỉ còn trống có 1.8GB ở cột `free`, sắp sập rồi, gỡ ngay!"* — Khi bạn nhìn sang thấy cột `buff/cache = 64Gi` và cột `available = 62Gi`, bạn sẽ giải thích lại cho đội DBA như thế nào?
3. **[Trung cấp — Lỗi `noexec` & Quyền file]:** Bạn chép file cài đặt `Imperva-Agent.bsx` vào `/tmp`, đã chạy `chmod +x /tmp/Imperva-Agent.bsx`, nhưng khi gõ `sudo /tmp/Imperva-Agent.bsx` hệ thống vẫn báo `Permission denied`. Nguyên nhân có khả năng cao nhất là gì và bạn xử lý thế nào?
4. **[Nâng cao — Sự cố đầy đĩa ảo]:** Phân vùng `/var` trên máy chủ Imperva Gateway báo đầy `100%` trên `df -h`. Một kỹ sư mới nhanh tay dùng lệnh `rm -f /var/log/gateway_debug.log` (file nặng 30GB) để giải phóng dung lượng, nhưng gõ lại `df -h` vẫn thấy `100%` y nguyên! Hãy giải thích **cơ chế bên trong Linux** gây ra hiện tượng này, lệnh kiểm tra chính xác và cách làm đúng để giải phóng dung lượng mà không mắc lỗi tương tự lần sau.
5. **[Nâng cao — Mount NFS `/etc/fstab`]:** Bạn cấu hình mount thư mục NAS NFSv4 (`10.20.80.50:/export/audit`) vào `/mnt/archive` trên máy chủ Linux trong `/etc/fstab`. Hãy nêu **2 tùy chọn mount bắt buộc phải có** để đảm bảo máy chủ không bao giờ bị treo màn hình đen khi reboot nếu NAS đang bảo trì, và lệnh kiểm tra cú pháp trước khi reboot.

### B. Bài tập Mini Thực chiến (Chẩn đoán sự cố qua Output thật)
Bạn SSH vào một máy chủ DB Production vừa báo mất kết nối Imperva Agent và chạy 3 lệnh thu được kết quả sau:
- **Lệnh 1 (`systemctl status imperva-ragent`):** `Active: failed (Result: signal) since Tue 02:14:03 +07`
- **Lệnh 2 (`dmesg -T | tail -n 3`):** `[Tue 02:14:03] Out of memory: Killed process 29104 (ragent) total-vm:1420MB, anon-rss:412MB`
- **Lệnh 3 (`chronyc sources`):** `^? 10.20.99.123  0  10  0  -  +0ns[ +0ns] +/- 0ns`

👉 Hãy đóng vai Kỹ sư Senior đọc 3 dòng output trên và viết báo cáo ngắn gồm:
1. **Nguyên nhân gốc rễ** làm Agent bị chết lúc `02:14:03` (liên quan gì đến lịch chạy Batch đêm 2 giờ sáng của DB?).
2. **Vấn đề ẩn thứ 2** bạn phát hiện được ở Lệnh 3 (`^?`) là gì và cần kiểm tra cổng/Firewall nào?
3. **3 bước hành động tiếp theo** bạn sẽ thực hiện (kèm câu lệnh Linux cụ thể).

<div style="clear:both;"></div>

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 4 (Database & Tấn công CSDL)

- [ ] Nắm rõ vai trò 6 thư mục cốt lõi (`/etc`, `/var/log`, `/opt`, `/tmp`, `/mnt`, `/proc`).
- [ ] Hiểu bản chất `rwx`, chọn đúng `600`/`644`/`755` (tuyệt đối không dùng `777`), và biết dùng `sudo -l`.
- [ ] Thành thạo `systemctl status/restart/enable` và `journalctl -u ... -f`.
- [ ] Đọc chuẩn `top` (`%us/%sy/%wa`, Load Average), không mắc bẫy `free` vs `available`, và xử lý được lỗi cạn Inode (`df -i`) hay file xóa còn giữ (`lsof +L1`).
- [ ] Biết kiểm tra Kernel (`uname -r`, `/etc/os-release`) trước khi cài Imperva Agent và tránh bẫy `/tmp` `noexec`.
- [ ] Kiểm tra được NTP (`chronyc tracking/sources`), cấu hình an toàn NFS trong `/etc/fstab` (`_netdev,nofail`), và đóng gói log gửi Imperva Support (`tar -czvf`, `GetTechInfo`).

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

> **Hướng dẫn học chủ động:** Hãy tự viết ra các câu lệnh Linux và báo cáo sự cố trước khi mở từng mục đáp án. Trong các buổi phỏng vấn kỹ sư SI hoặc trực chiến Data Center, 100% các câu hỏi dưới đây đều là tình huống thật lặp lại liên tục.

### A. Đáp án 5 Câu hỏi Tình huống

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — 2 Lệnh kiểm tra Kernel Compatibility &amp; Hậu quả nếu bỏ qua)</strong></summary>

- **Đáp án chốt:** Phải yêu cầu SysAdmin chạy **2 lệnh bắt buộc** trên toàn bộ 10 máy chủ Oracle RHEL 8:
  1. `uname -r` (lấy chính xác phiên bản Kernel &amp; bản vá minor).
  2. `cat /etc/os-release` (lấy chính xác bản phân phối &amp; OS Minor version, vd `RHEL 8.9`). *(Nên chạy kèm `uname -m` để chắc chắn kiến trúc `x86_64`).*

- **Giải thích bản chất kỹ thuật:** Imperva DB Agent hoạt động bằng cách nạp **Kernel Module** (và thư viện hook) trực tiếp vào nhân hệ điều hành Linux để đọc lưu lượng mạng đã giải mã TLS và kết nối cục bộ Local IPC. Vì cấu trúc nội bộ của nhân Linux thay đổi giữa từng bản vá minor (`4.18.0-513.24.1.el8_9` khác với `4.18.0-477.10.1.el8_8`), mỗi phiên bản bộ cài Agent + **Kernel Support Pack (KSP)** chỉ được hãng biên dịch và kiểm chứng cho một danh sách Kernel chính xác trong **Imperva Agent Compatibility Matrix**.
  - **Điều gì xảy ra nếu bỏ qua bước này?**
    1. Trình cài đặt báo lỗi **`Unsupported Kernel`** ngay trong khung giờ bảo trì 2h sáng → **hủy CR**, trễ tiến độ 1–2 tuần chờ xin lại CR.
    2. Agent cài được nhưng **không nạp được Kernel Module** → mất hoàn toàn khả năng bắt Local IPC / TLS (tạo điểm mù kiểm toán).
    3. Rủi ro nghiêm trọng nhất: ép chạy không tương thích nhân có thể gây bất ổn hệ thống hoặc **Kernel Panic (treo cứng máy chủ Core DB)**.

![Sơ đồ luồng gói tin và bản đồ gỡ lỗi 5 tầng trên máy chủ Linux DB và Gateway](./assets/bai03-ans-linux-request-debug-flow.svg)

- **Lệnh thu thập mẫu gửi cho đội SysAdmin (chạy 1 dòng cho cả 10 máy):**
  ```bash
  echo "=== $(hostname) ===" && uname -r && uname -m && grep -E "^(NAME|VERSION)=" /etc/os-release
  ```

- **Bẫy hay nhầm:** Nhiều kỹ sư chỉ hỏi miệng SysAdmin *"Máy anh chạy RHEL 8 đúng không?"* mà không lấy chính xác chuỗi `uname -r` — trong khi chỉ lệch 1 bản vá Kernel nhỏ sau đợt `yum update` tháng trước cũng đủ làm Agent báo `Unsupported Kernel`!

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — Giải thích bẫy RAM <code>free</code> vs <code>available</code> cho DBA)</strong></summary>

- **Đáp án chốt:** Máy chủ DB 128GB RAM **KHÔNG HỀ bị thiếu RAM hay sắp sập** — ngược lại, hệ thống vẫn đang còn trống tới **62 GB RAM (`~48%`)** ở cột **`available`** sẵn sàng cấp cho Oracle bất kỳ lúc nào!

- **Giải thích bản chất kỹ thuật:** Hệ điều hành Linux tuân theo triết lý *"RAM để không là RAM lãng phí"*. Phần RAM chưa bị ứng dụng chiếm dụng sẽ được nhân Linux tự động mượn làm **Page Cache / Disk Buffers (`buff/cache = 64Gi`)** nhằm tăng tốc độ đọc/ghi dữ liệu đĩa cứng lên hàng chục lần.
  - Cột **`free = 1.8Gi`** chỉ phản ánh phần RAM "hoàn toàn chưa từng chạm tới" (gần như lúc nào cũng nhỏ trên máy Linux chạy lâu ngày).
  - Ngay khi Oracle DB hoặc ứng dụng yêu cầu thêm bộ nhớ, Linux sẽ **lập tức thu hồi `buff/cache` trả lại trong tích tắc**.
  - **Cột duy nhất phản ánh lượng RAM thực tế còn khả dụng là `available` (`62Gi`)** — chỉ khi `available` tụt xuống dưới ~10% và **Swap bị tiêu thụ mạnh** mới là dấu hiệu thiếu RAM thật sự.

![Bản đồ 5 tầng gỡ lỗi Linux minh họa Tầng 5 kiểm tra RAM available với free -h](./assets/bai03-ans-linux-request-debug-flow.svg)

- **Cách chứng minh thuyết phục 100% gửi lại nhóm chat dự án (kèm lệnh kiểm tra riêng Agent):**
  ```bash
  # 1. Xác nhận Swap chưa bị dùng và available còn 62Gi (~48%)
  free -h

  # 2. Đo chính xác lượng RAM (RSS) & CPU mà riêng tiến trình Imperva Agent đang dùng
  ps -C ragent -o pid,comm,%cpu,%mem,rss,vsz --sort=-rss
  ```
  *(Giải thích nhẹ nhàng kèm số liệu: `ragent` thường chỉ dùng ~300–500 MB tức `< 0.5%` tổng 128GB RAM, hoàn toàn nằm trong chuẩn an toàn).*

- **Bẫy hay nhầm:** Phản ứng phòng thủ hoặc vội vàng gỡ Agent theo lời DBA mà không biết đọc cột `available` và `ps` để đưa ra bằng chứng định lượng — khiến cả nhóm dự án hoang mang và chậm tiến độ oan.

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — Lỗi <code>Permission denied</code> trong <code>/tmp</code> do cờ <code>noexec</code>)</strong></summary>

- **Đáp án chốt:** Nguyên nhân có khả năng cao nhất là phân vùng **`/tmp` đang bị mount với cờ bảo mật `noexec`** theo chuẩn **CIS Hardening** của Ngân hàng (cấm thực thi mọi file nằm trong `/tmp` bất kể quyền `+x` hay `sudo`/`root`). Cách xử lý chuẩn là **di chuyển bộ cài sang thư mục được phép thực thi** (vd `/opt/imperva_install/`) và thiết lập biến **`TMPDIR`** trước khi chạy — **TUYỆT ĐỐI không remount bỏ `noexec` của `/tmp`**!

- **Giải thích bản chất kỹ thuật:** Chuẩn bảo mật CIS Linux yêu cầu gắn các cờ `noexec,nosuid,nodev` lên `/tmp` để ngăn chặn kẻ tấn công tải mã độc vào thư mục tạm ai cũng ghi được rồi kích hoạt chạy. Khi cờ `noexec` có hiệu lực ở tầng filesystem mount, nhân Linux sẽ từ chối syscall `execve()` với lỗi `Permission denied` cho **mọi tiến trình kể cả `root`**. Ngoài ra, các file tự giải nén dạng `.bsx` thường bung script con vào thư mục tạm mặc định `/tmp`, nên nếu chỉ di chuyển file `.bsx` mà quên đổi biến môi trường `TMPDIR`, quá trình cài vẫn có thể báo lỗi ở bước giải nén con!

- **Bộ lệnh kiểm tra &amp; xử lý an toàn chuẩn CIS:**
  ```bash
  # 1. Xác minh phân vùng /tmp có cờ noexec hay không
  mount | grep " /tmp "
  # Output thường thấy: /dev/mapper/vg-tmp on /tmp type xfs (rw,nosuid,nodev,noexec,relatime)

  # 2. Tạo thư mục cài đặt tạm trên phân vùng cho phép thực thi (/opt) và đổi TMPDIR
  sudo mkdir -p /opt/imperva_install/tmp
  sudo mv /tmp/Imperva-Agent.bsx /opt/imperva_install/
  sudo chmod 750 /opt/imperva_install/Imperva-Agent.bsx
  export TMPDIR=/opt/imperva_install/tmp

  # 3. Chạy bộ cài đặt (giữ nguyên biến môi trường TMPDIR khi dùng sudo -E)
  sudo -E /opt/imperva_install/Imperva-Agent.bsx

  # 4. Dọn sạch thư mục cài đặt sau khi hoàn tất
  sudo rm -rf /opt/imperva_install
  ```

- **Bẫy hay nhầm:** Kỹ sư mới hay tìm trên mạng rồi gõ `mount -o remount,exec /tmp` trên máy chủ DB Production — việc hạ cấp Hardening trên máy Core Banking không có CR có thể kích hoạt cảnh báo FIM/SIEM và bị đội ATTT lập biên bản vi phạm!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — Sự cố đầy đĩa ảo 100% sau khi <code>rm</code> file log 30GB)</strong></summary>

- **Đáp án chốt:** Hiện tượng `df -h` vẫn báo `100%` sau khi `rm -f` file log 30GB xảy ra do cơ chế **Deleted Open File Handle** (tiến trình Gateway vẫn đang mở giữ File Descriptor trỏ tới Inode của file đã xóa tên). Kiểm tra bằng **`sudo lsof +L1`**, giải phóng bằng cách **restart dịch vụ đang giữ file** (hoặc `truncate` qua `/proc/<PID>/fd/<FD>`), và lần sau phải dùng **`sudo truncate -s 0 <file>`** thay cho `rm`.

- **Giải thích bản chất kỹ thuật:** Trên filesystem Linux (ext4/XFS), một tệp tin được tách làm 2 thực thể: **tên file (link trong thư mục)** và **Inode + các data block trên ổ cứng**. Lệnh `rm` chỉ gỡ bỏ tên file (giảm *hard link count* về `0`) chứ **không giải phóng block đĩa chừng nào vẫn còn ít nhất 1 tiến trình đang giữ File Descriptor (FD) mở tới Inode đó**. Vì vậy `ls` và `du -sh` không còn thấy file 30GB đó nữa, nhưng bảng cấp phát block của filesystem (`df -h`) vẫn tính 30GB đang bị chiếm cho tới khi tiến trình kia đóng FD!

![Bản đồ 5 tầng gỡ lỗi Linux minh họa Tầng 5 xử lý đầy đĩa ảo với df -h, lsof +L1 và truncate](./assets/bai03-ans-linux-request-debug-flow.svg)

- **Bộ lệnh xử lý sự cố ngay lập tức &amp; cách làm chuẩn lần sau:**
  ```bash
  # 1. Tìm chính xác PID và tiến trình đang ôm file 30GB đã bị xóa tên (deleted)
  sudo lsof +L1 | grep -i gateway_debug.log
  # Output ví dụ: gw_proc  14285  imperva  7w  REG  253,2  32212254720  0  /var/log/gateway_debug.log (deleted)

  # 2a. Cách sạch nhất (nếu được phép restart nhẹ dịch vụ):
  sudo systemctl restart <gateway_service>

  # 2b. Cách khẩn cấp KHÔNG cần restart dịch vụ (cắt thẳng FD số 7 của PID 14285 về 0 byte):
  sudo truncate -s 0 /proc/14285/fd/7

  # 3. Xác nhận dung lượng đã được trả về
  df -h /var

  # 4. CÁCH LÀM ĐÚNG CHO LẦN SAU (làm rỗng file log đang ghi mà KHÔNG dùng rm):
  sudo truncate -s 0 /var/log/gateway_debug.log
  ```

- **Bẫy hay nhầm:** Nhiều kỹ sư thấy `rm` xong vẫn đầy 100% liền hoảng loạn tiếp tục đi `rm` thêm các file log khác hoặc tự ý reboot cả máy chủ Gateway, trong khi chỉ cần `lsof +L1` và `truncate` là giải quyết sạch trong 10 giây.

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Nâng cao — Mount NFSv4 an toàn trong <code>/etc/fstab</code>)</strong></summary>

- **Đáp án chốt:** **2 tùy chọn mount bắt buộc phải có** trong `/etc/fstab` là **`_netdev`** và **`nofail`** (khuyến nghị thêm `soft,timeo=30`), và **lệnh kiểm tra cú pháp bắt buộc** trước khi dám reboot là **`sudo mount -a`** (kèm `sudo findmnt --verify`).

- **Giải thích bản chất kỹ thuật:**
  - **`_netdev` (Network Device):** Chỉ dẫn `systemd` chờ cho hệ thống mạng khởi động xong hoàn toàn (`network-online.target`) rồi mới tiến hành mount NFS — nếu thiếu, Linux sẽ thử mount trước khi card mạng có IP và báo lỗi ngay lúc khởi động.
  - **`nofail`:** Ra lệnh cho quá trình boot tiếp tục khởi động hệ điều hành bình thường ngay cả khi NAS đang tắt bảo trì hoặc mất kết nối mạng — **nếu thiếu `nofail`, Linux sẽ dừng boot và rơi vào Emergency Mode (màn hình đen đòi nhập mật khẩu root qua IPMI Console)**!
  - **`soft,timeo=30` (khuyến nghị bổ sung):** Nếu NAS chết đột ngột khi máy đang chạy, các tiến trình ghi/đọc vào `/mnt/archive` sẽ báo lỗi sau timeout (3 giây) thay vì treo cứng vĩnh viễn ở trạng thái `D` (*uninterruptible sleep*) như chế độ `hard` mặc định.

- **Dòng `/etc/fstab` chuẩn &amp; lệnh kiểm tra an toàn:**
  ```bash
  # Nội dung khai báo chuẩn trong /etc/fstab:
  10.20.80.50:/export/audit  /mnt/archive  nfs4  defaults,_netdev,nofail,soft,timeo=30  0  0

  # Kiểm tra cú pháp /etc/fstab và test mount ngay (nếu không in ra lỗi là OK):
  sudo findmnt --verify
  sudo mount -a
  df -Th /mnt/archive
  ```

- **Bẫy hay nhầm:** Sửa xong `/etc/fstab` thấy thư mục lúc đó đang mount sẵn nên chủ quan không chạy `sudo mount -a` (hoặc gõ sai chính tả tùy chọn thành `no_fail`) — đến 3 tháng sau ngân hàng bảo trì reboot máy chủ mới phát hiện treo màn hình đen!

</details>

### B. Đáp án Bài tập Mini Thực chiến (Chẩn đoán sự cố qua Output thật)

<details>
<summary><strong>Xem đáp án Bài tập Mini — Báo cáo Chẩn đoán Sự cố Agent Production (3 phần chuẩn Senior)</strong></summary>

- **Đáp án chốt:** Sự cố gồm **2 vấn đề độc lập** phát hiện cùng lúc qua 3 dòng output:
  1. **Sự cố chính (Agent chết lúc `02:14:03`):** **Không phải lỗi phần mềm Agent** — tiến trình `ragent` (chỉ dùng `412MB` RAM) bị **Linux OOM Killer** xử tử (`SIGKILL`) do máy chủ DB **cạn kiệt RAM hệ thống vào đúng khung giờ chạy Batch đêm 2h sáng**.
  2. **Vấn đề ẩn thứ 2 (Lệnh 3 — `^?`):** Máy chủ DB đang **mất hoàn toàn kết nối đồng bộ thời gian NTP** tới `10.20.99.123` (`Reach = 0`) → cần kiểm tra ngay **Firewall mạng &amp; `firewalld` cục bộ cổng `UDP 123`**.
  3. **3 bước hành động:** (1) Khôi phục `imperva-ragent` &amp; kiểm tra RAM/Swap hiện tại → (2) Điều tra tiến trình ngốn RAM lúc 2h sáng cùng DBA/SysAdmin để chống tái diễn → (3) Mở thông `UDP 123` khôi phục đồng bộ NTP về trạng thái `^*`.

- **Giải thích bản chất kỹ thuật (Phân tích từng dòng log như Kỹ sư Senior):**
  - **Đọc Lệnh 1 + Lệnh 2:** Dòng `Active: failed (Result: signal)` khớp chính xác từng giây (`02:14:03`) với dòng `Out of memory: Killed process 29104 (ragent) total-vm:1420MB, anon-rss:412MB` trong `dmesg -T`. Lưu ý con số **`anon-rss: 412MB`** cho thấy Imperva Agent đang dùng mức RAM rất bình thường (không hề rò rỉ bộ nhớ). Tuy nhiên, lúc ~2h sáng thường là giờ chạy các **Batch Job EOD / Backup RMAN / ETL tổng hợp báo cáo** của DB khiến bộ nhớ vật lý + Swap chạm đáy. Khi hệ điều hành sắp treo, **Linux OOM Killer** quét điểm `oom_score` và ưu tiên giữ sống tiến trình lõi DB, đồng thời gửi tín hiệu `SIGKILL` giết tiến trình ngoài như `ragent` để giải phóng RAM!
  - **Đọc Lệnh 3 (`^? 10.20.99.123  0  10  0`):** Dấu **`^?`** (thay vì `^*`) kèm `Stratum = 0` và `Reach = 0` xác nhận máy DB **không nhận được bất kỳ gói phản hồi NTP nào** từ `10.20.99.123`. Nếu bỏ qua lỗi ẩn này, đồng hồ máy DB sẽ trôi lệch dần so với MX và SIEM → làm sai lệch mốc thời gian điều tra sự cố (Correlation), vi phạm **PCI-DSS Req 10.6** và dễ gây lỗi xác thực Kerberos/TLS.

![Sơ đồ chuỗi nhân quả sự cố Linux OOM Killer giết Imperva Agent lúc 02:14:03, lỗi ẩn NTP UDP 123 và 3 bước xử lý](./assets/bai03-ans-mini-oom-ntp-incident-flow.svg)

- **Bảng tóm tắt Báo cáo Sự cố (Incident Summary) &amp; 3 Bước Hành động Kèm Lệnh:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:20%;">Hạng mục</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:34%;">Bằng chứng từ Output</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:46%;">Kết luận &amp; Tác động</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. Root Cause (P1/P2)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>Result: signal</code> + <code>Out of memory: Killed process 29104 (ragent) anon-rss:412MB</code> lúc <code>02:14:03</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Linux OOM Killer</strong> giết Agent do máy DB cạn RAM lúc chạy Batch đêm 2h sáng (không phải lỗi Agent rò RAM)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. Lỗi ẩn (NTP)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>^? 10.20.99.123 ... Reach=0</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mất đồng bộ NTP → kiểm tra Firewall mạng &amp; <code>firewalld</code> cổng <strong><code>UDP 123</code></strong> tới <code>10.20.99.123</code></td>
    </tr>
  </tbody>
</table>

- **3 bước hành động tiếp theo (lệnh Linux cụ thể):**
  ```bash
  # BƯỚC 1: Kiểm tra RAM/Swap hiện tại, khởi động lại Agent & xác nhận auto-start
  free -h && swapon --show
  sudo systemctl restart imperva-ragent
  sudo systemctl status imperva-ragent && sudo systemctl is-enabled imperva-ragent
  # -> Đối chiếu trên giao diện MX xác nhận Agent chuyển sang trạng thái Connected.

  # BƯỚC 2: Truy vết tiến trình ngốn RAM lúc 02:00-02:15 để báo DBA/SysAdmin phòng tái diễn
  dmesg -T | grep -Ei -B 10 -A 5 "Out of memory|Killed process"
  sar -r -f /var/log/sa/sa$(date +%d) | grep -E "01:5|02:0|02:1|02:2"
  # -> Phối hợp DBA kiểm tra giới hạn SGA/PGA, lịch Batch đêm 2h sáng, cân nhắc tăng RAM/Swap.

  # BƯỚC 3: Kiểm tra & khắc phục đồng bộ thời gian NTP (UDP 123)
  sudo chronyc tracking
  nc -zuv -w 3 10.20.99.123 123
  sudo firewall-cmd --list-all
  # -> Nếu bị chặn Firewall, gửi ticket đội Network mở UDP 123 (DB -> 10.20.99.123).
  # -> Sau khi thông mạng: sudo chronyc makestep && chronyc sources -v (xác nhận đã ra dấu ^*).
  ```

- **Bẫy hay nhầm:** Kỹ sư mới chỉ thấy `imperva-ragent` bị `failed` liền gõ `systemctl restart` cho chạy lại rồi đóng ticket mà không đọc `dmesg -T` và `chronyc sources` — kết quả là **đúng 2h sáng đêm hôm sau OOM Killer lại giết Agent tiếp**, còn đồng hồ DB thì trôi lệch gây lỗi kiểm toán!

</details>
