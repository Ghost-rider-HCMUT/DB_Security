# BÀI 4 (A–Z DEEP DIVE): Database Căn bản & Các Hình thức Tấn công CSDL cho Kỹ sư DB Security

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 1: Nền tảng Hạ tầng
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Dự án Ngân hàng (Imperva DAM `v14.19` / DSF)
- **Tài liệu liên quan trong máy:** [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md) | [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [DS-SecureSphere-DSG0707LK-VI.md](file:///d:/Engify/docs/security_db/DS-SecureSphere-DSG0707LK-VI.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DBMS / DBA</strong> <em>(Database Management System / Database Administrator)</em>: Hệ quản trị CSDL và kỹ sư quản trị CSDL.</li>
    <li><strong>RDBMS / NoSQL</strong> <em>(Relational DBMS / Not Only SQL)</em>: CSDL quan hệ dạng bảng chuẩn ACID và CSDL phi quan hệ (Document/Key-Value).</li>
    <li><strong>RAC / AlwaysOn</strong> <em>(Real Application Clusters / Availability Group)</em>: Kiến trúc cụm sẵn sàng cao của Oracle và MS SQL Server.</li>
    <li><strong>SQL</strong> <em>(Structured Query Language)</em>: Ngôn ngữ truy vấn CSDL gồm 4 nhóm <strong>DDL</strong> (Cấu trúc), <strong>DML</strong> (Dữ liệu), <strong>DCL</strong> (Phân quyền), <strong>TCL</strong> (Giao dịch).</li>
    <li><strong>TCP / IPC</strong> <em>(Transmission Control Protocol / Inter-Process Communication)</em>: Đường kết nối qua mạng và đường kết nối cục bộ nội bộ OS.</li>
    <li><strong>SYSDBA</strong> <em>(System Database Administrator)</em>: Đặc quyền quản trị tối cao nhất trên Oracle DB.</li>
    <li><strong>MX / DAM</strong> <em>(Management Server / Database Activity Monitoring)</em>: Máy chủ quản trị trung tâm và hệ thống giám sát hoạt động CSDL.</li>
    <li><strong>UUT</strong> <em>(Universal User Tracking)</em>: Tính năng truy vết đúng người dùng cuối xuyên qua Connection Pooling.</li>
    <li><strong>pgaudit</strong> <em>(PostgreSQL Audit Extension)</em>: Tiện ích mở rộng ghi log kiểm toán gốc của PostgreSQL.</li>
    <li><strong>SQLi / CVE</strong> <em>(SQL Injection / Common Vulnerabilities and Exposures)</em>: Tấn công tiêm mã SQL và mã định danh lỗ hổng bảo mật.</li>
    <li><strong>UAT</strong> <em>(User Acceptance Testing)</em>: Kiểm thử nghiệm thu cùng khách hàng trước khi đưa vào vận hành.</li>
  </ul>
</div>

Là Kỹ sư Triển khai & Tích hợp DB Security, bạn **không cần phải viết SQL tối ưu báo cáo tài chính giỏi như một Senior DBA** — nhưng bạn **BẮT BUỘC phải hiểu cấu tạo bên trong của một hệ quản trị CSDL (DBMS)** và **tư duy của kẻ tấn công CSDL**.

Nếu không nắm chắc kiến thức bài này, bạn sẽ liên tục vấp ngã trên dự án thật:
- Không phân biệt được **Network Connection (TCP)** vs **Local Connection (IPC / Oracle Bequeath)** → thiết kế sai mô hình triển khai, bỏ lọt toàn bộ thao tác `sqlplus / as sysdba` của DBA!
- Không phân biệt **DDL, DML, DCL, TCL** → viết Audit Policy "bắt tất cả" làm nổ ổ cứng MX trong 2 ngày, hoặc ngược lại bỏ sót lệnh `GRANT DBA` (DCL) gây leo thang đặc quyền.
- Không hiểu **Connection Pooling** → khi khách hàng hỏi *"Sao log Imperva chỉ hiện mỗi tài khoản `app_core_svc` mà không biết nhân viên nào bấm nút?"*, bạn sẽ không biết giải thích và cấu hình tính năng **Universal User Tracking (UUT)**.
- Không hiểu bản chất **SQL Injection (Union, Boolean Blind, Time-based)** hay **CVE Buffer Overflow** → không biết cách giả lập bài test UAT nghiệm thu chặn tấn công cho hội đồng Ngân hàng!

**Học xong bài này, bạn sẽ nắm chắc từ gốc đến ngọn:**
1. Phân loại **RDBMS vs NoSQL** và các hệ quản trị CSDL phổ biến nhất tại Ngân hàng (**Oracle RAC**, **MS SQL AlwaysOn**, **IBM DB2**, **PostgreSQL**, **MySQL**, **MongoDB**).
2. Kiến trúc **Client–Server**, cơ chế **Listener & Port mặc định**, và sự khác biệt sống còn giữa **Network Path (TCP/TLS)** vs **Local Path (IPC / Shared Memory / Bequeath)**.
3. Giải phẫu **4 nhóm lệnh SQL (`DDL`, `DML`, `DCL`, `TCL`)** và chiến lược Audit/Alert riêng của Imperva DAM cho từng nhóm.
4. Hệ thống **User, Role, Schema, Privilege**, các tài khoản siêu đặc quyền (`SYSDBA`, `sa`, `postgres`), **Excessive Privileges**, **Dormant Accounts** và bài toán **Connection Pooling → UUT**.
5. **Native Database Audit** (Oracle Unified Audit, MSSQL Audit, `pgaudit`) và **4 hạn chế chí mạng**.
6. Giải phẫu chi tiết **5 nhóm tấn công CSDL kinh điển**: **SQL Injection** (kèm payload ví dụ thật), **Privilege Escalation**, **Insider Data Exfiltration**, **Brute-force**, và **Buffer Overflow / DBMS CVEs** (cơ chế **Virtual Patching**).

<div style="clear:both;"></div>

---

## 2. Giải phẫu Kiến thức Database & Tấn công CSDL từ A–Z (Deep Dive)

![Kiến trúc DBMS Client-Server, 2 đường kết nối, SQL Injection và Native Audit vs Imperva DAM](./assets/bai04-db-architecture-sqli-audit.svg)

### 2.1. RDBMS vs NoSQL & Bản đồ DBMS trong Ngân hàng

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>ACID</strong> <em>(Atomicity, Consistency, Isolation, Durability)</em>: 4 tính chất bắt buộc đảm bảo an toàn giao dịch tiền tệ trong RDBMS.</li>
    <li><strong>eKYC</strong> <em>(Electronic Know Your Customer)</em>: Định danh khách hàng điện tử (thường dùng NoSQL lưu JSON).</li>
    <li><strong>HA</strong> <em>(High Availability)</em>: Kiến trúc sẵn sàng cao (Oracle RAC, AlwaysOn AG, DB2 HADR).</li>
    <li><strong>SCAN IP / VIP</strong> <em>(Single Client Access Name / Virtual IP)</em>: Địa chỉ IP ảo đại diện cho cụm Oracle RAC hoặc MS SQL Listener.</li>
    <li><strong>NNE / ASO</strong> <em>(Native Network Encryption / Advanced Security Option)</em>: Cơ chế mã hóa đường truyền gốc tích hợp sẵn của Oracle.</li>
    <li><strong>DSF Hub</strong> <em>(Data Security Fabric Hub)</em>: Nền tảng giám sát hợp nhất hỗ trợ thu log không cần Agent (Agentless) cho Cloud DB.</li>
  </ul>
</div>

1. **RDBMS (CSDL Quan hệ — Relational DBMS):** Tổ chức dữ liệu chặt chẽ thành **Bảng (`Table`)**, **Hàng (`Row`)**, **Cột (`Column`)**, liên kết bằng khóa chính/khóa ngoại và đảm bảo tính toàn vẹn giao dịch **ACID** (*Atomicity, Consistency, Isolation, Durability*) → **bắt buộc dùng cho giao dịch tiền tệ / hạch toán Ngân hàng** (chuyển khoản trừ tiền tài khoản A thì chắc chắn phải cộng tài khoản B, không được mất tiền giữa đường!).
2. **NoSQL (Non-relational):** Lưu dạng Document (JSON như **MongoDB**), Key-Value (**Redis**), Wide-Column (**Cassandra**) → tốc độ siêu cao, linh hoạt cấu trúc → dùng cho eKYC, Session Mobile Banking, Cache, Log phân tích.

<div style="clear:both;"></div>

**Bảng tổng hợp các DBMS "gặp hằng ngày" trên dự án Imperva tại Ngân hàng:**

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:20%;">DBMS</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:13%;">Port mặc định</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:17%;">Superuser / Admin</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Kiến trúc HA điển hình</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:26%;">Lưu ý đặc biệt cho Kỹ sư Imperva SI</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Oracle Database</strong><br/><em>(12c / 19c / 21c)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">1521</span><br/><em>(TLS: 2484)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>SYS</code> (<code>SYSDBA</code>)<br/><code>SYSTEM</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Oracle RAC</strong> (Active–Active nhiều Node + <strong>SCAN IP</strong>) &amp; Data Guard</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Phải cài Agent lên <strong>TẤT CẢ các Node RAC</strong>; bắt cả kết nối <strong>Bequeath</strong> (<code>sqlplus / as sysdba</code>) &amp; Oracle NNE/ASO!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>MS SQL Server</strong><br/><em>(2016 / 2019 / 2022)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">1433</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>sa</code><br/><code>sysadmin</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>AlwaysOn Availability Group (AG)</strong> + Listener VIP</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cẩn thận Named Instance dùng <strong>Dynamic Port</strong>; hỗ trợ bắt cả Windows Auth (Kerberos/NTLM) lẫn SQL Auth.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>PostgreSQL</strong><br/><em>(13 / 14 / 15 / 16)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">5432</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>postgres</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Patroni / Streaming Replication + HAProxy</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Rất hay bật TLS mặc định và DBA dùng local <strong>Unix Domain Socket</strong> (<code>psql</code>) → Agent Global Mode bắt trọn.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>IBM DB2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">50000</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>db2inst1</code><br/><code>SECADM</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">HADR / pureScale (thường chạy trên AIX hoặc RHEL)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra kỹ OS <strong>AIX vs Linux</strong> và kiến trúc CPU (<code>ppc64le</code> vs <code>x86_64</code>) khi chọn bộ cài Agent.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>MySQL / MariaDB</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">3306</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>root</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">InnoDB Cluster / Galera / Master-Slave</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chú ý kết nối local qua <code>/var/lib/mysql/mysql.sock</code> và giao thức mã hóa TLS 1.3.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>MongoDB (NoSQL)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#c4b5fd; padding:2px 7px; border-radius:4px; font-weight:700;">27017</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>root</code> / <code>userAdmin</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Replica Set / Sharded Cluster / Atlas Cloud</td>
      <td style="padding:8px 10px; border:1px solid #334155;">On-prem dùng DAM Agent; MongoDB Atlas Cloud dùng <strong>DSF Hub (Agentless)</strong>.</td>
    </tr>
  </tbody>
</table>

---

### 2.2. Kiến trúc Client–Server & 2 Đường Kết nối Sống còn (TCP vs Local IPC)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>TCP / TLS</strong> <em>(Transmission Control Protocol / Transport Layer Security)</em>: Giao thức kết nối mạng và mã hóa đường truyền tới cổng Listener.</li>
    <li><strong>TNS / TDS</strong> <em>(Transparent Network Substrate / Tabular Data Stream)</em>: Giao thức truyền SQL tầng ứng dụng đặc trưng của Oracle và MS SQL Server.</li>
    <li><strong>SSMS</strong> <em>(SQL Server Management Studio)</em>: Công cụ giao diện quản trị và chạy SQL trên MS SQL Server.</li>
    <li><strong>SPAN / TAP</strong> <em>(Switched Port Analyzer / Test Access Point)</em>: Cơ chế sao chép thụ động gói tin mạng trên Switch hoặc dây quang.</li>
    <li><strong>IPC</strong> <em>(Inter-Process Communication)</em>: Giao tiếp nội bộ giữa các tiến trình qua OS Pipe / Shared Memory / Unix Socket — không tạo gói TCP.</li>
    <li><strong>SSH</strong> <em>(Secure Shell)</em>: Giao thức đăng nhập dòng lệnh từ xa có mã hóa vào OS máy chủ DB.</li>
  </ul>
</div>

Mọi câu lệnh đi vào Database Server chỉ có thể đi qua **1 trong 2 con đường**:

1. **Con đường 1 — Kết nối Mạng (Network Connection qua TCP/TLS):**
   - App Server hoặc máy trạm dùng công cụ (`SQL Developer`, `Toad`, `SSMS`, `DBeaver`) gửi gói tin TCP tới **DB Listener** đang lắng nghe trên Port (`1521`, `1433`, `5432`...).
   - **DB Listener** đóng vai trò "lễ tân": nhận kết nối → bàn giao cho một **Server Process** xử lý xác thực và thực thi SQL.
   - *Đặc điểm:* Có thể giám sát bằng SPAN (nếu không mã hóa TLS 1.3), Inline Bridge, hoặc **Imperva Agent**.
2. **Con đường 2 — Kết nối Cục bộ (Local Connection qua IPC / Shared Memory / Bequeath):**
   - DBA SSH trực tiếp vào máy chủ OS Linux/Windows đang cài DB (hoặc ngồi trước Console), rồi gõ:
     - Trên Oracle: `sqlplus / as sysdba` (sử dụng giao thức **Oracle Bequeath** — tạo trực tiếp Server Process và nói chuyện qua **OS Pipe / Shared Memory**, **BỎ QUA HOÀN TOÀN DB Listener**!).
     - Trên PostgreSQL / MySQL: gõ `psql` hoặc `mysql` không có `-h` → đi qua **Unix Domain Socket** (`/tmp/.s.PGSQL.5432` hoặc `mysql.sock`).
     - Trên MS SQL Server (Windows): kết nối **Shared Memory / Named Pipes** từ chính máy chủ DB.
   - 👉 **Điểm chí mạng cho dân DB Security:** Đường này **không tạo ra 1 byte gói tin mạng TCP nào**! Do đó mọi Firewall mạng, Network TAP, Switch SPAN hay Gateway Inline đều **MÙ 100%**. **Chỉ có Imperva Agent cài trực tiếp trên OS máy chủ DB mới bắt được đường này!**

<div style="clear:both;"></div>

---

### 2.3. Giải phẫu 4 Nhóm Lệnh SQL & Cách Imperva DAM Giám sát Từng Nhóm

Không phải câu lệnh SQL nào cũng có mức độ rủi ro như nhau. Hiểu 4 nhóm SQL là nền tảng để bạn viết **Audit Policy & Security Policy** trên Imperva MX mà không làm quá tải hệ thống:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:14%;">Nhóm SQL</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Các câu lệnh tiêu biểu</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:26%;">Tác động lên CSDL</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:36%;">Chiến lược Giám sát trên Imperva DAM</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 8px; border-radius:4px; font-weight:700;">DDL</span><br/><em>Definition</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>, <code>TRUNCATE</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tạo, sửa cấu trúc hoặc <strong>xóa sổ toàn bộ bảng/schema</strong> (<code>TRUNCATE</code> xóa sạch không rollback được!)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Audit 100% + Alert Real-time sang SIEM!</strong> Tần suất thấp nhưng cực nguy hiểm — mọi lệnh DDL trên Production phải khớp với phiếu Change Request (CR).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">DCL</span><br/><em>Control</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>GRANT</code>, <code>REVOKE</code>, <code>CREATE USER</code>, <code>ALTER USER</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cấp/thu hồi quyền hạn, tạo tài khoản backdoor hoặc <strong>leo thang đặc quyền</strong> (<code>GRANT DBA TO...</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Audit 100% + High Alert / Chặn (Block)</strong> nếu chạy ngoài khung giờ CR hoặc không từ tài khoản được ủy quyền!</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">DML</span><br/><em>Manipulation</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>SELECT</code>, <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đọc, thêm, sửa, xóa dữ liệu hàng ngày (chiếm <strong>98%+ tổng lưu lượng</strong> CSDL!)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Lọc thông minh (Selective Audit):</strong> Audit <code>SELECT/UPDATE/DELETE</code> trên <strong>bảng dữ liệu nhạy cảm</strong> (PII/Thẻ/Số dư), kiểm soát theo ngưỡng số dòng trả về (<em>Row Count &gt; 1,000</em>) và theo dõi mọi DML của DBA.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#c4b5fd; padding:2px 8px; border-radius:4px; font-weight:700;">TCL</span><br/><em>Transaction</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>COMMIT</code>, <code>ROLLBACK</code>, <code>SAVEPOINT</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chốt lưu vĩnh viễn hoặc hủy bỏ chuỗi lệnh thay đổi dữ liệu</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thường <strong>không cần Audit riêng lẻ</strong> (tránh phình log vô ích), chỉ theo dõi trong ngữ cảnh phiên giao dịch nếu cần điều tra sâu.</td>
    </tr>
  </tbody>
</table>

---

### 2.4. User, Role, Schema, Đặc quyền & Bài toán Connection Pooling (UUT)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>URM</strong> <em>(User Rights Management)</em>: Module Imperva quét phân quyền DB nhằm phát hiện quyền quá tay (Excessive) và tài khoản ngủ đông (Dormant).</li>
    <li><strong>UUT</strong> <em>(Universal User Tracking)</em>: Cơ chế truy vết chính xác người dùng cuối (End-User) xuyên qua hồ kết nối dùng chung (Connection Pooling).</li>
    <li><strong>WAF</strong> <em>(Web Application Firewall)</em>: Tường lửa ứng dụng Web, tương quan phiên App-to-DB với DAM để lấy danh tính nhân viên.</li>
    <li><strong>DBMS_SESSION</strong> <em>(Oracle Session Package)</em>: Gói hàm hệ thống cho phép App gán mã nhân viên thật (<code>SET_IDENTIFIER</code>) vào phiên DB.</li>
  </ul>
</div>

- **Schema:** Giống như một "ngăn tủ logic" chứa tập hợp các bảng, view, stored procedure thuộc về một phân hệ (vd Schema `CORE_BANKING`, Schema `CARD_DATA`).
- **User vs Role vs Privilege:**
  - **Privilege (Quyền):** Quyền thực thi một hành động cụ thể (`SELECT ON core.customers`, `DROP ANY TABLE`).
  - **Role (Vai trò):** Một nhóm quyền đóng gói lại (vd `ROLE_TELLER_READ`, `ROLE_DBA`) để gán cho nhiều User dễ quản lý.
- **3 "Ổ bệnh" phân quyền hay gặp nhất khi chạy Imperva URM (User Rights Management):**
  1. **Excessive Privileges (Quyền quá tay):** Một lập trình viên báo cáo chỉ cần đọc bảng thống kê nhưng lại được cấp `SELECT ANY TABLE` hoặc quyền `DBA`.
  2. **Dormant Accounts (Tài khoản ngủ đông):** Tài khoản của nhân viên đã nghỉ việc hoặc vendor dự án từ 2 năm trước không bị khóa — "mỏ vàng" cho hacker dùng ẩn mình mà không ai để ý!
  3. **Shared Service Accounts & Connection Pooling:**
     - Để tăng tốc độ, ứng dụng Mobile Banking / Core App **không mở 10,000 kết nối DB cho 10,000 khách hàng/giao dịch viên**. Thay vào đó, App mở sẵn một hồ chứa **Connection Pool** (vd 50 kết nối) dùng chung **1 tài khoản dịch vụ duy nhất** là `app_core_svc`.
     - **Hậu quả:** Nhìn dưới góc độ DB, 100% câu lệnh đều do ông `app_core_svc` chạy! Nếu một giao dịch viên nội bộ lợi dụng ứng dụng tra cứu trái phép thông tin tài khoản của người nổi tiếng, DB hoàn toàn không biết nhân viên nào bấm nút!
     - 👉 **Lời giải của Imperva — Universal User Tracking (UUT):** Imperva đọc trường định danh người dùng cuối được gắn kèm (qua **App-to-DB correlation với WAF**, qua **Client Identifier / `DBMS_SESSION.SET_IDENTIFIER`** hoặc cookie/header tầng App) để ghi vào log Audit đúng **End-User thật (vd `teller_nguyenvana`)** thay vì chỉ hiện `app_core_svc`!

<div style="clear:both;"></div>

---

### 2.5. Native Database Audit & 4 Hạn chế Chí mạng

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>FGA</strong> <em>(Fine-Grained Auditing)</em>: Cơ chế ghi kiểm toán theo điều kiện chi tiết có sẵn trong Oracle (<code>DBMS_FGA</code>).</li>
    <li><strong>pgaudit</strong> <em>(PostgreSQL Audit Extension)</em>: Phần mở rộng ghi log kiểm toán gốc trên PostgreSQL.</li>
    <li><strong>I/O</strong> <em>(Input/Output)</em>: Hoạt động đọc/ghi ổ đĩa dễ bị nghẽn khi bật Native Audit ngay trên DB Production.</li>
    <li><strong>SoD</strong> <em>(Separation of Duties)</em>: Nguyên tắc phân tách trách nhiệm — DBA không thể tự tắt hoặc xóa log giám sát mình.</li>
    <li><strong>ML</strong> <em>(Machine Learning)</em>: Học máy tự động phát hiện hành vi truy cập CSDL bất thường.</li>
    <li><strong>TCP RST</strong> <em>(TCP Reset)</em>: Gói tin ép ngắt kết nối mạng tức thời để chặn phiên đang đánh cắp dữ liệu.</li>
  </ul>
</div>

Mỗi DBMS đều có tính năng ghi log tích hợp sẵn:
- **Oracle:** Unified Auditing (`AUDIT_TRAIL`), Fine-Grained Auditing (`DBMS_FGA`).
- **MS SQL Server:** SQL Server Audit (dựa trên Extended Events).
- **PostgreSQL:** Extension `pgaudit`.

Tuy nhiên, tại sao các Ngân hàng vẫn bắt buộc triển khai **External DAM (Imperva)**? Vì Native Audit dính đúng **4 hạn chế chí mạng**:
1. **Đốt tài nguyên DB Production (10%–30% CPU & Disk I/O):** Ghi log ngay trên cùng CPU và ổ đĩa đang chạy giao dịch Core Banking — đặc biệt thảm họa khi bật ghi `SELECT` trên các bảng lớn.
2. **Vi phạm Separation of Duties (SoD):** DBA (`SYSDBA` / `sa` / `postgres`) có quyền `NOAUDIT`, sửa cấu hình, hoặc xóa thẳng file/bảng audit trên máy chủ DB.
3. **Phân mảnh đa nền tảng (Heterogeneous Silos):** Mỗi hãng DBMS có cú pháp bật audit, vị trí lưu và định dạng log hoàn toàn khác nhau — không thể tạo báo cáo tuân thủ hợp nhất cho toàn Ngân hàng.
4. **Chỉ ghi hậu kiểm — KHÔNG có phòng vệ chủ động:** Native Audit chỉ ghi lại "kẻ trộm đã lấy tiền rồi" chứ không thể phân tích hành vi ML, không thể chặn SQL Injection, không có **Virtual Patching** và không thể bắn `TCP RST` cắt đứt phiên đang đánh cắp dữ liệu!

<div style="clear:both;"></div>

---

### 2.6. Giải phẫu 5 Hình thức Tấn công CSDL Kinh điển (Kèm Payload Thật)

#### 1. SQL Injection (SQLi) — "Vua của các lỗ hổng đánh vào CSDL"
Xảy ra khi lập trình viên ghép chuỗi dữ liệu người dùng nhập thẳng vào câu lệnh SQL thay vì dùng **Prepared Statement / Parameterized Query**. Giả sử mã nguồn ứng dụng viết:
```sql
SELECT user_id, role FROM users WHERE username = '$INPUT_USER' AND password = '$INPUT_PASS';
```

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:22%;">Loại SQL Injection</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:36%;">Payload tấn công ví dụ thật</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:42%;">Cơ chế hoạt động &amp; Cách Imperva phát hiện</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. Auth Bypass (Tautology)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>admin' OR '1'='1' --</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Ký tự <code>--</code> biến phần kiểm tra <code>AND password=...</code> thành chú thích; mệnh đề <code>'1'='1'</code> luôn ĐÚNG → đăng nhập thẳng vào tài khoản <code>admin</code> không cần mật khẩu!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. In-band Union-Based</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>' UNION SELECT card_no, cvv FROM cards --</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nối thêm kết quả từ bảng nhạy cảm khác (<code>cards</code>, <code>customers</code>) trả thẳng ra màn hình web. Imperva Parser bắt ngay cấu trúc <code>UNION SELECT</code> bất thường lệch Profile!</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>3. In-band Error-Based</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>' AND 1=CAST((SELECT version()) AS INT) --</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cố tình ép DBMS sinh lỗi chuyển kiểu để lộ tên phiên bản DB, tên bảng/cột ngay trong thông báo lỗi trả về.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>4. Boolean-Based Blind</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>' AND SUBSTR(password,1,1)='a' --</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Web không hiện lỗi cũng không in bảng; hacker dò từng ký tự mật khẩu bằng cách xem trang web trả về Đúng hay Sai (cần gửi hàng ngàn query → Imperva Profile + Rate Limit tóm gọn!).</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>5. Time-Based Blind</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>' AND 1=(SELECT 1 FROM pg_sleep(5)) --</code><br/><em>(MSSQL: <code>WAITFOR DELAY '0:0:5'</code>)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nếu ký tự đoán đúng thì bắt DB ngủ 5 giây rồi mới trả lời. Imperva DBF chặn ngay các hàm nguy hiểm (<code>pg_sleep</code>, <code>WAITFOR DELAY</code>, <code>DBMS_PIPE</code>) từ ứng dụng thông thường!</td>
    </tr>
  </tbody>
</table>

#### 2. Leo thang Đặc quyền (Privilege Escalation)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SQLi</strong> <em>(SQL Injection)</em>: Tiêm cú pháp SQL độc hại vào dữ liệu đầu vào để vượt xác thực hoặc đánh cắp dữ liệu.</li>
    <li><strong>DBF</strong> <em>(Database Firewall)</em>: Tường lửa CSDL Imperva chặn truy vấn bất thường và hàm nguy hiểm.</li>
    <li><strong>CSV</strong> <em>(Comma-Separated Values)</em>: Định dạng tệp bảng thường bị nội gián dùng để xuất trộm hàng loạt dữ liệu.</li>
    <li><strong>DRA</strong> <em>(Data Risk Analytics)</em>: Máy chủ học máy (ML) phát hiện hành vi rút trộm dữ liệu và lạm dụng tài khoản dịch vụ.</li>
    <li><strong>CVE</strong> <em>(Common Vulnerabilities and Exposures)</em>: Mã định danh chuẩn hóa các lỗ hổng phần mềm DBMS đã công bố.</li>
    <li><strong>RCE</strong> <em>(Remote Code Execution)</em>: Lỗ hổng cực nghiêm trọng cho phép hacker thực thi mã từ xa trên máy chủ DB.</li>
    <li><strong>Oracle CPU</strong> <em>(Critical Patch Update)</em>: Gói bản vá bảo mật định kỳ hằng quý của Oracle.</li>
    <li><strong>ADC</strong> <em>(Application Defense Center)</em>: Trung tâm nghiên cứu của Imperva cung cấp chữ ký SQLi và Virtual Patching.</li>
  </ul>
</div>

- **Vertical (Chiều dọc):** User thường hoặc tài khoản dịch vụ khai thác lỗ hổng Stored Procedure (vd `AUTHID DEFINER` trên Oracle) hoặc chạy lệnh DCL `GRANT DBA TO hacker` để nâng lên quyền `SYSDBA`/`sa`.
- **Horizontal (Chiều ngang):** Tài khoản chi nhánh A đọc trộm dữ liệu khách hàng thuộc chi nhánh B.

#### 3. Đánh cắp Dữ liệu Nội bộ (Insider Data Exfiltration)
- Nhân sự nội bộ (DBA, Dev, nhân viên vận hành) dùng tài khoản hợp lệ chạy:
  - `SELECT * FROM core.customers` (kéo hàng trăm nghìn dòng ra file CSV qua SQL Developer/Toad);
  - Hoặc chạy công cụ xuất dữ liệu hàng loạt: **`expdp` / `datapump`** (Oracle), **`bcp`** (MSSQL), **`pg_dump`** (PostgreSQL), hoặc copy trực tiếp file backup `.dmp`/`.bak`!
- 👉 **Imperva chống bằng:** Policy giới hạn **Response Size / Row Count** (vd cảnh báo/chặn nếu 1 câu `SELECT` kéo > 5,000 dòng từ tool cá nhân) + **DRA Machine Learning** phát hiện *Excessive Database Record Access* & *Service Account Abuse*.

#### 4. Brute-Force & Credential Stuffing
- Kẻ tấn công trong mạng nội bộ dùng công cụ tự động thử hàng nghìn cặp user/mật khẩu liên tục vào cổng `1521`/`1433`/`5432` → Imperva phát hiện chuỗi **Failed Logins vượt ngưỡng** (vd > 10 lần trong 1 phút từ cùng IP nguồn) và lập tức bắn Alert + `TCP RST` cắt kết nối!

#### 5. Buffer Overflow / DBMS CVEs & Cơ chế **Virtual Patching**
- Bản thân phần mềm Oracle, MS SQL hay PostgreSQL thỉnh thoảng xuất hiện lỗ hổng nghiêm trọng (CVE) ở tầng xử lý gói tin (ví dụ gửi chuỗi tham số dài hàng chục KB vào hàm nội bộ gây tràn bộ đệm **Buffer Overflow** để chiếm quyền thực thi mã từ xa RCE trên máy chủ DB).
- **Vấn đề ở Ngân hàng:** Không thể tắt Core Banking ngay ngày mai để cài bản vá Oracle CPU (Critical Patch Update) vì cần test tương thích ứng dụng mất 1–3 tháng!
- 👉 **Giải pháp "ăn tiền" — Virtual Patching trên Imperva:** Đội nghiên cứu **Imperva ADC** cập nhật chữ ký lỗ hổng CVE mới lên MX/Gateway trong vòng vài giờ → Gateway chặn đứng mọi gói tin mang payload khai thác CVE đó ngay từ bên ngoài, bảo vệ máy chủ DB an toàn tuyệt đối trong suốt thời gian chờ DBA sắp lịch vá thật!

<div style="clear:both;"></div>

---

### 2.7. Giải phẫu Bản chất Lõi Hệ quản trị CSDL (DBMS Internals) & Cơ chế SQL Injection từ Gốc

Để hiểu tận gốc rễ tại sao một câu SQL có thể làm chậm cả hệ thống, tại sao mất điện không mất tiền, tại sao Local IPC "tàng hình" trước Firewall, và tại sao **SQL Injection** phá vỡ được xác thực mà **Prepared Statement** lại chặn tuyệt đối 100%, hãy mở nắp ca-pô nhìn thẳng vào động cơ bên trong một DBMS!

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>AST</strong> <em>(Abstract Syntax Tree)</em>: Cây cú pháp trừu tượng do SQL Parser dựng nên để biểu diễn cấu trúc logic của một câu lệnh SQL.</li>
    <li><strong>SGA / Buffer Pool</strong> <em>(System Global Area)</em>: Vùng nhớ RAM đệm dữ liệu bên trong Oracle / PostgreSQL / MySQL giúp giảm đọc đĩa trực tiếp.</li>
    <li><strong>WAL</strong> <em>(Write-Ahead Logging)</em>: Nguyên tắc ghi nhật ký thay đổi (Redo Log) xuống đĩa cứng trước khi xác nhận <code>COMMIT</code> nhằm đảm bảo Durability.</li>
    <li><strong>MVCC</strong> <em>(Multi-Version Concurrency Control)</em>: Cơ chế quản lý đa phiên bản dữ liệu giúp nhiều giao dịch đọc/ghi đồng thời mà không giẫm chân nhau.</li>
    <li><strong>AF_INET / AF_UNIX</strong>: Hai họ Socket của hệ điều hành — <code>AF_INET</code> đi qua tầng mạng TCP/IP; <code>AF_UNIX</code> đi nội bộ trong RAM Kernel.</li>
    <li><strong>fsync()</strong>: Lời gọi hệ thống (Syscall) ép nhân Linux xả dữ liệu từ bộ đệm RAM xuống đĩa cứng vật lý bền vững.</li>
    <li><strong>Legacy App</strong>: Ứng dụng cũ nhiều năm tuổi trong Ngân hàng, khó hoặc không thể sửa mã nguồn nhanh khi phát hiện lỗ hổng.</li>
  </ul>
</div>

#### A. Bên trong 1 DBMS có gì khi nhận 1 câu SQL? (Chuỗi 5 Bước Thực thi Lõi)

Giả sử ứng dụng gửi câu lệnh: `UPDATE accounts SET balance = balance - 10000000 WHERE acc_no = '1001';`. Từ lúc các byte ký tự chạm vào máy chủ DB đến khi tiền bị trừ vĩnh viễn, câu lệnh đi qua **đúng 5 bộ phận lõi**:

1. **Bước 1 — Connection Manager / Listener (Tiếp đón & Cấp phiên):** Bộ lắng nghe (*Listener*) nhận kết nối từ TCP/TLS (hoặc đường Local IPC), kiểm tra thông tin đăng nhập (User/Password/Kerberos) và cấp phát một tiến trình/luồng xử lý riêng (**Server Process / Worker Thread**).
2. **Bước 2 — SQL Lexer & Parser (Băm từ & Dựng Cây Cú pháp AST):**
   - **Lexer (Bộ tách từ):** Cắt chuỗi văn bản thô thành các đơn vị có nghĩa (*Tokens*): `[UPDATE]`, `[accounts]`, `[SET]`, `[balance]`, `[=]`, `[WHERE]`, `[acc_no]`, `[=]`, `['1001']`.
   - **Parser (Bộ phân tích cú pháp):** Kiểm tra câu SQL có đúng luật ngữ pháp không rồi dựng thành một **Cây Cú pháp Trừu tượng (AST — Abstract Syntax Tree)** biểu diễn rõ phần nào là lệnh, phần nào là bảng, phần nào là điều kiện lọc. Đồng thời kiểm tra *Semantic & Privilege* (bảng `accounts` có tồn tại không? User này có quyền `UPDATE` không?).
3. **Bước 3 — Query Optimizer (Bộ não chọn đường đi tối ưu — Execution Plan):**
   - Một câu SQL chỉ nói *"muốn cái gì"* chứ không nói *"tìm cách nào"*. **Query Optimizer** đọc thống kê bảng (số dòng, phân bố dữ liệu) để tính toán chi phí CPU/I/O và chọn **Execution Plan** nhanh nhất: ví dụ tra cây chỉ mục **B-Tree Index** tìm thẳng dòng `'1001'` trong 3 bước đọc thay vì **Full Table Scan** quét cả 10 triệu dòng khách hàng!
   - *(Mẹo hiệu năng:* Nếu cấu trúc câu SQL đã từng chạy trước đó, Oracle lấy lại Execution Plan lưu sẵn trong **Shared Pool** — gọi là *Soft Parse* — để tiết kiệm CPU).*
4. **Bước 4 — Execution Engine & Buffer Pool / SGA (Đọc/Sửa dữ liệu trong RAM):**
   - **Nguyên tắc vàng của mọi DBMS:** Bộ thực thi (*Execution Engine*) **không bao giờ đọc/ghi trực tiếp từng dòng lẻ xuống ổ cứng** vì đĩa cứng chậm gấp ~1,000 lần RAM!
   - Thay vào đó, DBMS tải cả trang dữ liệu (*Data Page / Block*, thường 8KB) chứa tài khoản `'1001'` từ đĩa lên vùng đệm trong RAM gọi là **Buffer Pool** (PostgreSQL/MySQL/MSSQL) hay **SGA — Buffer Cache** (Oracle).
   - Engine trừ 10 triệu ngay trên trang RAM đó. Lúc này, trang nhớ trong RAM đã khác bản cũ trên ổ đĩa → gọi là **Dirty Page** (trang dữ liệu "bẩn" chưa kịp xả xuống Datafile).
5. **Bước 5 — Transaction Manager & WAL / Redo Log (Chốt bền vững xuống đĩa cứng):**
   - Nếu lúc này chưa ghi xuống Datafile mà cúp điện, dữ liệu trên RAM sẽ bay hơi hết! Nhưng nếu ghi thẳng từng trang rải rác xuống Datafile hàng trăm GB (*Random Write*) thì lại quá chậm!
   - **Kỳ tích kỹ thuật — Write-Ahead Logging (WAL / Redo Log):** Trước khi trả lời `COMMIT OK` cho ứng dụng, DBMS **chỉ cần ghi nối đuôi tuần tự (*Sequential Write* — cực kỳ nhanh!)** một dòng nhật ký ngắn gọn (*"Transaction #998: acc_no 1001 từ 50,000,000 → 40,000,000"*) xuống tệp **Redo Log (Oracle) / WAL (PostgreSQL) / Transaction Log (MSSQL)** và gọi lệnh hệ thống `fsync()` chốt chắc chắn xuống đĩa SAN.
   - Sau khi đã chốt WAL xong, DBMS lập tức báo **"Thành công"** cho khách hàng; còn các *Dirty Pages* trong RAM sẽ được tiến trình nền (`DBWn` / `Checkpointer`) gom lại ghi dần xuống **Datafile** theo chu kỳ. Nếu cúp điện giữa chừng trước khi Datafile kịp cập nhật, khi máy chủ bật lại DBMS chỉ cần chạy lại nhật ký **WAL / Redo Log (*Crash Recovery*)** là khôi phục nguyên vẹn 100% số dư!

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 8px; border:1px solid #334155; text-align:center; width:7%;">Bước</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:23%;">Thành phần lõi DBMS</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:14%;">Vị trí xử lý</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Nhiệm vụ cốt lõi</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Điểm chạm với Imperva DAM</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Listener / Connection Mgr</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Network / OS</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tiếp nhận TCP/IPC, xác thực User, cấp Server Process.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva Agent bắt ngay tại cổng vào này (cả TCP, TLS &amp; Local IPC) và đếm Brute-Force.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>SQL Lexer &amp; Parser</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">CPU / RAM</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tách từ, kiểm tra ngữ pháp &amp; dựng <strong>Cây cú pháp AST</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Nơi SQLi đánh lừa DB!</strong> Imperva Gateway dùng SQL Parser riêng để phát hiện AST bị bẻ cong.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Query Optimizer</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">CPU / RAM</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chọn Execution Plan rẻ nhất (Index vs Full Table Scan).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Câu lệnh nối chuỗi không dùng Bind Variable làm tràn Shared Pool và khó học Profile chuẩn.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Execution Engine &amp; SGA/Buffer Pool</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">RAM</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đọc/sửa trang dữ liệu trên RAM tạo <em>Dirty Pages</em>, trả dòng kết quả.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva đo <strong>Response Size / Row Count</strong> trả về để bắt hành vi rút trộm hàng loạt dữ liệu!</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>WAL / Redo Log → Datafile</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Disk (SAN)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Ghi tuần tự Redo Log trước <code>COMMIT</code>, xả dần sang Datafile.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bật Native Audit sẽ tranh chấp trực tiếp Disk I/O với luồng ghi WAL/Datafile này → dễ làm chậm Core!</td>
    </tr>
  </tbody>
</table>

#### B. Bản chất 4 Tính chất ACID qua Ví dụ Chuyển khoản 10 Triệu (Tài khoản A → Tài khoản B)

Giả sử ban đầu **Tài khoản A có 50 triệu**, **Tài khoản B có 20 triệu** (tổng tiền toàn hệ thống = **70 triệu**). Một giao dịch chuyển 10 triệu gồm 2 câu SQL bọc trong 1 Transaction:
- Lệnh 1: `UPDATE accounts SET balance = balance - 10000000 WHERE acc_no = 'A';` *(A còn 40 triệu)*
- Lệnh 2: `UPDATE accounts SET balance = balance + 10000000 WHERE acc_no = 'B';` *(B thành 30 triệu)*

Điều gì xảy ra nếu sự cố ập đến đúng giữa giao dịch này? Bốn chữ cái **ACID** bảo vệ Ngân hàng bằng 4 cơ chế vật lý sau:
1. **A — Atomicity (Tính Nguyên tử — *"Hoặc trọn vẹn cả hai, hoặc không có gì xảy ra"*):**
   - *Tình huống:* Chạy xong Lệnh 1 (A vừa bị trừ 10 triệu) thì **máy chủ cúp điện đột ngột** trước khi kịp chạy Lệnh 2!
   - *Cơ chế:* DBMS ghi lại giá trị cũ vào **Undo Log**. Khi hệ thống khởi động lại thấy giao dịch chưa có dấu `COMMIT`, nó tự động **Rollback (hoàn tác)** Lệnh 1, trả nguyên 50 triệu về cho A. Tuyệt đối không bao giờ có cảnh tiền "bốc hơi" giữa đường!
2. **C — Consistency (Tính Nhất quán — *"Mọi quy tắc nghiệp vụ phải luôn đúng"*):**
   - *Tình huống:* Tổng tiền trước và sau giao dịch phải luôn bằng 70 triệu, và mọi tài khoản đều có ràng buộc `CHECK (balance >= 0)`. Nếu A chỉ có 5 triệu mà đòi chuyển 10 triệu → Lệnh 1 làm số dư A thành `-5 triệu`, vi phạm ràng buộc → DBMS lập tức hủy bỏ toàn bộ giao dịch, giữ DB ở trạng thái hợp lệ!
3. **I — Isolation (Tính Cô lập — *"Các giao dịch chạy song song không giẫm chân nhau"*):**
   - *Tình huống:* A chỉ có 10 triệu trong tài khoản nhưng cố tình bấm chuyển 10 triệu **cùng một mili-giây trên 2 chiếc điện thoại** (tấn công *Race Condition*).
   - *Cơ chế:* DBMS dùng **Khóa dòng (Row-Level Locking)** và **MVCC (Multi-Version Concurrency Control)**. Giao dịch #2 không được phép đọc dữ liệu "đang sửa dở chưa commit" (*Dirty Read*) và buộc phải xếp hàng chờ Giao dịch #1 chốt xong. Khi Giao dịch #2 chạy tới lượt, nó thấy số dư A đã bằng `0` → từ chối ngay, chặn triệt để rút khống tiền!
4. **D — Durability (Tính Bền vững — *"Đã báo Thành công thì cúp điện cũng không mất"*):**
   - *Tình huống:* Khách hàng vừa thấy màn hình báo *"Chuyển tiền thành công"* (`COMMIT`), đúng **1 mili-giây sau** toàn bộ phòng máy chủ mất điện trước khi tiến trình nền kịp ghi từ RAM xuống Datafile!
   - *Cơ chế:* Vì ở Bước 5, DBMS đã chốt chặt giao dịch xuống tệp **WAL / Redo Log** trên đĩa cứng qua `fsync()` trước khi báo `COMMIT OK`, nên lúc có điện trở lại, DB tự đọc Redo Log phát lại giao dịch → A chắc chắn còn 40 triệu và B chắc chắn có 30 triệu!

#### C. Bản chất Local IPC / Unix Domain Socket / Oracle Bequeath — Tại sao "Tàng hình" trước TCP/IP?

Rất nhiều người mới thắc mắc: *"Cũng là gửi câu SQL tới Oracle, tại sao chạy `sqlplus user/pass@10.10.50.10:1521/ORCL` thì thiết bị mạng thấy, còn chạy `sqlplus / as sysdba` ngay trên máy chủ DB thì Firewall, SPAN, TAP mù 100%?"*

Câu trả lời nằm ở **2 con đường giao tiếp hoàn toàn khác nhau trong nhân Linux**:
- **Con đường Mạng (TCP/IP — `AF_INET` Socket):** Khi bạn chỉ định `@IP:1521`, tiến trình Client tạo một **Network Socket (`AF_INET`)**, đóng gói câu SQL qua **Tầng TCP** (gắn Port nguồn/đích `1521`) → **Tầng IP** (gắn IP nguồn/đích) → **Tầng Ethernet/Card mạng NIC** để gửi tới tiến trình **Oracle Listener (`tnslsnr`)**. Vì gói tin đi qua **TCP/IP Network Stack** và dây mạng, nên Switch SPAN, Network TAP, Inline Gateway đều nghe thấy được.
- **Con đường Cục bộ — Oracle Bequeath & Unix Domain Socket (`AF_UNIX`):**
  1. **Trên Oracle (`sqlplus / as sysdba` — Giao thức Bequeath):** Không có `@host:port` nghĩa là Client **bỏ qua hoàn toàn Listener và bỏ qua hoàn toàn TCP/IP Stack!** Tiến trình `sqlplus` gọi thẳng lời gọi hệ thống OS **`fork()` + `exec()`** để tự sinh ra một **tiến trình con Oracle Server (`oracleORCL (LOCAL=YES)`)** ngay bên cạnh nó trên cùng máy chủ. Sau đó, Client và Server trao đổi câu SQL trực tiếp với nhau qua **2 đường ống bộ nhớ nội bộ của hệ điều hành (OS Pipe / Shared Memory)** nằm hoàn toàn trong RAM!
  2. **Trên PostgreSQL / MySQL (`psql`, `mysql` không kèm `-h`):** Client kết nối tới Server qua một **Unix Domain Socket (`AF_UNIX`)** dạng tệp ảo như `/tmp/.s.PGSQL.5432` hoặc `/var/lib/mysql/mysql.sock`. Dữ liệu được nhân Linux copy thẳng từ vùng nhớ RAM của tiến trình Client sang vùng nhớ RAM của tiến trình Server.
- 👉 **Hệ quả cốt tử cho DB Security:** Cả hai đường Local này **KHÔNG tạo ra dù chỉ 1 byte gói tin TCP/IP, KHÔNG đi qua Port `1521`/`5432`/`3306`, KHÔNG chạm vào Card mạng vật lý!** Do đó, dù bạn cắm cáp quang TAP đắt tiền nhất thế giới ở ngoài Switch, mọi lệnh `DROP TABLE` hay `SELECT` trộm dữ liệu chạy qua `sqlplus / as sysdba` đều **tàng hình 100%**. **Chỉ có Imperva DB Agent** (móc trực tiếp vào Kernel `syscall` & IPC trên chính máy chủ DB) mới đọc trọn vẹn đường này!

#### D. Bản chất Gốc rễ của SQL Injection (Ranh giới Code vs Data), Tại sao Prepared Statement Chặn 100% & Vai trò Imperva Virtual Patching

Mọi biến thể SQL Injection (Union, Error, Boolean Blind, Time-based) trông có vẻ phức tạp nhưng thực chất đều xuất phát từ **DUY NHẤT 1 sai lầm gốc rễ: Trộn lẫn `Code` (Mã lệnh điều khiển) và `Data` (Dữ liệu người dùng nhập) thành chung một chuỗi phẳng trước khi đưa cho SQL Parser!**

Hãy theo dõi từng bước SQL Parser bị "lừa" như thế nào:
1. **Cách viết lỗi — Nối chuỗi (*String Concatenation*):**
   ```text
   Code lập trình viên viết:
   query = "SELECT id, role FROM users WHERE username = '" + userInput + "' AND active = 1"
   ```
   - **Khi người dùng nhập bình thường** (`userInput = namnt`):
     - Chuỗi gửi sang SQL Parser: `SELECT id, role FROM users WHERE username = 'namnt' AND active = 1`
     - **Cây AST mà Parser dựng ra:** `WHERE [ (username = 'namnt') AND (active = 1) ]` → Đúng ý đồ lập trình viên.
   - **Khi hacker nhập payload độc hại** (`userInput = admin' OR '1'='1' -- `):
     - Chuỗi ghép gửi sang SQL Parser: `SELECT id, role FROM users WHERE username = 'admin' OR '1'='1' -- ' AND active = 1`
     - **Điều xảy ra bên trong SQL Parser:** Parser hoàn toàn **mù thông tin về nguồn gốc** — nó không hề biết ký tự nào do lập trình viên viết, ký tự nào do người dùng gõ từ trình duyệt! Nó chỉ đọc từ trái sang phải: thấy dấu nháy đơn `'` của hacker, nó tưởng chuỗi dữ liệu `username` đã kết thúc ở `'admin'`; phần `OR '1'='1'` liền **tràn vượt qua ranh giới Data biến thành Mã lệnh (Code)**, còn dấu `--` biến toàn bộ phần `' AND active = 1` phía sau thành chú thích bỏ đi!
     - **Cây AST bị bẻ cong hoàn toàn thành:** `WHERE [ (username = 'admin') OR ('1' = '1') ]` → Luôn ĐÚNG với mọi dòng → Hacker chiếm ngay tài khoản `admin`!

2. **Tại sao Prepared Statement / Parameterized Query chặn triệt để 100% SQL Injection?**
   - **Cơ chế tách đôi thành 2 Pha độc lập (Biên dịch Code trước → Truyền Data sau):**
     - **Pha 1 (`PREPARE` — Khóa cứng Cây AST):** Ứng dụng gửi riêng phần **Code** với dấu giữ chỗ (*Placeholder* `?` hoặc `:1`):
       `SELECT id, role FROM users WHERE username = ? AND active = 1`
       SQL Parser biên dịch câu lệnh này và **khóa cứng vĩnh viễn cấu trúc Cây AST** (bắt buộc luôn là `WHERE (username = <1 giá trị chuỗi duy nhất>) AND (active = 1)`).
     - **Pha 2 (`BIND & EXECUTE` — Gửi riêng Data):** Ứng dụng gửi giá trị `admin' OR '1'='1' -- ` qua kênh tham số (**Bind Variable**). Vì Cây AST đã biên dịch và khóa chặt từ Pha 1, DBMS **KHÔNG BAO GIỜ chạy lại SQL Parser** lên giá trị này nữa! Nó coi toàn bộ chuỗi `admin' OR '1'='1' -- ` chỉ là **một văn bản thuần túy** và đi tìm trong bảng xem có ai đặt tên tài khoản kỳ dị y hệt như vậy không → trả về 0 dòng, **vô hiệu hóa 100% mọi loại SQLi**!

3. **Nếu Prepared Statement chặn 100%, tại sao Ngân hàng vẫn bắt buộc cần Imperva DBF & Virtual Patching?**
   - Trong thực tế vận hành Ngân hàng có **4 tình huống mà lập trình viên không thể sửa code ngay được**:
     1. **Ứng dụng cũ (*Legacy Apps*):** Hàng chục hệ thống vệ tinh viết từ 10–15 năm trước, tác giả đã nghỉ việc, tài liệu thất lạc, sửa 1 dòng code sợ gãy cả nghiệp vụ.
     2. **Phần mềm đóng gói mua của hãng (*Closed-Source Vendor App*):** Ngân hàng không có mã nguồn để sửa, phải chờ nhà cung cấp nước ngoài phát hành bản vá mất 3–6 tháng.
     3. **SQL động trong Stored Procedure hoặc lỗi của chính DBMS (CVE):** Ngay cả khi tầng App dùng Prepared Statement, lỗi vẫn có thể nằm ở câu lệnh `EXECUTE IMMEDIATE` nối chuỗi bên trong Stored Procedure hoặc lỗ hổng Buffer Overflow (CVE) của chính phần mềm Oracle/MSSQL.
     4. **Khoảng trống thời gian vá lỗi (*Patching Window Gap*):** Hacker chỉ cần **5 phút** để quét và khai thác lỗ hổng mới công bố, trong khi Ngân hàng cần **1–3 tháng** test UAT và xin lịch bảo trì (CR) mới được vá Production!
   - 👉 **Sức mạnh của Imperva DBF & Virtual Patching:** Imperva tích hợp **SQL Grammar Parser độc lập** phân tích ngay cấu trúc Cây AST của câu truy vấn trên đường truyền (so khớp chữ ký ADC + Dynamic Profile các câu SQL hợp lệ của ứng dụng). Ngay khi thấy câu lệnh bị biến dạng cấu trúc AST (chứa `OR '1'='1'`, `UNION SELECT`, `WAITFOR DELAY` hay payload khai thác CVE), Imperva **chặn đứng ngay lập tức (Block / TCP RST)** chỉ trong 5 phút cấu hình — bảo vệ an toàn tuyệt đối cho CSDL trong suốt nhiều tháng chờ đội Dev sửa mã nguồn hoặc DBA vá thật!

---

## 3. Ánh xạ Trực tiếp vào Imperva DAM / DSF & Hạ tầng Ngân hàng

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Khái niệm / Rủi ro CSDL</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:30%;">Tính năng Imperva DAM / DSF tương ứng</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:42%;">Cách Kỹ sư SI cấu hình trên dự án thật</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Local IPC / Oracle Bequeath &amp; TLS 1.3</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Imperva DB Agent (Global Mode)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cài Agent lên toàn bộ các Node RAC / AlwaysOn để bắt 100% traffic mạng lẫn Local IPC.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SQL Injection &amp; Hàm nguy hiểm</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DB Signatures + Dynamic Profiling + CAV</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bật gói chữ ký SQLi từ ADC; chạy Learning 2–4 tuần để xây Whitelist query chuẩn; dùng <strong>CAV</strong> giảm cảnh báo giả.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Excessive Privileges &amp; Dormant Account</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>User Rights Management (URM)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tạo tài khoản Read-only cho MX quét bảng hệ thống định kỳ, xuất báo cáo 4 cột (User–Rights–Sensitivity–Last Used).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Không biết bảng nào chứa PII/Thẻ</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Discovery &amp; Data Classification</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Quét tự động theo từ điển &amp; Regex (CCCD 12 số, PAN thẻ 16 số) để gắn nhãn nhóm bảng nhạy cảm vào Audit Policy.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Connection Pooling (ẩn User thật)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Universal User Tracking (UUT)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cấu hình trích xuất Application User qua WAF–DBF correlation hoặc Client Identifier trong phiên DB.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DBMS CVE chưa kịp vá</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>VA Scan (&gt;1,500 checks) + Virtual Patching</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Quét VA tìm đúng CVE đang tồn tại trên DB → bật ngay Rule Virtual Patch tương ứng trên Gateway.</td>
    </tr>
  </tbody>
</table>

---

## 4. Bộ Lệnh & Kịch bản Test Thực chiến (UAT Verification)

Khi nghiệm thu **UAT (User Acceptance Testing)** cùng đội ATTT và Kiểm toán Ngân hàng, bạn sẽ thực thi các câu lệnh chuẩn mực sau trên môi trường Test/UAT để chứng minh Imperva bắt trọn mọi kịch bản:

```sql
-- [TEST CASE 1 - DDL] Chứng minh Imperva bắt 100% thay đổi cấu trúc bảng
CREATE TABLE uat_test_dam (id INT, customer_name VARCHAR(100));
ALTER TABLE uat_test_dam ADD cccd VARCHAR(12);
DROP TABLE uat_test_dam;

-- [TEST CASE 2 - DCL] Chứng minh Imperva phát hiện & cảnh báo leo thang quyền (Alert ngay về SIEM)
CREATE USER uat_temp_user IDENTIFIED BY "TempP@ss2025!";
GRANT DBA TO uat_temp_user;
REVOKE DBA FROM uat_temp_user;
DROP USER uat_temp_user;

-- [TEST CASE 3 - DML Sensitive & Mass Exfiltration] Giả lập kéo dữ liệu lớn bất thường
-- (Thực thi từ máy cá nhân bằng DBeaver/SQL Developer thay vì App Server)
SELECT customer_id, full_name, cccd_number, balance FROM core.customers WHERE ROWNUM <= 5000;

-- [TEST CASE 4 - SQL Injection Signature Test] Giả lập câu SQL bị tiêm mã độc
SELECT * FROM core.customers WHERE username = 'test' OR '1'='1' --';
SELECT * FROM core.customers WHERE id = 1 UNION SELECT username, password FROM dba_users;
```

```bash
# [TEST CASE 5 - Local Connection Bypass Test] Chứng minh Agent bắt được đường IPC mà SPAN mù!
# SSH trực tiếp vào máy chủ Oracle DB rồi kết nối Bequeath (KHÔNG qua cổng 1521):
su - oracle
sqlplus / as sysdba
# Chạy 1 lệnh nhạy cảm trong phiên local:
SQL> SELECT username, account_status FROM dba_users WHERE ROWNUM <= 10;
# → Mở giao diện Imperva MX > Audit Data: Xác minh ghi nhận đủ:
#   OS User = oracle | DB User = SYS | Source Program = sqlplus | Connection = Local (IPC)
```

---

## 5. 5 "Cạm bẫy" Database Thực tế & Cách Xử lý (Troubleshooting)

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
      <td style="padding:8px 10px; border:1px solid #334155;">Triển khai Oracle RAC 2 Node nhưng <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">mất ~50% log truy vấn</span> của khách hàng.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ cài Agent lên Node 1 mà quên Node 2, hoặc khai báo Service trên MX chỉ trỏ vào IP 1 Node thay vì khai báo đủ cụm RAC / SCAN.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cài Agent lên <strong>100% các Node</strong> trong cụm RAC và gom chúng vào chung 1 Server Group / Database Service trên MX.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy Audit trên MX chỉ thấy duy nhất tài khoản <code>app_user</code>, <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">không truy vết được User thật</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Ứng dụng dùng <strong>Connection Pooling</strong> mà dự án chưa cấu hình <strong>Universal User Tracking (UUT)</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Phối hợp đội App/WAF bật truyền định danh End-User (Client Identifier / Header correlation) và cấu hình UUT trên MX.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cắm Imperva Agent lên MS SQL Server nhưng <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">không thấy traffic nào</span> dù kết nối Agent↔GW xanh.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">MS SQL chạy <strong>Named Instance dùng Dynamic Port</strong> (khác `1433`), nhưng trên MX lại khai báo cứng port `1433`.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra port thực tế của SQL Server trong SQL Configuration Manager hoặc `netstat -ano` / `ss -tulpn`, cập nhật đúng port hoặc bật auto-discovery port trên MX.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Sau 24 giờ chạy, ổ đĩa lưu Audit của Imperva MX <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">tăng đột biến 80%</span>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bật Audit Policy "Log All Events" (bao gồm hàng chục triệu lệnh <code>SELECT</code> / <code>COMMIT</code> không nhạy cảm của App và tool monitoring Zabbix/OEM).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tinh chỉnh Audit Policy: loại trừ (exclude) các câu ping health-check vô hại từ OEM/Zabbix; chỉ Audit chi tiết <code>SELECT</code> trên các bảng nhạy cảm đã phân loại &amp; 100% DDL/DCL/DBA.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy quét lỗ hổng (VA Scan) / Classification trên MX báo <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Insufficient Privileges</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tài khoản DB mà DBA cấp cho MX chưa có đủ quyền đọc các bảng từ điển hệ thống (vd <code>DBA_USERS</code>, <code>DBA_TAB_PRIVS</code> trên Oracle).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Gửi đúng script cấp quyền tối thiểu chuẩn của Imperva (`v14.19 VA/Discovery Prerequisites`) cho DBA tạo tài khoản riêng cho MX.</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Tra cứu Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ Database &amp; Attack</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Giải thích ngắn gọn dễ nhớ cho Kỹ sư DB Security</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>ACID (RDBMS)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">4 tính chất đảm bảo an toàn giao dịch tiền tệ: Nguyên tử – Nhất quán – Cô lập – Bền vững.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DB Listener</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tiến trình "lễ tân" lắng nghe cổng mạng (<code>1521</code>, <code>1433</code>, <code>5432</code>) để nhận kết nối TCP từ App/Client.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Local IPC / Bequeath</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kết nối trực tiếp tại OS máy chủ DB (vd <code>sqlplus / as sysdba</code>) đi qua bộ nhớ chia sẻ, bỏ qua Listener &amp; mạng — chỉ Agent bắt được.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DDL / DML / DCL / TCL</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">4 nhóm SQL: Cấu trúc (<code>DROP</code>), Dữ liệu (<code>SELECT/UPDATE</code>), Phân quyền (<code>GRANT</code>), Giao dịch (<code>COMMIT</code>).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Connection Pooling &amp; UUT</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">App dùng chung 1 tài khoản DB (<code>app_svc</code>) cho mọi người dùng; <strong>UUT</strong> giúp Imperva truy ra đúng người dùng thật.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Excessive &amp; Dormant Account</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tài khoản được cấp quyền quá rộng hoặc tài khoản bỏ quên lâu không dùng nhưng chưa khóa — phát hiện bằng <strong>URM</strong>.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SQLi (Union / Blind / Time)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tiêm cú pháp SQL độc hại vào dữ liệu đầu vào để vượt đăng nhập, nối bảng đánh cắp dữ liệu, hoặc dò từng ký tự bằng đúng/sai và độ trễ.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Data Exfiltration</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Hành vi rút trộm dữ liệu hàng loạt qua <code>SELECT</code> lớn, <code>expdp</code>, <code>bcp</code>, <code>pg_dump</code> hoặc đánh cắp file backup.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Virtual Patching</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chặn payload khai thác lỗ hổng CVE (Buffer Overflow, RCE) của DBMS ngay tại Gateway mà chưa cần tắt DB để vá thật.</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Cơ bản → Nâng cao)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>TPS</strong> <em>(Transactions Per Second)</em>: Số giao dịch/câu lệnh SQL xử lý mỗi giây trên hệ thống CSDL.</li>
    <li><strong>CVSS</strong> <em>(Common Vulnerability Scoring System)</em>: Thang điểm chuẩn <code>0–10</code> đánh giá độ nghiêm trọng lỗ hổng CVE (<code>9.8</code> là cực kỳ nguy hiểm).</li>
    <li><strong>VA / CAV</strong> <em>(Vulnerability Assessment / Correlated Attack Validation)</em>: Quét lỗ hổng cấu hình DB và tương quan đa lớp giúp giảm cảnh báo giả.</li>
    <li><strong>PII</strong> <em>(Personally Identifiable Information)</em>: Dữ liệu định danh cá nhân (họ tên, số CCCD, SĐT, địa chỉ).</li>
    <li><strong>PAN</strong> <em>(Primary Account Number)</em>: Số thẻ thanh toán 16 chữ số thuộc nhóm dữ liệu tối mật theo chuẩn PCI-DSS.</li>
    <li><strong>CCCD</strong> <em>(Căn cước công dân)</em>: Mã định danh công dân nhạy cảm cần phân loại và kiểm toán chặt chẽ.</li>
  </ul>
</div>

1. **[Cơ bản — 2 Đường kết nối]:** Khi DBA SSH vào máy chủ Oracle DB Linux rồi chạy `sqlplus / as sysdba` để chỉnh sửa bảng `CUSTOMERS`, gói tin này có đi qua cổng `TCP 1521` và Oracle Listener không? Giải thích tại sao triển khai Imperva Gateway cắm cổng SPAN sẽ không ghi nhận được hành vi này.
2. **[Cơ bản — 4 Nhóm SQL]:** Khi thiết kế Audit Policy cho một máy chủ Core Banking chạy 15,000 TPS, vì sao bạn nên chọn **Audit 100% + Alert ngay** đối với nhóm **DDL & DCL**, nhưng lại phải **lọc chọn lọc (Selective Audit)** đối với nhóm **DML (`SELECT`)**?
3. **[Trung cấp — SQL Injection]:** Nhìn vào 2 đoạn log SQL sau đây bắt được từ một ứng dụng Web Banking:
   - Log A: `SELECT name, balance FROM accounts WHERE acc_no = '1002394' UNION SELECT username, password_hash FROM sys_users --'`
   - Log B: `SELECT name FROM accounts WHERE acc_no = '1002394' AND 1=(SELECT 1 FROM pg_sleep(10)) --'`
   Hãy gọi chính xác tên từng kỹ thuật SQL Injection và mục đích của kẻ tấn công trong mỗi trường hợp!
4. **[Nâng cao — Connection Pooling & UUT]:** Một nhân viên nội bộ lợi dụng ứng dụng Core Banking nội bộ để tra cứu trái phép số dư của 200 khách hàng VIP. Khi kiểm tra log DB, toàn bộ 200 câu `SELECT` đều hiện `DB User = core_app_pool` và `Source IP = 10.10.20.15` (App Server). Hiện tượng này gọi là gì và tính năng nào của Imperva giải quyết triệt để bài toán này?
5. **[Nâng cao — Virtual Patching]:** Oracle vừa công bố lỗ hổng **CVE nghiêm trọng (CVSS 9.8 — Buffer Overflow)** cho Oracle 19c, nhưng đội Core Banking báo phải **2 tháng nữa** mới có lịch bảo trì để test và vá bản vá chính thức. Trong thời gian 2 tháng đó, bạn sẽ sử dụng 2 tính năng nào của Imperva DAM để vừa xác định máy chủ nào đang dính lỗ hổng vừa bảo vệ DB ngay lập tức mà không cần downtime?

<div style="clear:both;"></div>

### B. Bài tập Mini Thiết kế (Viết 4 Quy tắc Chính sách DAM cho Hệ thống Thẻ)
Giả sử bạn phụ trách viết bộ chính sách giám sát & phòng vệ cho cụm **MS SQL Server 2019 AlwaysOn** lưu trữ bảng `dbo.CARD_HOLDERS` (chứa số thẻ PAN, CCCD) và bảng `dbo.TRANSACTIONS`. Hãy thiết kế nhanh **4 quy tắc (Policies)** bao phủ đủ 4 mục tiêu sau (nêu rõ: *Nhóm đối tượng áp dụng + Điều kiện kích hoạt + Hành động Audit/Alert/Block*):
1. Quy tắc kiểm soát thay đổi cấu trúc & leo thang đặc quyền (`DDL / DCL`).
2. Quy tắc phát hiện nội gián đánh cắp dữ liệu thẻ (`Insider Data Exfiltration`).
3. Quy tắc chặn tấn công `SQL Injection` từ ứng dụng Web Thẻ.
4. Quy tắc phát hiện `Brute-Force` dò mật khẩu tài khoản `sa` trong mạng nội bộ.

---

## 8. Checklist Tự đánh giá Trước khi qua Phần 2 (Kiến trúc & Triển khai Imperva DAM)

- [ ] Thuộc lòng Port mặc định, tài khoản Superuser và kiến trúc HA của **Oracle RAC**, **MS SQL AlwaysOn**, **PostgreSQL**, **DB2**, **MySQL**, **MongoDB**.
- [ ] Giải thích rành mạch cơ chế **Network Path (TCP/Listener)** vs **Local Path (IPC / Bequeath / Unix Socket)**.
- [ ] Phân biệt nhanh **DDL, DML, DCL, TCL** và biết cách áp chiến lược Audit tối ưu cho từng nhóm.
- [ ] Hiểu sâu **Excessive Privileges**, **Dormant Accounts**, **Connection Pooling** và vai trò của **URM** & **UUT**.
- [ ] Nêu đủ **4 hạn chế chí mạng của Native Database Audit** so với External DAM.
- [ ] Nhận diện và phân tích được **5 nhóm tấn công CSDL** (SQLi Union/Error/Boolean/Time-based, Privilege Escalation, Insider Exfiltration, Brute-force, Buffer Overflow/CVE + Virtual Patching).

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

> **Hướng dẫn tự học:** Hãy tự trả lời trọn vẹn từng câu ở Mục 7 trên giấy hoặc nháp trước khi bấm mở từng mục đáp án bên dưới. Đọc kỹ phần **Giải thích bản chất kỹ thuật** và **Bẫy hay nhầm** để biến kiến thức thành phản xạ triển khai thực tế!

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — 2 Đường kết nối: Oracle Bequeath vs SPAN)</strong></summary>

