# BÀI 10 (A–Z DEEP DIVE): Các Bài toán Thực chiến Khó nhất ở Ngân hàng — UUT/Connection Pooling, PAM+ITSM, DRA AI/ML, WAF+DAM & Vận hành Hãng Imperva

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 3: Chuyên sâu Thực chiến & Quy trình Hãng (Bài Chốt Hạ)
- **Mức độ:** Senior Implementation & Integration Engineer (Giải các bài toán hóc búa nhất khi đi dự án Bank)
- **Tài liệu gốc đối chiếu:** [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [DS-SecureSphere-DSG0707LK-VI.md](file:///d:/Engify/docs/security_db/DS-SecureSphere-DSG0707LK-VI.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>CISO</strong> <em>(Chief Information Security Officer)</em>: Giám đốc An toàn Thông tin của Ngân hàng.</li>
    <li><strong>DBA</strong> <em>(Database Administrator)</em>: Quản trị viên Cơ sở dữ liệu có đặc quyền cao nhất trên DB.</li>
    <li><strong>PROD</strong> <em>(Production Environment)</em>: Môi trường vận hành thật phục vụ khách hàng.</li>
    <li><strong>DRA</strong> <em>(Data Risk Analytics)</em>: Mô-đun AI/ML phân tích hành vi bất thường trên dữ liệu của Imperva.</li>
    <li><strong>WAF / API / RASP / DAM</strong> <em>(Web Application Firewall / Application Programming Interface / Runtime Application Self-Protection / Database Activity Monitoring)</em>: Chuỗi phòng vệ khép kín từ Web, API, Runtime ứng dụng tới lõi CSDL.</li>
    <li><strong>SLA / RMA</strong> <em>(Service Level Agreement / Return Merchandise Authorization)</em>: Cam kết thời gian phản hồi sự cố &amp; quy trình đổi trả phần cứng lỗi.</li>
    <li><strong>EDR</strong> <em>(Endpoint Detection and Response)</em>: Phần mềm phát hiện &amp; ứng phó mối đe dọa trên thiết bị đầu cuối.</li>
  </ul>
</div>

Bất kỳ kỹ sư nào biết cài Agent, mở Port và tạo Audit Policy cơ bản đều có thể làm được dự án nhỏ. Nhưng thứ phân biệt rạch ròi giữa một **Kỹ sư Junior** và một **Senior DB Security Engineer** trên bàn họp với Giám đốc CNTT, CISO và Kiểm toán nội bộ Ngân hàng chính là khả năng giải quyết **5 bài toán thực chiến "hóc búa" nhất** sau đây:

1. **Điểm mù Connection Pooling:** Kiểm toán hỏi *"Báo cáo ghi `app_user` đã sửa số dư tài khoản này lúc 14:05 — nhưng rốt cuộc NHÂN VIÊN NÀO đã bấm nút trên màn hình ứng dụng?"*
2. **Kiểm soát DBA chạy chui:** Làm sao chứng minh 100% lệnh `ALTER / UPDATE` của DBA trên môi trường PROD đều có **Change Ticket** được duyệt, không có cảnh DBA chạy lệnh lén ngoài giờ?
3. **Phát hiện mối đe dọa nội bộ tinh vi (Insider Threat):** Luật tĩnh (*static policy*) không thể bắt nổi một nhân viên có quyền hợp pháp nhưng lén kéo dữ liệu nhỏ giọt lúc nửa đêm → cần **AI/ML Data Risk Analytics (DRA)**.
4. **Phòng vệ toàn chuỗi (AppSec + DataSec):** Kết hợp **WAF + API + Bot + RASP + DAM** để triệt tiêu chuỗi tấn công từ Internet xuyên qua Web tới tận CSDL.
5. **Làm việc đúng luật với Hãng Imperva:** Khi hệ thống PROD gặp sự cố nửa đêm hoặc hỏng phần cứng, biết chính xác SLA, cách mở Case 1 phát ăn ngay, quy trình RMA, Escalation và **tránh 4 điều khoản loại trừ "mất quyền bảo hành"** (như cài Antivirus/EDR của Bank lên Appliance Imperva!).

<div style="clear:both;"></div>

---

## 2. Giải phẫu 5 Bài toán Thực chiến Từ A–Z (Deep Dive)

![Giải bài toán Connection Pooling bằng UUT + WAF-DAM và Kiểm soát DBA bằng PAM + ITSM](./assets/bai10-uut-connection-pooling-waf-dam.svg)

### 2.1. Bài toán 1: Connection Pooling & Universal User Tracking (UUT)

#### A. Bản chất "Điểm mù" Connection Pooling tại Ngân hàng

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>UUT</strong> <em>(Universal User Tracking)</em>: Công nghệ truy vết người dùng ứng dụng thật xuyên qua Connection Pool của Imperva.</li>
    <li><strong>ERP / EBS / LOS</strong> <em>(Enterprise Resource Planning / Oracle E-Business Suite / Loan Origination System)</em>: Các hệ thống ứng dụng lõi &amp; khởi tạo khoản vay tại doanh nghiệp/Ngân hàng.</li>
    <li><strong>TCP / HTTP / JWT</strong> <em>(Transmission Control Protocol / Hypertext Transfer Protocol / JSON Web Token)</em>: Giao thức mạng, giao thức web và chuỗi token định danh phiên người dùng.</li>
    <li><strong>MX</strong> <em>(Management Server)</em>: Máy chủ quản trị trung tâm của Imperva dùng để tương quan sự kiện WAF–DAM.</li>
  </ul>
</div>

Trong mọi ứng dụng 3 lớp hiện đại (Core Banking, Mobile Banking, Internet Banking, SAP, Oracle EBS), tầng Application Server **không bao giờ tạo 1 kết nối DB riêng cho mỗi khách hàng/nhân viên** vì sẽ làm sập RAM của CSDL. Thay vào đó, App Server duy trì một **"hồ kết nối" (Connection Pool)** gồm vài chục đến vài trăm kết nối TCP mở sẵn tới DB bằng **duy nhất 1 tài khoản dịch vụ chung** (ví dụ `app_user` hoặc `svc_t24`):
- Nhân viên `minh.nt` tra cứu tài khoản → App mượn 1 kết nối `app_user` gửi `SELECT` xuống Oracle.
- Nhân viên `lan.tt` sửa hạn mức → App mượn đúng kết nối `app_user` đó gửi `UPDATE` xuống Oracle.
- Kẻ tấn công `User C` gửi SQL Injection qua form Web → App vẫn gửi câu SQL độc hại đó dưới danh nghĩa `app_user`!

👉 **Hậu quả:** Mọi giải pháp Native Audit hay DAM thông thường chỉ nhìn thấy **100% câu lệnh đều do `app_user` thực hiện** — hoàn toàn **mất trách nhiệm giải trình cá nhân (*User Accountability*)**!

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>PAM</strong> <em>(Privileged Access Management)</em>: Hệ thống quản lý tài khoản đặc quyền (két sắt mật khẩu, quay video phiên DBA như CyberArk/BeyondTrust).</li>
    <li><strong>ITSM</strong> <em>(IT Service Management)</em>: Hệ thống quản lý dịch vụ &amp; phê duyệt phiếu thay đổi Change Ticket (ServiceNow, Jira, BMC Remedy).</li>
    <li><strong>MFA</strong> <em>(Multi-Factor Authentication)</em>: Xác thực đa yếu tố (mật khẩu + OTP/Token) khi DBA đăng nhập PAM.</li>
    <li><strong>SSH / IPC</strong> <em>(Secure Shell / Inter-Process Communication)</em>: Kết nối quản trị từ xa vào OS và giao tiếp cục bộ qua bộ nhớ chia sẻ không đi qua card mạng.</li>
    <li><strong>DDL / DML</strong> <em>(Data Definition / Data Manipulation Language)</em>: Nhóm lệnh sửa cấu trúc bảng (<code>ALTER/DROP</code>) và sửa dữ liệu (<code>UPDATE/DELETE</code>).</li>
    <li><strong>DSF</strong> <em>(Data Security Fabric)</em>: Nền tảng bảo mật dữ liệu hợp nhất thế hệ mới của Imperva.</li>
    <li><strong>CI / CMDB</strong> <em>(Configuration Item / Configuration Management Database)</em>: Đối tượng tài sản CNTT (máy chủ DB/Schema) được định danh trong cơ sở dữ liệu quản lý cấu hình.</li>
    <li><strong>SOC</strong> <em>(Security Operations Center)</em>: Trung tâm Giám sát &amp; Vận hành An toàn Thông tin 24/7.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

---

### 2.3. Bài toán 3: Phân tích Hành vi AI/ML với Data Risk Analytics (DRA)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>AI / ML</strong> <em>(Artificial Intelligence / Machine Learning)</em>: Trí tuệ nhân tạo &amp; Học máy tự học hành vi cơ sở thay vì phải viết luật tĩnh thủ công.</li>
    <li><strong>DRA</strong> <em>(Data Risk Analytics)</em>: Công cụ phân tích rủi ro dữ liệu của Imperva tại giao điểm <code>USER × DATA</code>.</li>
    <li><strong>UEBA</strong> <em>(User and Entity Behavior Analytics)</em>: Lớp công nghệ phân tích hành vi người dùng &amp; thực thể nhằm phát hiện nội gián (Insider Threat).</li>
    <li><strong>OS</strong> <em>(Operating System)</em>: Hệ điều hành máy chủ/máy trạm (Linux, Windows) gắn với định danh OS User.</li>
    <li><strong>UI</strong> <em>(User Interface)</em>: Giao diện người dùng (vd lập trình viên UI không có lý do nghiệp vụ để kéo trực tiếp bảng khách hàng).</li>
  </ul>
</div>

Chính sách tĩnh (*Static Policy*) chỉ bắt được những gì bạn đã biết trước để viết luật. Nhưng nếu một nhân viên tín dụng có **đầy đủ quyền hợp pháp**, dùng **đúng máy tính công ty**, nhưng bỗng nhiên trong 3 ngày liền âm thầm truy vấn 80,000 hồ sơ khách hàng VIP lúc 23:00 đêm để bán ra ngoài — luật tĩnh sẽ im lặng!

**Imperva Data Risk Analytics (DRA)** giải quyết bài toán này bằng **Machine Learning** tại đúng giao điểm **USER × DATA** (Slide 29–32 MTech):
- **Trục USER (11 thuộc tính):** Server IP, User domain, Client application, Client port, DB username, File share IP, OS user, User identity, Client IP, User department, Endpoint hostname.
- **Trục DATA (13 thuộc tính):** Data sensitivity, File type, Database name, Number of rows, DB error code, Server response time, SQL operation & type, Table name, Affected rows, File name, Operation response time, File operation, Schema.
- **6 Câu hỏi học hành vi cơ sở (Normal Behavior Baseline):** *Who (Ai)* — *How (Dùng tool gì)* — *What (Đọc dữ liệu gì)* — *Peers (Đồng nghiệp cùng phòng có làm vậy không?)* — *How much (Kéo bao nhiêu dòng?)* — *When (Thường làm lúc mấy giờ?)*.
- **Thông tin Hành động được (Actionable Insights):** Thay vì ném 10,000 dòng SQL cho SOC, DRA tổng hợp thành **1 sự cố duy nhất có điểm rủi ro (0–100)** và diễn giải bằng tiếng Anh đơn giản trả lời 4 mục **WHO / WHAT / WHERE / IS IT OK?** để kỹ sư SOC không cần giỏi SQL vẫn hiểu ngay trong 30 giây!

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DDoS</strong> <em>(Distributed Denial of Service)</em>: Tấn công từ chối dịch vụ phân tán làm tê liệt hệ thống Internet Banking.</li>
    <li><strong>ABP</strong> <em>(Advanced Bot Protection)</em>: Giải pháp chống bot tự động vét dữ liệu &amp; dò chiếm tài khoản khách hàng.</li>
    <li><strong>PII / JSON</strong> <em>(Personally Identifiable Information / JavaScript Object Notation)</em>: Dữ liệu định danh cá nhân (CCCD, SĐT) và định dạng trao đổi dữ liệu API phổ biến.</li>
    <li><strong>AA</strong> <em>(Attack Analytics)</em>: Công cụ AI tự động gom hàng nghìn cảnh báo WAF rời rạc thành chuỗi tấn công rõ ràng.</li>
    <li><strong>DMZ</strong> <em>(Demilitarized Zone)</em>: Vùng mạng đệm ngăn cách Internet bên ngoài với vùng lõi nội bộ Ngân hàng.</li>
    <li><strong>RASP</strong> <em>(Runtime Application Self-Protection)</em>: Bảo vệ nhúng trực tiếp trong bộ máy chạy (Java/.NET) để tự chặn tấn công từ bên trong code.</li>
    <li><strong>DBF / CDS</strong> <em>(Database Firewall / Cloud Data Security)</em>: Tường lửa CSDL (tên gọi dòng sản phẩm DAM Imperva) &amp; bảo mật dữ liệu trên Cloud.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>RMA</strong> <em>(Return Merchandise Authorization)</em>: Mã &amp; quy trình ủy quyền đổi trả thiết bị/linh kiện phần cứng lỗi với hãng.</li>
    <li><strong>FRU / HDD</strong> <em>(Field Replaceable Unit / Hard Disk Drive)</em>: Linh kiện thay nóng tại hiện trường (nguồn, quạt) và ổ đĩa cứng.</li>
    <li><strong>Sev 1–4 &amp; UAT</strong> <em>(Severity 1–4 / User Acceptance Testing)</em>: 4 mức nghiêm trọng sự cố (Non-Prod/UAT tự động hạ 1 cấp!).</li>
    <li><strong>RM (SPOC)</strong> <em>(Resolution Manager — Single Point of Contact)</em>: Quản lý giải quyết leo thang làm đầu mối duy nhất cập nhật hằng ngày.</li>
    <li><strong>TSE / RCA</strong> <em>(Technical Support Engineer / Root Cause Analysis)</em>: Kỹ sư hỗ trợ kỹ thuật hãng và báo cáo phân tích nguyên nhân gốc rễ.</li>
    <li><strong>EOS / EOL</strong> <em>(End-of-Support / End-of-Life)</em>: Mốc ngừng hỗ trợ kỹ thuật/vá lỗi của hãng đối với OS hoặc DBMS cũ.</li>
    <li><strong>T&amp;M</strong> <em>(Time and Materials)</em>: Hình thức tính phí tư vấn theo giờ công khi khách hàng yêu cầu hãng điều tra lỗi ngoài Imperva.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

---

### 2.6. Giải phẫu Bản chất Connection Pooling, Machine Learning UEBA & Tương quan Đa lớp WAF–DAM

Để bảo vệ giải pháp trước CISO, Kiến trúc sư trưởng ứng dụng (App Architect) và đội DBA Ngân hàng mà không bị họ "vặn" bằng những câu hỏi sâu về hệ thống, bạn cần hiểu tận rễ **3 cơ chế bản chất** dưới đây.

#### A. Tại sao Mọi Ứng dụng Ngân hàng BẮT BUỘC dùng Connection Pooling — và Cái bẫy "Nhiễm chéo Danh tính" (Identity Pollution)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>PGA</strong> <em>(Program Global Area)</em>: Vùng nhớ RAM riêng tư Oracle phải cấp phát cho từng kết nối Dedicated Server (tốn ~5–15 MB/kết nối).</li>
    <li><strong>OOM</strong> <em>(Out of Memory)</em>: Cạn kiệt RAM vật lý khiến nhân Linux kích hoạt OOM-Killer giết chết tiến trình CSDL.</li>
    <li><strong>TNS</strong> <em>(Transparent Network Substrate)</em>: Giao thức bắt tay &amp; truyền tải tầng ứng dụng của Oracle trên cổng <code>TCP 1521</code>.</li>
    <li><strong>RTT</strong> <em>(Round-Trip Time)</em>: Thời gian gói tin bay đi và phản hồi quay về giữa App Server và DB Server.</li>
  </ul>
</div>

Nhiều kỹ sư bảo mật mới ra trường hay đề xuất ngây thơ với đội Dev: *"Sao các anh không tạo mỗi nhân viên một user DB riêng rồi mở kết nối riêng để DAM dễ kiểm toán?"* Nếu nói câu đó trong phòng họp Ngân hàng, đội Dev và DBA sẽ cười ngay lập tức — vì lý do vật lý dưới tầng mạng và hệ điều hành sau đây:

**Chi phí thực tế để thiết lập MỚI chỉ 1 kết nối DB từ con số 0 (trước khi kịp chạy 1 câu `SELECT` tốn 2ms!):**

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:center; width:8%;">Pha</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:28%;">Thao tác dưới tầng Hệ thống</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:center; width:18%;">Chi phí Thời gian</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:46%;">Tiêu hao Tài nguyên trên App &amp; DB Server</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><strong>TCP 3-Way Handshake</strong> (<code>SYN → SYN-ACK → ACK</code>)</td>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>~1 – 3 ms</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Tốn 1 RTT mạng + cấp phát Socket Kernel &amp; Ephemeral Port (đóng mở liên tục sẽ cạn cổng vì trạng thái <code>TIME_WAIT</code>!).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><strong>TLS 1.3 Handshake</strong> (ECDHE + Xác minh X.509)</td>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>~5 – 20 ms</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Tính toán mật mã bất đối xứng (Elliptic Curve / RSA signature verification) tiêu tốn CPU cực mạnh ở cả 2 đầu!</td>
    </tr>
    <tr>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><strong>DB Protocol &amp; Auth</strong> (TNS / SCRAM-SHA-256)</td>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>~15 – 40 ms</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Tra cứu bảng từ điển hệ thống, chạy hàm băm mật khẩu nhiều vòng (PBKDF2/SCRAM), kiểm tra Profile/Roles &amp; ghi Logon Audit.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:7px 10px; border:1px solid #334155;"><strong>Cấp phát Process &amp; RAM trên DB</strong> (vd Oracle <code>fork()</code>)</td>
      <td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>~30 – 90 ms</code></td>
      <td style="padding:7px 10px; border:1px solid #334155;">Oracle tạo mới 1 tiến trình OS Dedicated Server + cấp <strong>5–15 MB PGA RAM</strong>. 50,000 user mở đồng thời = <strong>250–750 GB RAM → OOM sập Core Banking tức thì!</strong></td>
    </tr>
  </tbody>
</table>

- **Tổng cộng:** Chỉ riêng mở 1 kết nối mới đã đốt **50 – 150 ms** (chậm gấp **25 đến 75 lần** chính câu `SELECT` cần chạy!). Do đó, mọi khung ứng dụng (Java **HikariCP**, Oracle **UCP**, WebLogic, .NET Connection Pool) **BẮT BUỘC mở sẵn một hồ 50–200 kết nối tồn tại dài hạn** dưới 1 tài khoản dịch vụ duy nhất (`svc_app`), rồi cho hàng chục nghìn khách hàng/nhân viên thay phiên **mượn (`borrow`) → chạy SQL trong 2ms → trả về hồ (`return`)**.
- **2 Hệ lụy Bảo mật Cốt lõi sinh ra từ Connection Pool:**
  1. **Mất danh tính người dùng thật (*Loss of User Accountability*):** Tầng DB chỉ thấy `svc_app` gửi 20,000 lệnh/giây từ IP của App Server, mù tịt ai là người bấm nút.
  2. **Nhiễm chéo danh tính (*Identity Pollution / Context Leakage*) — Cái bẫy chết người khi triển khai *Client Identifier*:**
     - Khi đội Dev gắn định danh ứng dụng (`DBMS_SESSION.SET_IDENTIFIER('minh.nt')`) lên kết nối số `#17` lúc nhân viên `minh.nt` mượn, biến `CLIENT_IDENTIFIER` đó được **lưu dính vào phiên Oracle của kết nối `#17`**.
     - Nếu giữa chừng câu SQL của `minh.nt` bị lỗi (ném Exception) và lập trình viên **quên đặt lệnh xóa `DBMS_SESSION.CLEAR_IDENTIFIER` vào khối `finally`** trước khi trả kết nối `#17` về Pool → 3 mili-giây sau, nhân viên `lan.tt` (hoặc một tiến trình hệ thống không gọi `SET_IDENTIFIER`) mượn lại đúng kết nối `#17` và chạy lệnh xóa/sửa gian lận → **Oracle & Imperva DAM sẽ ghi oan toàn bộ tội danh của `lan.tt` lên đầu anh `minh.nt`!**

```java
// MẪU CODE CHUẨN CHỐNG NHIỄM CHÉO DANH TÍNH (Bắt buộc đưa vào tài liệu hướng dẫn Đội Dev Bank!)
try (Connection conn = dataSource.getConnection()) {
    // 1. Gắn ngay danh tính End-User thật ngay khi mượn kết nối từ Pool
    setClientIdentifier(conn, currentUser.getUsername());   // vd: DBMS_SESSION.SET_IDENTIFIER('minh.nt')
    executeBusinessQuery(conn);
} finally {
    // 2. BẮT BUỘC xóa sạch danh tính kể cả khi có Exception trước khi kết nối quay về Pool!
    clearClientIdentifier(conn);                            // vd: DBMS_SESSION.CLEAR_IDENTIFIER
}
```

---

#### B. Bản chất Học máy (Machine Learning) trong Data Risk Analytics (DRA / UEBA)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>Baseline</strong>: Hồ sơ hành vi chuẩn mực của từng cá nhân/ứng dụng do thuật toán thống kê tự học trong 2–4 tuần đầu.</li>
    <li><strong>Peer Group</strong>: Nhóm đồng đẳng gồm các tài khoản có vai trò, phòng ban hoặc mô thức truy cập DB tương đồng nhau.</li>
    <li><strong>Alert Fatigue</strong>: Hiện tượng "mệt mỏi/chai lì cảnh báo" khi SOC bị ngập hàng nghìn cảnh báo rời rạc mỗi ngày nên bỏ sót tấn công thật.</li>
    <li><strong>Z-Score</strong>: Chỉ số thống kê đo mức độ xa rời của một giá trị so với trung bình lịch sử tính theo đơn vị độ lệch chuẩn (σ).</li>
  </ul>
</div>

Nhiều tài liệu chỉ nói chung chung *"DRA dùng AI/ML rất thông minh"*. Với tư cách kỹ sư triển khai, bạn cần hiểu **chính xác 3 bánh răng toán học** vận hành bên trong bộ máy **UEBA / DRA**:

1. **Bánh răng 1 — Hồ sơ Cơ sở Cá nhân (*Individual Behavioral Baseline*):**
   - Trong giai đoạn học (thường **14 – 30 ngày** đầu sau khi cắm luồng Audit từ MX/Gateway sang DRA), mô hình không giám sát (*Unsupervised Learning*) tự động thống kê phân phối xác suất cho **từng tài khoản độc lập**:
     - *Khung giờ quen thuộc:* Ví dụ `chuyenvien.tindung` chỉ làm việc từ `08:00–17:30`, thứ 2–thứ 6.
     - *Công cụ & máy trạm quen thuộc:* Chỉ đi qua `CorePortal.exe` từ dải IP chi nhánh.
     - *Phân phối khối lượng bản ghi:* Trung bình $\mu = 45$ dòng/ngày, độ lệch chuẩn $\sigma = 15$ dòng.
   - Khi một tối Chủ Nhật lúc `23:40`, chính tài khoản hợp pháp này đọc `45,000` dòng (độ lệch $Z = \frac{45000 - 45}{15} \approx 2,997\,\sigma$ — gần như xác suất 0% xảy ra ngẫu nhiên!) → thuật toán lập tức gắn cờ **Outlier cực mạnh** mà không cần bạn phải viết tay một dòng ngưỡng tĩnh nào!
2. **Bánh răng 2 — Phân tích Nhóm Đồng đẳng (*Peer Group Analysis*):**
   - *Bài toán khó:* Điều gì xảy ra nếu một nhân viên mới vào làm tuần đầu (chưa có lịch sử cá nhân), hoặc một nội gián tinh vi cố tình tập kéo dữ liệu nhạy cảm ngay từ ngày đầu để "đầu độc" Baseline cá nhân?
   - *Cách DRA hóa giải:* Thuật toán gom cụm (*Clustering* kết hợp thông tin phòng ban/chức danh từ Active Directory) nhóm các tài khoản có chức năng giống nhau thành **Peer Group** (ví dụ: *Nhóm 20 Lập trình viên UI*). Nếu 19 đồng nghiệp cùng nhóm **0%** ai từng truy vấn bảng `customers_cards`, mà duy nhất 1 người đọc bảng này → hành vi bị đánh dấu **lệch pha hoàn toàn so với Peer Group** ngay lập tức!
3. **Bánh răng 3 — Chấm điểm Rủi ro Cộng dồn Đa chiều (*Multi-Dimensional Risk Scoring*):**
   - Điểm ăn tiền lớn nhất của DRA không phải là báo nhiều, mà là **nén 10,000,000 câu SQL mỗi ngày xuống chỉ còn 3–5 sự cố (Incidents) có điểm ưu tiên rõ ràng** để cứu đội SOC khỏi *Alert Fatigue*.
   - Thay vì phát 1 cảnh báo riêng cho mỗi câu SQL, DRA gộp toàn bộ chuỗi truy vấn thuộc cùng một phiên/tài khoản trong cửa sổ thời gian và tính điểm rủi ro tổng hợp tại giao điểm **4 nhân tố**:

   $$\text{Risk Score} = f\Big(\underbrace{\text{User Risk}}_{\text{Đặc quyền / Svc Acc}} \;\times\; \underbrace{\text{Data Sensitivity}}_{\text{PAN / PII / Lương}} \;\times\; \underbrace{\text{Volume Deviation}}_{\text{Vượt Baseline \& Peer}} \;\times\; \underbrace{\text{Context Anomaly}}_{\text{Tool lạ / IP lạ / Giờ lạ}}\Big)$$

   - Ví dụ: Một câu `SELECT` kéo 100,000 dòng lúc 2h sáng trên bảng danh mục `province_codes` (không nhạy cảm) bởi job `etl_nightly` (đúng lịch sử) → điểm rủi ro = **0 (im lặng)**. Ngược lại, `junior_dev` dùng `MS Excel` kéo 80,000 dòng bảng `card_holder_pan` (PII/PAN cực nhạy cảm) lúc nửa đêm → 4 nhân tố khuếch đại lẫn nhau đẩy điểm lên **Critical (90–98/100)** và nổi lên ngay đầu màn hình SOC!

<div style="clear:both;"></div>

---

#### C. Bản chất Tương quan Đa lớp WAF + DAM (End-to-End Trace)

Khi một kẻ tấn công từ Internet thực hiện **SQL Injection** nhắm vào Internet Banking (`https://ebank.bank.vn/api/loans?id=10 UNION SELECT card_pan FROM customers`), tại sao **chỉ dùng WAF riêng** hay **chỉ dùng DAM riêng** đều có điểm yếu, còn **kết hợp WAF + DAM chung MX** lại tạo ra năng lực truy vết gần **100% chính xác**?

1. **Quan sát ở Tầng Biên (Imperva WAF — Lớp 7 HTTP):**
   - WAF giải mã HTTPS, đọc trọn vẹn gói tin HTTP gốc từ Internet: biết đích danh **IP thật của kẻ tấn công (`203.113.x.x`)**, **User-Agent**, **Cookie phiên / JWT của khách hàng `user_x`**, và thấy chuỗi tham số khả nghi `id=10 UNION SELECT...`.
   - *Hạn chế nếu đứng một mình:* WAF không nhìn thấy bên trong mã nguồn ứng dụng xử lý chuỗi đó thế nào — có thể App đã dùng *Prepared Statement* vô hiệu hóa chuỗi đó rồi → nếu chỉ tin WAF dễ sinh **cảnh báo giả (False Positive)**!
2. **Quan sát ở Tầng Lõi (Imperva DAM — Giao thức SQL):**
   - Vài mili-giây sau, nếu ứng dụng thật sự mắc lỗi ghép chuỗi SQL, Imperva DAM đứng trước Oracle DB sẽ bắt đúng câu lệnh dị dạng vừa chui ra từ **Connection Pool (`svc_app`)**: `SELECT * FROM loans WHERE id=10 UNION SELECT card_pan FROM customers`, kèm số dòng dữ liệu thẻ vừa bị trả ngược ra!
   - *Hạn chế nếu đứng một mình:* DAM khẳng định 100% có SQL Injection đang xảy ra, nhưng **chỉ thấy IP của Web Server và tài khoản `svc_app`** — không biết kẻ tấn công ngoài Internet là ai, và nếu DAM gửi `TCP RST` cắt kết nối `svc_app` thì có nguy cơ **làm đứt kết nối trong Connection Pool đang phục vụ hàng trăm khách hàng vô tội khác**!
3. **Sức mạnh Tương quan Chéo trên MX (Web ↔ DB Correlation):**
   - Bộ máy tương quan trên **Imperva MX** ghép khớp 2 sự kiện theo **4 tọa độ đồng thời**: *(1) Mốc thời gian khớp mili-giây (nhờ NTP)*, *(2) Quan hệ định tuyến giữa Web Service A và DB Service B trong Sites Tree*, *(3) Dấu vân tay cấu trúc độc hại (`UNION SELECT`)*, và *(4) Ngữ cảnh phiên HTTP*.
   - **Kết quả kép:**
     - **Xác thực 100% True Positive:** Vừa thấy đòn đánh ở biên WAF, vừa thấy câu SQL dị dạng xuyên thủng tới tận lõi DB → **0% nghi ngờ!**
     - **Ra tay chặn đúng chỗ (*Precision Blocking*):** Hành động chặn được thực thi **ngay tại WAF** (chặn đúng IP/Session Cookie của kẻ tấn công `203.113.x.x` ở biên mạng) → **tiêu diệt sạch tấn công mà vẫn giữ nguyên 100% sự ổn định cho Connection Pool của Core Banking!**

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SI</strong> <em>(System Integrator)</em>: Nhà tích hợp hệ thống trực tiếp tư vấn, triển khai &amp; tích hợp giải pháp cho Ngân hàng.</li>
    <li><strong>RAC</strong> <em>(Real Application Clusters)</em>: Kiến trúc cụm nhiều node Oracle chạy song song chịu lỗi cao (HA).</li>
    <li><strong>TLS</strong> <em>(Transport Layer Security)</em>: Giao thức mã hóa đường truyền (TLS 1.3 bắt buộc PFS nên SPAN không giải mã được).</li>
    <li><strong>SIEM / EPS</strong> <em>(Security Information and Event Management / Events Per Second)</em>: Hệ thống quản lý sự kiện bảo mật tập trung &amp; đơn vị tính bản quyền theo số sự kiện/giây.</li>
    <li><strong>NAS / NFS</strong> <em>(Network Attached Storage / Network File System)</em>: Kho lưu trữ mạng dùng để lưu Audit dài hạn 3–5 năm tiết kiệm EPS cho SIEM.</li>
    <li><strong>NHNN / PCI-DSS</strong> <em>(Ngân hàng Nhà nước / Payment Card Industry Data Security Standard)</em>: Quy định pháp lý (TT 09/50) &amp; chuẩn bảo mật dữ liệu thẻ thanh toán quốc tế.</li>
    <li><strong>SoD</strong> <em>(Separation of Duties)</em>: Nguyên tắc tách biệt trách nhiệm (DBA không được xóa/sửa log giám sát hành vi của chính mình).</li>
    <li><strong>ADC / BOM</strong> <em>(Application Defense Center / Bill of Materials)</em>: Trung tâm cập nhật chữ ký bảo mật Imperva &amp; bảng bóc tách vật tư dự án.</li>
  </ul>
</div>

1. **[Cơ bản — Connection Pooling]:** Một ứng dụng Mobile Banking tự viết bằng Java kết nối Oracle 19c qua Connection Pool dùng chung tài khoản `svc_mb`. Đội Kiểm toán phàn nàn không biết giao dịch viên nào đã chạy lệnh `UPDATE` sửa số điện thoại khách hàng. Hãy đề xuất giải pháp kỹ thuật nhẹ và chính xác nhất cho đội Dev và chỉ rõ **lỗi cực kỳ nguy hiểm** cần tránh khi trả kết nối về Pool!
2. **[Trung cấp — PAM & ITSM]:** Giám đốc Khối CNTT hỏi: *"Bên anh đã mua CyberArk PAM quay video toàn bộ phiên làm việc của DBA rồi, sao còn phải mua thêm Imperva DAM đối soát ITSM Ticket làm gì cho tốn tiền?"* — Bạn sẽ trả lời thế nào để chỉ ra **điểm mù của PAM** và sức mạnh kết hợp của bộ ba `PAM + Imperva Agent + ITSM`?
3. **[Trung cấp — DRA 8 Anomalies]:** Xác định chính xác tên kịch bản bất thường của **Imperva DRA** cho 2 tình huống sau:
   - *Tình huống A:* Một nhân viên hợp đồng IT (`contractor_01`) truy cập vào **29 CSDL** trong vòng **2 giờ 45 phút**.
   - *Tình huống B:* Một lập trình viên giao diện (`dev_ui`) dùng **MS Excel / DBeaver** đăng nhập bằng tài khoản dịch vụ `svc_app` đọc thẳng 300,000 dòng bảng `CUSTOMERS`.
4. **[Nâng cao — Support Guide SLA & RMA]:** Ngân hàng mua gói **Enhanced Support** cho 2 thiết bị phần cứng Gateway `X6530` (PROD) và 1 thiết bị `X2530` (UAT).
   - (a) Lúc 22:00 đêm Thứ Sáu, thiết bị **UAT** sập hoàn toàn không có Workaround → Khách hàng có được mở case **Severity 1 (phản hồi < 1 giờ)** không? Vì sao?
   - (b) Hôm sau, 1 thiết bị **PROD (`X6530`)** hỏng mainboard cần đổi toàn bộ thiết bị (RMA). Với gói **Enhanced**, Imperva có gửi máy thay thế trước trong 1 ngày làm việc không? Nếu chỉ hỏng **ổ cứng (HDD)** thì sao?
5. **[Senior — Điều khoản Loại trừ & Escalation]:** Đội An ninh Hệ thống của Bank nhất quyết đòi cài **CrowdStrike EDR Agent** lên 2 máy chủ vật lý Imperva `M180` vì *"chính sách nội bộ bắt buộc mọi máy Linux đều phải có EDR"*. Đồng thời, một case Sev 2 mở trên Portal đã 3 ngày chưa thấy tiến triển tốt. Bạn sẽ xử lý **cả 2 vấn đề này** theo đúng quy định của *Imperva Customer Support Guide 2024* như thế nào?

<div style="clear:both;"></div>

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

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

> **Lời khuyên Senior Mentor:** Hãy tự viết câu trả lời ra giấy hoặc nháp trước khi bấm mở từng mục bên dưới. Với các câu hỏi về SLA/RMA và thiết kế kiến trúc Bank, hãy đối chiếu kỹ từng **con số mốc** và **bẫy thực chiến** — đó chính là điểm phân biệt Kỹ sư Triển khai chuyên nghiệp với người chỉ đọc lướt slide!

### Phần A: Đáp án 5 Câu hỏi Tình huống

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — Connection Pooling &amp; Lỗi nguy hiểm khi trả kết nối về Pool)</strong></summary>

#### 1. Đáp án chốt
- **Giải pháp kỹ thuật nhẹ và chính xác nhất (100%):** Áp dụng **Cách 2 — Gắn định danh phiên ở tầng ứng dụng (`CLIENT_IDENTIFIER` / Context Injection)**. Đội Dev Java chỉ cần gọi thủ tục Oracle **`DBMS_SESSION.SET_IDENTIFIER('<user_id>')`** (hoặc gán thuộc tính `CLIENT_IDENTIFIER` qua Oracle JDBC driver `setClientInfo` / `EndToEndMetrics`) ngay khi mượn kết nối từ Connection Pool cho giao dịch viên, và **bắt buộc gọi `DBMS_SESSION.CLEAR_IDENTIFIER`** trong khối **`finally`** ngay trước khi trả kết nối về Pool. Imperva DAM sẽ tự động đọc trường `CLIENT_IDENTIFIER` trong phiên Oracle để ghi nhận làm **Application User** (đích danh giao dịch viên thay vì chỉ thấy `svc_mb`).
- **Lỗi cực kỳ nguy hiểm cần tránh:** **Nhiễm chéo danh tính phiên (*Session / Identity Pollution*)** — tức là **quên gọi `CLEAR_IDENTIFIER`** (hoặc chỉ đặt ở cuối khối `try`, khi câu SQL lỗi bắn Exception thì bị bỏ qua không chạy). Khi đó, kết nối `svc_mb` quay lại Pool vẫn mang nhãn của giao dịch viên A; giao dịch viên B mượn lại đúng kết nối này chạy `UPDATE` sẽ bị hệ thống Audit **ghi nhầm (vu oan) thành giao dịch viên A**!

![Luồng định danh End-User qua Connection Pooling và đối soát DBA bằng PAM + DAM + ITSM](./assets/bai10-ans-uut-pam-ticket-flow.svg)

#### 2. Giải thích bản chất kỹ thuật & Mẫu triển khai chuẩn Java/Oracle
- **Tại sao không chọn UUT trong trường hợp này?** **Imperva UUT** phát huy tốt nhất cho các gói ERP đóng gói sẵn không sửa được mã nguồn (SAP, Oracle EBS, PeopleSoft, Siebel). Với ứng dụng Mobile Banking **tự viết bằng Java**, đội Dev hoàn toàn làm chủ lớp Data Access / Connection Pool Interceptor (như HikariCP / Spring AOP), nên chèn `CLIENT_IDENTIFIER` chỉ tốn vài dòng code, gần như **0 overhead hiệu năng** và chính xác tuyệt đối 100% tới từng câu SQL.
- **Mẫu cấu trúc code Java + Oracle an toàn chống nhiễm chéo:**
```java
Connection conn = dataSource.getConnection(); // Mượn kết nối svc_mb từ Pool
try {
    // 1. Gắn định danh giao dịch viên thật ngay khi lấy kết nối
    try (CallableStatement cs = conn.prepareCall("{ call DBMS_SESSION.SET_IDENTIFIER(?) }")) {
        cs.setString(1, currentTellerUsername); // vd: "lan.tt"
        cs.execute();
    }

    // 2. Thực thi nghiệp vụ (UPDATE SĐT khách hàng...)
    updateCustomerPhone(conn, customerId, newPhone);

} finally {
    // 3. BẮT BUỘC đặt trong finally: xóa sạch định danh kể cả khi bước 2 ném Exception!
    try (CallableStatement clear = conn.prepareCall("{ call DBMS_SESSION.CLEAR_IDENTIFIER }")) {
        clear.execute();
    } catch (SQLException ignored) { /* Ghi log cảnh báo kỹ thuật */ }
    conn.close(); // Trả kết nối sạch về Pool
}
```

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:26%;">Tiêu chí đối chiếu</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:37%;">Có <code>CLEAR_IDENTIFIER</code> trong <code>finally</code></th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:37%;">Quên / đặt sai chỗ <code>CLEAR_IDENTIFIER</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Trạng thái kết nối khi về Pool</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Sạch hoàn toàn (<code>CLIENT_IDENTIFIER = NULL</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Vẫn dính nhãn giao dịch viên cũ (vd <code>minh.nt</code>).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Độ tin cậy bằng chứng kiểm toán</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chính xác 100%, đủ giá trị pháp lý điều tra nội bộ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Sai lệch bằng chứng nghiêm trọng</strong> — đổ tội oan cho nhân viên vô tội!</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- Nhiều kỹ sư nghĩ chỉ cần gọi `DBMS_SESSION.SET_IDENTIFIER` khi có user đăng nhập là đủ vì *"người sau mượn sẽ tự ghi đè tên mới"*. **Sai chết người!** Trong hệ thống Banking, có rất nhiều tác vụ nền (*batch job, health-check, luồng API chưa gắn định danh*) dùng chung cùng Connection Pool đó — nếu không `CLEAR_IDENTIFIER`, mọi câu lệnh của các tác vụ nền sẽ bị gán nhầm cho giao dịch viên cuối cùng từng mượn kết nối!

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Trung cấp — Điểm mù của PAM &amp; Sức mạnh bộ ba PAM + Imperva Agent + ITSM)</strong></summary>

