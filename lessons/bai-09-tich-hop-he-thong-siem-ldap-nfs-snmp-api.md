# BÀI 9 (A–Z DEEP DIVE): Tích hợp Hệ thống Doanh nghiệp — SIEM (CEF/LEEF), AD/LDAP, NAS/NFS, SNMP/SMTP & MX REST API

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 3: Tích hợp Hệ thống & Vận hành Chuyên sâu
- **Mức độ:** Từ số 0 → Senior Integration Engineer (Dự án Tích hợp Doanh nghiệp / Ngân hàng)
- **Tài liệu gốc đối chiếu:** [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [bai-02-networking-a-to-z.md](file:///d:/Engify/docs/security_db/lessons/bai-02-networking-a-to-z.md) | Imperva MX `v14.19` Administration & REST API Guide

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SIEM / SOC</strong> <em>(Security Information &amp; Event Management / Security Operations Center)</em>: Hệ thống tương quan log tập trung và trung tâm điều hành an ninh 24/7.</li>
    <li><strong>EPS</strong> <em>(Events Per Second)</em>: Số sự kiện log/giây đẩy sang SIEM — thước đo tính phí bản quyền SIEM.</li>
    <li><strong>Syslog</strong>: Giao thức chuẩn truyền bản tin log sự kiện qua mạng (<code>UDP/TCP/TLS</code>).</li>
    <li><strong>AD / LDAP / LDAPS</strong>: Hệ thống định danh tập trung (<em>Active Directory</em>) và giao thức truy vấn thư mục bản rõ (<code>389</code>) / mã hóa TLS (<code>636</code>).</li>
    <li><strong>SoD</strong> <em>(Separation of Duties)</em>: Nguyên tắc phân tách trách nhiệm — người bị giám sát (DBA) không được cầm quyền quản trị DAM.</li>
    <li><strong>NAS / SAN</strong> <em>(Network Attached Storage / Storage Area Network)</em>: Hạ tầng lưu trữ mạng ngoài cho Audit Archive dài hạn.</li>
    <li><strong>SNMP / SMTP</strong>: Giao thức giám sát sức khỏe hạ tầng và giao thức gửi email tự động.</li>
    <li><strong>REST API</strong> <em>(Representational State Transfer API)</em>: Giao diện lập trình qua <code>HTTPS 8083</code> giúp tự động hóa vận hành MX.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>UDP / TCP</strong> <em>(User Datagram / Transmission Control Protocol)</em>: Giao thức không xác nhận (<code>UDP 514</code>, dễ cắt cụt SQL) vs có xác nhận tin cậy (<code>TCP 514</code>).</li>
    <li><strong>TLS</strong> <em>(Transport Layer Security)</em>: Mã hóa đường truyền toàn trình cho Syslog chuẩn ngân hàng (<code>TCP 6514</code>).</li>
    <li><strong>CEF</strong> <em>(Common Event Format)</em>: Định dạng log có cấu trúc chuẩn ArcSight (ngăn bởi <code>|</code> + <code>key=value</code>) dùng cho Splunk, ArcSight, Elastic.</li>
    <li><strong>LEEF</strong> <em>(Log Event Extended Format)</em>: Định dạng log có cấu trúc bản địa dành riêng cho IBM QRadar (ngăn cặp giá trị bằng Tab).</li>
  </ul>
</div>

Nếu gửi log dạng văn bản tự do, SIEM sẽ không biết đâu là IP tấn công, đâu là tên DB User để vẽ Dashboard hay viết rule tương quan. Vì vậy Imperva sử dụng 2 chuẩn công nghiệp có cấu trúc:
- **CEF (Common Event Format — chuẩn ArcSight, phổ biến nhất cho Splunk, ArcSight, Elastic, Wazuh, Microsoft Sentinel):** Gồm **7 trường Header** ngăn cách bởi dấu ống đứng `|` theo sau là chuỗi các cặp **Extensions (`key=value`)**.
- **LEEF (Log Event Extended Format — chuẩn riêng của IBM QRadar):** Gồm **5 trường Header** ngăn cách bởi dấu `|` theo sau là các cặp `key=value` ngăn cách bởi ký tự Tab (`\t`) (ví dụ: `LEEF:1.0|Imperva|SecureSphere|14.19|DB_Alert|src=10.10.20.70\tdst=10.10.50.10\tusrName=app_t24...`).

**Giải phẫu 1 bản ghi CEF mẫu thật đẩy từ Imperva MX sang SIEM:**

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>EPS</strong> <em>(Events Per Second)</em>: Số sự kiện/giây đổ vào SIEM (giới hạn giấy phép QRadar).</li>
    <li><strong>TPS</strong> <em>(Transactions Per Second)</em>: Số giao dịch/giây phát sinh trên Core Banking.</li>
    <li><strong>SI</strong> <em>(System Integrator)</em>: Kỹ sư tích hợp hệ thống doanh nghiệp.</li>
    <li><strong>DDL / DCL / DML</strong>: Nhóm lệnh thay đổi cấu trúc (<code>ALTER/DROP</code>), phân quyền (<code>GRANT</code>) và thao tác dữ liệu (<code>INSERT/UPDATE/DELETE</code>).</li>
    <li><strong>DSF Hub</strong> <em>(Data Security Fabric Hub)</em>: Kho phân tích dữ liệu bảo mật dài hạn của Imperva không tiêu tốn license SIEM.</li>
  </ul>
</div>

SIEM thương mại (QRadar tính theo **EPS**, Splunk tính theo **GB/day**) cực kỳ đắt đỏ. Một sai lầm kinh điển là đổ toàn bộ Audit thô của Core Banking (`20,000 TPS`) thẳng sang SIEM → **đốt sạch license SIEM của cả Ngân hàng!**

**Kiến trúc phân tầng đẩy log chuẩn Senior SI (3 nguyên tắc vàng):**
1. **Đẩy 100% Security Alerts & System Health Events sang SIEM** (qua *Action Set* trên MX): Lưu lượng rất thấp (vài chục đến vài trăm sự kiện/giờ) nhưng giá trị bảo mật cao nhất để SOC điều tra ngay!
2. **Chỉ đẩy Chọn lọc Audit trọng yếu sang SIEM:** Bao gồm *Privileged User Activity (DBA)*, *DDL/DCL Schema Changes*, *Failed Logins*, và *Sensitive Data Access bởi Human User* — luôn bật **Aggregation** trước khi bắn Syslog.
3. **Không đẩy luồng `SELECT/DML` khổng lồ của Application Pool sang SIEM:** Giữ luồng Audit khối lượng lớn này trên **Imperva MX + NAS Archive** (hoặc đổ về **Imperva DSF Hub / Sonar** để phân tích hành vi dài hạn mà không tốn tiền license SIEM!).

<div style="clear:both;"></div>

---

### 2.2. Tích hợp Identity: Active Directory (AD) / LDAP / LDAPS & RBAC

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>RBAC</strong> <em>(Role-Based Access Control)</em>: Cơ chế phân quyền quản trị MX theo nhóm vai trò thay vì gán rời từng người.</li>
    <li><strong>FQDN</strong> <em>(Fully Qualified Domain Name)</em>: Tên miền đầy đủ của Domain Controller (vd <code>dc01.bank.vn</code>), bắt buộc khớp chứng chỉ LDAPS.</li>
    <li><strong>DC / CA</strong> <em>(Domain Controller / Certificate Authority)</em>: Máy chủ điều khiển Active Directory và Cơ quan cấp phát chứng chỉ nội bộ.</li>
    <li><strong>DN</strong> <em>(Distinguished Name)</em>: Đường dẫn định danh duy nhất của 1 đối tượng trên cây thư mục LDAP.</li>
    <li><strong>Bind DN / Base DN</strong>: Tài khoản dịch vụ chỉ đọc để MX xác thực với AD và nhánh gốc bắt đầu tìm kiếm user.</li>
    <li><strong>CN / OU</strong> <em>(Common Name / Organizational Unit)</em>: Tên đối tượng và thư mục đơn vị tổ chức trong Active Directory.</li>
    <li><strong>PAM</strong> <em>(Privileged Access Management)</em>: Két sắt quản lý mật khẩu đặc quyền (lưu tài khoản cục bộ <em>Break-Glass</em>).</li>
  </ul>
</div>

Ngân hàng nghiêm cấm việc quản trị viên dùng chung 1 tài khoản `admin` cục bộ trên MX vì khi có sự cố không biết ai đã tắt Policy! Bạn bắt buộc phải tích hợp **Active Directory (AD)** qua **LDAP/LDAPS**:

1. **4 Tham số cốt lõi phải xin từ đội Systems/AD của Bank:**
   - **Server IP / FQDN & Port:** IP/FQDN của Domain Controller (nên khai báo 2 DC dự phòng Primary/Secondary); dùng **`TCP 636` (LDAPS — mã hóa TLS)** thay vì `TCP 389` (LDAP bản rõ). *Nhớ import chứng chỉ **Root CA / Issuing CA** của Bank vào MX Truststore để LDAPS handshake thành công!*
   - **Bind DN (Service Account):** Tài khoản dịch vụ chỉ có quyền đọc AD để MX tra cứu danh sách user/group (vd: `CN=svc_imperva_ldap,OU=ServiceAccounts,DC=bank,DC=vn`).
   - **Base DN:** Nhánh gốc trên cây thư mục AD nơi chứa người dùng quản trị (vd: `OU=IT-Security,DC=bank,DC=vn`).
   - **User & Group Attributes:** Thường là `sAMAccountName` (tên đăng nhập), `memberOf` (nhóm quyền), và `objectClass=user`.
2. **Ánh xạ AD Security Groups → MX Roles (Thực thi Separation of Duties — SoD):**

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>LUN</strong> <em>(Logical Unit Number)</em>: Phân vùng ổ đĩa logic tốc độ cao cấp phát từ SAN gắn vào máy chủ MX.</li>
    <li><strong>NFS</strong> <em>(Network File System)</em>: Giao thức chia sẻ thư mục mạng chuẩn Linux (<code>TCP 2049</code>), ưu tiên hàng đầu cho Imperva Appliance.</li>
    <li><strong>SMB / CIFS</strong> <em>(Server Message Block / Common Internet File System)</em>: Giao thức chia sẻ file mạng chuẩn Windows (<code>TCP 445</code>).</li>
    <li><strong>SFTP</strong> <em>(SSH File Transfer Protocol)</em>: Giao thức truyền tập tin được mã hóa toàn trình qua SSH (<code>TCP 22</code>).</li>
    <li><strong>WORM</strong> <em>(Write Once Read Many)</em>: Chế độ lưu trữ ghi một lần, chỉ đọc nhằm chống ransomware hoặc nội gián xóa sửa log.</li>
    <li><strong>FIFO</strong> <em>(First-In, First-Out)</em>: Cơ chế xả dữ liệu cũ nhất trước tiên khi ổ đĩa chạm ngưỡng khẩn cấp.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

---

### 2.4. Tích hợp Giám sát (SNMP v2c/v3) & Cảnh báo (SMTP)

#### A. Giám sát Sức khỏe 24/7 qua SNMP (Zabbix / PRTG / SolarWinds)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SNMP</strong> <em>(Simple Network Management Protocol)</em>: Giao thức giám sát thiết bị mạng — Polling qua <code>UDP 161</code> và bắn Trap khẩn qua <code>UDP 162</code>.</li>
    <li><strong>PSU</strong> <em>(Power Supply Unit)</em>: Bộ nguồn phần cứng dự phòng trên thiết bị Imperva Appliance.</li>
    <li><strong>SHA-256 / AES</strong> <em>(Secure Hash Algorithm / Advanced Encryption Standard)</em>: Chuẩn xác thực và mã hóa gói tin trong <code>SNMP v3 authPriv</code>.</li>
    <li><strong>MIB / OID</strong> <em>(Management Information Base / Object Identifier)</em>: File từ điển và mã định danh từng chỉ số phần cứng/dịch vụ Imperva cho Zabbix/PRTG.</li>
    <li><strong>SMTP / STARTTLS</strong> <em>(Simple Mail Transfer Protocol)</em>: Giao thức gửi email báo cáo/cảnh báo (<code>TCP 25/587</code>) có nâng cấp mã hóa TLS.</li>
  </ul>
</div>

- **SNMP Polling (`UDP 161`):** Zabbix/PRTG chủ động hỏi định kỳ (1–5 phút/lần) vào MX & Gateways để vẽ biểu đồ: **CPU %, Memory %, Disk Usage (`/`, `/var`, `/opt/SecureSphere`), Network Throughput, số Agent đang Connected/Disconnected, trạng thái HA (Active/Standby)**.
- **SNMP Traps (`UDP 162`):** Imperva MX/Gateways **chủ động bắn thông báo khẩn cấp ngay lập tức** về Zabbix/PRTG khi xảy ra sự kiện chết người: *1 con Gateway bị mất kết nối, MX HA vừa Failover, 1 DB Agent vừa rớt sang Bypass, ổ đĩa vượt ngưỡng 80%, nguồn điện PSU 1 hỏng!*
- **Chuẩn bảo mật Ngân hàng:**
  - **Không dùng SNMP v2c** (chỉ bảo vệ bằng chuỗi *Community String* như `public` gửi dạng bản rõ).
  - **Bắt buộc bật SNMP v3 chế độ `authPriv`** (xác thực bằng **SHA-256** + mã hóa gói tin bằng **AES-128/256**).
  - Tải bộ **Imperva MIB files** chính hãng từ MX/Support Portal nạp vào Zabbix/PRTG để giải mã đúng tên từng OID phần cứng & dịch vụ.

<div style="clear:both;"></div>

#### B. Tích hợp Mail Server (SMTP Relay — `TCP 25 / 587`)
- Cấu hình tại `Main > Admin > System Definitions > Mail Server` trên MX: khai báo IP SMTP Relay nội bộ Bank, cổng `587 (STARTTLS)` hoặc `25` (nếu IP MX được whitelist trên Exchange Relay), địa chỉ người gửi (`imperva-dam-prod@bank.vn`).
- **2 công dụng chính:** (1) Gửi tự động báo cáo tuần/tháng (PDF/CSV) cho Khối Kiểm toán & CISO; (2) Gửi email cảnh báo ngay khi có lỗi hệ thống (*Agent Down, Disk > 80%, HA Failover*) hoặc Security Alert mức Critical.

---

### 2.5. Tự động hóa Vận hành bằng Imperva MX REST API (`HTTPS TCP 8083`)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>REST API</strong> <em>(Representational State Transfer API)</em>: Giao diện lập trình chuẩn web dùng các phương thức <code>GET/POST/PUT/DELETE</code>.</li>
    <li><strong>SOAR</strong> <em>(Security Orchestration, Automation and Response)</em>: Nền tảng tự động hóa điều phối và ứng cứu sự cố an ninh.</li>
    <li><strong>HTTP / HTTPS</strong> <em>(Hypertext Transfer Protocol / Secure)</em>: Giao thức web và phiên bản mã hóa TLS (<code>TCP 8083</code>) của MX API.</li>
    <li><strong>JSON</strong> <em>(JavaScript Object Notation)</em>: Định dạng dữ liệu cấu trúc gọn nhẹ phổ biến cho phản hồi API.</li>
    <li><strong>cURL</strong> <em>(Client URL)</em>: Công cụ dòng lệnh dùng để gửi và kiểm thử trực tiếp các yêu cầu REST API.</li>
  </ul>
</div>

Khi Ngân hàng có **200–500 DB Servers**, việc mỗi sáng bấm tay vào MX kiểm tra xem con Agent nào bị `Disconnected`, hay thêm 50 IP mới vào Global Object bằng chuột là quá chậm và dễ sai sót. **Imperva MX REST API** cho phép bạn viết script Python / Ansible / SOAR (Cortex XSOAR, Splunk SOAR) để tự động hóa 100%!

**Vòng đời chuẩn 3 bước của mọi phiên gọi Imperva MX REST API:**
1. **Bước 1 — Đăng nhập mở Session:** Gửi `POST https://<MX-VIP>:8083/SecureSphere/api/v1/auth/session` kèm Header `Authorization: Basic <base64(username:password)>`. Nếu thành công (`HTTP 200 OK`), MX trả về JSON `{"session-id": "JSESSIONID=..."}`.
2. **Bước 2 — Thực thi nghiệp vụ (GET / POST / PUT / DELETE):** Truyền giá trị `session-id` vào Header `Cookie` trên mọi request tiếp theo (lấy danh sách Agent, kiểm tra trạng thái Gateway, thêm IP vào Global Object, chạy Report, tải kết quả...).
3. **Bước 3 — Đóng Session bắt buộc:** Gửi `DELETE https://<MX-VIP>:8083/SecureSphere/api/v1/auth/session` kèm `Cookie`. *(Cực kỳ quan trọng: Nếu quên đóng session khi chạy cronjob mỗi 5 phút, số lượng API session tồn đọng trên MX sẽ đạt trần và chặn không cho đăng nhập thêm!)*

<div style="clear:both;"></div>

---

### 2.6. Giải phẫu Bản chất Các Giao thức Tích hợp (Syslog RFC 5424, LDAP DIT, NFSv4, SNMP MIB, REST API)

Để không bao giờ bị "học vẹt cấu hình trên GUI" và đủ bản lĩnh đọc gói tin `tcpdump` khi tích hợp lỗi lúc 2 giờ sáng, bạn cần nắm tận gốc cơ chế hoạt động dưới tầng byte của **5 giao thức tích hợp xương sống** sau đây.

#### A. Bản chất Syslog (RFC 3164 / RFC 5424): Giải phẫu `<PRI>`, Hàng đợi TCP vs UDP & Tại sao phải chuẩn hóa CEF/LEEF

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>RFC</strong> <em>(Request for Comments)</em>: Tài liệu chuẩn hóa giao thức Internet quốc tế (<code>RFC 3164</code> = BSD Syslog cũ; <code>RFC 5424</code> = Syslog hiện đại có múi giờ mili-giây &amp; UTF-8).</li>
    <li><strong>PRI</strong> <em>(Priority Value)</em>: Mã số nguyên đặt trong ngoặc nhọn <code>&lt;PRI&gt;</code> ngay đầu bản tin Syslog, mã hóa đồng thời <code>Facility</code> và <code>Severity</code>.</li>
    <li><strong>MTU</strong> <em>(Maximum Transmission Unit)</em>: Kích thước tối đa 1 khung mạng Ethernet (mặc định <code>1500 bytes</code>); gói UDP vượt ngưỡng dễ bị phân mảnh hoặc cắt cụt.</li>
    <li><strong>REGEX</strong> <em>(Regular Expression)</em>: Biểu thức chính quy dùng để tách chuỗi văn bản tự do (tốn CPU và dễ vỡ parser khi hãng đổi định dạng log).</li>
  </ul>
</div>

1. **Giải phẫu con số ưu tiên `<PRI>` ngay đầu mọi bản tin Syslog:**
   Khi bạn bắt gói tin Syslog bằng `tcpdump -A`, ký tự đầu tiên trong payload bao giờ cũng là một con số nằm trong dấu ngoặc nhọn, ví dụ `<134>Dec 08 14:22:18 mx-prod-01 CEF:0|...` (RFC 3164) hoặc `<134>1 2026-12-08T14:22:18.412+07:00 mx-prod-01 SecureSphere - - - CEF:0|...` (RFC 5424). Con số đó không hề ngẫu nhiên — nó được tính từ một công thức toán học cố định:

   $$\text{PRI} = (\text{Facility} \times 8) + \text{Severity}$$

   - **Tại sao lại nhân đúng số `8`?** Vì chuẩn Syslog chia mức độ nghiêm trọng (**Severity**) thành đúng **8 mức từ `0` đến `7`** (vừa khít 3 bit nhị phân: `000` đến `111`). Trong toán nhị phân, nhân một số nguyên với $8 = 2^3$ chính là dịch mã **Facility** sang trái 3 bit để chừa đúng 3 bit thấp nhét **Severity** vào — gói gọn 2 thông tin vào duy nhất 1 số nguyên!
   - **Tự tính tay ví dụ thực chiến `<134>`:**
     - Lấy `134 ÷ 8 = 16`, dư **`6`**.
     - Thương số `16` = **Facility `local0`** (nhánh tùy biến `local0`–`local7`, mã 16–23, chuyên dành cho thiết bị bảo mật như Imperva, Firewall, PostgreSQL).
     - Số dư `6` = **Severity `Informational`** (thông tin Audit/hoạt động bình thường).
     - Tương tự, nếu thấy **`<130>`** (`16 × 8 + 2`), SOC biết ngay đây là sự kiện từ `local0` ở mức **`2` (Critical)** — ví dụ cảnh báo chặn tài khoản dịch vụ bị lạm dụng!

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:center; width:12%;">Severity</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:22%;">Tên chuẩn RFC 5424</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:center; width:20%;">Ví dụ với <code>local0 (16)</code></th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:46%;">Ý nghĩa thực tế trong hệ thống DAM / Ngân hàng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>0 – 2</strong></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><code>Emerg / Alert / Crit</code></td>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>&lt;128&gt;</code> – <code>&lt;130&gt;</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Khẩn cấp: Chặn tấn công SQLi, mất kết nối Gateway, HA Failover, ổ đĩa chạm ngưỡng xả khẩn.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>3 – 4</strong></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><code>Error / Warning</code></td>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>&lt;131&gt;</code> – <code>&lt;132&gt;</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Lỗi dịch vụ (vd LDAPS bind lỗi, NAS mất mount) hoặc cảnh báo vi phạm Policy mức Medium/High.</td>
    </tr>
    <tr>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>5 – 6</strong></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><code>Notice / Info</code></td>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>&lt;133&gt;</code> – <code>&lt;134&gt;</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Bản ghi Audit tuân thủ bình thường (đăng nhập DBA, chạy lệnh DDL có Change Ticket).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>7</strong></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><code>Debug</code></td>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>&lt;135&gt;</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Log gỡ lỗi chi tiết — tuyệt đối không đẩy sang SIEM Production để tránh ngập EPS.</td>
    </tr>
  </tbody>
</table>

2. **Cơ chế Hàng đợi chống mất log trên TCP/TLS vs "Bắn-là-quên" trên UDP:**
   - **Bản chất UDP (`514`):** Hãy hình dung việc gửi bưu thiếp không bảo đảm. Tiến trình Syslog trên MX nhét 1 dòng log vào 1 gói datagram UDP rồi đẩy xuống card mạng — **không bắt tay, không kiểm tra SIEM có đang bật hay không, không đánh số thứ tự**. Nếu 1 câu lệnh `SELECT` dài 3,500 bytes (vượt chuẩn `MTU 1500 bytes` hoặc giới hạn nhận 1024/2048 bytes của collector cũ), gói tin bị phân mảnh (rớt 1 mảnh là hủy cả gói) hoặc bị **cắt cụt giữa chừng**, làm mất phần `WHERE` nhạy cảm! Khi SIEM bận (buffer nhận `rmem` của Linux Kernel đầy), Kernel SIEM **lẳng lặng vứt bỏ gói UDP** mà MX vẫn tưởng mình gửi thành công 100%!
   - **Bản chất TCP (`514`) & TLS (`6514`):** Dữ liệu là một **luồng byte liên tục (byte stream)** được phân tách ranh giới từng sự kiện bằng ký tự xuống dòng `\n` hoặc tiền tố độ dài (*Octet Counting* trong RFC 6587, ví dụ `428 <134>1 ...` cho phép bản tin chứa cả câu SQL nhiều dòng mà không bị tách nhầm!). Khi SIEM quá tải, SIEM báo **TCP Window = 0 (Backpressure)** → MX ngừng đẩy lên dây mạng và **tạm giữ log vào hàng đợi cục bộ (Memory/Disk Queue)**; khi đường mạng đứt hoặc gói rớt, TCP tự động truyền lại (*Retransmit*) theo số `ACK` → đảm bảo **bằng chứng kiểm toán không bị mất lặng lẽ**.
3. **Tại sao CEF/LEEF bắt buộc cấu trúc `Key=Value` chuẩn hóa thay vì văn bản tự do?**
   - Nếu Imperva gửi câu tiếng Anh tự do kiểu *"User app_t24 on 10.99.12.45 ran SELECT from TOAD against COREDB"*, đội SOC phải viết hàng trăm biểu thức **Regex** phức tạp để bóc từng chữ. Mỗi lần hãng đổi dấu phẩy hay thứ tự câu trong bản vá mới, toàn bộ parser gãy sạch — đồng thời chạy Regex trên 50,000 EPS sẽ vắt kiệt CPU của SIEM!
   - Nhờ chuẩn **CEF/LEEF** gắn nhãn tường minh (`src=10.99.12.45 duser=app_t24 act=Block`), bộ phân tách SIEM cắt chuỗi ở tốc độ gần như $O(n)$ tuyến tính và **chuẩn hóa mọi hãng về cùng 1 tên trường (*Common Schema*)**: IP nguồn từ Palo Alto Firewall, Windows AD và Imperva DAM đều đổ về chung trường `Source IP`. Nhờ đó SOC chỉ cần viết **1 Correlation Rule duy nhất**: *"Trong vòng 5 phút, nếu cùng một `Source IP` có >5 lần đăng nhập thất bại trên AD (Event 4625) VÀ sau đó phát sinh câu `SELECT` > 10,000 dòng trên Imperva DAM → Nổ sự cố Compromised Host!"*

---

#### B. Bản chất LDAP / Active Directory: Cây Thư mục DIT, Luồng Xác thực 2 Bước & LDAPS vs StartTLS

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DIT</strong> <em>(Directory Information Tree)</em>: Cấu trúc cây phân cấp ngược lưu toàn bộ tài khoản, nhóm &amp; máy tính trong LDAP/Active Directory.</li>
    <li><strong>RDN</strong> <em>(Relative Distinguished Name)</em>: Đoạn tên cục bộ của một nút trong cây DIT (vd <code>CN=nguyen.van.a</code>), ghép từ lá lên gốc sẽ thành <code>DN</code> duy nhất.</li>
    <li><strong>StartTLS</strong>: Lệnh mở rộng nâng cấp kết nối <code>TCP 389</code> bản rõ sang mã hóa TLS ngay trên cùng một cổng.</li>
    <li><strong>MITM</strong> <em>(Man-in-the-Middle)</em>: Tấn công xen giữa đường truyền để nghe lén mật khẩu hoặc chặn lệnh nâng cấp mã hóa (StripTLS).</li>
  </ul>
</div>

1. **Giải phẫu Cây thư mục DIT (Directory Information Tree):**
   Hãy hình dung Active Directory như một **cây gia phả lộn ngược** (gốc ở trên, các phòng ban và nhân viên là cành và lá ở dưới), nhưng khi viết địa chỉ định danh **DN (Distinguished Name)** thì ta viết **từ nhỏ nhất (lá) đi ngược lên lớn nhất (gốc)** — y hệt cách ghi địa chỉ bưu điện (*Số nhà → Phường → Quận → Thành phố*):
   - Ví dụ: `CN=nguyen.van.a,OU=SOC,OU=IT-Security,DC=bank,DC=vn`
     - **`DC=bank,DC=vn` (*Domain Component*):** Tầng gốc tương ứng tên miền `bank.vn`.
     - **`OU=IT-Security` → `OU=SOC` (*Organizational Unit*):** Các thư mục lồng nhau chia theo phòng ban/khối nghiệp vụ.
     - **`CN=nguyen.van.a` (*Common Name*):** Chính đối tượng nhân viên (lá trên cây), đóng vai trò là **RDN** (*Relative Distinguished Name*) tại thư mục `SOC`.
   - **Tại sao phải hiểu DN?** Vì một Ngân hàng có thể có 2 nhân viên trùng tên ở 2 chi nhánh khác nhau (`OU=HN` và `OU=HCM`), nhưng chuỗi **DN đầy đủ** luôn **duy nhất tuyệt đối** trên toàn hệ thống!

2. **Bản chất Cơ chế Xác thực 2 Bước (2-Step Bind Authentication) giữa MX và AD:**
   Khi anh An vào trang web MX gõ ngắn gọn `nguyen.van.a` + mật khẩu (không ai nhớ nổi cả chuỗi `CN=...OU=...DC=...` để gõ!), MX thực hiện chính xác **2 lần Bind** sau hậu trường:
   - **Bước 1 — Service Bind & LDAP Search (Đi tìm địa chỉ nhà thật của User):**
     - MX dùng tài khoản dịch vụ chỉ đọc **Bind DN** (`CN=svc_imperva_ldap,OU=ServiceAccounts,DC=bank,DC=vn`) đăng nhập vào Domain Controller.
     - MX gửi truy vấn `LDAP Search` bắt đầu từ nhánh **Base DN** (`OU=IT-Security,DC=bank,DC=vn`) với bộ lọc `(sAMAccountName=nguyen.van.a)`.
     - AD tìm ra đúng hồ sơ và trả về **User DN đầy đủ**: `CN=nguyen.van.a,OU=SOC,OU=IT-Security,DC=bank,DC=vn` kèm danh sách nhóm mà anh An trực thuộc trong thuộc tính **`memberOf`**.
     - *(Nếu không tìm thấy — ví dụ anh An nằm ở `OU=Business` ngoài phạm vi `Base DN` — bước 1 thất bại ngay lập tức dù mật khẩu đúng!)*
   - **Bước 2 — User Bind & RBAC Mapping (Thử mở khóa bằng chính mật khẩu nhân viên):**
     - MX gửi một yêu cầu `LDAP Bind` thứ 2 tới AD bằng đúng cặp `(User DN vừa tìm được, mật khẩu anh An vừa nhập)`.
     - Nếu AD kiểm tra khớp mã băm mật khẩu và trả về `Result Code 0 (Success)` → MX xác nhận đăng nhập hợp lệ (**MX KHÔNG BAO GIỜ lưu mật khẩu AD của anh An xuống đĩa!**).
     - Cuối cùng, MX so sánh các nhóm trong `memberOf` (ví dụ `CN=GRP_IMPERVA_SOC_ANALYST,...`) với bảng ánh xạ nhóm đã cấu hình để cấp đúng **Role RBAC** trên giao diện MX!

3. **Phân biệt bản chất LDAPS (`TCP 636`) vs LDAP + StartTLS (`TCP 389`):**

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:22%;">Tiêu chí bản chất</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:39%;">LDAPS (<code>TCP 636</code> — Implicit TLS)</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:39%;">LDAP + StartTLS (<code>TCP 389</code> — Explicit TLS)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Thời điểm bật mã hóa</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Ngay lập tức</strong> sau khi xong TCP 3-Way Handshake — mọi byte LDAP (kể cả gói đầu tiên) đều nằm trong đường hầm TLS.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mở kết nối <strong>bản rõ (plaintext)</strong> trên cổng 389 trước, sau đó Client gửi lệnh mở rộng <code>OID 1.3.6.1.4.1.1466.20037</code> xin nâng cấp lên TLS.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Rủi ro tấn công hạ cấp</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Gần như bằng 0</span> — TLS hỏng thì kết nối ngắt ngay, không bao giờ lọt mật khẩu bản rõ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Nguy cơ StripTLS</span> — nếu Client cấu hình cẩu thả cho phép fallback về bản rõ khi kẻ MITM chặn gói StartTLS.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Quản trị Firewall Bank</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cực kỳ rạch ròi: đội Security chỉ mở duy nhất <code>TCP 636</code> và chặn hẳn <code>TCP 389</code> để khóa chết cửa truyền bản rõ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Vẫn phải mở <code>TCP 389</code> trên Firewall nên khó kiểm soát bằng tường lửa xem ứng dụng có thật sự bật TLS hay không.</td>
    </tr>
  </tbody>
</table>

---

#### C. Bản chất NFSv4 (`TCP 2049`, Root Squash) & Lưu trữ Chống Sửa Xóa WORM

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>NFSv4</strong> <em>(Network File System version 4)</em>: Phiên bản NFS hợp nhất toàn bộ điều khiển &amp; truyền file qua duy nhất <code>TCP 2049</code>.</li>
    <li><strong>UID / GID</strong> <em>(User ID / Group ID)</em>: Mã số định danh người dùng &amp; nhóm trong nhân Linux (<code>UID 0</code> = <code>root</code>, <code>UID 65534</code> = <code>nobody</code>).</li>
    <li><strong>RPC</strong> <em>(Remote Procedure Call)</em>: Cơ chế gọi hàm từ xa khiến NFSv3 cũ phải mở thêm nhiều cổng động rắc rối trên Firewall.</li>
  </ul>
</div>

1. **Tại sao Ngân hàng bắt buộc dùng NFSv4 (`TCP 2049`) thay vì NFSv3?**
   - Ở **NFSv3**, để mount một thư mục mạng, Client phải hỏi dịch vụ `rpcbind (port 111)` rồi nhảy qua hàng loạt dịch vụ phụ có cổng động ngẫu nhiên (`mountd`, `nlockmgr`, `statd`) — cơn ác mộng đối với đội Firewall Ngân hàng!
   - **NFSv4** thiết kế lại toàn bộ giao thức theo mô hình **Stateful trên duy nhất 1 cổng tĩnh `TCP 2049`** (gộp luôn cơ chế khóa file *file locking* và mount vào trong giao thức chính), giúp bảng Firewall Port Matrix gọn sạch và hỗ trợ xác thực mạnh hơn.
2. **Bản chất Cơ chế `root_squash` (Ép hạ quyền Root):**
   - Trong thế giới Linux, máy Client tự gắn mã số `UID` của tiến trình vào yêu cầu ghi file gửi sang NAS. Nếu không có rào chắn, bất kỳ ai kiểm soát được quyền `root (UID 0)` trên 1 máy Linux Client nào đó có thể ghi đè hoặc xóa sạch mọi dữ liệu trên ổ đĩa NAS chia sẻ!
   - Vì vậy, mặc định NAS bật **`root_squash`**: mỗi khi thấy yêu cầu mang `UID 0` từ Client bay sang, NAS **tự động "ép dẹp" nó xuống thành tài khoản vô quyền `nobody (UID 65534)`**.
   - *Hệ quả thực chiến:* Khi mount NAS vào MX để lưu Audit, nếu kỹ sư cấu hình `chmod 700` thuộc sở hữu `root` trên NAS mà NAS đang bật `root_squash`, MX sẽ dính lỗi **`Permission denied`** khi ghi file Archive! Cách xử lý chuẩn bảo mật là cấp **thư mục riêng biệt cho MX** kèm quyền chính xác (hoặc map `all_squash` về đúng `anonuid/anongid` chuyên dụng trên NAS) thay vì mở rộng `no_root_squash` bừa bãi cho cả hệ thống.
3. **Tại sao kho lưu log Kiểm toán phải có tính chất WORM (Write-Once-Read-Many)?**
   - Hãy nghĩ về 2 kịch bản thảm họa lớn nhất trong ngành Ngân hàng:
     1. **Mã độc Ransomware** xâm nhập mạng nội bộ: việc đầu tiên nó làm trước khi mã hóa máy chủ là tìm và **xóa/mã hóa toàn bộ kho Backup & Audit Log** để xóa dấu vết và ép trả tiền chuộc.
     2. **Nội gián có quyền Quản trị cao nhất (Rogue Admin):** Đánh cắp dữ liệu khách hàng rồi đăng nhập thẳng vào máy chủ lưu trữ để sửa hoặc xóa file log của ngày hôm đó.
   - Cơ chế **WORM** (như *NetApp SnapLock Compliance*, *Dell PowerScale SmartLock*, hay *S3 Object Lock Compliance Mode*) hoạt động ở tầng **Firmware/Kernel lưu trữ** kèm một **đồng hồ bảo vệ chống chỉnh sửa (*Tamper-proof Compliance Clock*)**: ngay khi file Archive được ghi xong và chốt (*commit*) với thời hạn lưu giữ (ví dụ **3 năm**), hệ thống lưu trữ từ chối tuyệt đối mọi lệnh `DELETE`, `TRUNCATE`, `OVERWRITE` — **ngay cả tài khoản `root` của tủ đĩa NAS cũng KHÔNG thể xóa hay vặn ngược đồng hồ hệ thống trước ngày hết hạn!** Nhờ đó bằng chứng kiểm toán có giá trị pháp lý trọn vẹn trước cơ quan thanh tra.

<div style="clear:both;"></div>

---

#### D. Bản chất SNMP (Cây MIB & OID `1.3.6.1.4.1...`) & REST API (HTTP Verbs, Status Codes, Cookie vs Bearer Token)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>IANA / ISO</strong> <em>(Internet Assigned Numbers Authority / International Organization for Standardization)</em>: Hai tổ chức cấp phát nhánh mã số OID toàn cầu cho từng hãng phần cứng.</li>
    <li><strong>ASN.1 / BER</strong> <em>(Abstract Syntax Notation One / Basic Encoding Rules)</em>: Chuẩn mã hóa nhị phân nhỏ gọn mà SNMP dùng để truyền OID trên dây mạng.</li>
    <li><strong>Idempotent</strong> <em>(Tính lũy đẳng)</em>: Đặc tính gọi 1 lệnh API 1 lần hay 5 lần đều để lại cùng một trạng thái cuối cùng (<code>GET</code>, <code>PUT</code>, <code>DELETE</code>).</li>
    <li><strong>JWT</strong> <em>(JSON Web Token)</em>: Chuỗi token tự mang chữ ký số (<em>Stateless</em>) thường dùng làm Bearer Token trong API hiện đại.</li>
  </ul>
</div>

1. **Giải phẫu Cây MIB & Chuỗi số OID (`1.3.6.1.4.1...`) của SNMP:**
   Nhiều bạn mới gặp chuỗi `.1.3.6.1.4.1.2021.11.9.0` thấy choáng ngợp, nhưng bản chất nó chỉ là **tọa độ của một chiếc lá trên cây thư mục toàn cầu** (y hệt hệ thống số phân mục trong sách):
   - **`.1`** = `iso` (Tổ chức Tiêu chuẩn Quốc tế)
   - **`.3`** = `org` (Các tổ chức được định danh)
   - **`.6`** = `dod` (Bộ Quốc phòng Mỹ — nơi khai sinh Internet)
   - **`.1`** = `internet`
   - Từ đây rẽ làm **2 nhánh lớn bạn sẽ gặp suốt đời đi làm**:
     - **`.1.3.6.1.2.1` (`mgmt.mib-2`):** Nhánh **chuẩn chung cho mọi thiết bị mạng/Linux** (ví dụ `.1.3.6.1.2.1.1.3.0` là `sysUpTime`, `.1.3.6.1.2.1.2.2` là lưu lượng từng card mạng).
     - **`.1.3.6.1.4.1.<Enterprise-ID>` (`private.enterprises`):** Nhánh **độc quyền từng hãng** do IANA cấp một mã số riêng (ví dụ Cisco là `9`, Imperva có mã Enterprise ID riêng để định nghĩa chỉ số số lượng Agent đang `Disconnected`, lưu lượng TPS của Gateway, trạng thái MX HA).
   - **Vai trò thật của file MIB:** Trên dây mạng (được đóng gói nhị phân theo chuẩn **ASN.1/BER**), SNMP Agent trên MX **chỉ truyền chuỗi số OID khô khan** (ví dụ `.1.3.6.1.4.1... = 35`). File **MIB** mà bạn tải từ Imperva nạp vào Zabbix/PRTG đóng vai trò như **"cuốn từ điển thông dịch"** giúp Zabbix hiểu rằng con số `35` ở OID đó nghĩa là *"35 DB Agents đang Connected"* và kiểu dữ liệu là `Gauge32` để vẽ biểu đồ!

2. **Bản chất REST API: HTTP Verbs, Mã Trạng thái & Cơ chế Phiên (`Session Cookie` vs `Bearer Token`):**
   - **4 Động từ HTTP (Verbs) & Tính lũy đẳng (*Idempotency*):**
     - `GET`: Chỉ đọc dữ liệu (an toàn, gọi 100 lần không làm thay đổi cấu hình MX).
     - `POST`: Tạo tài nguyên mới hoặc kích hoạt tác vụ (không lũy đẳng — gọi `POST /auth/session` 10 lần sẽ sinh ra **10 session riêng biệt** chiếm RAM trên MX!).
     - `PUT`: Cập nhật/thay thế nguyên đối tượng tại URL xác định (lũy đẳng — gọi lại nhiều lần trạng thái đích vẫn y nguyên).
     - `DELETE`: Xóa đối tượng hoặc hủy session (như `DELETE /auth/session` bắt buộc sau mỗi script tự động hóa).
   - **So sánh Bản chất Xác thực `Session Cookie (Stateful)` vs `Bearer Token (Stateless)`:**
     - **Session Cookie (`Cookie: JSESSIONID=...` — cách Imperva MX đang dùng):** Là mô hình **Stateful (có trạng thái)**. Khi bạn đăng nhập bước 1, MX tạo một hồ sơ phiên nằm trong **RAM của máy chủ MX** và chỉ đưa cho bạn "số vé gửi xe" (`JSESSIONID`). Mỗi request sau bạn chìa vé đó ra, MX tra trong RAM để biết bạn là ai. *Ưu điểm:* Thu hồi/hủy phiên tức thì ngay khi gọi `DELETE`. *Nhược điểm:* Bắt buộc phải đóng phiên gọn gàng, nếu không "bãi giữ xe RAM" của MX sẽ đầy tràn!
     - **Bearer Token / OAuth2 JWT (`Authorization: Bearer <token>` — cách DSF Hub, Cloud WAF, ServiceNow dùng):** Là mô hình **Stateless (không lưu trạng thái trong RAM server)**. Bản thân chuỗi Token đã chứa thông tin user + quyền + hạn sử dụng và được **ký số mật mã** bởi máy chủ xác thực. Server nhận request chỉ cần xác minh chữ ký số là tin ngay mà không tốn bảng phiên trong RAM — cực kỳ dễ mở rộng ngang (*scale-out*) trên hệ thống Cloud hàng triệu request/giây.

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:center; width:16%;">HTTP Status</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:24%;">Ý nghĩa chuẩn</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:60%;">Chẩn đoán tức thì khi gọi Imperva MX REST API</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">200 / 201</span></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><code>OK / Created</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Yêu cầu thành công (trả về JSON kết quả hoặc đã tạo mới Policy/Global Object thành công).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">401</span></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><code>Unauthorized</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><strong>Chưa xác thực được:</strong> Sai user/password Basic Auth, thiếu Header <code>Cookie: JSESSIONID=...</code> hoặc Session đã hết timeout!</td>
    </tr>
    <tr>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">403</span></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><code>Forbidden</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><strong>Đúng mật khẩu nhưng không đủ quyền:</strong> Tài khoản <code>api_automation</code> đang chỉ có Role <em>Read-Only</em> nhưng script lại gọi lệnh <code>POST/PUT/DELETE</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">404</span></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><code>Not Found</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Sai đường dẫn API endpoint (sai chữ hoa/thường) hoặc tên Report / Global Object / Agent không tồn tại trên MX.</td>
    </tr>
    <tr>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">500</span></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><code>Internal Server Error</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Lỗi nội bộ dịch vụ web trên MX (tràn bộ nhớ/session, payload JSON vi phạm ràng buộc sâu của backend) — cần kiểm tra log MX <code>catalina.out</code>.</td>
    </tr>
  </tbody>
</table>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>5W1H</strong> <em>(Who, What, When, Where, Why, How)</em>: Bộ câu hỏi chuẩn của SOC khi điều tra và tóm tắt sự cố an ninh.</li>
    <li><strong>CEF / LEEF</strong>: Chuẩn log có cấu trúc cho Splunk/ArcSight/Elastic (<code>CEF</code>) và chuẩn bản địa IBM QRadar (<code>LEEF</code>).</li>
    <li><strong>SoD</strong> <em>(Separation of Duties)</em>: Nguyên tắc phân tách trách nhiệm giữa DBA (đối tượng bị giám sát) và Khối ATTT (quản trị MX).</li>
    <li><strong>HA / VIP</strong> <em>(High Availability / Virtual IP)</em>: Cụm MX dự phòng Active–Standby và IP ảo dùng chung (cần cấp NFS Export cho cả 3 IP).</li>
    <li><strong>EDR / VPN</strong> <em>(Endpoint Detection &amp; Response / Virtual Private Network)</em>: Các nguồn log bổ trợ được SOC đối chiếu chéo trên SIEM khi điều tra sự cố.</li>
  </ul>
</div>

1. **[Cơ bản — SIEM Format & Port]:** Ngân hàng đang vận hành **IBM QRadar** và yêu cầu mã hóa đường truyền log tuân thủ PCI-DSS. Bạn sẽ chọn định dạng log nào (**CEF** hay **LEEF**) và giao thức/cổng Syslog nào? Tại sao không dùng UDP `514` khi log có chứa câu truy vấn SQL dài?
2. **[Cơ bản — Đọc bản ghi CEF]:** Nhìn vào đoạn CEF Extension sau: `src=10.99.8.22 dst=10.10.50.10 dpt=1521 suser=tuan.le duser=svc_core_app sourceServiceName=DBeaver.exe cs1=SELECT * FROM customers cn1=125000`. Hãy dịch nhanh sang tiếng Việt 5W1H cho đội SOC biết chính xác **chuyện gì vừa xảy ra**!
3. **[Trung cấp — AD/LDAPS & SoD]:** Trưởng nhóm DBA yêu cầu cấp quyền `Administrator` trên Imperva MX để *"tiện tự kiểm tra xem Agent trên máy chủ Oracle có đang chạy không"*. Theo nguyên tắc **Separation of Duties (SoD)**, bạn có đồng ý không? Nếu không, bạn sẽ ánh xạ nhóm AD của họ sang Role nào (hoặc đưa giải pháp nào) để họ vẫn biết sức khỏe Agent mà không vi phạm kiểm toán?
4. **[Nâng cao — NAS Retention & HA]:** Ngân hàng triển khai cụm **MX Active–Standby** (Primary `.11`, Secondary `.12`, VIP `.10`), yêu cầu lưu log Audit **3 năm** (trong đó **90 ngày** tra cứu tức thì). Khi yêu cầu đội Storage tạo NFS Export trên NAS, bạn phải đăng ký những IP nào được quyền ghi và thiết lập quy tắc **Archive + Purge** ra sao để tránh mất log khi MX Failover?
5. **[Senior — MX REST API]:** Đội vận hành viết 1 cronjob chạy mỗi 2 phút gọi MX REST API để kiểm tra trạng thái 150 DB Agent, nhưng sau 1 ngày toàn bộ quản trị viên không đăng nhập được Web UI MX và API trả lỗi đầy phiên. Hãy chỉ ra **nguyên nhân gốc rễ trong code** và cách sửa triệt để.

<div style="clear:both;"></div>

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

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — SIEM Format & Port cho IBM QRadar tuân thủ PCI-DSS)</strong></summary>

### Đáp án chốt
1. **Định dạng log:** Chọn **LEEF (Log Event Extended Format)** — chuẩn định dạng bản địa (*native*) của **IBM QRadar** (gồm 5 trường Header ngăn bởi dấu `|` và các cặp `key=value` ngăn bởi ký tự Tab `\t`), giúp QRadar DSM cho Imperva SecureSphere giải mã chuẩn xác nhất.
2. **Giao thức & Cổng Syslog:** Chọn **Syslog over TLS — `TCP 6514`** (đồng thời import chứng chỉ CA của QRadar Collector vào Truststore của Imperva MX).
3. **Tại sao KHÔNG dùng UDP `514` cho log có câu SQL dài?** Vì UDP vừa **làm cắt cụt bản tin dài (`> 1024–2048 bytes`)**, vừa **mất gói không báo lỗi (*fire-and-forget*)**, vừa **truyền bản rõ (plaintext) vi phạm PCI-DSS**!

### Giải thích bản chất kỹ thuật & Mẫu LEEF chuẩn QRadar

![3 Luồng Tích hợp Doanh nghiệp trên Imperva MX: SIEM CEF/LEEF qua TLS 6514, LDAPS 636 và REST API 8083](./assets/bai09-ans-siem-cef-ldaps-api-flow.svg)

```text
# Ví dụ 1 bản tin LEEF đẩy từ Imperva MX sang IBM QRadar qua Syslog TLS 6514:
LEEF:1.0|Imperva|SecureSphere|14.19|SEC-01-SVC-ACC-ABUSE|src=10.99.12.45	dst=10.10.50.10	dstPort=1521	usrName=app_t24	action=Block	sev=9	cat=Alert
```

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Tiêu chí so sánh</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">Cấu hình SAI: <code>UDP 514</code></th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">Cấu hình CHUẨN: <code>LEEF + TLS 6514</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Câu SQL dài (&gt; 2 KB)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Bị cắt cụt!</span> Mất mệnh đề <code>WHERE</code>, tên bảng hoặc <code>AffectedRows</code> → vỡ parser SIEM.</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Truyền trọn vẹn 100%</span> nhờ luồng stream của TCP, không giới hạn 1 gói UDP đơn lẻ.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Độ tin cậy gói tin</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Không có ACK/retransmit — nghẽn mạng hoặc bùng phát tấn công là rớt log âm thầm.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">TCP ACK đảm bảo đủ gói; khi QRadar bảo trì ngắn, MX/GW có cơ chế buffer tạm.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tuân thủ PCI-DSS</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Truyền <strong>plaintext</strong> → dễ bị nghe lén câu SQL nhạy cảm trên dây mạng (trượt kiểm toán).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Mã hóa <strong>TLS toàn trình</strong> → đạt chuẩn PCI-DSS &amp; ISO 27001.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Thói quen dùng `CEF + UDP 514` cho mọi loại SIEM:** Với Splunk/ArcSight/Elastic thì CEF là chuẩn, nhưng riêng **IBM QRadar** luôn ưu tiên **LEEF**; và trong mọi dự án PCI-DSS, tuyệt đối không bật UDP `514` cho Production!

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — Đọc bản ghi CEF: Dịch 5W1H cho đội SOC)</strong></summary>