### Đáp án chốt
- **KHÔNG!** Phiên `sqlplus / as sysdba` sau khi SSH vào máy chủ Oracle Linux **không đi qua cổng `TCP 1521`** và **bỏ qua hoàn toàn Oracle Listener**.
- Do đó, triển khai Imperva Gateway cắm cổng **SPAN (Port Mirroring)** trên Switch sẽ **mù 100%** với toàn bộ hành vi chỉnh sửa bảng `CUSTOMERS` này.

### Giải thích bản chất kỹ thuật

![Sơ đồ luồng yêu cầu SQL Injection Tầng 7 và đường tắt Local IPC / Bequeath vs Imperva Agent](./assets/bai04-ans-sqli-ipc-request-flow.svg)

Mọi truy cập vào DBMS đều đi theo 1 trong 2 con đường hoàn toàn tách biệt ở tầng hệ điều hành và mạng:
1. **Con đường Cục bộ (Local Connection — Oracle Bequeath / IPC):** Khi DBA đứng ngay tại OS Linux của máy chủ DB và chạy `sqlplus / as sysdba` (không truyền `@host:1521/service`), Oracle sử dụng giao thức nội bộ **Bequeath**. Tiến trình `sqlplus` trực tiếp sinh ra (*fork/exec*) một **Oracle Server Process** ngay trong cùng hệ điều hành và trao đổi câu lệnh SQL thông qua **OS Pipe / Shared Memory (IPC)**.
2. **Tại sao SPAN mù 100%?** Vì luồng giao tiếp Bequeath nằm gọn trong RAM và nhân OS của máy chủ Oracle — **không tạo ra một socket TCP nào và không có 1 byte gói tin SQL nào đi ra card mạng (NIC) hay đi qua Switch**. Trong khi đó, cổng **SPAN** chỉ sao chép lưu lượng mạng đi qua Switch vật lý.
3. **Giải pháp bắt buộc trên dự án Ngân hàng:** Cài đặt **Imperva Database Agent** trực tiếp trên OS máy chủ Oracle DB để gắn bộ thu thập vào tầng IPC / Shared Memory (bắt trọn cả `OS User = oracle`, `DB User = SYS`, `Source Program = sqlplus`, `Connection = Local`).

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Tiêu chí</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:38%;">Network Connection (App / SQL Developer)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:38%;">Local Connection (<code>sqlplus / as sysdba</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Giao thức &amp; Cổng</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Oracle TNS qua <code>TCP 1521</code> (hoặc TLS <code>2484</code>), đi qua <strong>DB Listener</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Oracle Bequeath</strong> qua <strong>OS Pipe / Shared Memory (IPC)</strong>, bỏ qua Listener.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Có đi qua Switch mạng?</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Có (tạo frame Ethernet &amp; gói IP/TCP).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">KHÔNG (0 byte mạng)</span></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Khả năng bắt của SPAN / Inline</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bắt được nếu <strong>không mã hóa TLS 1.3 (PFS)</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Mù 100%</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Khả năng bắt của Imperva Agent</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bắt 100% ở <strong>Global Mode</strong> (kể cả TLS 1.3).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Bắt 100%</span> (cả Global &amp; Local Mode).</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Nghĩ rằng "DBA SSH qua mạng nên SPAN sẽ thấy được lệnh SQL":** Sai hoàn toàn! Phiên SSH từ máy DBA vào cổng `TCP 22` là luồng terminal đã bị **mã hóa hoàn toàn bằng SSH** (Gateway DB không có khóa giải mã và đó cũng không phải giao thức Oracle TNS `1521`). Tương tự với `psql` (Unix Domain Socket) trên PostgreSQL và Shared Memory trên MS SQL Server.

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — 4 Nhóm SQL & Chiến lược Audit cho Core Banking 15,000 TPS)</strong></summary>