#### 1. Đáp án chốt
- **Thông điệp cốt lõi trả lời Giám đốc CNTT:** **CyberArk PAM và Imperva DAM không trùng lặp mà bảo vệ 2 lớp hoàn toàn khác nhau — PAM là "Cửa kiểm soát ra vào + Camera hành trình", còn Imperva DAM + ITSM là "Máy kiểm toán SQL tự động ở tầng dữ liệu".** Nếu chỉ có PAM mà không có DAM + ITSM, Ngân hàng vẫn tồn tại **4 điểm mù cực lớn** và tốn hàng nghìn giờ công kiểm toán thủ công.

![Luồng đối soát DBA qua CyberArk PAM, Imperva DB Agent và ITSM Change Ticket](./assets/bai10-ans-uut-pam-ticket-flow.svg)

#### 2. Giải phẫu 4 Điểm mù của PAM & Vai trò bổ trợ của bộ ba `PAM + Imperva Agent + ITSM`

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:22%;">Thành phần</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:39%;">Làm rất tốt việc gì?</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:39%;">Điểm mù nếu đứng một mình</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. CyberArk PAM</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Giấu mật khẩu <code>SYS/sa</code>, ép MFA + nhập mã Ticket trước khi đăng nhập, quay video phiên làm việc.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>(1) Mù nội dung script:</strong> DBA chạy file <code>patch.sql</code> 500 dòng hoặc gọi Stored Procedure → video chỉ thấy đúng 1 dòng <code>@patch.sql</code>!<br><strong>(2) Không đếm được dữ liệu rò rỉ:</strong> không biết câu <code>SELECT</code> trả về 5 dòng hay 500,000 dòng.<br><strong>(3) Không tự động audit:</strong> xem lại hàng trăm giờ video là bất khả thi.<br><strong>(4) Không thấy luồng đi vòng qua PAM</strong> (tài khoản App bị lộ, cronjob, local batch).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. Imperva DB Agent + DAM</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Ghi sạch <strong>100% câu lệnh SQL</strong> (kể cả bên trong file script, local SSH/IPC <code>sqlplus / as sysdba</code>), đếm số dòng ảnh hưởng, tách biệt khỏi DB (SoD) và <strong>chặn/ngắt phiên tức thời</strong> nếu vi phạm.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nếu không có PAM phía trước, nhiều DBA dùng chung <code>SYS</code> sẽ khó định danh cá nhân; nếu không có ITSM, DAM chỉ biết có lệnh <code>ALTER/DROP</code> chứ không biết lệnh đó đã được sếp duyệt hay chưa!</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>3. Tích hợp ITSM (ServiceNow / Jira)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tự động đối soát <strong>4 tiêu chí khớp</strong> cho mọi lệnh DDL/DML trên PROD: (1) Ticket ở trạng thái <code>Approved/In-Progress</code>; (2) Đúng <strong>Change Window</strong>; (3) Đúng người làm (<strong>Assignee</strong>); (4) Đúng máy chủ DB/Schema (<strong>CI</strong>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ là quy trình giấy tờ/ticket nếu không có Imperva DAM đối soát thực tế xem DBA có "làm lố" ngoài phạm vi Ticket hay không!</td>
    </tr>
  </tbody>
