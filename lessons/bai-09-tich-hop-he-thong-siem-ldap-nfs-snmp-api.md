# BÀI 9 (A–Z DEEP DIVE): Tích hợp Hệ thống Doanh nghiệp — SIEM (CEF/LEEF), AD/LDAP, NAS/NFS, SNMP/SMTP & MX REST API

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 3: Tích hợp Hệ thống & Vận hành Chuyên sâu
- **Mức độ:** Từ số 0 → Senior Integration Engineer (Dự án Tích hợp Doanh nghiệp / Ngân hàng)
- **Tài liệu gốc đối chiếu:** [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [bai-02-networking-a-to-z.md](file:///d:/Engify/docs/security_db/lessons/bai-02-networking-a-to-z.md) | Imperva MX `v14.19` Administration & REST API Guide

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

Trong môi trường Ngân hàng, **Imperva DAM không bao giờ đứng một mình như một ốc đảo**. Đội SOC không ngồi mở 10 màn hình khác nhau để canh cảnh báo — họ nhìn tập trung trên **SIEM (Splunk / QRadar / ArcSight / Elastic)**. Đội Vận hành Hạ tầng không vào MX mỗi sáng để xem ổ cứng còn trống bao nhiêu — họ nhìn trên **Zabbix / PRTG**. Đội Kiểm toán yêu cầu lưu log **3 đến 5 năm** (đĩa nội bộ của MX chỉ lưu được vài tháng) và yêu cầu phân quyền quản trị chuẩn **Active Directory (SoD)**.

Vì vậy, chữ **"Integration Engineer"** trong chức danh *DB Security Implementation & Integration Engineer* được đo trực tiếp qua **5 mạch tích hợp cốt lõi** của bài học này. Làm sai chỉ 1 trong 5 mạch đó sẽ dẫn đến sự cố thực tế ngay lập tức:
- Cấu hình đẩy thẳng toàn bộ Audit thô sang SIEM → **vỡ tung license EPS của SIEM** trong 1 buổi sáng, bị SOC khóa cổng Syslog ngay lập tức!
- Cắm LDAP cổng `389` không mã hóa hoặc quên tạo tài khoản *Break-glass Local Admin* → bị đánh trượt kiểm tra bảo mật hoặc **tự khóa mình ở ngoài MX** khi AD bảo trì!
- Không cấu hình **NAS Archiving & Purging** → 6 tháng sau ổ đĩa MX đầy cứng, hệ thống ngừng ghi Audit!

**Học xong bài này, bạn sẽ làm chủ trọn vẹn từ A–Z:**
1. Tích hợp **SIEM** (Syslog UDP/TCP/TLS, giải phẫu từng trường định dạng **CEF** & **LEEF**, Action Sets và kỹ thuật kiểm soát **EPS**).
2. Tích hợp **Active Directory / LDAP / LDAPS** (`Base DN`, `Bind DN`, `OU`, Port `389/636`, ánh xạ AD Group → MX Role theo chuẩn Separation of Duties).
3. Tích hợp **Storage (NAS / SAN / NFS / SMB)** và thiết kế chiến lược **Online vs Offline Storage, Retention 1–5 năm, Archiving & Purging**.
4. Tích hợp **Monitoring (SNMP v2c/v3 trên Zabbix/PRTG)** và **Email (SMTP / STARTTLS)** giám sát sức khỏe 24/7.
5. Tự động hóa vận hành bằng **Imperva MX REST API (`HTTPS 8083`)** với `curl` và `Python` thực tế.

---

## 2. Giải phẫu Kiến thức Tích hợp từ A–Z (Deep Dive)

![Trung tâm Tích hợp Hệ thống Doanh nghiệp giữa Imperva MX/Gateways và 6 hệ thống vệ tinh](./assets/bai09-enterprise-integration-hub.svg)

### 2.1. Tích hợp SIEM (Splunk, IBM QRadar, ArcSight, Elastic/Wazuh)

#### A. Chọn Giao thức Truyền tải Syslog: UDP `514` vs TCP `514` vs TLS `6514`

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:20%;">Giao thức / Port</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Độ tin cậy &amp; Bảo mật</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Giới hạn / Lưu ý kỹ thuật</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Khi nào dùng ở Ngân hàng?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Syslog UDP 514</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Không xác nhận (<em>fire-and-forget</em>), gửi bản rõ (plaintext). Dễ mất gói khi mạng nghẽn.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Cắt cụt bản tin dài (&gt; 1024–2048 bytes) → <strong>bị cụt câu SQL dài</strong>!</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Chỉ dùng cho Lab/POC hoặc hệ thống cũ bắt buộc; <strong>tránh dùng cho PCI-DSS PROD</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Syslog TCP 514</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đảm bảo truyền đủ gói (TCP ACK/retransmit), nhưng dữ liệu vẫn dạng bản rõ.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Hỗ trợ bản tin SQL dài; nếu SIEM bảo trì cần buffer tạm trên MX/GW.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Phổ biến trong mạng Security Zone nội bộ tách biệt hoàn toàn khi SIEM chưa bật TLS.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Syslog TLS 6514</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Tin cậy tuyệt đối + Mã hóa TLS toàn trình</strong> (chống nghe lén câu SQL nhạy cảm trên dây mạng).</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Bắt buộc trao đổi/import chứng chỉ CA của SIEM Collector lên Imperva MX.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Chuẩn khuyến nghị số 1</strong> cho các Ngân hàng tuân thủ PCI-DSS &amp; ISO 27001!</td>
    </tr>
  </tbody>
</table>

#### B. Giải phẫu Định dạng Log **CEF** vs **LEEF** (Từng trường một!)
Nếu gửi log dạng văn bản tự do, SIEM sẽ không biết đâu là IP tấn công, đâu là tên DB User để vẽ Dashboard hay viết rule tương quan. Vì vậy Imperva sử dụng 2 chuẩn công nghiệp có cấu trúc:
- **CEF (Common Event Format — chuẩn ArcSight, phổ biến nhất cho Splunk, ArcSight, Elastic, Wazuh, Microsoft Sentinel):** Gồm **7 trường Header** ngăn cách bởi dấu ống đứng `|` theo sau là chuỗi các cặp **Extensions (`key=value`)**.
- **LEEF (Log Event Extended Format — chuẩn riêng của IBM QRadar):** Gồm **5 trường Header** ngăn cách bởi dấu `|` theo sau là các cặp `key=value` ngăn cách bởi ký tự Tab (`\t`) (ví dụ: `LEEF:1.0|Imperva|SecureSphere|14.19|DB_Alert|src=10.10.20.70\tdst=10.10.50.10\tusrName=app_t24...`).

**Giải phẫu 1 bản ghi CEF mẫu thật đẩy từ Imperva MX sang SIEM:**

```text
Dec 08 14:22:18 mx-prod-01 CEF:0|Imperva Inc.|SecureSphere|14.19.0.10|SEC-01-SVC-ACC-ABUSE|Service Account Used from Unauthorized Tool|9|act=Block cat=Alert src=10.99.12.45 spt=54812 dst=10.10.50.10 dpt=1521 proto=TCP suser=nguyen.van.a duser=app_t24 sourceServiceName=TOAD.exe destinationServiceName=SVC-ORA-T24-RAC cs1Label=Query cs1=SELECT card_no, cccd FROM cust.card_holder_pan cs2Label=DatabaseName cs2=COREDB cn1Label=AffectedRows cn1=45200
```

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Thành phần / Trường CEF</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:34%;">Giá trị trong bản ghi mẫu</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:42%;">Ý nghĩa kỹ thuật cho SOC Parser</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Syslog Prefix</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>Dec 08 14:22:18 mx-prod-01</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thời gian (phải khớp NTP!) và Hostname thiết bị gửi log (MX).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>CEF Header (7 trường)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>CEF:0|Imperva Inc.|SecureSphere|14.19.0.10|SEC-01...|Service Account...|9|</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>Version</code> | <code>Vendor</code> | <code>Product</code> | <code>ProductVersion</code> | <code>SignatureID (Policy)</code> | <code>Name</code> | <code>Severity (0–10, 9=Critical)</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>act</code> &amp; <code>cat</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>act=Block cat=Alert</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hành động Imperva đã thực hiện (<code>Alert / Block / None</code>) và phân loại sự kiện.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><code>src</code>, <code>spt</code>, <code>dst</code>, <code>dpt</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>src=10.99.12.45 spt=54812 dst=10.10.50.10 dpt=1521</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">IP/Port máy trạm vi phạm (<code>10.99.12.45</code>) tấn công vào Oracle DB (<code>10.10.50.10:1521</code>).</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>suser</code> vs <code>duser</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>suser=nguyen.van.a</code> | <code>duser=app_t24</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>suser</code> = OS User / AD User trên máy trạm; <code>duser</code> = tài khoản DB dùng để đăng nhập!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><code>sourceServiceName</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>TOAD.exe</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Công cụ Client phát ra câu SQL (phát hiện ngay việc dùng <code>TOAD</code> trái phép cho tài khoản App!).</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>cs1</code> / <code>cs2</code> / <code>cn1</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>cs1=SELECT card_no...</code> | <code>cs2=COREDB</code> | <code>cn1=45200</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Custom String &amp; Custom Number: chứa <strong>toàn văn câu SQL</strong>, tên DB và số bản ghi bị trích xuất (<code>45,200</code> dòng!).</td>
    </tr>
  </tbody>
</table>

#### C. Action Sets & Kiểm soát **EPS (Events Per Second)** để KHÔNG vỡ License SIEM
SIEM thương mại (QRadar tính theo **EPS**, Splunk tính theo **GB/day**) cực kỳ đắt đỏ. Một sai lầm kinh điển là đổ toàn bộ Audit thô của Core Banking (`20,000 TPS`) thẳng sang SIEM → **đốt sạch license SIEM của cả Ngân hàng!**

**Kiến trúc phân tầng đẩy log chuẩn Senior SI (3 nguyên tắc vàng):**
1. **Đẩy 100% Security Alerts & System Health Events sang SIEM** (qua *Action Set* trên MX): Lưu lượng rất thấp (vài chục đến vài trăm sự kiện/giờ) nhưng giá trị bảo mật cao nhất để SOC điều tra ngay!
2. **Chỉ đẩy Chọn lọc Audit trọng yếu sang SIEM:** Bao gồm *Privileged User Activity (DBA)*, *DDL/DCL Schema Changes*, *Failed Logins*, và *Sensitive Data Access bởi Human User* — luôn bật **Aggregation** trước khi bắn Syslog.
3. **Không đẩy luồng `SELECT/DML` khổng lồ của Application Pool sang SIEM:** Giữ luồng Audit khối lượng lớn này trên **Imperva MX + NAS Archive** (hoặc đổ về **Imperva DSF Hub / Sonar** để phân tích hành vi dài hạn mà không tốn tiền license SIEM!).

---

### 2.2. Tích hợp Identity: Active Directory (AD) / LDAP / LDAPS & RBAC

Ngân hàng nghiêm cấm việc quản trị viên dùng chung 1 tài khoản `admin` cục bộ trên MX vì khi có sự cố không biết ai đã tắt Policy! Bạn bắt buộc phải tích hợp **Active Directory (AD)** qua **LDAP/LDAPS**:

1. **4 Tham số cốt lõi phải xin từ đội Systems/AD của Bank:**
   - **Server IP / FQDN & Port:** IP/FQDN của Domain Controller (nên khai báo 2 DC dự phòng Primary/Secondary); dùng **`TCP 636` (LDAPS — mã hóa TLS)** thay vì `TCP 389` (LDAP bản rõ). *Nhớ import chứng chỉ **Root CA / Issuing CA** của Bank vào MX Truststore để LDAPS handshake thành công!*
   - **Bind DN (Service Account):** Tài khoản dịch vụ chỉ có quyền đọc AD để MX tra cứu danh sách user/group (vd: `CN=svc_imperva_ldap,OU=ServiceAccounts,DC=bank,DC=vn`).
   - **Base DN:** Nhánh gốc trên cây thư mục AD nơi chứa người dùng quản trị (vd: `OU=IT-Security,DC=bank,DC=vn`).
   - **User & Group Attributes:** Thường là `sAMAccountName` (tên đăng nhập), `memberOf` (nhóm quyền), và `objectClass=user`.
2. **Ánh xạ AD Security Groups → MX Roles (Thực thi Separation of Duties — SoD):**

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:28%;">Nhóm Active Directory (AD Group)</th>
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:24%;">Role tương ứng trên MX</th>
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:48%;">Quyền hạn thực tế (Chuẩn Phân tách Trách nhiệm)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>GRP_IMPERVA_SEC_ADMIN</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Administrator</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cấu hình Sites Tree, Gateway, Agent, Audit/Security Policy, tích hợp hệ thống (thuộc Khối An toàn Thông tin — <strong>KHÔNG cấp cho DBA!</strong>).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><code>GRP_IMPERVA_SOC_ANALYST</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">SOC / Alert Reviewer</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Xem Alert, xem chi tiết sự kiện tấn công, đóng/ghi chú Alert — <strong>KHÔNG được sửa/tắt Policy</strong>.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>GRP_IMPERVA_AUDITOR</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Read-Only Auditor</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chỉ đọc dữ liệu Audit &amp; chạy/tải Compliance Reports (dành cho Kiểm toán nội bộ / Thanh tra — bảo toàn tính toàn vẹn Audit).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><em>(Local trên MX — không qua AD)</em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">Break-Glass Admin</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tài khoản <code>admin</code> cục bộ lưu mật khẩu trong két sắt <strong>PAM Vault</strong> — chỉ dùng khẩn cấp khi toàn bộ Domain Controller bị sập!</td>
    </tr>
  </tbody>
</table>

---

### 2.3. Tích hợp Storage (NAS / SAN / NFS / SMB) — Chiến lược Lưu giữ Audit 1–5 Năm

Theo yêu cầu tuân thủ ngành Ngân hàng (**PCI-DSS 10.5.1** yêu cầu lưu tối thiểu 1 năm trong đó 3 tháng sẵn sàng tra cứu ngay; **Thông tư NHNN / Luật An ninh mạng** thường yêu cầu lưu 1–5 năm), ổ đĩa nội bộ của `M180` không thể nào gánh nổi hàng chục TB dữ liệu log nhiều năm.

Imperva giải quyết bài toán này bằng **Kiến trúc Lưu trữ 2 Tầng (Online vs Offline Archiving + Purging)**:
1. **Tầng 1 — Online Audit Storage (Nóng — Tra cứu tức thì trên MX Web UI):**
   - Lưu trực tiếp trên ổ đĩa nội bộ của MX (hoặc LUN SAN tốc độ cao gắn vào MX), đã được lập chỉ mục (*indexed*) nên kiểm toán viên tìm câu SQL trong vài giây.
   - Thời gian lưu khuyến nghị: **30 – 90 ngày** (tùy dung lượng ổ đĩa MX và lưu lượng TPS).
2. **Tầng 2 — Offline Archiving Storage (Lạnh — Lưu dài hạn trên NAS / SAN):**
   - Định kỳ hằng đêm (vd `02:00 AM`), MX tự động **nén, mã hóa và đẩy các khối dữ liệu Audit cũ** sang hệ thống lưu trữ ngoài qua **NFS (`TCP 2049` — ưu tiên trên Linux Appliance vì ổn định & nhanh nhất)** hoặc **SMB/CIFS (`TCP 445`)** / **SFTP**.
   - Thời gian lưu giữ trên NAS: **1 – 5 năm** (nên cấu hình quyền **WORM — Write Once Read Many** hoặc phân quyền *Read-only* trên NAS để chống ransomware hay nội gián xóa log!).
   - Khi kiểm toán yêu cầu điều tra 1 giao dịch cách đây 18 tháng → vào MX bấm **Restore Archive** đúng ngày đó từ NAS nạp lại vào Online Storage để tra cứu!
3. **Cơ chế Purging (Xóa cuốn chiếu tự động — Chống đầy ổ đĩa):**
   - Cấu hình **Dual-Threshold Purge**: (a) Xóa dữ liệu Online cũ hơn **N ngày** (chỉ xóa *sau khi* đã Archive thành công sang NAS!); VÀ (b) **Emergency Disk Threshold** (nếu đĩa Online chạm ngưỡng **80–85%**, tự động xả/xóa dữ liệu cũ nhất theo cơ chế FIFO để bảo vệ MX không bị treo cứng!).

---

### 2.4. Tích hợp Giám sát (SNMP v2c/v3) & Cảnh báo (SMTP)

#### A. Giám sát Sức khỏe 24/7 qua SNMP (Zabbix / PRTG / SolarWinds)
- **SNMP Polling (`UDP 161`):** Zabbix/PRTG chủ động hỏi định kỳ (1–5 phút/lần) vào MX & Gateways để vẽ biểu đồ: **CPU %, Memory %, Disk Usage (`/`, `/var`, `/opt/SecureSphere`), Network Throughput, số Agent đang Connected/Disconnected, trạng thái HA (Active/Standby)**.
- **SNMP Traps (`UDP 162`):** Imperva MX/Gateways **chủ động bắn thông báo khẩn cấp ngay lập tức** về Zabbix/PRTG khi xảy ra sự kiện chết người: *1 con Gateway bị mất kết nối, MX HA vừa Failover, 1 DB Agent vừa rớt sang Bypass, ổ đĩa vượt ngưỡng 80%, nguồn điện PSU 1 hỏng!*
- **Chuẩn bảo mật Ngân hàng:**
  - **Không dùng SNMP v2c** (chỉ bảo vệ bằng chuỗi *Community String* như `public` gửi dạng bản rõ).
  - **Bắt buộc bật SNMP v3 chế độ `authPriv`** (xác thực bằng **SHA-256** + mã hóa gói tin bằng **AES-128/256**).
  - Tải bộ **Imperva MIB files** chính hãng từ MX/Support Portal nạp vào Zabbix/PRTG để giải mã đúng tên từng OID phần cứng & dịch vụ.

#### B. Tích hợp Mail Server (SMTP Relay — `TCP 25 / 587`)
- Cấu hình tại `Main > Admin > System Definitions > Mail Server` trên MX: khai báo IP SMTP Relay nội bộ Bank, cổng `587 (STARTTLS)` hoặc `25` (nếu IP MX được whitelist trên Exchange Relay), địa chỉ người gửi (`imperva-dam-prod@bank.vn`).
- **2 công dụng chính:** (1) Gửi tự động báo cáo tuần/tháng (PDF/CSV) cho Khối Kiểm toán & CISO; (2) Gửi email cảnh báo ngay khi có lỗi hệ thống (*Agent Down, Disk > 80%, HA Failover*) hoặc Security Alert mức Critical.

---

### 2.5. Tự động hóa Vận hành bằng Imperva MX REST API (`HTTPS TCP 8083`)

Khi Ngân hàng có **200–500 DB Servers**, việc mỗi sáng bấm tay vào MX kiểm tra xem con Agent nào bị `Disconnected`, hay thêm 50 IP mới vào Global Object bằng chuột là quá chậm và dễ sai sót. **Imperva MX REST API** cho phép bạn viết script Python / Ansible / SOAR (Cortex XSOAR, Splunk SOAR) để tự động hóa 100%!

**Vòng đời chuẩn 3 bước của mọi phiên gọi Imperva MX REST API:**
1. **Bước 1 — Đăng nhập mở Session:** Gửi `POST https://<MX-VIP>:8083/SecureSphere/api/v1/auth/session` kèm Header `Authorization: Basic <base64(username:password)>`. Nếu thành công (`HTTP 200 OK`), MX trả về JSON `{"session-id": "JSESSIONID=..."}`.
2. **Bước 2 — Thực thi nghiệp vụ (GET / POST / PUT / DELETE):** Truyền giá trị `session-id` vào Header `Cookie` trên mọi request tiếp theo (lấy danh sách Agent, kiểm tra trạng thái Gateway, thêm IP vào Global Object, chạy Report, tải kết quả...).
3. **Bước 3 — Đóng Session bắt buộc:** Gửi `DELETE https://<MX-VIP>:8083/SecureSphere/api/v1/auth/session` kèm `Cookie`. *(Cực kỳ quan trọng: Nếu quên đóng session khi chạy cronjob mỗi 5 phút, số lượng API session tồn đọng trên MX sẽ đạt trần và chặn không cho đăng nhập thêm!)*

---

## 3. Ánh xạ Trực tiếp vào Imperva MX (`v14.19`) & Hạ tầng Ngân hàng

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Hạng mục Tích hợp</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Vị trí cấu hình trên MX (`v14.19`)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:16%;">Port Firewall</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Lưu ý Go-Live Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>SIEM (Syslog CEF/LEEF)</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Policies &gt; Action Sets</code> (tạo <em>Syslog Action Interface</em> cho Alert &amp; Audit)</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 514 / TLS 6514</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đo EPS 24h trên môi trường thật trước khi mở khóa đầy đủ sang SIEM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Active Directory / LDAPS</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Admin &gt; Users &amp; Roles &gt; LDAP Authentication</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 636 (LDAPS)</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Import Root CA của Bank; luôn giữ tài khoản Local <em>Break-Glass</em> trong PAM.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>NAS / NFS Archiving</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Admin &gt; System Definitions &gt; Archiving / Storage</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 2049 / 445</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Test thử quy trình <strong>Archive + Restore 1 ngày dữ liệu</strong> trong buổi nghiệm thu UAT!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>SNMP v3 &amp; SMTP</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Admin &gt; System Definitions &gt; SNMP / Mail Server</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 6px; border-radius:4px; font-weight:700;">UDP 161/162 • TCP 587</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Bắt buộc <code>SNMP v3 authPriv</code>; test gửi thử Trap &amp; Email ngay lúc cấu hình.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>MX REST API</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tạo riêng user <code>api_automation</code> với Role tối thiểu tại <code>Users &amp; Roles</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">HTTPS TCP 8083</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Giới hạn nguồn IP gọi API bằng Firewall; luôn gọi <code>DELETE /auth/session</code> sau khi xong.</td>
    </tr>
  </tbody>
</table>

---

## 4. Bộ Lệnh / Công cụ / Script Tích hợp Thực chiến (Hands-on)

### 4.1. Bộ lệnh Linux kiểm chứng Kết nối Tích hợp trước khi Cấu hình trên MX

```bash
# 1. Test kết nối & xác minh chứng chỉ TLS của LDAPS (Active Directory Port 636)
openssl s_client -connect dc01.bank.vn:636 -showcerts </dev/null

# 2. Test truy vấn thử LDAP Bind DN & lọc User thuộc nhóm Imperva Admin
ldapsearch -H ldaps://dc01.bank.vn:636 \
  -D "CN=svc_imperva_ldap,OU=ServiceAccounts,DC=bank,DC=vn" -W \
  -b "OU=IT-Security,DC=bank,DC=vn" \
  "(memberOf=CN=GRP_IMPERVA_SEC_ADMIN,OU=Groups,DC=bank,DC=vn)" sAMAccountName

# 3. Test kết nối Syslog TLS 6514 tới SIEM Collector
openssl s_client -connect 10.20.99.50:6514 -brief </dev/null

# 4. Test kiểm tra NFS Export từ NAS trước khi gắn vào MX Archiving
showmount -e 10.20.99.80

# 5. Test SNMP v3 (authPriv SHA + AES) từ máy Zabbix vào Imperva MX
snmpwalk -v3 -l authPriv -u snmp_imp_mon \
  -a SHA -A 'AuthPass@2026!' -x AES -X 'PrivPass@2026!' \
  10.20.99.10 1.3.6.1.2.1.1
```

### 4.2. Thực chiến Imperva MX REST API bằng `curl` (Copy-paste chạy ngay!)

```bash
# Bước 1: Đăng nhập lấy session-id (thay MX_IP và tài khoản API)
MX="https://10.20.99.10:8083"
AUTH=$(printf 'api_automation:StrongPass@2026!' | base64)

SESSION_ID=$(curl -sk -X POST "${MX}/SecureSphere/api/v1/auth/session" \
  -H "Authorization: Basic ${AUTH}" \
  -H "Content-Type: application/json" | jq -r '.["session-id"]')

echo "Session ID: ${SESSION_ID}"

# Bước 2: Lấy danh sách & trạng thái các DB Agents đang đăng ký trên MX
curl -sk -X GET "${MX}/SecureSphere/api/v1/conf/agents" \
  -H "Cookie: ${SESSION_ID}" \
  -H "Accept: application/json" | jq '.'

# Bước 3: Kiểm tra danh sách & trạng thái Cụm Gateways
curl -sk -X GET "${MX}/SecureSphere/api/v1/conf/gateways" \
  -H "Cookie: ${SESSION_ID}" \
  -H "Accept: application/json" | jq '.'

# Bước 4: Kích hoạt chạy 1 Compliance Report tự động theo tên báo cáo
curl -sk -X POST "${MX}/SecureSphere/api/v1/conf/reports/DB_Audit_Privileged_Daily/run" \
  -H "Cookie: ${SESSION_ID}" \
  -H "Content-Type: application/json"

# Bước 5: BẮT BUỘC đóng phiên API để không rò rỉ session trên MX!
curl -sk -X DELETE "${MX}/SecureSphere/api/v1/auth/session" \
  -H "Cookie: ${SESSION_ID}"
```

### 4.3. Script Python Thực chiến: Tự động Cảnh báo Agent Disconnected & Kiểm tra Gateway Health

```python
#!/usr/bin/env python3
"""
Imperva MX REST API Health Checker (v14.19)
Kiểm tra tự động toàn bộ DB Agents & Gateways — dùng tích hợp Zabbix/Cron/SOAR.
Lưu ý: Luôn truyền thông tin đăng nhập qua biến môi trường, KHÔNG hardcode mật khẩu!
"""
import os
import sys
import requests

MX_URL = os.environ["IMPERVA_MX_URL"].rstrip("/")     # vd: https://10.20.99.10:8083
API_USER = os.environ["IMPERVA_API_USER"]
API_PASS = os.environ["IMPERVA_API_PASS"]
CA_BUNDLE = os.environ.get("IMPERVA_CA_BUNDLE", True)  # Đường dẫn file Bank Root CA .pem

def main() -> int:
    session = requests.Session()
    session.verify = CA_BUNDLE
    session_id = None

    try:
        # 1. Authenticate & get session-id
        resp = session.post(
            f"{MX_URL}/SecureSphere/api/v1/auth/session",
            auth=(API_USER, API_PASS),
            timeout=15,
        )
        resp.raise_for_status()
        session_id = resp.json()["session-id"]
        headers = {"Cookie": session_id, "Accept": "application/json"}

        # 2. Check Gateways status
        gw_resp = session.get(
            f"{MX_URL}/SecureSphere/api/v1/conf/gateways", headers=headers, timeout=15
        )
        gw_resp.raise_for_status()
        gateways = gw_resp.json().get("gateways", [])
        unhealthy_gws = [
            g["name"] for g in gateways if str(g.get("status", "")).lower() != "running"
        ]

        # 3. Check DB Agents status
        ag_resp = session.get(
            f"{MX_URL}/SecureSphere/api/v1/conf/agents", headers=headers, timeout=20
        )
        ag_resp.raise_for_status()
        agents = ag_resp.json().get("agents", [])
        down_agents = [
            f"{a.get('name')} ({a.get('gateway')})"
            for a in agents
            if str(a.get("status", "")).lower() not in ("running", "active")
        ]

        print(f"[OK] Gateways: {len(gateways)} | Agents: {len(agents)}")
        if unhealthy_gws or down_agents:
            print(f"[ALERT] Gateways lỗi: {unhealthy_gws}")
            print(f"[ALERT] Agents mất kết nối/bypass: {down_agents}")
            return 2  # Exit code 2 cho Zabbix / Monitoring kích hoạt Alert
        return 0

    finally:
        # 4. Luôn đóng phiên API kể cả khi có lỗi ở bước giữa!
        if session_id:
            try:
                session.delete(
                    f"{MX_URL}/SecureSphere/api/v1/auth/session",
                    headers={"Cookie": session_id},
                    timeout=10,
                )
            except requests.RequestException:
                pass

if __name__ == "__main__":
    sys.exit(main())
```

---

## 5. 6 "Cạm bẫy" Tích hợp Thực tế & Troubleshooting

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
      <td style="padding:8px 10px; border:1px solid #334155;">Vừa mở Syslog sang SIEM 1 tiếng thì đội SOC báo <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">vỡ trần EPS</span> và cắt kết nối!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Gắn Action Set đẩy Syslog lên cả Policy <em>Audit All</em> hoặc không bật Aggregation cho App Pool → bắn hàng chục nghìn EPS vào SIEM.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tách riêng 2 Action Set: SIEM chỉ nhận <strong>Security Alerts + DBA/DDL/Failed Login</strong>; dữ liệu Audit số lượng lớn lưu ở MX/NAS hoặc DSF Hub.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">SIEM nhận được log CEF từ Imperva nhưng <strong>bị vỡ cột / không parse được trường</strong> <code>cs1</code> (SQL).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">(a) Dùng UDP 514 làm cắt cụt câu SQL dài; hoặc (b) Câu SQL chứa ký tự xuống dòng (<code>\n</code>) / dấu ống đứng (<code>|</code>) chưa được escape đúng chuẩn CEF trong mẫu Action Interface.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chuyển sang <strong>TCP 514 / TLS 6514</strong>; kiểm tra template Syslog Action Interface của Imperva dùng đúng CEF standard placeholders (tự động escape ký tự đặc biệt).</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cấu hình <strong>LDAPS (Port 636)</strong> bị lỗi <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">Handshake Failed / Untrusted Cert</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">MX chưa tin cậy chứng chỉ Internal CA của Domain Controller, hoặc khai báo bằng <strong>IP thay vì FQDN</strong> nên sai tên <em>Subject Alternative Name (SAN)</em> trong chứng chỉ!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Export Root CA + Intermediate CA từ AD import vào MX Truststore; cấu hình địa chỉ DC bằng đúng <strong>FQDN</strong> (vd <code>dc01.bank.vn</code>) khớp chứng chỉ và mở DNS <code>53</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mount được NAS NFS rồi nhưng tác vụ <strong>Archiving đêm nào cũng báo Failed (Permission Denied)</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">NFS Server cấu hình mặc định <code>root_squash</code> (ép UID 0 thành <code>nobody</code>) hoặc thiếu quyền ghi cho UID/GID của user tiến trình MX (`mxserver`), hoặc quên export cho cả 2 IP MX Primary &amp; Secondary!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cấp quyền <code>rw</code> trên NAS cho <strong>cả 3 IP</strong> (MX Primary, MX Secondary, MX VIP); cấu hình đúng UID/GID sở hữu thư mục export và chạy thử nút <em>Test Archive</em> trên MX.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Script tự động gọi <strong>MX REST API</strong> chạy 2 ngày thì báo lỗi <code>HTTP 401 / Max Concurrent Sessions</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Script chỉ gọi <code>POST /auth/session</code> mỗi lần chạy cronjob mà <strong>quên gọi <code>DELETE /auth/session</code></strong> ở khối <code>finally</code> → làm nghẽn toàn bộ slot phiên của MX.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bắt buộc bọc lệnh đóng phiên <code>DELETE /auth/session</code> trong <code>try...finally</code>; tái sử dụng 1 session cho nhiều request trong cùng 1 lần chạy script.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Zabbix poll được CPU/RAM của MX qua SNMP nhưng <strong>không thấy cảnh báo khi Gateway rớt</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ mở chiều <code>Zabbix → MX (UDP 161)</code> mà <strong>quên mở chiều ngược lại <code>MX → Zabbix (UDP 162)</code></strong> cho SNMP Traps, hoặc quên gắn SNMP Trap vào <em>System Events Action Set</em>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mở thêm Firewall Rule <code>MX/GW → Zabbix : UDP 162</code>; kiểm tra <em>System Events Action Set</em> đã bật Trap cho sự kiện <code>Gateway Disconnected / Agent Disconnected / HA Failover</code>.</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Tích hợp Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ / Giao thức</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Tra cứu nhanh khi đi triển khai</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>CEF vs LEEF</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>CEF</strong> = chuẩn ArcSight/Splunk/Elastic (ngăn <code>|</code> + <code>key=val</code>); <strong>LEEF</strong> = chuẩn riêng IBM QRadar (ngăn Tab).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Syslog TLS (<code>TCP 6514</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chuẩn đẩy log bảo mật khuyến nghị cho Bank — không mất gói, không cụt câu SQL, mã hóa trên đường truyền.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>EPS (Events Per Second)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Số sự kiện/giây đẩy vào SIEM — bắt buộc lọc &amp; aggregate trên Imperva để tránh vượt trần license SIEM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Base DN / Bind DN</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Base DN</code> = nhánh cây AD cần tìm user; <code>Bind DN</code> = tài khoản dịch vụ chỉ đọc dùng để xác thực truy vấn AD.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>LDAPS (<code>TCP 636</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">LDAP bọc TLS — bắt buộc import Root CA của Bank và dùng FQDN của Domain Controller.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Online vs Offline Audit</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Online</strong> (30–90 ngày trên MX, tìm ngay); <strong>Offline Archive</strong> (1–5 năm nén trên NAS NFS/SMB, Restore khi kiểm toán cần).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Purging (FIFO)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Xóa cuốn chiếu dữ liệu Online cũ sau khi đã Archive thành công (hoặc khi đĩa chạm 80–85%) để MX không bị treo.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SNMP v3 (<code>authPriv</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Giám sát thiết bị chuẩn bảo mật Bank (SHA + AES): Polling qua <code>UDP 161</code>, bắn cảnh báo tức thời Trap qua <code>UDP 162</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>MX REST API (<code>8083</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đăng nhập <code>POST /SecureSphere/api/v1/auth/session</code> → dùng <code>Cookie: session-id</code> → bắt buộc <code>DELETE</code> để đóng phiên.</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Cơ bản → Senior Integration Engineer)

1. **[Cơ bản — SIEM Format & Port]:** Ngân hàng đang vận hành **IBM QRadar** và yêu cầu mã hóa đường truyền log tuân thủ PCI-DSS. Bạn sẽ chọn định dạng log nào (**CEF** hay **LEEF**) và giao thức/cổng Syslog nào? Tại sao không dùng UDP `514` khi log có chứa câu truy vấn SQL dài?
2. **[Cơ bản — Đọc bản ghi CEF]:** Nhìn vào đoạn CEF Extension sau: `src=10.99.8.22 dst=10.10.50.10 dpt=1521 suser=tuan.le duser=svc_core_app sourceServiceName=DBeaver.exe cs1=SELECT * FROM customers cn1=125000`. Hãy dịch nhanh sang tiếng Việt 5W1H cho đội SOC biết chính xác **chuyện gì vừa xảy ra**!
3. **[Trung cấp — AD/LDAPS & SoD]:** Trưởng nhóm DBA yêu cầu cấp quyền `Administrator` trên Imperva MX để *"tiện tự kiểm tra xem Agent trên máy chủ Oracle có đang chạy không"*. Theo nguyên tắc **Separation of Duties (SoD)**, bạn có đồng ý không? Nếu không, bạn sẽ ánh xạ nhóm AD của họ sang Role nào (hoặc đưa giải pháp nào) để họ vẫn biết sức khỏe Agent mà không vi phạm kiểm toán?
4. **[Nâng cao — NAS Retention & HA]:** Ngân hàng triển khai cụm **MX Active–Standby** (Primary `.11`, Secondary `.12`, VIP `.10`), yêu cầu lưu log Audit **3 năm** (trong đó **90 ngày** tra cứu tức thì). Khi yêu cầu đội Storage tạo NFS Export trên NAS, bạn phải đăng ký những IP nào được quyền ghi và thiết lập quy tắc **Archive + Purge** ra sao để tránh mất log khi MX Failover?
5. **[Senior — MX REST API]:** Đội vận hành viết 1 cronjob chạy mỗi 2 phút gọi MX REST API để kiểm tra trạng thái 150 DB Agent, nhưng sau 1 ngày toàn bộ quản trị viên không đăng nhập được Web UI MX và API trả lỗi đầy phiên. Hãy chỉ ra **nguyên nhân gốc rễ trong code** và cách sửa triệt để.

### B. Bài tập Mini Thực hành (Kiến trúc Kiểm soát EPS cho SIEM)
Một Ngân hàng có giấy phép SIEM tối đa **5,000 EPS** cho toàn hệ thống (trong đó riêng mảng DB Security được cấp ngân sách tối đa **500 EPS**). Cụm Core Banking + Thẻ hiện phát sinh **12,000 câu SQL/giây**.

👉 Hãy thiết kế nhanh **Bảng phân luồng dữ liệu 2 đích (SIEM vs MX/NAS Archive)** nêu rõ:
1. Nhóm dữ liệu nào **ĐẨY sang SIEM** (và ước lượng EPS thấp nhờ cách nào);
2. Nhóm dữ liệu nào **CHỈ LƯU tại MX/NAS** (không đẩy SIEM);
3. Khi có sự cố rò rỉ dữ liệu, kỹ sư SOC sẽ kết hợp SIEM và MX/NAS để điều tra ngược lại toàn bộ sự việc như thế nào?

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 10 (Các Bài toán Thực chiến Khó nhất ở Ngân hàng)

- [ ] So sánh rành mạch **Syslog UDP `514` vs TCP `514` vs TLS `6514`** và giải phẫu được mọi trường cốt lõi của 1 bản ghi **CEF** và **LEEF**.
- [ ] Biết cách thiết kế **Action Sets** và phân tầng lưu lượng để giữ **EPS** trong ngân sách SIEM.
- [ ] Nắm vững `Base DN`, `Bind DN`, `OU`, chứng chỉ **LDAPS (`636`)**, cách map AD Group → MX Role chuẩn **Separation of Duties**, và tầm quan trọng của tài khoản *Break-Glass*.
- [ ] Thiết kế được chiến lược **Online (30–90 ngày) + Offline NAS Archive (1–5 năm qua NFS/SMB) + Dual-Threshold Purge**.
- [ ] Phân biệt được **SNMP Polling (`UDP 161`) vs Traps (`UDP 162`)**, lý do bắt buộc dùng **SNMP v3 `authPriv`**, và cấu hình **SMTP `587`**.
- [ ] Tự viết/chạy được lệnh `curl` hoặc script `Python` xác thực **Imperva MX REST API (`8083`)**, truy vấn Agent/Gateway và luôn đóng phiên `DELETE /auth/session`.