### Đáp án chốt
- **DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`) & DCL (`GRANT`, `REVOKE`, `CREATE USER`)** chiếm **&lt; 0.1%** tổng lưu lượng nhưng có mức độ phá hủy hệ thống và rủi ro leo thang đặc quyền cực cao → **Audit 100% + Alert real-time** gần như không tốn tài nguyên mà bảo vệ tối đa.
- **DML (`SELECT`)** chiếm tới **90%–98%+** tổng lưu lượng trên hệ thống `15,000 TPS` → nếu bật "Audit 100% mọi `SELECT`" sẽ làm **nổ dung lượng đĩa MX/NAS, quá tải Gateway và chôn vùi bằng chứng thật trong biển log rác** → bắt buộc phải áp dụng **Selective Audit (Lọc chọn lọc)**.

### Giải thích bản chất kỹ thuật & Con số định lượng
Hãy thử làm một phép tính nhanh với hệ thống Core Banking `15,000 TPS`:
- Nếu ghi nhận 100% lưu lượng (`15,000 events/giây` liên tục): $15,000 \times 86,400 = \mathbf{1.296\text{ tỷ}}$ bản ghi/ngày!
- Chỉ riêng dung lượng sau nén (`~150 Bytes/event`) đã ngốn **~194.4 GB/ngày** (**~71 TB/năm** cho riêng 1 máy chủ DB!), khiến phân vùng lưu Audit của MX/Gateway đầy cứng chỉ sau vài ngày và việc truy vấn báo cáo tuân thủ trở nên cực kỳ chậm chạp.

**4 trụ cột của chiến lược Selective Audit cho DML (`SELECT`) trong Ngân hàng:**
1. **Theo độ nhạy cảm của đối tượng (Sensitive Objects):** Chỉ Audit `SELECT` trên các bảng đã qua bước **Discovery & Classification** (chứa PII, CCCD, PAN thẻ, số dư tài khoản) — bỏ qua các bảng danh mục công khai (tỷ giá, mã chi nhánh, bảng tạm).
2. **Theo nhóm người dùng & công cụ (Privileged & Ad-hoc Access):** Audit **100% DML** của DBA (`SYS`, `sa`, `postgres`), Developer hoặc truy cập từ công cụ cá nhân (`SQL Developer`, `Toad`, `SSMS`, `DBeaver`).
3. **Theo ngưỡng khối lượng dữ liệu trả về:** Đặt điều kiện bắt cảnh báo khi một câu `SELECT` kéo vượt ngưỡng **Row Count / Response Size** (ví dụ `> 1,000` hoặc `> 5,000` dòng) để tóm hành vi đánh cắp dữ liệu.
4. **Loại trừ nhiễu (Noise Exclusion):** Loại trừ các lệnh health-check/ping tự động của Zabbix, Oracle OEM (`SELECT 1 FROM DUAL`) và bỏ qua nhóm **TCL** (`COMMIT`/`ROLLBACK`) đứng riêng lẻ.

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:18%;">Nhóm SQL</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:18%;">Tỷ trọng lưu lượng</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Mức độ rủi ro</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:36%;">Chiến lược Imperva DAM chuẩn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DDL &amp; DCL</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>&lt; 0.1%</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cực cao (xóa bảng, tạo backdoor, nâng quyền DBA).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Audit 100% + Real-time Alert</span> (đối chiếu phiếu CR; chặn nếu trái phép).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DML (<code>SELECT</code>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>90% – 98%+</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Trung bình–Cao (rò rỉ PII nếu đánh vào bảng nhạy cảm hoặc kéo hàng loạt).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 6px; border-radius:4px; font-weight:700;">Selective Audit</span> (bảng nhạy cảm + DBA/Tool cá nhân + Row Count lớn + loại bỏ heartbeat).</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Nhầm `TRUNCATE TABLE` là DML giống `DELETE`:** Trong SQL, `TRUNCATE` thuộc nhóm **DDL** — nó cắt giải phóng toàn bộ phân đoạn lưu trữ của bảng cực nhanh và **không thể `ROLLBACK`**. Phải bắt `TRUNCATE` ở mức Critical Alert/Block ngay lập tức!
- **Tâm lý "bật Audit All cho chắc ăn kiểm toán":** Sai lầm rất hay gặp ở kỹ sư mới, dẫn đến đầy cứng ổ đĩa MX chỉ sau 24–48 giờ vận hành (xem Bẫy #4 ở Mục 5).

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — Phân tích 2 Payload SQL Injection thật)</strong></summary>

### Đáp án chốt
- **Log A:** **In-band Union-Based SQL Injection** (SQLi nối bảng bằng toán tử `UNION`). Mục đích: **Đánh cắp trực tiếp thông tin xác thực** (`username`, `password_hash`) từ bảng hệ thống `sys_users` và trả thẳng kết quả ra giao diện hiển thị tên/số dư tài khoản trên Web Banking.
- **Log B:** **Time-Based Blind SQL Injection** (SQLi mù dựa trên độ trễ thời gian — sử dụng hàm `pg_sleep(10)` đặc trưng của PostgreSQL). Mục đích: **Xác nhận lỗ hổng và dò trích xuất dữ liệu âm thầm từng ký tự** trong trường hợp trang Web Banking **không in kết quả bảng và cũng không hiển thị thông báo lỗi**.

### Giải thích bản chất kỹ thuật từng Payload

![Sơ đồ luồng yêu cầu SQL Injection Tầng 7 và đường tắt Local IPC / Bequeath vs Imperva Agent](./assets/bai04-ans-sqli-ipc-request-flow.svg)

1. **Giải phẫu Log A:** `... WHERE acc_no = '1002394' UNION SELECT username, password_hash FROM sys_users --'`
   - Ký tự nháy đơn `'` đóng sớm chuỗi tham số `acc_no`.
   - Mệnh đề `UNION SELECT` ghép thêm tập kết quả từ bảng `sys_users` với đúng **2 cột tương ứng** (`username` ↔ `name`, `password_hash` ↔ `balance`) để hợp lệ về mặt cú pháp SQL.
   - Ký tự `--` (SQL comment) vô hiệu hóa toàn bộ phần dấu nháy thừa hoặc điều kiện `AND ...` phía sau câu lệnh gốc của lập trình viên.
