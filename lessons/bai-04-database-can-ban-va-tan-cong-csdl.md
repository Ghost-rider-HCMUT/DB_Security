# BÀI 4 (A–Z DEEP DIVE): Database Căn bản & Các Hình thức Tấn công CSDL cho Kỹ sư DB Security

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 1: Nền tảng Hạ tầng
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Dự án Ngân hàng (Imperva DAM `v14.19` / DSF)
- **Tài liệu liên quan trong máy:** [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md) | [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [DS-SecureSphere-DSG0707LK-VI.md](file:///d:/Engify/docs/security_db/DS-SecureSphere-DSG0707LK-VI.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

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

---

## 2. Giải phẫu Kiến thức Database & Tấn công CSDL từ A–Z (Deep Dive)

![Kiến trúc DBMS Client-Server, 2 đường kết nối, SQL Injection và Native Audit vs Imperva DAM](./assets/bai04-db-architecture-sqli-audit.svg)

### 2.1. RDBMS vs NoSQL & Bản đồ DBMS trong Ngân hàng

1. **RDBMS (CSDL Quan hệ — Relational DBMS):** Tổ chức dữ liệu chặt chẽ thành **Bảng (`Table`)**, **Hàng (`Row`)**, **Cột (`Column`)**, liên kết bằng khóa chính/khóa ngoại và đảm bảo tính toàn vẹn giao dịch **ACID** (*Atomicity, Consistency, Isolation, Durability*) → **bắt buộc dùng cho giao dịch tiền tệ / hạch toán Ngân hàng** (chuyển khoản trừ tiền tài khoản A thì chắc chắn phải cộng tài khoản B, không được mất tiền giữa đường!).
2. **NoSQL (Non-relational):** Lưu dạng Document (JSON như **MongoDB**), Key-Value (**Redis**), Wide-Column (**Cassandra**) → tốc độ siêu cao, linh hoạt cấu trúc → dùng cho eKYC, Session Mobile Banking, Cache, Log phân tích.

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

---

### 2.5. Native Database Audit & 4 Hạn chế Chí mạng

Mỗi DBMS đều có tính năng ghi log tích hợp sẵn:
- **Oracle:** Unified Auditing (`AUDIT_TRAIL`), Fine-Grained Auditing (`DBMS_FGA`).
- **MS SQL Server:** SQL Server Audit (dựa trên Extended Events).
- **PostgreSQL:** Extension `pgaudit`.

Tuy nhiên, tại sao các Ngân hàng vẫn bắt buộc triển khai **External DAM (Imperva)**? Vì Native Audit dính đúng **4 hạn chế chí mạng**:
1. **Đốt tài nguyên DB Production (10%–30% CPU & Disk I/O):** Ghi log ngay trên cùng CPU và ổ đĩa đang chạy giao dịch Core Banking — đặc biệt thảm họa khi bật ghi `SELECT` trên các bảng lớn.
2. **Vi phạm Separation of Duties (SoD):** DBA (`SYSDBA` / `sa` / `postgres`) có quyền `NOAUDIT`, sửa cấu hình, hoặc xóa thẳng file/bảng audit trên máy chủ DB.
3. **Phân mảnh đa nền tảng (Heterogeneous Silos):** Mỗi hãng DBMS có cú pháp bật audit, vị trí lưu và định dạng log hoàn toàn khác nhau — không thể tạo báo cáo tuân thủ hợp nhất cho toàn Ngân hàng.
4. **Chỉ ghi hậu kiểm — KHÔNG có phòng vệ chủ động:** Native Audit chỉ ghi lại "kẻ trộm đã lấy tiền rồi" chứ không thể phân tích hành vi ML, không thể chặn SQL Injection, không có **Virtual Patching** và không thể bắn `TCP RST` cắt đứt phiên đang đánh cắp dữ liệu!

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

1. **[Cơ bản — 2 Đường kết nối]:** Khi DBA SSH vào máy chủ Oracle DB Linux rồi chạy `sqlplus / as sysdba` để chỉnh sửa bảng `CUSTOMERS`, gói tin này có đi qua cổng `TCP 1521` và Oracle Listener không? Giải thích tại sao triển khai Imperva Gateway cắm cổng SPAN sẽ không ghi nhận được hành vi này.
2. **[Cơ bản — 4 Nhóm SQL]:** Khi thiết kế Audit Policy cho một máy chủ Core Banking chạy 15,000 TPS, vì sao bạn nên chọn **Audit 100% + Alert ngay** đối với nhóm **DDL & DCL**, nhưng lại phải **lọc chọn lọc (Selective Audit)** đối với nhóm **DML (`SELECT`)**?
3. **[Trung cấp — SQL Injection]:** Nhìn vào 2 đoạn log SQL sau đây bắt được từ một ứng dụng Web Banking:
   - Log A: `SELECT name, balance FROM accounts WHERE acc_no = '1002394' UNION SELECT username, password_hash FROM sys_users --'`
   - Log B: `SELECT name FROM accounts WHERE acc_no = '1002394' AND 1=(SELECT 1 FROM pg_sleep(10)) --'`
   Hãy gọi chính xác tên từng kỹ thuật SQL Injection và mục đích của kẻ tấn công trong mỗi trường hợp!
4. **[Nâng cao — Connection Pooling & UUT]:** Một nhân viên nội bộ lợi dụng ứng dụng Core Banking nội bộ để tra cứu trái phép số dư của 200 khách hàng VIP. Khi kiểm tra log DB, toàn bộ 200 câu `SELECT` đều hiện `DB User = core_app_pool` và `Source IP = 10.10.20.15` (App Server). Hiện tượng này gọi là gì và tính năng nào của Imperva giải quyết triệt để bài toán này?
5. **[Nâng cao — Virtual Patching]:** Oracle vừa công bố lỗ hổng **CVE nghiêm trọng (CVSS 9.8 — Buffer Overflow)** cho Oracle 19c, nhưng đội Core Banking báo phải **2 tháng nữa** mới có lịch bảo trì để test và vá bản vá chính thức. Trong thời gian 2 tháng đó, bạn sẽ sử dụng 2 tính năng nào của Imperva DAM để vừa xác định máy chủ nào đang dính lỗ hổng vừa bảo vệ DB ngay lập tức mà không cần downtime?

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