### Đáp án chốt (Bản tóm tắt 5W1H gửi thẳng vào kênh trực SOC)
> **[CẢNH BÁO CRITICAL — LẠM DỤNG SERVICE ACCOUNT & RÚT RUỘT DỮ LIỆU KHÁCH HÀNG]**
> Nhân viên có tài khoản OS **`tuan.le`** ngồi tại máy trạm **`10.99.8.22`** đã sử dụng **trái phép tài khoản dịch vụ ứng dụng Core (`svc_core_app`)** thông qua công cụ truy vấn thủ công **`DBeaver.exe`** để kết nối thẳng vào **Oracle Database (`10.10.50.10:1521`)**, chạy lệnh **`SELECT * FROM customers`** và **trích xuất tới `125,000` bản ghi khách hàng**!
> *(Thời điểm chính xác `WHEN` lấy trực tiếp từ **Syslog Prefix Timestamp** ở đầu dòng CEF — đã đồng bộ NTP.)*

### Giải phẫu Chi tiết từng Trường CEF trong đề bài

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:16%;">Trục 5W1H</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:34%;">Trường CEF gốc</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:50%;">Ý nghĩa điều tra an ninh mạng cho SOC</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>WHO (Ai?)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>suser=tuan.le</code><br><code>duser=svc_core_app</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>suser</code></strong> = tài khoản hệ điều hành/AD trên máy trạm (<code>tuan.le</code>); <strong><code>duser</code></strong> = tài khoản DB dùng đăng nhập (<code>svc_core_app</code> — tài khoản ứng dụng đã bị lộ/dùng trái phép!).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>WHERE (Từ đâu → Đâu?)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>src=10.99.8.22</code><br><code>dst=10.10.50.10 dpt=1521</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Từ máy trạm nội bộ <code>10.99.8.22</code> kết nối trực tiếp tới máy chủ <strong>Oracle DB</strong> (<code>10.10.50.10</code>, cổng <code>1521</code>).</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>HOW (Công cụ?)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>sourceServiceName=DBeaver.exe</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Dùng công cụ GUI thủ công <code>DBeaver.exe</code> — bất thường tuyệt đối vì tài khoản <code>svc_core_app</code> chỉ được phép chạy từ App Server!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>WHAT &amp; IMPACT (Làm gì &amp; Bao nhiêu?)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>cs1=SELECT * FROM customers</code><br><code>cn1=125000</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đọc toàn bộ bảng khách hàng (<code>customers</code>) với khối lượng lớn <strong>125,000 bản ghi</strong> → dấu hiệu điển hình của <strong>Data Exfiltration / Insider Threat</strong>!</td>
    </tr>
  </tbody>