2. **Giải phẫu Log B:** `... WHERE acc_no = '1002394' AND 1=(SELECT 1 FROM pg_sleep(10)) --'`
   - Khi ứng dụng ẩn toàn bộ lỗi DB và chỉ trả về giao diện cố định, hacker không thể dùng `UNION` hay `Error-Based`.
   - Hacker tiêm hàm ngủ `pg_sleep(10)` (tương đương `WAITFOR DELAY '0:0:10'` trên MS SQL Server hoặc `DBMS_LOCK.SLEEP(10)` trên Oracle). Nếu trình duyệt phải chờ đúng **10 giây** mới phản hồi → chứng tỏ câu lệnh SQL đã được thực thi (dính SQLi!). Sau đó hacker lồng câu điều kiện `CASE WHEN SUBSTR(password,1,1)='a' THEN pg_sleep(10) END` để dò từng ký tự mật khẩu.

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:14%;">Log</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Tên kỹ thuật chính xác</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Mục đích kẻ tấn công</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:34%;">Cách Imperva DAM phát hiện &amp; chặn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Log A</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">In-band Union-Based SQLi</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nối bảng <code>sys_users</code> để rút trực tiếp <code>username</code> và <code>password_hash</code> ra màn hình Web.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bắt bởi <strong>ADC SQLi Signatures</strong> (<code>UNION SELECT</code> + comment <code>--</code>) và <strong>Dynamic Profile</strong> (ứng dụng bình thường không bao giờ truy vấn bảng <code>sys_users</code>).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Log B</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Time-Based Blind SQLi</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Dò lỗi và trích xuất dữ liệu âm thầm dựa vào độ trễ phản hồi <code>10s</code> khi Web không in dữ liệu/lỗi.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chặn ngay các <strong>hàm nguy hiểm/hàm trễ</strong> (<code>pg_sleep</code>, <code>WAITFOR DELAY</code>) trong SQLi Signature + lệch Profile + <strong>CAV</strong>.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Nhầm Log B là tấn công DoS thuần túy:** Thấy `pg_sleep(10)` nên chỉ nghĩ hacker muốn làm chậm DB mà bỏ sót dấu hiệu **đang dò đường để rút dữ liệu (Blind SQLi)** — cần khóa ngay lỗ hổng ở tầng App (dùng Prepared Statement) và bật Virtual Patching/Block ngay.
- **Tin rằng "tắt hiển thị lỗi SQL trên Web là chống được SQLi":** Tắt thông báo lỗi chỉ ngăn được *Error-Based*, hacker lập tức chuyển sang *Boolean-Based* hoặc *Time-Based Blind* như Log B!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — Connection Pooling & Universal User Tracking)</strong></summary>

