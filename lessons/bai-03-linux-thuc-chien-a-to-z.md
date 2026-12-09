# BÀI 3 (A–Z DEEP DIVE): Linux Thực chiến (RHEL / Rocky / CentOS) cho Kỹ sư Triển khai Imperva SI

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 1: Nền tảng Hạ tầng
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Dự án Ngân hàng (Imperva DAM `v14.19` / DSF)
- **Tài liệu liên quan trong máy:** [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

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

Khi gõ `ls -la`, bạn sẽ thấy chuỗi 10 ký tự bên trái, ví dụ: `-rwxr-x--- 1 imperva secops 4096 Dec 08 10:00 agent_ctl.sh`

- Ký tự đầu tiên: `-` (file thường), `d` (thư mục), `l` (symlink).
- 9 ký tự tiếp theo chia thành **3 cụm quyền** cho **Owner (Chủ sở hữu)** — **Group (Nhóm)** — **Others (Người khác)**:
  - `r` (Read = **4**): đọc file / liệt kê thư mục.
  - `w` (Write = **2**): sửa file / tạo-xóa file trong thư mục.
  - `x` (Execute = **1**): chạy file thực thi (script/binary) / được phép `cd` vào thư mục.

**Bảng mã quyền bát phân (Octal) chuẩn Bảo mật Ngân hàng:**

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
3. **Ổ cứng & Cái bẫy Inode (`df -h`, `df -i`, `du -sh`):**
   - `df -h`: Xem % dung lượng từng phân vùng (`/`, `/var`, `/opt`, `/tmp`). Nếu phân vùng `/` hoặc `/var` đạt **100%**, MX sẽ treo Web UI và DB có thể dừng ghi transaction!
   - `df -i`: Xem % **Inode** (số lượng file tối đa). Có những lỗi cực dị: `df -h` mới đầy 40% nhưng hệ thống vẫn báo `No space left on device` vì có thư mục rác đẻ ra hàng triệu file 0 byte làm **cạn 100% Inode**!
   - `du -sh /var/log/* | sort -hr | head -n 10`: Truy tìm chính xác 10 thư mục/file đang chiếm dung lượng lớn nhất để xử lý.
4. **Disk I/O & Tiến trình (`iostat -xz 1`, `vmstat 1`, `ps aux`, `lsof`):**
   - `iostat -xz 1 5`: Xem cột `%util` (độ bận ổ đĩa, gần 100% là bão hòa) và `await` (độ trễ đọc/ghi tính bằng ms).
   - `lsof +L1`: **Tuyệt chiêu Senior!** Tìm các file đã bị `rm` xóa tên nhưng vẫn đang có tiến trình giữ mở (deleted open files) → giải thích tại sao bạn vừa xóa file log 50GB mà `df -h` vẫn báo đầy 100% (chỉ khi `restart` hoặc `truncate` file thì dung lượng mới được giải phóng!).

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

- **Chuyện thật ở Ngân hàng:** Nếu máy chủ DB chạy RHEL 8.9 với kernel `4.18.0-513.24.1.el8_9` nhưng bạn đem bộ cài Agent cũ chưa có bản hỗ trợ kernel này → quá trình cài sẽ báo `Unsupported Kernel` (hoặc cài vào nhưng Agent không hook được traffic, thậm chí không dám cho chạy ở chế độ Kernel mode).
- **Quy tắc bất di bất dịch:** Thu thập `uname -r` từ bước Site Survey → Tra trên cổng **Imperva Documentation / Supported Platforms** → Tải đúng gói Agent + **Kernel Support Pack (KSP)** tương ứng trước khi lên lịch CR!

---

### 2.6. Đồng bộ Thời gian (`chrony` / `timedatectl`) & Mount Lưu trữ Mạng (`NFS` / `CIFS`)

#### A. Tại sao lệch 5 phút đồng hồ là "thảm họa" trong DB Security?
1. **Lệch Correlation trên SIEM:** Firewall báo tấn công lúc `14:00:00`, Imperva báo lúc `14:06:12` → SOC không ghép được chuỗi tấn công, bằng chứng điều tra bị tòa án/kiểm toán bác bỏ.
2. **Chết đăng nhập AD / Kerberos & TLS:** Kerberos mặc định từ chối xác thực nếu đồng hồ giữa MX và Active Directory lệch quá **5 phút**! Chứng chỉ TLS cũng báo lỗi `Not Yet Valid` nếu giờ máy chủ bị lùi.

Kiểm tra nhanh trong 5 giây bằng `timedatectl` và `chronyc`:
- Trong `chronyc sources -v`, phải thấy ký hiệu **`^*`** trước IP NTP Server nội bộ Ngân hàng (dấu `*` nghĩa là đang đồng bộ thành công; dấu `^?` nghĩa là không liên lạc được NTP — hãy kiểm tra ngay Firewall cổng `UDP 123`!).
- Trong `chronyc tracking`, xem dòng `System time`: độ lệch lý tưởng phải tính bằng **mili-giây (`0.000xxx seconds`)**.

#### B. Mount NFS / CIFS (SMB) lên NAS cho Audit Archiving
Imperva MX lưu Audit Log trên ổ đĩa nội bộ khoảng 30–90 ngày, còn yêu cầu NHNN/PCI-DSS đòi lưu **1–5 năm** → bắt buộc mount ổ **NAS** qua **NFS (`TCP 2049`)** hoặc **SMB/CIFS (`TCP 445`)**:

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
- **`chronyc tracking`:** `Leap status : Normal` và `System time : 0.0004 seconds` → **Khỏe**. Nếu thấy `Leap status : Not synchronised` → **Lỗi NTP!**
- **`dmesg -T`:** Xuất hiện dòng `Out of memory: Killed process 18422 (ragent)` → **Máy chủ DB thiếu RAM**, Linux OOM Killer đã tự tay xử tử tiến trình Imperva Agent!
- **`df -h` vs `lsof +L1`:** `df -h` báo `/var` đầy 100%, nhưng `du -sh /var/*` cộng lại chỉ thấy 15GB/50GB → chạy ngay `sudo lsof +L1` để tìm tiến trình đang ôm file log 35GB đã bị xóa tên!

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

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 4 (Database & Tấn công CSDL)

- [ ] Nắm rõ vai trò 6 thư mục cốt lõi (`/etc`, `/var/log`, `/opt`, `/tmp`, `/mnt`, `/proc`).
- [ ] Hiểu bản chất `rwx`, chọn đúng `600`/`644`/`755` (tuyệt đối không dùng `777`), và biết dùng `sudo -l`.
- [ ] Thành thạo `systemctl status/restart/enable` và `journalctl -u ... -f`.
- [ ] Đọc chuẩn `top` (`%us/%sy/%wa`, Load Average), không mắc bẫy `free` vs `available`, và xử lý được lỗi cạn Inode (`df -i`) hay file xóa còn giữ (`lsof +L1`).
- [ ] Biết kiểm tra Kernel (`uname -r`, `/etc/os-release`) trước khi cài Imperva Agent và tránh bẫy `/tmp` `noexec`.
- [ ] Kiểm tra được NTP (`chronyc tracking/sources`), cấu hình an toàn NFS trong `/etc/fstab` (`_netdev,nofail`), và đóng gói log gửi Imperva Support (`tar -czvf`, `GetTechInfo`).