</table>

**Hành động ứng cứu tức thì đề xuất cho SOC:** (1) Cô lập mạng máy trạm `10.99.8.22` và kiểm tra file xuất dữ liệu (CSV/Excel) trên máy của `tuan.le` qua EDR; (2) Lên kế hoạch khẩn cấp xoay vòng mật khẩu `svc_core_app` cùng App Owner và rà soát lại Firewall (tại sao máy trạm `10.99.8.22` lại đi thẳng được vào port `1521` của Core DB?); (3) Truy vết thêm trên MX xem trước đó `tuan.le` đã đọc thêm bảng nào nữa không.

### Bẫy hay nhầm
- **Đọc ngược `suser` và `duser`:** Rất nhiều người mới tưởng `suser` là DB User còn `duser` là người nhận. Trong chuẩn CEF của Imperva: **`suser` = Source/OS User** (`tuan.le`), còn **`duser` = Destination/Database User** (`svc_core_app`). Phân biệt chính xác 2 trường này giúp lật tẩy ngay nhân sự đứng sau một tài khoản dịch vụ dùng chung!

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — AD/LDAPS & SoD: Xử lý yêu cầu quyền Administrator trên MX của Trưởng nhóm DBA)</strong></summary>

### Đáp án chốt
**KHÔNG ĐỒNG Ý tuyệt đối!** Việc cấp quyền `Administrator` trên Imperva MX cho đội DBA vi phạm nghiêm trọng nguyên tắc **Separation of Duties (SoD — Phân tách Trách nhiệm)** trong PCI-DSS, ISO 27001 và Thông tư NHNN.