### Đáp án chốt
- **Tên hiện tượng:** **Connection Pooling / Shared Service Account** (cơ chế dùng chung hồ kết nối và 1 tài khoản dịch vụ DB duy nhất khiến tầng Database mất hoàn toàn danh tính người dùng cuối).
- **Tính năng Imperva giải quyết triệt để:** **Universal User Tracking (UUT)**.

### Giải thích bản chất kỹ thuật
1. **Vì sao Core Banking bắt buộc dùng Connection Pooling?** Nếu có 5,000 giao dịch viên cùng làm việc, việc tạo 5,000 kết nối TCP + TLS + xác thực DB riêng biệt sẽ làm cạn kiệt RAM và CPU của DB Server. Thay vào đó, App Server (`10.10.20.15`) mở sẵn 1 hồ chứa (*Pool*, ví dụ 50–100 kết nối) đăng nhập bằng duy nhất 1 tài khoản kỹ thuật là `core_app_pool` và cho hàng nghìn nhân viên dùng luân phiên. Hệ quả là ở tầng DB, 200 câu `SELECT` trộm thông tin khách VIP đều mang cùng `DB User = core_app_pool` và `Source IP = 10.10.20.15`.
2. **Cách Imperva UUT "lột mặt nạ" người dùng cuối thật sự (2 cơ chế triển khai):**
   - **Cơ chế 1 — Trích xuất định danh ở tầng phiên DB (Client Identifier / Context):** Đội phát triển App gắn ID nhân viên đăng nhập vào ngữ cảnh phiên DB ngay trước khi chạy truy vấn (ví dụ trên Oracle gọi `DBMS_SESSION.SET_IDENTIFIER('teller_nguyenvana')`, trên MS SQL dùng `CONTEXT_INFO` / `SESSION_CONTEXT`, hoặc gắn SQL Comment Tag) → Imperva Agent/Gateway tự động đọc trường này và hiển thị cột **`Application User = teller_nguyenvana`** trên từng bản ghi Audit!
   - **Cơ chế 2 — Tương quan App-to-DB (WAF + DBF Correlation):** Khi triển khai đồng bộ Imperva WAF phía trước Web/App Server và Imperva DAM phía sau DB, Imperva trích xuất danh tính người dùng từ Session Cookie / HTTP Header / Kerberos trên WAF rồi tương quan (*correlate*) với luồng SQL đi xuống DB để gắn chính xác tên nhân viên vào log DB.