</table>

- **Giá trị kinh tế & vận hành thuyết phục C-level:** Khớp đủ 4 tiêu chí → hệ thống tự đánh dấu **`Authorized Change`** (cắt giảm tới **90% công sức kiểm toán** so với ngồi tua video PAM). Thiếu dù chỉ 1 tiêu chí (ví dụ DBA xin Ticket sửa bảng A lúc 22:00 nhưng lại lén chạy `UPDATE` bảng B lúc 23:30) → lập tức nổ cảnh báo **`Critical — Unauthorized DBA Change`** tới SOC và CISO theo thời gian thực!

#### 3. Bẫy hay nhầm
- Nhiều người trả lời theo hướng *"chê PAM kém"*. **Tuyệt đối không!** Ở Ngân hàng trưởng thành, PAM là bắt buộc để kiểm soát danh tính & mật khẩu đặc quyền. Tư duy đúng là **Defence-in-Depth**: PAM giữ cửa danh tính + quay phim, Imperva DAM + ITSM kiểm toán tự động ở tầng dữ liệu SQL và ngăn DBA làm sai phạm vi Ticket đã duyệt!

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — Xác định chính xác tên Kịch bản Bất thường Imperva DRA)</strong></summary>

#### 1. Đáp án chốt
- **Tình huống A (`contractor_01` truy cập 29 CSDL trong 2 giờ 45 phút):**
  👉 **`Excessive Multiple Database Access`** *(Kịch bản #5 trong 8 kịch bản kinh điển của DRA — ví dụ thực tế Slide 32 MTech, điểm rủi ro Critical 95: IT Contractor truy cập 29 CSDL trong 2h45p)*.
- **Tình huống B (`dev_ui` dùng MS Excel / DBeaver đăng nhập bằng `svc_app` đọc thẳng 300,000 dòng bảng `CUSTOMERS`):**
  👉 Kịch bản trọng tâm nhất là **`Database Service Account Abuse`** *(Kịch bản #1 — dùng tài khoản dịch vụ của App qua công cụ tương tác tay)*, đồng thời kích hoạt giao thoa chặt chẽ với **`Suspicious Application Data Access`** *(Kịch bản #2 — lập trình viên UI dùng MS Excel/tool ngoài truy cập trực tiếp bảng dữ liệu ứng dụng nhạy cảm, tương tự ví dụ Slide 31 MTech `nate.civian`)* và **`Excessive Database Record Access`** *(Kịch bản #4 — kéo đột biến 300,000 dòng vượt xa lịch sử bản thân và Peer Group)*.

#### 2. Giải thích cơ chế AI/ML của DRA (`USER × DATA`)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:16%;">Tình huống</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:28%;">Tên Kịch bản DRA chính xác</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:56%;">Tín hiệu giao điểm <code>USER × DATA</code> mà AI/ML phát hiện</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tình huống A</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Excessive Multiple Database Access</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>USER:</strong> <code>contractor_01</code> (nhân viên hợp đồng) × <strong>DATA:</strong> số lượng <em>Database name</em> tăng vọt bất thường lên <strong>29 CSDL trong 2h45p</strong> so với baseline bản thân &amp; nhóm đồng nghiệp → dấu hiệu kinh điển của hành vi trinh sát (<em>reconnaissance</em>), rải mã độc hoặc đánh cắp tài khoản!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tình huống B</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Database Service Account Abuse</strong><br><em>(+ giao thoa Suspicious Application Data Access &amp; Excessive Database Record Access)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>USER:</strong> <code>svc_app</code> bình thường chỉ kết nối từ App Server bằng JDBC driver, nay bỗng đăng nhập từ máy trạm <code>dev_ui</code> qua <code>MS Excel / DBeaver</code> (<em>Client application &amp; Client IP</em> bất thường!) × <strong>DATA:</strong> truy vấn thẳng bảng nhạy cảm <code>CUSTOMERS</code> với khối lượng khổng lồ <strong>300,000 dòng</strong> (<em>Number of rows &amp; Data sensitivity</em>).</td>
    </tr>
  </tbody>
</table>

- **Giá trị Actionable Insights:** Thay vì đẩy hàng nghìn dòng log SQL rời rạc về SIEM, DRA gom tất cả thành **1 sự cố duy nhất có điểm rủi ro (0–100)** trả lời rõ 4 câu hỏi **WHO / WHAT / WHERE / IS IT OK?** để SOC xử lý ngay trong 30 giây!

#### 3. Bẫy hay nhầm
- Ở Tình huống B, nhiều bạn chỉ nêu `Excessive Database Record Access` (chỉ nhìn vào con số 300,000 dòng) mà bỏ sót bản chất cốt lõi nhất là **lạm dụng tài khoản dịch vụ (`svc_app`) bằng tool tương tác tay (`Database Service Account Abuse`)** và **truy cập trái quy chuẩn vào dữ liệu ứng dụng (`Suspicious Application Data Access`)**. Trong thực tế triển khai DRA, **sự cộng hưởng của nhiều dấu hiệu bất thường cùng lúc** chính là yếu tố đẩy điểm rủi ro từ Medium lên High/Critical!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — Support Guide 2024: Quy tắc Hạ cấp Non-Prod &amp; RMA gói Enhanced)</strong></summary>

#### 1. Đáp án chốt
- **Ý (a) — Thiết bị UAT (`X2530`) sập hoàn toàn lúc 22:00 Thứ Sáu:**
  - **KHÔNG** được mở mức **Severity 1 (phản hồi &lt; 1 giờ)**!
  - **Lý do:** Theo quy tắc **Hạ cấp môi trường Phi sản xuất (*Exceptions to severity levels* — Customer Support Guide 2024)**, mức Severity 1 chỉ áp dụng cho môi trường **Production**. Mọi sự cố trên môi trường **UAT / Test / Dev / Sandbox** tự động bị **hạ xuống 1 cấp nghiêm trọng** → tối đa chỉ được tính là **Severity 2 (High — mục tiêu phản hồi 2 giờ)**.
  - *Điểm cộng cần lưu ý:* Vì Ngân hàng đang mua gói **Enhanced Support (24×7×365)**, case Sev 2 mở lúc 22:00 đêm Thứ Sáu **vẫn được hãng tiếp nhận và phản hồi 24×7 trong mục tiêu 2 giờ** (khác với gói *Standard* bị dời sang 8:00 sáng Thứ Hai!).
- **Ý (b) — Hỏng mainboard toàn bộ máy PROD `X6530` vs Chỉ hỏng ổ cứng (HDD) trên gói Enhanced:**
  - **Hỏng mainboard cần đổi toàn bộ thiết bị (`X6530`):** **KHÔNG** được gửi máy thay thế trước trong 1 ngày làm việc! Gói **Enhanced** chỉ hưởng **Standard Hardware Replacement** cho toàn bộ thiết bị &amp; các linh kiện không phải HDD: khách hàng phải gửi máy lỗi về Imperva trước, sau đó Imperva mới gửi máy thay thế/đã sửa trong vòng **10 ngày làm việc** kể từ khi nhận được máy lỗi. *(Muốn được gửi trước trong 1 ngày làm việc bắt buộc phải mua gói **Premium Support**!)*
  - **Nếu chỉ hỏng ổ cứng (HDD):** **CÓ** được gửi thay thế trước trong **1 ngày làm việc (*Advanced Hardware Replacement*)**! Vì theo Bảng quyền lợi RMA trong *Customer Support Guide 2024*, riêng **ổ cứng (HDD)** được hưởng **Advanced RMA (1 ngày làm việc)** ở **cả 3 gói (Standard, Enhanced và Premium)**!

#### 2. Bảng đối chiếu quyền lợi gói Enhanced vs Premium (Chuẩn Support Guide 2024)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:34%;">Tình huống thực tế</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:33%;">Gói Enhanced (Đang dùng)</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:33%;">Gói Premium (Khuyến nghị PROD)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Sập UAT lúc 22:00 Thứ Sáu</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hạ 1 cấp → <strong>Sev 2 (2 giờ, 24×7)</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hạ 1 cấp → <strong>Sev 2 (2 giờ, 24×7)</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hỏng Mainboard / Toàn bộ <code>X6530</code></strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Standard RMA</span>: gửi máy lỗi trước, chờ <strong>10 ngày làm việc</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Advanced RMA</span>: hãng gửi trước trong <strong>1 ngày làm việc</strong>!</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chỉ hỏng Ổ cứng (HDD)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Advanced RMA (1 ngày LV)</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Advanced RMA (1 ngày LV)</span>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hạn gửi trả phần cứng lỗi</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;" colspan="2">Bắt buộc gửi trả trong <strong>10 ngày lịch</strong> (ghi rõ mã RMA ngoài thùng; Imperva chịu cước 2 chiều). Không trả sẽ bị xuất hóa đơn đòi tiền thiết bị!</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- **Bẫy 1:** Thấy gói **Enhanced** có `24×7×365` và `Unlimited Contacts` nên mặc định tưởng luôn có đổi trước phần cứng trong 1 ngày làm việc — **SAI!** Rất nhiều dự án SI tại Việt Nam dính bẫy này lúc báo giá đấu thầu; đến khi hỏng Gateway PROD mới tá hỏa phải gửi máy đi Singapore và chờ 10 ngày làm việc!
- **Bẫy 2:** Nhầm giữa **ngày làm việc (business days)** và **ngày lịch (calendar days)**: thời gian hãng gửi máy RMA tính theo **ngày làm việc** (`1` hoặc `10 ngày làm việc`), còn hạn khách hàng phải gửi trả thiết bị lỗi tính theo **10 ngày lịch**!

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Senior — Điều khoản Cấm Third-Party Agent &amp; Quy trình Escalation qua Portal)</strong></summary>