Thay vào đó, bạn cung cấp **2 giải pháp thay thế chuẩn Ngân hàng** giúp DBA vẫn giám sát được tình trạng Agent mà **100% không vi phạm kiểm toán**:
1. **Giải pháp ưu tiên số 1 (Tích hợp giám sát ngoài MX — Không cần đăng nhập MX):** Đẩy trạng thái sức khỏe DB Agent (`Running / Disconnected / Bypass`) từ MX qua **SNMP v3 (`UDP 161/162`)** hoặc **MX REST API** lên Dashboard **Zabbix / PRTG / Grafana** dùng chung của đội Vận hành, kết hợp **Email Alert (SMTP)** tự động báo cho nhóm DBA khi Agent trên DB của họ gặp sự cố.
2. **Giải pháp bổ sung (nếu vẫn yêu cầu xem trên MX GUI):** Ánh xạ nhóm AD riêng của DBA (vd `GRP_IMPERVA_DBA_HEALTH_RO`) vào một **Custom Role chỉ đọc giới hạn (*Read-Only Agent Health Viewer*)** — chỉ xem được trạng thái Agent/Gateway, **tuyệt đối không có quyền tắt/sửa Policy, không dừng được giám sát, và không sửa/xóa được Audit Log**!

### Giải thích bản chất kỹ thuật & Kiểm toán