### Bẫy hay nhầm
- **Tưởng bật Native Database Audit sẽ nhìn ra tên nhân viên thật:** Hoàn toàn sai! Native Audit cũng chỉ thấy đúng `core_app_pool` vì bản thân DBMS chỉ nhận kết nối từ Pool của App Server.
- **Tưởng chỉ cần bật công tắc UUT trên Imperva MX là tự động chạy:** Sai! Kỹ sư SI bắt buộc phải phối hợp với đội App (để truyền `CLIENT_IDENTIFIER` / SQL Tag) hoặc tích hợp với WAF; nếu không có nguồn định danh đầu vào thì UUT không có dữ liệu để trích xuất.

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Nâng cao — Đối phó CVE 9.8 bằng VA Scan & Virtual Patching)</strong></summary>

### Đáp án chốt
Trong 2 tháng chờ DBA test tương thích và vá Oracle CPU chính thức, bạn sử dụng bộ đôi 2 tính năng "ăn tiền" của Imperva DAM:
1. **Vulnerability Assessment (VA Scan — `>1,500` bài kiểm tra CIS/STIG/CVE):** Quét tự động toàn bộ hạ tầng Oracle để xác định **chính xác máy chủ/instance nào** đang chạy phiên bản bị ảnh hưởng bởi CVE 9.8.
2. **Virtual Patching (Vá ảo dựa trên chữ ký ADC trên Imperva Gateway):** Chặn đứng ngay lập tức các gói tin mang payload khai thác lỗ hổng Buffer Overflow từ bên ngoài — bảo vệ DB tức thì với **0 giây downtime**.

