# BÀI 10 (A–Z DEEP DIVE): Các Bài toán Thực chiến Khó nhất ở Ngân hàng — UUT/Connection Pooling, PAM+ITSM, DRA AI/ML, WAF+DAM & Vận hành Hãng Imperva

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 3: Chuyên sâu Thực chiến & Quy trình Hãng (Bài Chốt Hạ)
- **Mức độ:** Senior Implementation & Integration Engineer (Giải các bài toán hóc búa nhất khi đi dự án Bank)
- **Tài liệu gốc đối chiếu:** [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [DS-SecureSphere-DSG0707LK-VI.md](file:///d:/Engify/docs/security_db/DS-SecureSphere-DSG0707LK-VI.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

Bất kỳ kỹ sư nào biết cài Agent, mở Port và tạo Audit Policy cơ bản đều có thể làm được dự án nhỏ. Nhưng thứ phân biệt rạch ròi giữa một **Kỹ sư Junior** và một **Senior DB Security Engineer** trên bàn họp với Giám đốc CNTT, CISO và Kiểm toán nội bộ Ngân hàng chính là khả năng giải quyết **5 bài toán thực chiến "hóc búa" nhất** sau đây:

1. **Điểm mù Connection Pooling:** Kiểm toán hỏi *"Báo cáo ghi `app_user` đã sửa số dư tài khoản này lúc 14:05 — nhưng rốt cuộc NHÂN VIÊN NÀO đã bấm nút trên màn hình ứng dụng?"*
2. **Kiểm soát DBA chạy chui:** Làm sao chứng minh 100% lệnh `ALTER / UPDATE` của DBA trên môi trường PROD đều có **Change Ticket** được duyệt, không có cảnh DBA chạy lệnh lén ngoài giờ?
3. **Phát hiện mối đe dọa nội bộ tinh vi (Insider Threat):** Luật tĩnh (*static policy*) không thể bắt nổi một nhân viên có quyền hợp pháp nhưng lén kéo dữ liệu nhỏ giọt lúc nửa đêm → cần **AI/ML Data Risk Analytics (DRA)**.
4. **Phòng vệ toàn chuỗi (AppSec + DataSec):** Kết hợp **WAF + API + Bot + RASP + DAM** để triệt tiêu chuỗi tấn công từ Internet xuyên qua Web tới tận CSDL.
5. **Làm việc đúng luật với Hãng Imperva:** Khi hệ thống PROD gặp sự cố nửa đêm hoặc hỏng phần cứng, biết chính xác SLA, cách mở Case 1 phát ăn ngay, quy trình RMA, Escalation và **tránh 4 điều khoản loại trừ "mất quyền bảo hành"** (như cài Antivirus/EDR của Bank lên Appliance Imperva!).

---

## 2. Giải phẫu 5 Bài toán Thực chiến Từ A–Z (Deep Dive)

![Giải bài toán Connection Pooling bằng UUT + WAF-DAM và Kiểm soát DBA bằng PAM + ITSM](./assets/bai10-uut-connection-pooling-waf-dam.svg)

### 2.1. Bài toán 1: Connection Pooling & Universal User Tracking (UUT)

#### A. Bản chất "Điểm mù" Connection Pooling tại Ngân hàng
Trong mọi ứng dụng 3 lớp hiện đại (Core Banking, Mobile Banking, Internet Banking, SAP, Oracle EBS), tầng Application Server **không bao giờ tạo 1 kết nối DB riêng cho mỗi khách hàng/nhân viên** vì sẽ làm sập RAM của CSDL. Thay vào đó, App Server duy trì một **"hồ kết nối" (Connection Pool)** gồm vài chục đến vài trăm kết nối TCP mở sẵn tới DB bằng **duy nhất 1 tài khoản dịch vụ chung** (ví dụ `app_user` hoặc `svc_t24`):
- Nhân viên `minh.nt` tra cứu tài khoản → App mượn 1 kết nối `app_user` gửi `SELECT` xuống Oracle.
- Nhân viên `lan.tt` sửa hạn mức → App mượn đúng kết nối `app_user` đó gửi `UPDATE` xuống Oracle.
- Kẻ tấn công `User C` gửi SQL Injection qua form Web → App vẫn gửi câu SQL độc hại đó dưới danh nghĩa `app_user`!

👉 **Hậu quả:** Mọi giải pháp Native Audit hay DAM thông thường chỉ nhìn thấy **100% câu lệnh đều do `app_user` thực hiện** — hoàn toàn **mất trách nhiệm giải trình cá nhân (*User Accountability*)**!

#### B. 3 Cách Giải quyết Thực tế trong Dự án Ngân hàng

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Phương án Giải quyết</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:40%;">Cơ chế hoạt động dưới tầng kỹ thuật</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Ưu điểm &amp; Điều kiện áp dụng ở Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Cách 1: Imperva UUT</span><br>(Universal User Tracking)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Giao diện UUT chuyên dụng của Imperva giám sát trực tiếp phiên đăng nhập ở tầng Ứng dụng/ERP (SAP, Oracle EBS, PeopleSoft, Siebel) rồi <strong>tương quan (correlate)</strong> ID người dùng ứng dụng với giao dịch SQL tương ứng dưới DB.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Không phải sửa mã nguồn App</strong> (chuẩn cho các gói ERP đóng gói sẵn như SAP, Oracle EBS); báo cáo Audit hiện thẳng tên nhân viên thao tác.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Cách 2: Client Identifier</span><br>(Context Injection ở App)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đội Dev của App chỉ cần thêm <strong>1 dòng lệnh gắn định danh phiên</strong> ngay khi mượn kết nối từ Pool (vd Oracle: <code>DBMS_SESSION.SET_IDENTIFIER('minh.nt')</code>, MSSQL: <code>sp_set_session_context</code>) và xóa khi trả về Pool. <strong>Imperva DAM đọc thẳng trường này</strong> làm <em>Application User</em>!</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Chính xác tuyệt đối 100%</strong>, cực nhẹ, hoạt động cho mọi ứng dụng tự viết (Core/LOS/Mobile Banking). Yêu cầu phối hợp nhỏ với đội Dev ứng dụng.</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">Cách 3: WAF + DAM</span><br>(Web–DB Correlation)</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Imperva WAF</strong> đứng trước Web/App đọc Cookie/JWT/Session thấy đích danh <code>User C</code> gửi HTTP request; <strong>Imperva DAM</strong> bắt câu SQL ở DB → MX tương quan thời gian, ngữ cảnh và nội dung truy vấn giữa 2 lớp.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Vừa giải quyết truy vết End-User cho ứng dụng Web không thể sửa code, vừa <strong>chặn SQL Injection chính xác 100%</strong> ngay từ lớp WAF mà không cần cắt Connection Pool!</td>
    </tr>
  </tbody>
</table>

---

### 2.2. Bài toán 2: Kiểm soát DBA Đặc quyền & Đối soát Ticket Tự động (PAM + ITSM Reconciliation)

DBA có toàn quyền (`SYSDBA`, `sa`, `root`) nên là nhóm rủi ro nội bộ cao nhất. Ở một Ngân hàng trưởng thành về bảo mật, việc kiểm soát DBA là sự phối hợp chặt chẽ của **bộ ba PAM + Imperva DAM + ITSM**:

1. **Lớp 1 — Ép 100% kết nối DBA đi qua PAM (CyberArk / BeyondTrust):**
   - Firewall chặn hoàn toàn việc DBA kết nối trực tiếp từ laptop/máy trạm vào cổng `1521/1433/22` của DB Server — **chỉ cho phép duy nhất IP của PAM Jump Server** kết nối vào DB.
   - Khi `minh.dba` muốn bảo trì, anh ta phải đăng nhập vào PAM bằng tài khoản cá nhân + MFA, nhập mã **Change Ticket (`CHG-2026-089`)**, PAM mới tự động bơm mật khẩu `SYS` (DBA không hề biết mật khẩu thật!) và quay video toàn bộ màn hình thao tác.
   - *Vấn đề còn sót nếu chỉ dùng PAM:* Nếu DBA gõ 1 script `.sql` dài 500 dòng hoặc chạy lệnh trong terminal cuộn nhanh, xem video PAM mất hàng tiếng đồng hồ không thể kiểm toán tự động!
2. **Lớp 2 — Imperva DB Agent ghi vết 100% câu lệnh SQL (kể cả Local SSH / IPC):**
   - Bất kể DBA gõ tay, chạy file script hay `sqlplus / as sysdba` qua bộ nhớ chia sẻ, **Imperva Agent** ghi sạch 100% từng câu lệnh DDL/DML + số dòng ảnh hưởng, tách biệt hoàn toàn với DB (DBA không thể tắt/xóa).
3. **Lớp 3 — Đối soát Change Ticket Tự động (ITSM Integration: ServiceNow / Jira / BMC Remedy):**
   - Imperva MX / DSF kết nối API tới hệ thống **ITSM (ServiceNow / Jira)** để kéo danh sách các Change Request đã được phê duyệt (*Approved*).
   - Khi Imperva ghi nhận 1 lệnh nhạy cảm (`ALTER TABLE`, `DROP`, `GRANT`, `UPDATE` dữ liệu PROD) từ DBA, hệ thống tự động đối soát **4 điều kiện khớp**:
     1. Có tồn tại mã Ticket đang ở trạng thái **`Approved / In-Progress`** không?
     2. Thời điểm chạy câu SQL có nằm đúng trong **Change Window** (vd `22:00–02:00`) không?
     3. Tên người thực hiện (lấy từ PAM / OS User) có khớp **Assignee** trên Ticket không?
     4. Tên máy chủ DB / Schema bị tác động có nằm trong danh sách **CI (Configuration Item)** của Ticket không?
   - **Kết quả:** Nếu khớp cả 4 → tự động gắn nhãn `Authorized Change` (tiết kiệm 90% công sức cho Kiểm toán!). Nếu thiếu bất kỳ điều kiện nào → lập tức nổ cảnh báo **Critical — Unauthorized DBA Change** sang SOC và gửi email cho Trưởng bộ phận DBA + CISO!

---

### 2.3. Bài toán 3: Phân tích Hành vi AI/ML với Data Risk Analytics (DRA)

Chính sách tĩnh (*Static Policy*) chỉ bắt được những gì bạn đã biết trước để viết luật. Nhưng nếu một nhân viên tín dụng có **đầy đủ quyền hợp pháp**, dùng **đúng máy tính công ty**, nhưng bỗng nhiên trong 3 ngày liền âm thầm truy vấn 80,000 hồ sơ khách hàng VIP lúc 23:00 đêm để bán ra ngoài — luật tĩnh sẽ im lặng!

**Imperva Data Risk Analytics (DRA)** giải quyết bài toán này bằng **Machine Learning** tại đúng giao điểm **USER × DATA** (Slide 29–32 MTech):
- **Trục USER (11 thuộc tính):** Server IP, User domain, Client application, Client port, DB username, File share IP, OS user, User identity, Client IP, User department, Endpoint hostname.
- **Trục DATA (13 thuộc tính):** Data sensitivity, File type, Database name, Number of rows, DB error code, Server response time, SQL operation & type, Table name, Affected rows, File name, Operation response time, File operation, Schema.
- **6 Câu hỏi học hành vi cơ sở (Normal Behavior Baseline):** *Who (Ai)* — *How (Dùng tool gì)* — *What (Đọc dữ liệu gì)* — *Peers (Đồng nghiệp cùng phòng có làm vậy không?)* — *How much (Kéo bao nhiêu dòng?)* — *When (Thường làm lúc mấy giờ?)*.
- **Thông tin Hành động được (Actionable Insights):** Thay vì ném 10,000 dòng SQL cho SOC, DRA tổng hợp thành **1 sự cố duy nhất có điểm rủi ro (0–100)** và diễn giải bằng tiếng Anh đơn giản trả lời 4 mục **WHO / WHAT / WHERE / IS IT OK?** để kỹ sư SOC không cần giỏi SQL vẫn hiểu ngay trong 30 giây!

#### Bảng Giải phẫu 8 Kịch bản Bất thường Kinh điển của Imperva DRA

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:26%;">Kịch bản Bất thường DRA</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:36%;">Bản chất hành vi bị AI/ML phát hiện</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:33%;">Ví dụ thực chiến tại Ngân hàng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Database Service Account Abuse</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tài khoản dịch vụ của App bị dùng bởi con người (từ IP lạ, tool tương tác tay hoặc ngoài luồng App).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lập trình viên lấy mật khẩu <code>svc_mb_prod</code> từ file config rồi mở <code>DBeaver</code> đăng nhập thẳng vào DB PROD.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Suspicious Application Data Access</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">User thường truy cập trực tiếp vào các bảng dữ liệu nhạy cảm vốn chỉ dành riêng cho ứng dụng đọc.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><em>(Slide 31 MTech — High 65):</em> Junior UI Dev <code>nate.civian</code> dùng <code>MS Office 2010</code> kéo 315,432 dòng bảng <code>contract</code> &amp; 93,541 dòng <code>customer</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Machine Takeover</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tài khoản DB bỗng đăng nhập từ máy trạm/server lạ chưa từng xuất hiện hoặc có dấu hiệu lan truyền ngang (<em>lateral movement</em>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Máy chủ Web bị chiếm quyền (webshell), kẻ tấn công dùng luôn máy đó làm bàn đạp đăng nhập vào DB bằng tài khoản đánh cắp.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Excessive Database Record Access</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Số lượng bản ghi truy xuất vượt đột biến so với lịch sử bản thân và nhóm đồng nghiệp (<em>Peer Group</em>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nhân viên CSKH bình thường xem 50 hồ sơ/ngày, trước khi nghỉ việc bất ngờ xuất 45,000 dòng danh sách khách hàng VIP!</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Excessive Multiple Database Access</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">1 người dùng rà quét/đăng nhập vào hàng loạt CSDL khác nhau trong thời gian ngắn (dấu hiệu trinh sát / rải mã độc).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><em>(Slide 32 MTech — Critical 95):</em> IT Contractor <code>john.heidorn</code> truy cập liên tiếp <strong>29 CSDL khác nhau</strong> chỉ trong <strong>2 giờ 45 phút</strong>!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Excessive Failed Logins from App Server</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đăng nhập thất bại tăng vọt bất thường từ máy chủ ứng dụng hoặc dải IP nội bộ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kẻ tấn công chạy tool Brute Force dò mật khẩu DB từ 1 server bị thỏa hiệp, hoặc ứng dụng bị lộ/sai mật khẩu sau đợt xoay vòng key.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>7</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Database Access at Non-standard Time</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Truy cập CSDL ngoài khung giờ làm việc bình thường mà AI đã học riêng cho từng cá nhân.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chuyên viên vận hành chỉ làm giờ hành chính `08:00–17:30`, bỗng đăng nhập chạy `SELECT` bảng lương lúc `02:30` sáng Chủ Nhật.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>8</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Suspicious Database Command Execution</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thực thi các lệnh hệ thống hiếm gặp, nguy hiểm hoặc dùng để leo thang đặc quyền / xuất file ra OS.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>xp_cmdshell</code>, <code>BULK INSERT</code>, <code>UTL_FILE</code>, <code>expdp/Data Pump</code> xuất toàn bộ schema nhạy cảm ra ổ đĩa.</td>
    </tr>
  </tbody>
</table>

---

### 2.4. Bài toán 4: Mở rộng sang App Security — Bảo vệ Mọi Đường dẫn tới Dữ liệu (`WAF + API + Bot + RASP + DAM`)

Theo **Slide 2 tài liệu MTech (*Protecting All Paths to Data*)**, lợi thế chiến lược của hệ sinh thái Imperva là không chỉ bảo vệ riêng CSDL mà khép kín **3 vòng phòng vệ liên hoàn từ Internet tới lõi Dữ liệu**:

1. **Vòng 1 — Biên Ngoài mạng (Chống Outsider Threats):**
   - **DDoS Protection (SLA 3 giây)** + **Cloud WAF** + **Advanced API Security** (phát hiện Shadow/Zombie APIs, lộ dữ liệu PII qua JSON API) + **Advanced Bot Protection (ABP)** (chống bot vét dữ liệu/tấn công chiếm tài khoản) + **Client-Side Protection** + **Waiting Room** + **Attack Analytics (AA)**.
2. **Vòng 2 — Bên trong Mạng & Runtime Ứng dụng:**
   - **WAF Gateway** (On-prem bảo vệ Web/API nội bộ & DMZ) + **RASP (Run-time Application Self-Protection)** nhúng trực tiếp vào runtime của Java/.NET/Microservices để tự phát hiện & chặn tấn công ngay từ bên trong mã ứng dụng.
3. **Vòng 3 — Tầng Dữ liệu (Chống Insider Threats & Data Breaches):**
   - **DAM / DBF / DRA / DSF Hub** + **Cloud Data Security (CDS)** + **File Security** + **Encryption / Tokenization**.

👉 **Điểm ăn tiền khi bán/tích hợp WAF + DAM cùng hãng Imperva:** Khi một cuộc tấn công **SQL Injection** đi từ trình duyệt web xuyên qua Web Server xuống Oracle DB:
- **WAF** thấy gói HTTP chứa tham số độc hại (`id=10 UNION SELECT card_no...`) kèm địa chỉ IP Internet & Cookie phiên của kẻ tấn công.
- **DAM** thấy ngay câu SQL dị dạng vừa chạm tới Oracle DB.
- Quản trị chung trên **MX** giúp **tương quan trực tiếp cảnh báo Web ↔ DB theo thời gian thực**, xác thực tấn công gần **100% không cảnh báo giả** và chặn triệt để ngay tại lớp **WAF** (không làm rớt Connection Pool giữa App và DB)!

---

### 2.5. Bài toán 5: Quy trình Vận hành & Làm việc với Hãng Imperva (Chuẩn *Customer Support Guide 2024*)

Khi đi triển khai và vận hành thực tế cho Ngân hàng, sẽ có lúc bạn gặp bug phần mềm, lỗi nâng cấp hoặc hỏng phần cứng thiết bị (`M180 / X6530`). Nắm lòng tài liệu chính thức **[Imperva Customer Support Guide 2024](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md)** giúp bạn xử lý sự cố chuyên nghiệp và **bảo vệ quyền lợi hàng tỷ đồng bảo hành của khách hàng**!

#### A. Phân biệt 3 Gói Hỗ trợ (Standard vs Enhanced vs Premium) & Quyền lợi RMA

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Hạng mục Hỗ trợ (2024 Guide)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:22%;">Standard</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:25%;">Enhanced</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:25%;">Premium</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Giờ phục vụ (Service Hours)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">8:00 – 18:00 giờ địa phương (ngày làm việc)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">24×7×365</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">24×7×365</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Số Authorized Contacts</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Tối đa <strong>4 người</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Không giới hạn (<em>Unlimited</em>)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Không giới hạn (<em>Unlimited</em>)</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Thiết bị phần cứng đủ điều kiện</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Chỉ Non-Production!</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Tất cả thiết bị phần cứng</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Tất cả thiết bị phần cứng</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>RMA — Toàn bộ Thiết bị &amp; FRU khác</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Standard (10 ngày làm việc <em>sau</em> khi nhận máy lỗi)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Standard (10 ngày làm việc <em>sau</em> khi nhận máy lỗi)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Advanced (1 ngày làm việc — gửi trước!)</span></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>RMA — Ổ cứng (HDD)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Advanced (1 ngày làm việc)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Advanced (1 ngày làm việc)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Advanced (1 ngày làm việc)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hardware-only Appliance Refresh*</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">—</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">—</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">CÓ ✓</span></td>
    </tr>
  </tbody>
</table>

*\*Quyền Hardware-only Refresh chỉ áp dụng cho dòng `X2520, X4520, X6520, X8520, 10K2` khi hết hạn hỗ trợ (mua phần cứng giá spare và chuyển software entitlement sang).*

#### B. Bảng Mức Nghiêm trọng & SLA Phản hồi (Software & Appliances — Production)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:14%;">Severity</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:44%;">Tiêu chí phân loại (Chỉ áp dụng cho PRODUCTION!)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:20%;">Phản hồi ban đầu*</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:22%;">Tần suất Cập nhật</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Sev 1 (Critical)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mất hoàn toàn chức năng cốt lõi hoặc sập hệ thống trên PROD, ảnh hưởng nghiêm trọng kinh doanh. <strong>Không có Workaround.</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>&lt; 1 giờ</strong> (24×7)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Tối thiểu 1 lần/ngày</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Sev 2 (High)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Suy giảm hiệu năng nghiêm trọng trên PROD, <strong>không có Workaround</strong>. Cũng bao gồm lỗi liên quan đến <strong>cài đặt phần mềm</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>2 giờ</strong> (24×7)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Tối thiểu cách ngày</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Sev 3 (Medium)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thành phần không trọng yếu bị lỗi, tác động trung bình hoặc đã có Workaround.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>4 giờ</strong> (Giờ HC)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Tối thiểu 1 lần/tuần</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#1e293b; color:#cbd5e1; padding:2px 7px; border-radius:4px; font-weight:700;">Sev 4 (Low)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lỗi kỹ thuật nhỏ, khách hàng vẫn dùng bình thường với bất tiện nhỏ.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>1 ngày làm việc</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Khi phù hợp</td>
    </tr>
  </tbody>
</table>

- **Quy tắc Hạ cấp Non-Production:** Mọi sự cố xảy ra trên môi trường **Test / Dev / Sandbox / UAT** tự động bị **hạ xuống 1 cấp nghiêm trọng** (sập hệ thống UAT chỉ được tính tối đa là Sev 2!).
- **Lưu ý quan trọng:** Các mốc thời gian trên là **mục tiêu (targets)**, chỉ áp dụng khi mở qua **Các Kênh Chính thức** (`https://support.imperva.com` hoặc Hotline như Singapore `+65-3158-4244`, US Toll-Free `+1-855-574-9831`) bởi **Authorized Customer Contacts** (nếu gọi gói *Standard* ngoài giờ `8AM–6PM` → tính như mở lúc `8:00 AM` ngày làm việc kế tiếp!).

#### C. Quy trình RMA, Escalation & 4 Điều khoản Loại trừ "Chết người"
1. **Quy trình RMA (Đổi trả Phần cứng):**
   - Sau khi chẩn đoán xác nhận lỗi phần cứng và cấp **mã RMA**, Imperva chịu cước vận chuyển 2 chiều (*inbound & outbound*).
   - **Advanced RMA:** Imperva gửi máy thay thế trước qua đường hàng không ưu tiên trong vòng **1 ngày làm việc**.
   - **Standard RMA:** Imperva gửi máy thay thế/đã sửa trong vòng **10 ngày làm việc** *sau khi* nhận được máy lỗi.
   - **Bắt buộc trả máy lỗi trong 10 ngày lịch:** Ghi rõ mã RMA bên ngoài thùng, đóng gói mút xốp cẩn thận. **Nếu nhận máy thay thế mà không trả máy lỗi → Imperva xuất hóa đơn bắt thanh toán toàn bộ giá thiết bị lỗi đó!**
2. **Quy trình Leo thang (Escalation — Global Resolution Management):**
   - Theo **Phụ lục D (FAQ #4)**, **cách duy nhất** để kích hoạt đội *Resolution Management* là đăng nhập **Imperva Customer Support Portal** → mở đúng case đang gặp vấn đề → bấm **“Escalate this case”** kèm lý do (mỗi case phải leo thang riêng lẻ, không gộp nhiều case!).
   - Một **Resolution Manager (RM)** sẽ được chỉ định làm đầu mối liên hệ duy nhất, gửi kế hoạch hành động và cập nhật **hằng ngày** cho đến khi khách hàng đồng ý đóng leo thang.
3. **4 Điều khoản Loại trừ "Chết người" (Phụ lục A & Phần 02/07) PHẢI cảnh báo Ngân hàng ngay từ ngày Kick-off:**
   - **Cấm tuyệt đối cài Third-Party Agents lên Imperva Appliance** (`Điều 2.3.4(i)`): Nhiều Ngân hàng có quy định bảo mật bắt buộc cài **EDR (CrowdStrike / Carbon Black), Antivirus hoặc Zabbix OS Agent** lên mọi máy Linux. **Tuyệt đối phải xin miễn trừ (Exception) cho `M180 / X-series`** vì nếu có agent bên thứ 3 cài lên Appliance, **Imperva có quyền từ chối hỗ trợ kỹ thuật hoàn toàn!**
   - **Phạt 20% khi đứt bảo trì (Reinstatement Fee):** Quên gia hạn Support/Subscription đúng hạn → khi khôi phục phải trả bù toàn bộ phí thời gian gián đoạn + phí kỳ mới + **phạt 20% phí Hỗ trợ hằng năm**!
   - **Tự động đóng case sau 7 ngày liên tiếp không phản hồi:** Kỹ sư vận hành bận không trả lời câu hỏi/yêu cầu lấy log của Imperva quá **7 ngày liên tiếp** → case tự động chuyển sang `Closed`.
   - **Không bao gồm Cài đặt / Nâng cấp / On-site & Điều khoản tính phí khi lỗi ngoài Imperva:** Support chỉ cung cấp **từ xa bằng tiếng Anh**; không bao gồm cài đặt mới, cấu hình, migration, upgrade (trừ migration bắt buộc trong quy trình RMA); ngừng vá/hỗ trợ Agent với OS/DBMS bên thứ 3 đã quá ngày End-of-Support; nếu khách hàng vẫn chỉ thị Imperva điều tra dù đã được cảnh báo lỗi do hệ thống bên thứ 3 thì phải trả phí tư vấn tiêu chuẩn (*T&M*).

---

## 3. Ánh xạ Trực tiếp vào Quy trình Dự án Ngân hàng

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Bài toán Thực chiến</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:34%;">Thành phần Imperva &amp; Đối tác phối hợp</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:42%;">Hành động Kỹ sư SI cần làm trong Dự án</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Connection Pooling</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">DAM + UUT / WAF + App Dev Team</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Khảo sát sớm kiến trúc App: dùng ERP chuẩn (bật UUT) hay App tự viết (đề xuất gắn <code>CLIENT_IDENTIFIER</code> hoặc ghép WAF–DAM).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>DBA &amp; Change Control</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">DB Agent + PAM (CyberArk) + ITSM (ServiceNow)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đảm bảo 100% DBA đi qua PAM; tích hợp ITSM API đối soát tự động mọi lệnh DDL/DML trên môi trường PROD.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Insider Threat / UEBA</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Gateway Cluster → Data Risk Analytics (DRA)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Cấp đủ dữ liệu Audit + Classification cho DRA học ít nhất 2–4 tuần để dựng đường cơ sở Peer Group; đẩy DRA Incidents sang SIEM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Vận hành &amp; Hãng Imperva</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Support Portal + Authorized Contacts + BOM</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đăng ký đủ <em>Primary &amp; Backup Authorized Contacts</em>, bật thông báo <em>My Subscriptions</em> (ADC/Patches/Agent), xin miễn trừ không cài EDR lên Appliance, tư vấn mua gói <strong>Premium</strong> cho PROD cần RMA 1 ngày!</td>
    </tr>
  </tbody>
</table>

---

## 4. Bộ Mẫu Code & Checklist Thực chiến (Hands-on)

### 4.1. Code Mẫu Giải bài toán Connection Pooling (Gửi cho Đội Dev App Ngân hàng)

```sql
-- =====================================================================
-- 1. ORACLE DB: Gắn End-User thật vào kết nối lấy từ Connection Pool
--    Imperva DAM tự động đọc trường CLIENT_IDENTIFIER ghi vào Audit!
-- =====================================================================
-- Ngay khi App Server mượn kết nối từ Pool cho nhân viên 'minh.nt':
BEGIN
  DBMS_SESSION.SET_IDENTIFIER('minh.nt');
END;
/

-- Thực thi câu SQL nghiệp vụ như bình thường:
UPDATE core_accounts SET credit_limit = 500000000 WHERE acct_no = '1900123456';

-- BẮT BUỘC: Xóa định danh ngay trước khi trả kết nối về Connection Pool
-- để tránh nhân viên tiếp theo bị ghi nhầm thành 'minh.nt'!
BEGIN
  DBMS_SESSION.CLEAR_IDENTIFIER;
END;
/

-- =====================================================================
-- 2. MS SQL SERVER: Gắn Session Context cho Connection Pool
-- =====================================================================
EXEC sp_set_session_context @key = N'APP_USER', @value = N'minh.nt';
UPDATE dbo.CARD_LIMITS SET daily_limit = 200000000 WHERE card_id = 88412;
EXEC sp_set_session_context @key = N'APP_USER', @value = NULL;
```

### 4.2. Template Mở Support Case Đủ 7 Mục Chuẩn Imperva Support Guide 2024 (Copy-paste lên Portal)

```text
========================================================================
IMPERVA SUPPORT CASE SUBMISSION TEMPLATE (Chuẩn 7 Mục — 2024 Guide)
Kênh chính thức: https://support.imperva.com -> New Support Case
Hotline khẩn (Sev 1/2): Singapore +65-3158-4244 | US +1-855-574-9831
========================================================================
1. Customer-ID / Product Serial Number : CUST-VN-BANK-XXXX / SN: M180-2024-XXXXXX
2. Related Service Request # (nếu có)  : N/A (New Issue)
3. Product & Environment               : Imperva DAM MX v14.19.0.10 (M180 HA) + X6530 GW
                                         OS/DB: RHEL 8.8 / Oracle 19c RAC (PROD)
4. Exact Error / Warning Message       : "Agent status changed to Bypass - Kernel hook
                                         timeout exceeded on node ora-core-02"
5. Attached Log Files                  : [x] MX Tech Support Bundle (mx-tsb-20261208.tgz)
                                         [x] GW Diagnostics + Agent get_tech_info.tar.gz
6. Reproducible Test Case:
   - What were you trying to do?       : Khởi động lại DB Agent sau khi DBA cập nhật
                                         Oracle Patch 19.22 RU trên node 2.
   - What happened instead?            : Agent kết nối được GW 30 giây rồi tự chuyển Bypass.
   - How exactly did the error occur?  : Lặp lại 100% sau mỗi lần restart service ragent.
7. Severity Level & Business Impact    : Severity 2 (High) — Production Core Banking
   - Business Justification (Sev 1/2)  : Node 2 cụm Oracle RAC Core Banking đang mất
                                         giám sát DAM thời gian thực, ảnh hưởng tuân thủ
                                         PCI-DSS 10.2; chưa có Workaround.
========================================================================
```

---

## 5. 6 "Cạm bẫy" Thực chiến Ngân hàng & Cách Xử lý

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:26%;">Triệu chứng / Sự cố</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:34%;">Nguyên nhân gốc rễ (Root Cause)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:35%;">Cách phòng tránh &amp; Khắc phục</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Báo cáo Audit hiện <strong>nhầm tên nhân viên A</strong> cho giao dịch của nhân viên B!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">App đã gọi <code>DBMS_SESSION.SET_IDENTIFIER('A')</code> nhưng <strong>quên gọi <code>CLEAR_IDENTIFIER</code></strong> khi trả kết nối về Connection Pool → người B mượn lại phiên cũ vẫn mang tên A!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bắt buộc đặt <code>CLEAR_IDENTIFIER</code> trong khối <code>finally</code> của Connection Pool Interceptor trước khi trả kết nối về Pool; kiểm thử kỹ trong UAT.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đã cài Imperva Agent nhưng khi DBA chạy <code>ALTER</code> từ PAM, <strong>tất cả đều chỉ hiện 1 IP PAM</strong> không phân biệt được DBA nào.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mọi DBA đều mượn chung tài khoản <code>SYS</code> qua 1 máy chủ PAM mà chưa cấu hình đẩy log phiên PAM / ánh xạ tên DBA thật sang MX/DSF hoặc SIEM.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tích hợp PAM Audit Feed với Imperva DSF/SIEM (khớp <em>Timestamp + Target DB + DB Session ID / Source Port</em>) hoặc yêu cầu mỗi DBA dùng tài khoản định danh cá nhân kết hợp PAM.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đội SOC cài <strong>EDR (CrowdStrike) / Zabbix OS Agent</strong> lên <code>M180 / X6530</code> → máy treo, mở case thì <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Imperva từ chối hỗ trợ!</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Vi phạm trực tiếp <strong>Điều 2.3.4(i) Phụ lục A</strong> của Customer Support Guide 2024: nghiêm cấm cài đặt Third-Party Agent lên Imperva Appliance.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Gỡ bỏ ngay lập tức agent bên thứ 3 (hoặc re-image lại thiết bị theo chuẩn hãng); làm văn bản xin miễn trừ EDR cho Appliance và giám sát qua <strong>SNMP v3 / Syslog / REST API</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hỏng phần cứng Gateway trên PROD, mở RMA nhưng hãng báo <strong>phải gửi máy lỗi đi trước rồi chờ 10 ngày làm việc!</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khách hàng mua gói <strong>Enhanced</strong> (chỉ có <em>Standard Hardware Replacement</em> cho toàn bộ thiết bị) thay vì gói <strong>Premium</strong> (<em>Advanced Hardware Replacement</em> — 1 ngày gửi trước).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tư vấn rõ sự khác biệt giữa Enhanced và Premium ngay từ khâu lên BOM đấu thầu; thiết kế cụm Gateway <code>N+1</code> để sống khỏe trong thời gian chờ RMA!</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nhận được thiết bị RMA mới chạy ngon rồi, 1 tháng sau <strong>Imperva gửi hóa đơn đòi tiền thiết bị mới!</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kho khách hàng quên làm thủ tục hải quan/vận chuyển gửi trả thiết bị lỗi trong hạn <strong>10 ngày lịch</strong> theo quy định Phần 08 Support Guide.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Ngay khi nhận mã RMA, phối hợp bộ phận Xuất nhập khẩu đóng gói xốp, dán rõ mã RMA ngoài thùng và gửi trả trước hạn 10 ngày lịch.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mở case sự cố khẩn qua email riêng cho kỹ sư hãng quen biết → <strong>trễ tiến độ nhưng không khiếu nại được SLA</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Không đi qua <strong>Kênh Hỗ trợ Chính thức</strong> (Portal/Hotline) hoặc người mở case không nằm trong danh sách <em>Authorized Customer Contacts</em>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">100% case phải mở trên <code>support.imperva.com</code> bởi Authorized Contact; nếu không hài lòng tiến độ → bấm <code>Escalate this case</code> trên Portal để gọi Resolution Manager!</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ / Quy định</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Cần nhớ chính xác từng con số</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Connection Pooling</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">App dùng chung 1 DB User (<code>app_user</code>) cho hàng nghìn End-User → làm mất danh tính người dùng thật ở tầng DB.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>UUT &amp; <code>CLIENT_IDENTIFIER</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><em>Universal User Tracking</em> (tương quan tầng App/ERP) hoặc gắn <code>DBMS_SESSION.SET_IDENTIFIER</code> để truy vết đích danh End-User.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>PAM + ITSM Reconciliation</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ép DBA qua PAM Vault + Imperva đối soát tự động mọi lệnh DDL/DML với Change Ticket (ServiceNow/Jira) theo 4 tiêu chí.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DRA (USER × DATA)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Học máy phân tích hành vi tại giao điểm Người dùng × Dữ liệu, bắt 8 kịch bản bất thường kinh điển &amp; xuất <em>Actionable Insights</em>.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>WAF + RASP + DAM</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chuỗi phòng vệ 3 vòng <em>Protecting All Paths to Data</em>; tương quan Web–DB chặn SQLi chuẩn ~100%.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SLA Software/Appliances</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">PROD: <strong>Sev 1 (&lt;1h)</strong> • <strong>Sev 2 (2h)</strong> • <strong>Sev 3 (4h)</strong> • <strong>Sev 4 (1 ngày làm việc)</strong>. Môi trường Non-Prod <strong>tự hạ 1 cấp</strong>!</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Advanced vs Standard RMA</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Advanced</strong> = gửi trước trong <strong>1 ngày làm việc</strong> (Premium, và mọi gói cho HDD); <strong>Standard</strong> = gửi trong <strong>10 ngày làm việc</strong> sau khi nhận máy lỗi. Hạn trả máy lỗi: <strong>10 ngày lịch</strong>!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>4 Cạm bẫy Support Guide</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">(1) Cấm cài <strong>3rd-party Agent</strong>; (2) Đứt bảo trì bị phạt <strong>20%</strong>; (3) Tự đóng case sau <strong>7 ngày</strong> không phản hồi; (4) Escalate <strong>duy nhất qua Portal</strong> (<em>Escalate this case</em>).</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Từ Nền tảng → Senior Dự án Bank)

1. **[Cơ bản — Connection Pooling]:** Một ứng dụng Mobile Banking tự viết bằng Java kết nối Oracle 19c qua Connection Pool dùng chung tài khoản `svc_mb`. Đội Kiểm toán phàn nàn không biết giao dịch viên nào đã chạy lệnh `UPDATE` sửa số điện thoại khách hàng. Hãy đề xuất giải pháp kỹ thuật nhẹ và chính xác nhất cho đội Dev và chỉ rõ **lỗi cực kỳ nguy hiểm** cần tránh khi trả kết nối về Pool!
2. **[Trung cấp — PAM & ITSM]:** Giám đốc Khối CNTT hỏi: *"Bên anh đã mua CyberArk PAM quay video toàn bộ phiên làm việc của DBA rồi, sao còn phải mua thêm Imperva DAM đối soát ITSM Ticket làm gì cho tốn tiền?"* — Bạn sẽ trả lời thế nào để chỉ ra **điểm mù của PAM** và sức mạnh kết hợp của bộ ba `PAM + Imperva Agent + ITSM`?
3. **[Trung cấp — DRA 8 Anomalies]:** Xác định chính xác tên kịch bản bất thường của **Imperva DRA** cho 2 tình huống sau:
   - *Tình huống A:* Một nhân viên hợp đồng IT (`contractor_01`) truy cập vào **29 CSDL** trong vòng **2 giờ 45 phút**.
   - *Tình huống B:* Một lập trình viên giao diện (`dev_ui`) dùng **MS Excel / DBeaver** đăng nhập bằng tài khoản dịch vụ `svc_app` đọc thẳng 300,000 dòng bảng `CUSTOMERS`.
4. **[Nâng cao — Support Guide SLA & RMA]:** Ngân hàng mua gói **Enhanced Support** cho 2 thiết bị phần cứng Gateway `X6530` (PROD) và 1 thiết bị `X2530` (UAT).
   - (a) Lúc 22:00 đêm Thứ Sáu, thiết bị **UAT** sập hoàn toàn không có Workaround → Khách hàng có được mở case **Severity 1 (phản hồi < 1 giờ)** không? Vì sao?
   - (b) Hôm sau, 1 thiết bị **PROD (`X6530`)** hỏng mainboard cần đổi toàn bộ thiết bị (RMA). Với gói **Enhanced**, Imperva có gửi máy thay thế trước trong 1 ngày làm việc không? Nếu chỉ hỏng **ổ cứng (HDD)** thì sao?
5. **[Senior — Điều khoản Loại trừ & Escalation]:** Đội An ninh Hệ thống của Bank nhất quyết đòi cài **CrowdStrike EDR Agent** lên 2 máy chủ vật lý Imperva `M180` vì *"chính sách nội bộ bắt buộc mọi máy Linux đều phải có EDR"*. Đồng thời, một case Sev 2 mở trên Portal đã 3 ngày chưa thấy tiến triển tốt. Bạn sẽ xử lý **cả 2 vấn đề này** theo đúng quy định của *Imperva Customer Support Guide 2024* như thế nào?

### B. Bài tập Mini Tổng hợp Tốt nghiệp (Capstone Bank Architecture)
Bạn vừa được giao làm **Kỹ sư Triển khai Chính (Lead SI)** cho dự án bảo vệ **Core Banking (Oracle 19c RAC 2 node, bật TLS 1.3)** + **Internet Banking (Web App)** của một Ngân hàng thương mại cổ phần:
- Yêu cầu 1: Không bỏ sót traffic mã hóa TLS 1.3 và Local SSH của DBA;
- Yêu cầu 2: Truy vết được End-User thật xuyên qua Connection Pooling và chặn SQL Injection chính xác gần 100%;
- Yêu cầu 3: Phát hiện nhân viên nội bộ kéo trộm dữ liệu nhạy cảm ngoài giờ;
- Yêu cầu 4: Lưu log Audit 3 năm theo chuẩn NHNN nhưng ngân sách SIEM chỉ đủ 300 EPS;
- Yêu cầu 5: Đảm bảo đổi phần cứng trước trong 1 ngày làm việc nếu thiết bị PROD hỏng.

👉 Hãy viết một bản **Tóm tắt Giải pháp 5 Gạch đầu dòng** (chọn đúng mô hình triển khai, thành phần Imperva, tích hợp, chiến lược EPS/NAS và gói Support tương ứng cho cả 5 yêu cầu trên)!

---

## 8. Checklist Tự đánh giá Hoàn thành Giai đoạn Triển khai & Tích hợp

- [ ] Giải thích thấu đáo bài toán **Connection Pooling** và làm chủ 3 cách giải quyết (**UUT**, **`CLIENT_IDENTIFIER` / Session Context**, **WAF–DAM Correlation**).
- [ ] Nắm vững quy trình khép kín kiểm soát DBA: **PAM Vault + Imperva Agent + ITSM Ticket Reconciliation (4 tiêu chí khớp)**.
- [ ] Hiểu nguyên lý **USER × DATA** của **DRA** và phân biệt được cả **8 kịch bản bất thường kinh điển**.
- [ ] Trình bày được bức tranh toàn diện **Protecting All Paths to Data (DDoS / Cloud WAF / API / Bot / RASP / DAM / DRA / DSF)** và sức mạnh tương quan **WAF + DAM**.
- [ ] Thuộc lòng **Customer Support Guide 2024**: Standard vs Enhanced vs Premium, SLA Sev 1–4, quy tắc hạ 1 cấp Non-Prod, Checklist mở case 7 mục, RMA (1 ngày Advanced vs 10 ngày Standard, hạn trả 10 ngày lịch), Escalation qua Portal (`Escalate this case`) và **4 điều khoản loại trừ chết người** (cấm 3rd-party agent, phạt 20%, tự đóng sau 7 ngày, không bao gồm cài đặt/tiếng Việt).