![Luồng xác thực tập trung AD/LDAPS (TCP 636) và ánh xạ AD Group sang RBAC Role chuẩn SoD trên Imperva MX](./assets/bai09-ans-siem-cef-ldaps-api-flow.svg)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Phương án phân quyền</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Rủi ro / Đánh giá kiểm toán (SoD)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">Đáp ứng nhu cầu thực tế của DBA</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Cấp <code>Administrator</code> trên MX cho DBA</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">VI PHẠM NGHIÊM TRỌNG SoD!</span> DBA là đối tượng bị giám sát — nếu cầm quyền Admin MX có thể tự tắt Policy, thêm ngoại lệ cho mình hoặc xóa cấu hình giám sát!</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Quá thừa quyền hạn so với nhu cầu thực sự (chỉ cần xem trạng thái Agent).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SNMP v3 / REST API → Zabbix + Email Alert (Khuyên dùng #1)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Đạt 100% chuẩn SoD</span> — tách biệt hoàn toàn mặt phẳng quản trị MX (chỉ thuộc Khối ATTT).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">DBA xem trạng thái Agent trực quan ngay trên Zabbix cùng biểu đồ CPU/RAM DB và nhận email ngay khi Agent vào Bypass/Down.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>AD Group → Custom Role Read-Only (Bổ sung)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Đạt chuẩn SoD</span> (với điều kiện chỉ cấp quyền Read-Only xem trạng thái hệ thống, cấm tuyệt đối quyền ghi/tắt Policy).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đăng nhập bằng tài khoản AD cá nhân (LDAPS <code>636</code>) có lưu vết truy cập rõ ràng.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **"Cấp tạm tài khoản `admin` cục bộ hoặc quyền Administrator cho DBA lúc Go-Live cho tiện rồi quên thu hồi":** Đây là lỗi cực kỳ phổ biến dẫn tới **Major Finding** khi Thanh tra NHNN / QSA PCI-DSS kiểm tra danh sách tài khoản quản trị trên MX!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — NAS Retention 3 Năm & Cấu hình NFS Export cho Cụm MX HA)</strong></summary>

### Đáp án chốt
1. **Danh sách IP bắt buộc đăng ký quyền ghi (`rw`) trong NFS Export trên NAS:** Phải khai báo **ĐẦY ĐỦ CẢ 3 IP**:
   - **`MX Primary (10.20.99.11)`**
   - **`MX Secondary (10.20.99.12)`**
   - **`MX VIP (10.20.99.10)`**
2. **Thiết lập Quy tắc Lưu trữ 2 tầng + Dual-Threshold Purge chuẩn 3 năm (90 ngày Online):**
   - **Online Audit Storage (trên MX):** Giữ nóng có chỉ mục **90 ngày** để tra cứu tức thì.
   - **Offline Archiving (sang NAS qua NFS `TCP 2049`):** Chạy hằng đêm (vd `02:00 AM`) đẩy dữ liệu nén lên NAS, lưu giữ tối thiểu **3 năm (1,095 ngày)** (bật **WORM / Retention Lock** trên NAS chống sửa/xóa).
   - **Purging an toàn 2 ngưỡng:** (a) Chỉ tự động xóa dữ liệu Online cũ hơn **90 ngày** với điều kiện bắt buộc **"Purge ONLY AFTER Successful Archive"**; VÀ (b) **Emergency Disk Threshold** ở mức **80–85%** (cảnh báo sớm từ **70–75%** qua SNMP Trap/Email) để tự xả FIFO bảo vệ MX không treo nếu NAS gặp sự cố dài ngày.

### Giải thích bản chất kỹ thuật (Tại sao phải mở NFS Export cho cả 3 IP?)
- Trên hệ điều hành Linux của Appliance MX, khi chạy tác vụ Archiving đi ra ngoài tới NAS (`TCP 2049`), hệ thống thường sử dụng **IP vật lý chính của card mạng node đang Active** làm địa chỉ nguồn (*Source IP*) thay vì VIP!
- Nếu bạn chỉ đăng ký IP `.11` (hoặc chỉ đăng ký VIP `.10`) trên NAS Export: lúc bình thường chạy trơn tru, nhưng ngay sau khi cụm MX Failover sang `MX Secondary (.12)`, tác vụ Archive đêm đó sẽ xuất phát từ `.12` và bị NAS từ chối ngay với lỗi **`Access Denied / Permission Denied`**!
- Ngoài ra, cần lưu ý cấp đúng quyền ghi cho UID/GID của tiến trình MX (tránh lỗi `root_squash` mặc định của NFS Server) và **bắt buộc kiểm thử trong UAT:** thực hiện `impctl server ha switchover` sang `MX-2`, chạy **Test Archive** + **Test Restore 1 ngày dữ liệu** từ NAS để chứng minh quy trình sống sót 100% qua Failover!

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Hạng mục thiết kế</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Tham số cấu hình chuẩn</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">Mục đích bảo vệ vận hành &amp; Kiểm toán</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>NFS Export Whitelist (NAS)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cấp <code>rw</code> cho <strong>cả 3 IP: <code>.11</code>, <code>.12</code>, <code>.10</code></strong> + cấu hình đúng UID/GID (<code>TCP 2049</code>).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đảm bảo Archive không bao giờ gãy khi MX Failover giữa Primary và Secondary.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tầng 1: Online (MX)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Lưu nóng <strong>90 ngày</strong> trên đĩa MX (có index).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tra cứu điều tra sự cố/kiểm toán tức thì trong vài giây.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tầng 2: Offline Archive (NAS)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Archive hằng đêm lúc <code>02:00 AM</code>; lưu giữ <strong>3 năm</strong> + bật <strong>WORM / Read-only</strong>.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đáp ứng lưu trữ pháp lý 3 năm, chống ransomware/nội gián xóa log; sẵn sàng Restore khi thanh tra yêu cầu.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Dual-Threshold Purge</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Purge sau 90 ngày <strong>CHỈ KHI đã Archive thành công</strong> + Emergency FIFO ở <strong>80–85% đĩa</strong> (Alert từ 70%).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Vừa không mất log khi NAS tạm lỗi, vừa không bao giờ để MX đầy 100% đĩa bị treo!</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Quên điều kiện "chỉ Purge sau khi Archive thành công":** Nếu NFS bị đứt kết nối 1 tháng mà không ai để ý, cơ chế Purge vẫn cứ âm thầm xóa dữ liệu quá 90 ngày trên MX → **mất trắng log kiểm toán không thể khôi phục!**

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Senior — MX REST API: Lỗi Đầy phiên Đăng nhập sau 1 Ngày chạy Cronjob)</strong></summary>