### Quy trình xử lý thực chiến 4 bước tại Ngân hàng
1. **Bước 1 — Cập nhật tri thức từ ADC (Application Defense Center):** Kéo gói chữ ký CVE mới nhất từ Imperva ADC lên MX (Online qua HTTPS Proxy `443` hoặc nạp gói Offline Update đối với mạng Air-gapped) trong vòng vài giờ kể từ khi CVE công bố.
2. **Bước 2 — Khoanh vùng mục tiêu bằng VA Scan:** Chạy chiến dịch VA Scan (dùng tài khoản Read-only tối thiểu của MX) trên toàn bộ cụm Oracle 19c để xuất danh sách chính xác các DB chưa vá bản RU mới nhất.
3. **Bước 3 — Kích hoạt Virtual Patching trên Gateway:** Bật Rule Virtual Patch tương ứng với mã CVE đó áp lên các Database Service đang dính lỗi. Mọi gói tin có độ dài tham số bất thường hoặc chữ ký khai thác Buffer Overflow sẽ bị Gateway chặn đứng ngay lập tức (qua **Inline Bridge** hoặc **Agent Blocking**) kèm bắn Critical Alert về SIEM.
4. **Bước 4 — Khép vòng sau 2 tháng:** Khi DBA hoàn tất cài Oracle CPU chính thức trong kỳ bảo trì, chạy lại **VA Scan** để xác minh trạng thái `Pass` và báo cáo đóng rủi ro cho hội đồng ATTT/Kiểm toán.