#### 1. Đáp án chốt
- **Xử lý Vấn đề 1 (Bank đòi cài CrowdStrike EDR lên `M180`):** **Kiên quyết từ chối cài đặt** trên cơ sở văn bản pháp lý chính thức của Hãng (**Điều 2.3.4(i), Phụ lục A — *Imperva Customer Support Guide 2024***), đồng thời hỗ trợ Bank làm hồ sơ **Miễn trừ bảo mật (*Security Exception*)** kết hợp cơ chế giám sát an toàn thay thế từ bên ngoài (**SNMPv3 + Syslog TLS + IPMI cô lập**).
- **Xử lý Vấn đề 2 (Case Sev 2 mở 3 ngày không tiến triển):** Sử dụng **cách duy nhất hợp lệ** theo **Phụ lục D (FAQ #4)** của Support Guide: đăng nhập **Imperva Customer Support Portal (`https://support.imperva.com`)** bằng tài khoản *Authorized Customer Contact* → mở đúng Case Sev 2 đó → bấm nút **`"Escalate this case"`** kèm lý do cụ thể và tác động kinh doanh để kích hoạt đội **Global Resolution Management** chỉ định **Resolution Manager (RM)**.

#### 2. Quy trình hành động chi tiết của Kỹ sư Senior

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:24%;">Vấn đề</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:38%;">Căn cứ Support Guide 2024</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:38%;">Hành động triển khai thực tế tại Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. Cài CrowdStrike EDR lên <code>M180</code></strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Điều 2.3.4(i) Phụ lục A:</strong> Nghiêm cấm cài đặt <em>Third-Party Agents</em> (EDR, AV, Zabbix OS agent...) lên Imperva Hardware Appliance. Vi phạm sẽ khiến <strong>Imperva từ chối hỗ trợ kỹ thuật hoàn toàn</strong> (void support)!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">(1) Gửi trích dẫn chính thức tài liệu hãng cho đội ATTT Bank.<br>(2) Giải thích <code>M180</code> là <strong>Hardened Purpose-Built Appliance</strong> (không phải máy chủ Linux phổ thông), cài kernel-hook EDR dễ làm treo dịch vụ MX.<br>(3) Phối hợp lập biên bản <strong>Security Exception</strong> và bù đắp bằng kiểm soát vòng ngoài: đặt trong VLAN Security riêng, khóa SSH chỉ từ Jump Host, đẩy <strong>System Events/Syslog TLS</strong> về SIEM &amp; giám sát qua <strong>SNMPv3</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. Leo thang Case Sev 2 chậm tiến độ</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Phụ lục D (FAQ #4):</strong> Bấm <code>Escalate this case</code> trên Support Portal là <strong>con đường duy nhất</strong> gọi Resolution Management. Phải leo thang <strong>từng case riêng lẻ</strong> (không gộp nhiều case).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">(1) Kiểm tra trước xem phía mình đã phản hồi đủ log/yêu cầu của hãng chưa (tránh rủi ro <strong>tự đóng case sau 7 ngày</strong> không phản hồi!).<br>(2) Nhờ Authorized Contact bấm <code>Escalate this case</code> kèm nêu rõ tác động PROD &amp; đề nghị họp Webex khẩn.<br>(3) Làm việc với <strong>Resolution Manager (RM)</strong> để chốt Action Plan và nhận cập nhật <strong>hằng ngày</strong> cho tới khi xử lý dứt điểm mới xác nhận đóng Escalation.</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- **Bẫy 1:** Nể đội ATTT Bank nên "cứ cho cài thử CrowdStrike lên `M180` xem có sao không". Hậu quả là 3 tháng sau `M180` gặp lỗi nâng cấp hoặc treo, mở case gửi Tech Support Bundle lên hãng bị phát hiện tiến trình `falcon-sensor` → **hãng từ chối hỗ trợ và yêu cầu re-image lại toàn bộ thiết bị!**
- **Bẫy 2:** Muốn Escalate nhưng lại gọi điện/nhắn Zalo cho nhân viên Sales hoặc gửi email riêng cho kỹ sư hãng quen biết → không kích hoạt được quy trình **Global Resolution Management** chính thức và không có RM theo sát hằng ngày!

</details>

---

### Phần B: Đáp án Bài tập Mini Tổng hợp Tốt nghiệp (Capstone Bank Architecture)

<details>
<summary><strong>Xem đáp án Bài tập Mini B (Bản Tóm tắt Giải pháp 5 Gạch đầu dòng chuẩn Lead SI)</strong></summary>

#### 1. Bản Tóm tắt Giải pháp 5 Gạch đầu dòng (Trình bày trực tiếp cho Ban Dự án Ngân hàng)

![Kiến trúc End-to-End Ngân hàng kết hợp WAF, DAM, DRA, PAM/ITSM và Dual-Path Logging](./assets/bai10-ans-mini-bank-e2e-waf-dam-flow.svg)

1. **Yêu cầu 1 (Bắt trọn TLS 1.3 &amp; Local SSH DBA trên Oracle 19c RAC 2 node):**
   - Chọn mô hình triển khai **Imperva DB Agent (`Global Mode`)** cài trên cả 2 node Oracle 19c RAC (tuyệt đối không dùng SPAN vì TLS 1.3 bắt buộc PFS không giải mã được và SPAN mù hoàn toàn trước `sqlplus / as sysdba` cục bộ).
   - Bật ngưỡng bảo vệ **CPU Threshold Auto-Bypass** trên Agent (~3%–7% CPU), kết nối về cụm **Imperva Hardware Gateway Cluster `N+1` (`X-series`)** quản trị tập trung bởi **MX Manager HA Active–Standby (`2 × M180`)**.
2. **Yêu cầu 2 (Truy vết End-User xuyên Connection Pooling &amp; Chặn SQL Injection gần 100%):**
   - Triển khai **Imperva WAF** (WAF Gateway / Cloud WAF) đứng trước hệ thống **Internet Banking**, tích hợp quản trị chung trên **MX** để bật **WAF–DAM Correlation**: đối chiếu theo thời gian thực HTTP Request (IP Internet, Cookie/JWT, User phiên) với câu SQL chạm DB → xác thực SQLi chính xác **~100%** và **chặn ngay tại lớp WAF** (tránh ngắt Connection Pool gây ảnh hưởng hàng nghìn khách hàng khác!).
   - Đồng thời, phối hợp đội Dev Core Banking / Internet Banking gắn **`DBMS_SESSION.SET_IDENTIFIER('<user_id>')`** khi mượn kết nối và **`DBMS_SESSION.CLEAR_IDENTIFIER`** trong khối `finally` khi trả kết nối về Pool (hoặc bật **Imperva UUT** nếu có phân hệ ERP chuẩn như SAP/Oracle EBS) để truy vết 100% nhân viên/khách hàng thật.
3. **Yêu cầu 3 (Phát hiện nhân viên nội bộ kéo trộm dữ liệu nhạy cảm ngoài giờ):**
   - Triển khai **Imperva DRA (Data Risk Analytics)** nhận luồng dữ liệu từ cụm Gateway + kết quả **Data Classification** (gắn nhãn các bảng PII/Thẻ/Số dư).
   - Cho DRA chạy học nền hành vi **USER × DATA** và **Peer Group** trong 2–4 tuần để tự động bắt gọn các kịch bản nội gián như *Excessive Database Record Access*, *Database Access at Non-standard Time*, *Suspicious Application Data Access* và xuất **Actionable Insights (WHO/WHAT/WHERE/IS IT OK?)** đẩy về SOC.
4. **Yêu cầu 4 (Lưu Audit 3 năm chuẩn NHNN với ngân sách SIEM chỉ 300 EPS):**
   - Áp dụng **Chiến lược Tách 2 luồng Log (*Dual-Path Logging*)** — **tuyệt đối không đẩy 100% Raw Audit SQL vào SIEM**:
     - **Luồng Lưu trữ dài hạn (Compliance Archive):** Nén và đẩy 100% Raw Audit Log từ MX/GW sang kho lưu trữ giá rẻ **NAS Enterprise qua NFSv4 (`TCP 2049`)** (lưu 3–5 năm, hỗ trợ WORM/chỉ đọc) đáp ứng Thông tư 09/2020 &amp; 50/2024 NHNN với **0 EPS tốn vào SIEM**.
     - **Luồng Giám sát Realtime (SOC/SIEM):** Chỉ lọc đẩy qua **Syslog over TLS (`TCP 6514`, chuẩn CEF/LEEF)** sang SIEM các sự kiện giá trị cao: *High/Critical Security Alerts*, *thao tác đặc quyền DBA/DDL/DCL (kèm kết quả đối soát ITSM)*, và *DRA Incidents* → cắt giảm **&gt;95% nhiễu**, vận hành cực mượt dưới ngưỡng **300 EPS**!
5. **Yêu cầu 5 (Đổi phần cứng thay thế trước trong 1 ngày làm việc cho PROD):**
   - Mua gói **`Premium Support` 24×7×365** (không chọn Standard hay Enhanced) cho toàn bộ thiết bị PROD (`M180` + `X-series`) để hưởng **Advanced Hardware Replacement (gửi trước trong 1 ngày làm việc)** cho toàn bộ thiết bị, non-FRU và mọi FRU.
   - Kèm 3 cam kết vận hành chuẩn *Customer Support Guide 2024*: đăng ký đủ *Primary &amp; Backup Authorized Contacts*, **xin miễn trừ không cài 3rd-party Agent (EDR/AV)** lên Appliance, và thiết lập quy trình trả thiết bị lỗi trong hạn **10 ngày lịch** (và gia hạn đúng hạn tránh phạt **20%**).

#### 2. Bảng Ma trận Tổng hợp Thiết kế (Cheat Sheet Trình bày Ban Lãnh đạo)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:24%;">Yêu cầu Ngân hàng</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:38%;">Thành phần &amp; Mô hình Imperva chọn</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:38%;">Tích hợp &amp; Điểm ăn tiền kỹ thuật</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. TLS 1.3 + Local DBA</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DB Agent (Global Mode)</strong> + GW Cluster <code>N+1</code> + <code>2×M180</code> HA</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đọc sau giải mã TLS trong bộ nhớ DB + bắt IPC/Bequeath; có Auto-Bypass bảo vệ Oracle RAC.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. Pooling + Chặn SQLi</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>WAF + DAM Correlation</strong> &amp; <code>CLIENT_IDENTIFIER</code> (hoặc UUT)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chặn SQLi ngay tại lớp WAF (không rớt Pool); gắn/xóa định danh trong <code>finally</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>3. Insider ngoài giờ</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva DRA</strong> + Data Classification</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Học ML <code>USER × DATA</code> + Peer Group; gom cảnh báo thành Actionable Insights.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>4. Audit 3 năm / 300 EPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Dual-Path:</strong> NAS NFSv4 (<code>2049</code>) + SIEM TLS (<code>6514</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Raw Audit lưu NAS 3–5 năm; chỉ đẩy Alerts + DBA/DDL + DRA sang SIEM (&lt; 300 EPS).</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>5. RMA 1 ngày LV (PROD)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Premium Support</strong> (24×7×365)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Advanced RMA 1 ngày LV cho toàn bộ thiết bị; trả máy lỗi trong 10 ngày lịch; cấm 3rd-party agent.</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- Thiết kế hay bị trượt ở 2 chỗ: (1) Dùng DAM chặn (`TCP RST`) trực tiếp câu SQLi đi qua Connection Pool sẽ làm **rớt luôn kết nối chung của ứng dụng** → phải kết hợp **WAF + DAM** để chặn ngay ở lớp biên Web; (2) Đổ thẳng Raw Audit vào SIEM làm vỡ ngân sách `300 EPS` ngay ngày đầu Go-Live!

</details>