### Đáp án chốt
- **Nguyên nhân gốc rễ trong code:** Script cronjob chạy mỗi 2 phút (`720 lần/ngày`), mỗi lần đều gọi `POST /SecureSphere/api/v1/auth/session` để tạo một phiên mới nhưng **QUÊN gọi `DELETE /SecureSphere/api/v1/auth/session` để đóng phiên** (hoặc lệnh `DELETE` không được bọc trong khối **`try...finally`**, nên khi gặp exception/timeout là bị bỏ qua). Hàng trăm session treo dồn lại vượt giới hạn **`Max Concurrent Sessions`** của MX, làm nghẽn toàn bộ khả năng đăng nhập cho cả Web UI lẫn REST API!
- **Cách sửa triệt để:** Bọc bắt buộc `DELETE /auth/session` trong khối **`try...finally`**, tái sử dụng **1 session duy nhất** cho cả 150 Agent trong mỗi lần chạy, thêm `timeout` + `flock` chống chồng tiến trình, và kết hợp **SNMP Trap (`UDP 162`)** cho cảnh báo tức thời thay vì poll API dày đặc mỗi 2 phút.

### Giải thích bản chất kỹ thuật & Mẫu Code Sửa Chuẩn Production

![Vòng đời phiên MX REST API (TCP 8083): POST /auth/session → GET JSON → DELETE /auth/session trong try...finally](./assets/bai09-ans-siem-cef-ldaps-api-flow.svg)