### Bẫy hay nhầm
- **Xem Virtual Patching là giải pháp thay thế vĩnh viễn cho việc vá thật:** Sai! Virtual Patching chỉ là **biện pháp kiểm soát bù đắp tạm thời (Compensating Control)** giúp mua thời gian test ứng dụng an toàn; vẫn bắt buộc phải cài bản vá chính thức từ Oracle.
- **Quên kiểm tra chế độ triển khai (SPAN vs Blocking):** Nếu hệ thống chỉ đang cắm **SPAN thụ động**, Gateway chỉ có thể phát hiện và bắn `TCP RST` (gói tin độc hại đầu tiên mang payload Buffer Overflow vẫn có thể kịp chạm vào DB trước khi kết nối bị cắt!). Để chặn tuyệt đối gói tin khai thác CVE trước khi chạm vào tiến trình DB, cần triển khai **Inline Bridge** hoặc **Agent Blocking**.

</details>

<details>
<summary><strong>Xem đáp án Phần B — Bài tập Mini Thiết kế (4 Quy tắc Chính sách DAM cho Hệ thống Thẻ MS SQL 2019 AlwaysOn)</strong></summary>

### Đáp án chốt: Bộ 4 Chính sách Chuẩn Ngân hàng (PCI-DSS / NHNN)

![Kiến trúc bảo vệ cụm MS SQL 2019 AlwaysOn và 4 chính sách Imperva DAM](./assets/bai04-ans-mini-mssql-alwayson-policies.svg)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 8px; border:1px solid #334155; text-align:center; width:6%;">#</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:20%;">Tên Policy &amp; Mục tiêu</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:20%;">Nhóm đối tượng áp dụng</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:30%;">Điều kiện kích hoạt (Match Criteria)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Hành động (Audit / Alert / Block)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DDL &amp; DCL Change / Privilege Control</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Toàn bộ cụm MS SQL AlwaysOn (đặc biệt Schema <code>dbo</code>, Server Login &amp; Role <code>sysadmin</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mọi lệnh <strong>DDL</strong> (<code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>, <code>TRUNCATE</code>) và <strong>DCL</strong> (<code>GRANT</code>, <code>REVOKE</code>, <code>CREATE LOGIN/USER</code>, <code>ALTER SERVER ROLE sysadmin</code>) — đặc biệt khi chạy <strong>ngoài khung giờ Change Request (CR)</strong> hoặc không từ tài khoản ủy quyền.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Audit 100% + High/Critical Alert</span> đẩy SIEM tức thì; bật <strong>Block / Terminate</strong> nếu thao tác nâng quyền <code>sysadmin</code> trái phép ngoài giờ CR.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Card Data Exfiltration Prevention (Insider)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nhóm bảng nhạy cảm: <code>dbo.CARD_HOLDERS</code> (PAN, CCCD) và <code>dbo.TRANSACTIONS</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lệnh <code>SELECT</code> trả về <strong>Row Count vượt ngưỡng</strong> (vd <code>&gt; 1,000–5,000</code> dòng/query), <strong>HOẶC</strong> truy cập bằng công cụ cá nhân/xuất dữ liệu (<code>SSMS</code>, <code>DBeaver</code>, <code>bcp</code>, <code>sqlcmd</code>), <strong>HOẶC</strong> tài khoản dịch vụ App chạy từ IP lạ ngoài nhóm App Server.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Audit đầy đủ 5W1H + Critical Alert</span> sang SIEM &amp; DRA (kèm <strong>Terminate Session</strong> nếu phát hiện <code>bcp</code>/tool cá nhân rút hàng loạt bảng thẻ).</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Web Card SQL Injection Protection</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lưu lượng từ nhóm IP <strong>Web/App Server Thẻ</strong> (tài khoản pool <code>card_web_svc</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khớp <strong>ADC SQLi Signatures</strong> (Tautology, <code>UNION SELECT</code>, <code>WAITFOR DELAY</code>, <code>xp_cmdshell</code>, Stacked Queries), <strong>HOẶC</strong> truy vấn lệch <strong>Dynamic Profile</strong> kết hợp <strong>CAV</strong> (tương quan đa lớp giảm False Positive).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">2–4 tuần đầu (Learning): <strong>Audit + Alert</strong>. Sau khi chốt Profile ổn định: <span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Block / Terminate</span> + Critical Alert sang SIEM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>sa</code> Account Brute-Force Detection</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cụm MS SQL AlwaysOn, nhắm riêng tài khoản siêu đặc quyền <code>sa</code> (và nhóm <code>sysadmin</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Failed Logins liên tiếp vượt ngưỡng</strong> (vd <code>≥ 5–10</code> lần sai trong <code>60 giây</code> từ cùng Source IP), <strong>HOẶC</strong> bất kỳ nỗ lực đăng nhập <code>sa</code> nào từ IP không thuộc Jump Host / PAM quản trị.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Audit 100% + Critical Alert</span> ngay về SOC/SIEM + <strong>Terminate / Quarantine IP</strong> (kèm khuyến nghị tắt/đổi tên <code>sa</code> theo CIS Benchmark).</td>
    </tr>
  </tbody>
</table>

### Lưu ý kỹ thuật sống còn cho MS SQL 2019 AlwaysOn & Bẫy hay nhầm
- **Phủ đủ 100% Node AlwaysOn:** Phải cài Imperva Agent lên **cả Primary lẫn tất cả Secondary Replica (kể cả Node DR)** và gom chúng vào chung một Server Group / Database Service trên MX. Nếu chỉ cài lên Primary, ngay khi AlwaysOn Failover sang Secondary thì toàn bộ 4 Policy trên sẽ mất tác dụng!
- **Bẫy Dynamic Port:** Kiểm tra xem MS SQL chạy Default Instance (`1433`) hay **Named Instance (Dynamic Port)** để khai báo đúng cổng trên MX (xem Bẫy #3 ở Mục 5).
- **Bẫy bật Block quá sớm:** Tuyệt đối **không bật Block ngay ngày đầu** cho Policy 3 (SQLi / Dynamic Profile) trước khi hoàn tất giai đoạn Learning 2–4 tuần và kiểm duyệt ngoại lệ — nếu dính False Positive sẽ chặn nhầm giao dịch quẹt thẻ thật của khách hàng!

</details>