```python
# MẪU SỬA CHUẨN PRODUCTION: 1 Session duy nhất + BẮT BUỘC đóng phiên trong finally!
import os, requests

MX_URL = os.environ["IMPERVA_MX_URL"].rstrip("/")
session = requests.Session()
session.verify = os.environ.get("IMPERVA_CA_BUNDLE", True)
session_id = None

try:
    # 1. Mở DUY NHẤT 1 phiên cho toàn bộ chu kỳ kiểm tra 150 Agents
    r = session.post(
        f"{MX_URL}/SecureSphere/api/v1/auth/session",
        auth=(os.environ["IMPERVA_API_USER"], os.environ["IMPERVA_API_PASS"]),
        timeout=15,
    )
    r.raise_for_status()
    session_id = r.json()["session-id"]
    headers = {"Cookie": session_id, "Accept": "application/json"}

    # 2. Lấy danh sách toàn bộ 150 Agents trong ĐÚNG 1 request GET (không lặp mở 150 phiên!)
    agents = session.get(
        f"{MX_URL}/SecureSphere/api/v1/conf/agents", headers=headers, timeout=20
    ).json().get("agents", [])
    # ... xử lý logic cảnh báo ...

finally:
    # 3. LUÔN LUÔN giải phóng session dù bước 2 thành công hay văng Exception/Timeout!
    if session_id:
        try:
            session.delete(
                f"{MX_URL}/SecureSphere/api/v1/auth/session",
                headers={"Cookie": session_id},
                timeout=10,
            )
        except requests.RequestException:
            pass
```

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:8%;">#</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:32%;">Điểm khắc phục bắt buộc</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:60%;">Tác dụng kỹ thuật</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Đóng phiên trong <code>try...finally</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Triệt tiêu 100% rò rỉ phiên API kể cả khi script bị lỗi giữa chừng hoặc gặp lỗi HTTP 5xx/Timeout.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>1 Session cho toàn bộ 150 Agents</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tuyệt đối không mở vòng lặp đăng nhập mới cho từng Agent; gọi 1 lệnh <code>GET /conf/agents</code> lấy toàn bộ danh sách.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Giãn lịch Poll + Dùng SNMP Trap</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cảnh báo sự cố Agent tức thời nên dùng <strong>SNMP Trap (<code>UDP 162</code>)</strong>; API poll chỉ cần chạy 5–10 phút/lần kèm khóa <code>flock</code> tránh chạy chồng lấn.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tách User <code>api_automation</code> tối thiểu</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Không dùng chung tài khoản <code>admin</code>; chỉ cấp quyền Read-Only cho script kiểm tra sức khỏe và giới hạn IP gọi cổng <code>8083</code> bằng Firewall.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Đặt `DELETE /auth/session` ở cuối hàm mà KHÔNG có `try...finally`:** Khi test thủ công thấy đóng phiên tốt, nhưng lên Production chỉ cần mạng chập chờn văng `Timeout` vài chục lần trong ngày là lại đầy phiên như cũ!

</details>

<details>
<summary><strong>Xem đáp án Bài tập Mini Phần B (Kiến trúc Kiểm soát EPS: Ngân sách 500 EPS cho 12,000 SQL/giây)</strong></summary>

### Đáp án chốt
Tuyệt đối **không đẩy luồng Audit thô `12,000 SQL/s` sang SIEM** (vượt gấp **24 lần** ngân sách 500 EPS và gấp đôi toàn bộ license 5,000 EPS của cả Ngân hàng!). Phải thiết kế **Kiến trúc Phân luồng 2 Đích (Tiered Logging)**:
- **Đích 1 — SIEM (Syslog TLS `6514`, CEF/LEEF):** Chỉ đẩy **Cảnh báo An ninh + Sức khỏe Hệ thống + Audit trọng yếu đã lọc/gộp** → tổng thực tế chỉ khoảng **`50 – 250 EPS`** (dư biên an toàn cực lớn dưới trần `500 EPS`!).
- **Đích 2 — Imperva MX Online + NAS Archive (hoặc DSF Hub):** Lưu toàn bộ **Audit khối lượng lớn của App Pool** (đã bật **Audit Aggregation**) phục vụ điều tra ngược và tuân thủ 1–5 năm, hoàn toàn **không tốn tiền license EPS của SIEM**!

![Kiến trúc Phân luồng 2 Đích (Tiered Logging) giữ SIEM dưới 500 EPS và Vòng lặp Điều tra Ngược của SOC giữa SIEM và MX/NAS](./assets/bai09-ans-mini-500eps-tiered-logging.svg)

### 1 & 2. Bảng Phân luồng Dữ liệu 2 Đích (SIEM vs MX/NAS Archive)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:16%;">Đích đến</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:34%;">Nhóm dữ liệu phân luồng</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:30%;">Kỹ thuật kiểm soát EPS</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:20%;">Ước lượng EPS</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;" rowspan="5"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">ĐẨY SANG SIEM</span><br><em>(TLS <code>6514</code>)</em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>1. Security Policy Alerts &amp; CAV</strong> (SQLi, Service Account Abuse, Mass Extract, Virtual Patching, Profile Deviation High/Critical)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tuning 0 False Positive + dùng <strong>CAV</strong> để chỉ bắn sự kiện chắc chắn.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>~1 – 15 EPS</strong></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>2. System Health Events</strong> (Agent Disconnected/Bypass, GW Down, HA Failover, Disk &gt;80%)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chỉ phát sinh khi có sự cố hạ tầng (lưu lượng cực nhỏ nhưng tối quan trọng).</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>&lt; 1 EPS</strong></td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3. Privileged Activity (DBA)</strong> (<code>SYS</code>, <code>sa</code>, <code>dba_*</code>)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ghi 100% Full SQL (tắt Aggregation) nhưng số lượng phiên DBA rất thấp.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>~10 – 60 EPS</strong></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>4. DDL / DCL Changes</strong> (<code>CREATE/ALTER/DROP/GRANT/REVOKE</code>)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Loại trừ bảng tạm <code>TMP_*</code> của ETL; đẩy 100% lệnh thật để đối soát Change Ticket.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>&lt; 5 EPS</strong></td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>5. Failed Logins &amp; Human Sensitive Access</strong> (người thật đọc bảng PAN/CCCD)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bật <strong>Aggregation 1 phút</strong> cho Failed Login chống bão log khi App sai mật khẩu.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>~15 – 100 EPS</strong><br><em>(Tổng SIEM: ~30–180 EPS &lt;&lt; 500!)</em></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">CHỈ LƯU MX / NAS</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Lưu lượng <code>SELECT</code> / <code>DML</code> của Application Pool</strong> (Core Banking, Card Switch) trên bảng nghiệp vụ nhạy cảm.</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Bật Audit Aggregation (1–5 phút)</strong> trên MX (giảm 80–95% đĩa), giữ Online 90 ngày + đẩy Archive nén ra NAS 1–5 năm.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>0 EPS SIEM</strong><br><em>(xử lý ~4,000 SQL/s gốc)</em></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#1e293b; color:#cbd5e1; padding:2px 7px; border-radius:4px; font-weight:700;">DROP / IGNORE</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Healthcheck &amp; Danh mục công khai</strong> (<code>SELECT 1 FROM DUAL</code>, đọc tỷ giá/tham số công khai từ App).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bỏ qua ngay tại Gateway (Exclusion Filter) — không lưu cả MX lẫn SIEM.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>0 EPS / 0 Disk</strong><br><em>(cắt ~7,800 SQL/s)</em></td>
    </tr>
  </tbody>
</table>

### 3. Quy trình SOC Phối hợp SIEM ↔ MX/NAS để Điều tra Ngược Sự cố Rò rỉ Dữ liệu
1. **Phát hiện tức thời & Tương quan đa nguồn trên SIEM:** SIEM nhận ngay Alert CEF/LEEF mức Critical từ Imperva (vd: `SEC-03-MASS-EXTRACT` hoặc `SEC-01-SVC-ACC-ABUSE`) → SOC lập tức đối chiếu chéo với log **Active Directory, VPN, Firewall, PAM và EDR** để định danh chính xác nhân sự, thiết bị nguồn và đường xâm nhập.
2. **Trích xuất 4 khóa truy vết từ Alert SIEM:** Lấy chính xác `Timestamp`, `Source IP`, `DB User / OS User`, và `DB Service / Table`.
3. **Đào sâu toàn bộ chuỗi SQL trên Imperva MX Online (sự cố trong 90 ngày):** Đăng nhập MX (tài khoản SOC/Auditor) vào *Audit Analytics* lọc theo `Session ID / Source IP / DB User` trong cửa sổ trước & sau sự cố (vd `±24 giờ`) để xem **đầy đủ từng câu lệnh SQL**, kể cả các câu `SELECT` trinh sát nhỏ không kích hoạt cảnh báo SIEM!
4. **Khôi phục dữ liệu lịch sử từ NAS Archive (nếu tấn công âm thầm kéo dài > 90 ngày):** Xác định mốc ngày kẻ tấn công bắt đầu xâm nhập từ SIEM → vào MX bấm **Restore Archive** đúng những ngày đó từ NAS nạp lại vào Online Storage để dựng lại toàn bộ bức tranh tấn công từ ngày đầu.
5. **Đóng gói bằng chứng pháp lý:** Xuất báo cáo PDF/CSV kèm toàn văn SQL, `Bind Variables` và tổng số dòng dữ liệu bị trích xuất phục vụ báo cáo CISO, Kiểm toán và Cơ quan chức năng.

### Bẫy hay nhầm
- **Chỉ nhìn con số `12,000 SQL/s` rồi xin nâng license SIEM thay vì lọc trên Imperva:** Tốn hàng trăm nghìn USD vô ích mà SOC vẫn bị ngập trong rác kỹ thuật không tìm nổi tấn công thật!
- **Tắt luôn việc đẩy Security Alert & DBA Activity sang SIEM vì sợ vượt 500 EPS:** Biến Imperva thành "ốc đảo" tách rời SOC — khi có tấn công thật xảy ra nửa đêm, không ai trực màn hình MX để ứng cứu kịp thời!

</details>
