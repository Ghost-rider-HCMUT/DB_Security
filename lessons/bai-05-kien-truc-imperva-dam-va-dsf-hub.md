# BÀI 5 (A–Z DEEP DIVE): Kiến trúc Imperva DAM `v14.19` & Hệ sinh thái DSF Hub (Sonar)

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 2: Chuyên sâu Lõi Imperva DAM / DSF
- **Mức độ:** Từ số 0 → Chuyên sâu Thiết kế Kiến trúc Dự án Ngân hàng (Imperva DAM `v14.19` / DSF Hub)
- **Tài liệu liên quan trong máy:** [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DAM</strong> <em>(Database Activity Monitoring)</em>: Giải pháp giám sát và bảo vệ mọi hoạt động truy cập CSDL theo thời gian thực.</li>
    <li><strong>DSF Hub</strong> <em>(Data Security Fabric Hub / Sonar)</em>: Nền tảng hợp nhất bảo mật dữ liệu On-Premises và Multi-Cloud thế hệ mới của Imperva.</li>
    <li><strong>HLD</strong> <em>(High-Level Design)</em>: Tài liệu thiết kế kiến trúc tổng thể trình bày với <strong>CIO</strong> (Giám đốc CNTT) và <strong>CISO</strong> (Giám đốc ATTT).</li>
    <li><strong>MX / SOM / GW</strong> <em>(Management Server / Security Operations Manager / Gateway)</em>: Bộ ba quản trị, siêu quản trị đa DC và cổng phân tích SQL.</li>
    <li><strong>DRA / ADC</strong> <em>(Data Risk Analytics / Application Defense Center)</em>: Máy chủ AI phát hiện bất thường và trung tâm cập nhật chữ ký tấn công.</li>
    <li><strong>TPS</strong> <em>(Transactions Per Second)</em>: Công suất xử lý số câu lệnh/giao dịch SQL mỗi giây của Gateway.</li>
    <li><strong>DBaaS / AWS RDS</strong> <em>(Database as a Service / Amazon Relational Database Service)</em>: Dịch vụ CSDL quản trị sẵn trên đám mây.</li>
    <li><strong>MIS / DWH</strong> <em>(Management Information System / Data Warehouse)</em>: Hệ thống báo cáo quản trị và kho dữ liệu chạy batch tải lớn.</li>
    <li><strong>SIEM / CEF</strong> <em>(Security Info &amp; Event Mgmt / Common Event Format)</em>: Hệ thống quản trị sự kiện an ninh và chuẩn định dạng log cảnh báo.</li>
  </ul>
</div>

Sau khi đã nắm chắc 4 nền tảng hạ tầng ở Phần 1 (Networking, Linux, Database, Integration), bước vào **Phần 2**, bạn chính thức khoác áo một **Kỹ sư Triển khai Imperva DAM / DSF**.

Tại một dự án Ngân hàng hay Tập đoàn tài chính thực tế, ngay buổi họp **Kick-off / High-Level Design (HLD)**, Giám đốc CNTT (CIO), Trưởng phòng An toàn Thông tin (CISO) và đội DBA sẽ đặt thẳng 4 câu hỏi hóc búa:
1. *"Tại sao triển khai Imperva phải mua cả **MX**, **Gateway**, lại còn **Agent** và **DRA** — sao không gom tất cả vào 1 con server duy nhất cho gọn?"*
2. *"Ngân hàng mình đang dùng cả **Oracle Core Banking On-Prem** lẫn **AWS RDS / Snowflake / Azure SQL** trên Cloud — giải pháp DAM truyền thống có phủ được hết không, hay cần **DSF Hub (Sonar)**?"*
3. *"Trên Datasheet 2024 cùng là máy **`X6530`**, tại sao chạy DAM thường chỉ đạt **`25,000 TPS`** nhưng ghép với **DSF Hub** lại vọt lên **`60,000 TPS`** (gấp 2.4 lần)?"*
4. *"Với cụm Oracle RAC bật **TLS 1.3**, hệ thống báo cáo MIS chạy batch nặng, và DB Cloud RDS — mỗi hệ thống nên chọn **Agent Global**, **SPAN + Agent Local**, **Inline Bridge**, hay **Agentless Gateway**?"*

**Học xong Bài 5, bạn sẽ làm chủ toàn bộ bức tranh kiến trúc Imperva từ A đến Z:**
1. Giải phẫu chi tiết vai trò, ranh giới trách nhiệm và cơ chế phối hợp của **7 thành phần cốt lõi**: `MX`, `SOM`, `Gateway / Collector`, `Database Agent (Global vs Local)`, `DRA`, `DSF Hub & Agentless Gateways`, và `ADC`.
2. Theo dõi trọn vẹn **hành trình mili-giây của 1 câu SQL** từ lúc ứng dụng/DBA nhấn Enter cho đến khi hiện thành sự kiện Audit / Alert trên `MX`, sự cố ưu tiên trên `DRA` và cảnh báo CEF trên `SIEM`.
3. So sánh toàn diện **Imperva DAM truyền thống (On-Premises)** vs **Imperva DSF Hub (Sonar)** — giải thích bản chất kỹ thuật vì sao DSF Hub nâng công suất Gateway lên **`2.4×–2.6×`**.
4. Sử dụng thành thạo **Ma trận Chọn Mô hình Triển khai** cho từng nhóm CSDL đặc thù tại Ngân hàng (Core Banking, Internet Banking, DWH/MIS, Cloud DBaaS, File Share).

<div style="clear:both;"></div>

---

## 2. Giải phẫu Kiến thức Kiến trúc Imperva từ A–Z (Deep Dive)

### 2.1. Tại sao Imperva tách thành kiến trúc phân tầng (3 Lớp + Phân tích)?

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SoD</strong> <em>(Separation of Duties)</em>: Nguyên tắc phân tách trách nhiệm — DBA quản trị DB, còn InfoSec/SOC giữ log độc lập.</li>
    <li><strong>SYSDBA</strong> <em>(System Database Administrator)</em>: Tài khoản siêu đặc quyền cao nhất trên Oracle DB.</li>
    <li><strong>InfoSec / SOC</strong> <em>(Information Security / Security Operations Center)</em>: Đội An toàn Thông tin và Trung tâm Giám sát An ninh Mạng 24×7.</li>
    <li><strong>NAS</strong> <em>(Network Attached Storage)</em>: Thiết bị lưu trữ mạng chuyên dụng lưu Archive Audit chỉ đọc (Read-Only).</li>
    <li><strong>Cluster N+1</strong>: Cụm dự phòng sẵn sàng cao (HA) luôn dư ít nhất 1 node Gateway để tự gánh tải khi có lỗi.</li>
  </ul>
</div>

Trong kỹ thuật bảo mật CSDL, người ta **tuyệt đối không** nhồi bộ máy phân tích SQL, giao diện quản trị và kho lưu trữ dữ liệu vào cùng một tiến trình chạy trên máy chủ DB:
- **Nguyên tắc 1 — Tách biệt Khai thác và Phân tích (*Offload Compute*):** Nếu cài một phần mềm tự giải mã, tự phân tích cú pháp SQL, tự so khớp hàng trăm Security Policy ngay trên máy chủ Oracle Core Banking → CPU máy chủ DB sẽ vọt lên `40%–60%`, làm chậm giao dịch chuyển tiền! Do đó, Imperva chỉ đặt một **Agent siêu nhẹ (`3%–7% CPU`)** trên DB để *thu thập*, rồi đẩy toàn bộ việc phân tích nặng về **Gateway** chuyên dụng.
- **Nguyên tắc 2 — Phân tách Trách nhiệm (*Separation of Duties — SoD*):** DBA nắm quyền `root` / `SYSDBA` trên máy chủ DB. Nếu Audit Log lưu cục bộ tại DB (Native Audit), DBA xấu có thể tự xóa dấu vết. Với kiến trúc phân tầng, log rời khỏi DB ngay lập tức theo thời gian thực (*real-time*) sang **Gateway → MX / DSF Hub / NAS chỉ đọc (Read-Only)** thuộc quyền quản lý của đội An toàn Thông tin (InfoSec/SOC).
- **Nguyên tắc 3 — Mở rộng Độc lập (*Horizontal Scaling*):** Khi Ngân hàng mở thêm 50 CSDL mới, bạn chỉ cần bổ sung thêm node **Gateway** vào cụm `Cluster N+1`, không phải thay đổi hệ thống quản trị `MX` hay cấu trúc lại mạng lõi.

<div style="clear:both;"></div>

![So sánh kiến trúc Imperva DAM truyền thống và Hệ sinh thái DSF Hub](./assets/bai05-dam-vs-dsf-hub-architecture.svg)

---

### 2.2. Giải phẫu 7 Thành phần Cốt lõi trong Hệ sinh thái Imperva (`v14.19` & DSF)

#### 1. Management Server (`MX` — chạy trên Appliance `M180` hoặc VM)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>MX / SOM</strong> <em>(Management Server / Security Operations Manager)</em>: Bộ não quản trị (Control Plane) và tầng siêu quản trị nhiều MX đa DC.</li>
    <li><strong>VA / URM</strong> <em>(Vulnerability Assessment / User Rights Management)</em>: Quét lỗ hổng cấu hình (CIS/STIG/CVE) và rà soát đặc quyền CSDL.</li>
    <li><strong>NAS / SAN / NFS / CIFS</strong>: Hạ tầng lưu trữ mạng và giao thức chia sẻ thư mục (NFS cho Linux, CIFS/SMB cho Windows) để Archive log dài hạn.</li>
    <li><strong>LDAP / RBAC</strong> <em>(Lightweight Directory Access Protocol / Role-Based Access Control)</em>: Xác thực tài khoản tập trung AD và phân quyền theo vai trò.</li>
    <li><strong>SMTP / ITSM</strong> <em>(Simple Mail Transfer Protocol / IT Service Management)</em>: Giao thức gửi email cảnh báo và hệ thống quản lý phiếu sự cố.</li>
    <li><strong>TNS / TDS / DRDA</strong>: Giao thức truyền SQL tầng 7 đặc trưng của Oracle, MS SQL Server và IBM DB2.</li>
    <li><strong>SPAN / TAP / NIC</strong>: Cổng sao chép gói tin mạng thụ động (Switch/quang) và card mạng vật lý (Network Interface Card).</li>
    <li><strong>TLS / PFS</strong> <em>(Transport Layer Security / Perfect Forward Secrecy)</em>: Mã hóa đường truyền dùng khóa phiên động (<code>ECDHE</code> / TLS 1.3) khiến SPAN không giải mã được.</li>
  </ul>
</div>

- **Ví von dễ hiểu:** Là **"Bộ não chỉ huy" (Control Plane)** của toàn bộ hệ thống Imperva On-Premises.
- **Nhiệm vụ chính:**
  - Cung cấp giao diện Web quản trị tập trung (**HTTPS TCP `8083`**) và REST API cho đội Security/Audit.
  - Khai báo cây tài sản (*Site Tree*: Sites → Server Groups → Database Services), tạo & đồng bộ toàn bộ **Audit Policy**, **Security Policy**, **Dynamic Profiling** xuống các Gateway.
  - Nhận sự kiện Cảnh báo (*Alerts*), Tổng hợp dữ liệu kiểm toán (*Audit Aggregation*), chạy báo cáo tuân thủ định kỳ (PCI-DSS, SOX, ISO 27001, Thông tư NHNN).
  - Trực tiếp thực hiện các tác vụ chủ động kết nối vào DB: **Discovery & Classification** (khám phá & phân loại dữ liệu nhạy cảm), **Vulnerability Assessment (VA — >1,500 bài test CIS/STIG/CVE)**, và **User Rights Management (URM)**.
  - Quản lý cấu hình đẩy dữ liệu ra hệ sinh thái ngoài: **NAS/SAN/NFS** (Archive dài hạn), **SIEM** (Syslog CEF/LEEF), **AD/LDAP** (xác thực RBAC), **SMTP/ITSM**.
- **Lưu ý sống còn:** **MX KHÔNG nằm trên đường đi của lưu lượng SQL sản xuất!** Nếu MX bị mất điện hoặc bảo trì, các **Gateway** vẫn tiếp tục chạy độc lập theo Policy đã tải sẵn và lưu đệm (*buffer*) Audit Log cục bộ trên ổ cứng `2 × 4TB RAID 1` của Gateway cho đến khi MX sống lại.

#### 2. Security Operations Manager (`SOM` — chạy trên `M180` hoặc VM)
- **Ví von dễ hiểu:** Là **"Tổng tư lệnh cấp tập đoàn"** đứng trên nhiều con `MX`.
- **Khi nào cần SOM?** Một con `MX` (`M180`) quản lý hiệu quả cho một trung tâm dữ liệu (DC) hoặc một quy mô Gateway/Agent nhất định. Với các Ngân hàng đa quốc gia, tập đoàn tài chính có **nhiều DC độc lập** (ví dụ: MX-HCM, MX-HN, MX-DR, hoặc các công ty con chứng khoán/bảo hiểm), thay vì Admin phải đăng nhập vào 5 màn hình MX khác nhau:
  - **SOM** quản trị tập trung **nhiều MX cùng lúc**, đồng bộ Policy chuẩn tập đoàn (*Global Objects / Policies*), quản lý phân bổ License giữa các MX, và tổng hợp dashboard sức khỏe toàn hệ thống từ một điểm duy nhất.

#### 3. Gateway / Collector (`X2530`, `X4530`, `X6530` hoặc VM/Cloud Gateway)
- **Ví von dễ hiểu:** Là **"Cơ bắp phân tích & Hải quan gác cổng" (Data Plane)**.
- **Nhiệm vụ chính:**
  - Tiếp nhận luồng giao dịch SQL từ **Database Agent** (kênh mã hóa TCP) hoặc trực tiếp từ mạng (**SPAN/TAP** hoặc **Inline Bridge**).
  - Chạy bộ **Deep SQL Protocol Parser (Tầng 7)**: bóc tách chuẩn xác từng giao thức riêng biệt của Oracle (`TNS`), MS SQL (`TDS`), IBM DB2 (`DRDA`), PostgreSQL, MySQL, Sybase, Informix, Teradata...
  - Đối chiếu thời gian thực với **Security Policies**, **Dynamic Profile** và **Virtual Patching Rules** (từ ADC): quyết định cho qua (*Audit*), phát cảnh báo (*Alert*), hay **Chặn / Ngắt phiên** (*Block / Terminate via TCP RST / Agent Blocking*).
  - Nén, gom nhóm và lưu đệm (*local spool/buffer*) các bản ghi Audit trước khi đẩy về `MX` hoặc đẩy thẳng sang `DSF Hub` / `DRA`.
  - Hỗ trợ triển khai thành **Gateway Cluster `N+1`**: nhiều Gateway chạy đồng thời chia tải (*Active–Active load sharing*), nếu 1 Gateway chết phần cứng thì Agent tự chuyển sang Gateway còn lại trong vài giây.

#### 4. Database Agent (Imperva SecureSphere Agent) — *Global Mode vs Local Mode*
- **Ví von dễ hiểu:** Là **"Camera siêu nhỏ gắn ngay tại cửa phòng dữ liệu"** trên chính hệ điều hành của DB Server (Linux, AIX, Solaris, Windows).
- **Cơ chế kỹ thuật bên trong:**
  - Agent gắn các bộ thu thập ở tầng nhân OS / thư viện kết nối mạng & bộ nhớ dùng chung (*kernel hook / IPC / shared memory / TLS library hook*) để nhìn thấy câu lệnh SQL **ở dạng bản rõ (plaintext)** ngay tại thời điểm DBMS vừa giải mã xong TLS hoặc ngay khi DBA chạy lệnh cục bộ (`sqlplus / as sysdba` qua Bequeath/IPC).
  - Agent **không tự chấm điểm rủi ro hay phân tích chữ ký tấn công phức tạp** → chỉ đóng gói sự kiện gọn nhẹ rồi gửi về Gateway → mức tiêu thụ CPU thấp (**trung bình `~3%–7% CPU`**).
- **Phân biệt 2 chế độ hoạt động bắt buộc phải thuộc lòng:**
  - **Global Mode *(Chế độ Toàn diện — Mặc định #1 ở Bank)*:** Agent thu thập **100% lưu lượng** — bao gồm **cả kết nối mạng TCP** (từ App, BI, Developer — kể cả đã mã hóa **TLS 1.2 ECDHE / TLS 1.3**) **LẪN kết nối cục bộ (Local/IPC/Console)** của DBA đăng nhập trực tiếp vào máy chủ.
  - **Local Mode *(Chế độ Cục bộ)*:** Agent **CHỈ** thu thập các phiên đăng nhập cục bộ của DBA trên chính máy chủ DB, **bỏ qua** lưu lượng mạng TCP từ App Server. Chế độ này **bắt buộc phải đi cặp với Gateway cắm cổng SPAN/TAP** trên Switch (Gateway bắt lưu lượng mạng từ App, Agent chỉ bắt Local DBA) để giảm tải CPU tối đa cho những DB siêu lớn *với điều kiện mạng chưa bật TLS 1.3 (PFS)*.

<div style="clear:both;"></div>

#### 5. Data Risk Analytics (`DRA` — Máy chủ Phân tích Hành vi Machine Learning)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DRA</strong> <em>(Data Risk Analytics)</em>: Máy chủ phân tích rủi ro dữ liệu giúp nén hàng triệu câu SQL thành vài sự cố ưu tiên cho SOC.</li>
    <li><strong>ML / UEBA</strong> <em>(Machine Learning / User &amp; Entity Behavior Analytics)</em>: Học máy tự lập hồ sơ hành vi bình thường để bắt bất thường người dùng CSDL.</li>
    <li><strong>DBaaS / PaaS / SaaS</strong> <em>(Database / Platform / Software as a Service)</em>: Các dịch vụ đám mây do hãng quản lý OS nên không thể cài Agent.</li>
    <li><strong>CloudWatch / EventHub / PubSub</strong>: Dịch vụ thu luồng sự kiện/log gốc lần lượt trên AWS, Microsoft Azure và Google Cloud (GCP).</li>
    <li><strong>SOAR</strong> <em>(Security Orchestration, Automation and Response)</em>: Nền tảng tự động hóa phối hợp ứng cứu sự cố cùng SIEM.</li>
    <li><strong>CMDB</strong> <em>(Configuration Management Database)</em>: Kho quản lý tài sản CNTT tích hợp 2 chiều giúp làm giàu ngữ cảnh sự cố.</li>
    <li><strong>ADC</strong> <em>(Application Defense Center)</em>: Trung tâm nghiên cứu của Imperva cập nhật chữ ký tấn công, bài test VA và mẫu tuân thủ.</li>
  </ul>
</div>

- **Ví von dễ hiểu:** Là **"Thám tử AI" chuyên dịch hàng triệu dòng SQL thành vài sự cố dễ hiểu cho SOC**.
- **Vấn đề DRA giải quyết:** Trong 1 ngày, một Ngân hàng tạo ra hàng chục đến hàng trăm triệu câu SQL. Nếu đẩy tất cả sang SIEM sẽ gây **"Hội chứng Nhiễu" (*Alert Fatigue / SIEM Overload*)** — đội SOC không biết nhìn vào đâu.
- **Cách DRA hoạt động *(xem Slide 29–32 tài liệu MTech Aug 2023)*:**
  - DRA nhận luồng sự kiện Audit từ cụm Gateway (và ngữ cảnh người dùng từ AD/LDAP).
  - Sử dụng **Học máy (Machine Learning / UEBA)** tự xây dựng đường cơ sở hành vi bình thường (*normal behavior baseline*) tại giao điểm **NGƯỜI DÙNG (`USER`) × DỮ LIỆU (`DATA`)** xoay quanh 6 câu hỏi: *Ai (Who)? Bằng cách nào (How)? Dữ liệu gì (What)? Đồng nghiệp cùng nhóm có làm thế không (Peers)? Bao nhiêu dòng (How much)? Lúc nào (When)?*
  - Tự động phát hiện **8 nhóm bất thường kinh điển** (Service Account Abuse, Suspicious Application Data Access, Machine Takeover, Excessive Record Access, Excessive Multiple DB Access — vd 1 IT Contractor truy cập 29 DB trong 2h45p, Excessive Failed Logins, Non-standard Time, Suspicious DB Command) và **xếp hạng theo điểm rủi ro (`Critical 95`, `High 65`...)** kèm giải thích ngôn ngữ tự nhiên (**SQL-to-SOC Translation**).

#### 6. DSF Hub (Sonar) & Agentless Gateways — *Nền tảng Thế hệ Mới*
- **Ví von dễ hiểu:** Là **"Trung tâm Hợp nhất Dữ liệu Bảo mật Đa đám mây"** kết hợp kho lưu trữ siêu lớn (Data Lake), bộ máy phân tích hành vi và cầu nối tích hợp 2 chiều.
- **Thành phần bên trong DSF Hub *(xem Slide 12–13 tài liệu MTech Aug 2023)*:**
  - **Agentless Gateways (Cổng không cần Agent):** Đặt tại Cloud hoặc On-Prem để thu thập log audit nguyên bản (*native cloud audit logs*) qua API/Event Stream mà **không thể và không cần cài Agent lên DBaaS**:
    - **AWS** (RDS, Redshift, Aurora, DynamoDB, S3) → thu qua **CloudWatch** / S3 / Kinesis.
    - **Microsoft Azure** (Azure SQL, Synapse, CosmosDB) → thu qua **EventHub**.
    - **Google Cloud** (BigQuery, Cloud SQL) → thu qua **PubSub**.
    - **3rd-Party Cloud / SaaS:** **Snowflake**, **MongoDB Atlas**, **DataStax**, **Oracle Cloud**.
  - **Sonar Data Lake & Unified Engine:** Lưu trữ dài hạn nhiều năm (*Multi-year Online Analysis*), chạy UEBA/Threat Analytics tích hợp sẵn, Discovery/Classification, và kết nối **hai chiều** với **SIEM/SOAR** (Splunk, QRadar, Exabeam, Securonix), **CMDB/ITSM** (ServiceNow, BMC Helix) để làm giàu ngữ cảnh (*Enrichment*), và **Data Masking & Encryption**.

#### 7. ADC (Application Defense Center) — *Trung tâm Nghiên cứu & Cập nhật Chữ ký*
- **Ví von dễ hiểu:** Là **"Kho đạn dược & Tri thức tình báo"** do đội nghiên cứu bảo mật toàn cầu của Imperva/Thales liên tục cập nhật.
- **ADC cung cấp những gì cho MX?**
  - Bộ chữ ký tấn công mới nhất (**SQL Injection**, **CVE Virtual Patching** mới cho Oracle/MSSQL/PostgreSQL).
  - Cập nhật **>1,500 bài kiểm tra lỗ hổng (VA Tests)** theo chuẩn CIS, DISA STIG mới nhất.
  - Từ điển & biểu thức chính quy phân loại dữ liệu nhạy cảm (*Classification Dictionaries*), mẫu báo cáo tuân thủ mới.
  - MX tải cập nhật ADC định kỳ qua **Internet Proxy (`HTTPS TCP 443`)** hoặc nạp thủ công theo quy trình **Offline Update** ở các mạng Ngân hàng cách ly (*Air-gapped*).

<div style="clear:both;"></div>

---

### 2.3. Truy vết Hành trình 1 Câu SQL (End-to-End Data Flow)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>TLS 1.3</strong> <em>(Transport Layer Security 1.3)</em>: Chuẩn mã hóa kết nối hiện đại nhất — Agent Global đọc bản rõ ngay sau giải mã.</li>
    <li><strong>TNS</strong> <em>(Transparent Network Substrate)</em>: Giao thức mạng tầng 7 của Oracle DB do Gateway bóc tách.</li>
    <li><strong>5W1H</strong> <em>(Who, What, When, Where, Why, How)</em>: 6 chiều thông tin ngữ cảnh đầy đủ trên mỗi bản ghi kiểm toán/cảnh báo.</li>
    <li><strong>TCP RST</strong> <em>(TCP Reset)</em>: Gói tin ép cắt đứt phiên kết nối mạng ngay lập tức khi chặn vi phạm.</li>
    <li><strong>NFS / SMB</strong> <em>(Network File System / Server Message Block — CIFS)</em>: Giao thức lưu trữ Archive Audit dài hạn trên NAS/SAN.</li>
    <li><strong>CEF / LEEF</strong> <em>(Common Event Format / Log Event Extended Format)</em>: Hai chuẩn định dạng Syslog đẩy cảnh báo sang Splunk và IBM QRadar.</li>
    <li><strong>SOC</strong> <em>(Security Operations Center)</em>: Đội giám sát an ninh mạng trực 24×7 tiếp nhận cảnh báo từ SIEM.</li>
  </ul>
</div>

Hãy theo dõi chính xác điều gì xảy ra trong vòng vài mili-giây khi một nhân viên IT dùng `SQL Developer` truy cập bất hợp pháp vào bảng `CUSTOMERS` của Oracle Core Banking:

1. **Bước 1 — Phát sinh lệnh tại DB (`t = 0 ms`):** Máy trạm `10.10.20.70` mở phiên **TLS 1.3** tới Oracle DB `10.10.50.10:1521`, đăng nhập bằng tài khoản dịch vụ `svc_core_app` và chạy:
   `SELECT cif_no, full_name, id_card, balance FROM core.customers;` *(trả về 95,000 dòng)*.
2. **Bước 2 — Thu thập tại Agent (`t + 0.5 ms`):** **Imperva DB Agent (Global Mode)** trên máy chủ Oracle đọc được bản rõ câu lệnh SQL sau tầng giải mã TLS kèm siêu dữ liệu (*OS User, Source IP, Client Tool `SQL Developer`, DB User `svc_core_app`, số dòng trả về `95,000`*), nén và gửi qua kênh mã hóa **TCP `443/9443`** về **Primary Gateway (`GW-1`)**.
3. **Bước 3 — Phân tích & Thực thi tại Gateway (`t + 1–3 ms`):**
   - `GW-1` bóc tách giao thức Oracle `TNS` (Tầng 7).
   - Đối chiếu với **Security Policy** (*"Cấm dùng tài khoản dịch vụ `svc_core_app` kết nối từ công cụ `SQL Developer` hoặc từ IP không thuộc nhóm App Server"*).
   - Đối chiếu **Audit Policy** (*"Ghi toàn bộ truy cập vào bảng Sensitive `CUSTOMERS`"*).
   - Nếu Policy ở chế độ **Alert Only**: ghi Audit + bắn ngay **Real-time Alert** (đủ 5W1H) lên `MX`.
   - Nếu Policy ở chế độ **Block / Terminate**: `GW-1` gửi lệnh ngược về Agent (hoặc bắn `TCP RST`) **cắt đứt phiên kết nối ngay lập tức**!
4. **Bước 4 — Lưu trữ, Tổng hợp & Phân tích Hành vi (`t + vài giây`):**
   - **Luồng 1 (Về MX `M180` qua TCP `8083`):** Hiển thị Alert tức thời trên MX Dashboard, tổng hợp vào báo cáo tuân thủ và định kỳ đẩy bản nén lưu dài hạn sang **NAS/SAN (NFS/SMB)** cho kiểm toán 1–5 năm.
   - **Luồng 2 (Về DRA hoặc DSF Hub):** Nhận sự kiện Audit, chấm điểm bất thường theo mô hình **USER × DATA** → phát hiện chuỗi **Service Account Abuse + Excessive Record Access (`95,000 rows`)** → nâng điểm rủi ro lên **`High / Critical`** và dịch sang ngôn ngữ tự nhiên cho SOC.
   - **Luồng 3 (Ra SIEM qua Syslog TCP/TLS `6514`):** `MX` và `DRA` (hoặc `DSF Hub`) đẩy cảnh báo chuẩn **CEF/LEEF** đã lọc nhiễu sang **Splunk / QRadar** để đội SOC trực 24×7 mở Incident trên ServiceNow xử lý.

<div style="clear:both;"></div>

---

### 2.4. Giải mã Con số "Vàng": Vì sao DSF Hub nâng Công suất Gateway lên `2.4×–2.6×`?

Khi mở Datasheet [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md), mọi khách hàng đều ngạc nhiên khi thấy **cùng một phần cứng vật lý 100% giống nhau** (`128GB DDR4`, `2×4TB RAID 1`) nhưng thông số TPS chênh lệch khổng lồ:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:16%;">Model Gateway</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:18%;">DAM Chuẩn (Không DSF Hub)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:20%;">DAM + DSF Hub (Sonar)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:14%;">Hệ số tăng</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:16%;">Agents đi kèm</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:16%;">VA Scans đi kèm</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>X2530</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">6,900 TPS</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">18,000 TPS</span></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>2.61×</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">25 Agents</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">100 DBs</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>X4530</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">12,500 TPS</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">30,000 TPS</span></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>2.40×</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">50 Agents</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">200 DBs</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>X6530</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">25,000 TPS</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">60,000 TPS</span></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>2.40×</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">100 Agents</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">400 DBs</td>
    </tr>
  </tbody>
</table>

**Bản chất kỹ thuật đứng sau bước nhảy `2.4×–2.6×` này là gì?**

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DDR4</strong> <em>(Double Data Rate 4)</em>: Chuẩn RAM tốc độ cao (<code>128GB</code>) trang bị đồng bộ trên các thiết bị Imperva 2024.</li>
    <li><strong>RAID 1</strong> <em>(Redundant Array of Independent Disks — Mirroring)</em>: Cơ chế chạy gương 2 ổ đĩa <code>2×4TB</code> chống mất dữ liệu khi hỏng 1 ổ.</li>
    <li><strong>Disk I/O</strong> <em>(Disk Input/Output)</em>: Nút cổ chai đọc/ghi đĩa khi Gateway phải tự lập chỉ mục và lưu Audit cục bộ.</li>
    <li><strong>HA N+1</strong> <em>(High Availability N+1)</em>: Cụm dự phòng luôn cộng thêm 1 thiết bị Gateway chịu lỗi.</li>
    <li><strong>VA</strong> <em>(Vulnerability Assessment)</em>: Số lượng CSDL được phép quét lỗ hổng cấu hình đi kèm từng dòng Gateway.</li>
  </ul>
</div>

1. **Ở mô hình DAM truyền thống (không có DSF Hub):** Bản thân Gateway ngoài việc phân tích gói tin SQL (`Protocol Parsing` + `Security Policy`) còn phải **gánh rất nặng phần xử lý Audit cục bộ**: gom nhóm (*aggregation*), đánh chỉ mục (*indexing*), lưu trữ tệp Audit ngay trên ổ đĩa nội bộ và phục vụ truy vấn tìm kiếm ngược từ MX khi xuất báo cáo. Nút cổ chai nằm ở **CPU xử lý Audit + Disk I/O**.
2. **Ở mô hình ghép với DSF Hub (Sonar):** Gateway được **giải phóng hoàn toàn (Offload)** khỏi gánh nặng lưu trữ, đánh chỉ mục và phục vụ truy vấn Audit! Gateway chỉ tập trung làm đúng việc sở trường là **bóc tách SQL & chạy Real-time Security Policy**, sau đó đẩy luồng dữ liệu audit thô nhẹ nhàng (*streaming*) sang **DSF Hub** (nơi có kiến trúc NoSQL/Data Lake tối ưu hóa cho ghi siêu tốc và tìm kiếm nhiều năm).
3. **Ý nghĩa thương mại & kiến trúc cực lớn:** Với một Ngân hàng có tổng tải **`90,000 TPS`**, nếu chạy DAM thuần cần tới **4–5 thiết bị `X6530`** (kể cả HA `N+1`), nhưng khi chạy cùng **DSF Hub** chỉ cần **2–3 thiết bị `X6530`** (kể cả HA `N+1`) — giảm một nửa số thiết bị Gateway, tiết kiệm không gian Rack, điện, nhiệt và phí bảo trì hằng năm!

<div style="clear:both;"></div>

---

### 2.5. So sánh Toàn diện: Kiến trúc DAM Truyền thống vs Kiến trúc DSF Hub

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:20%;">Tiêu chí so sánh</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:40%;">Imperva DAM Truyền thống (MX + GW + DRA)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:40%;">Imperva DSF Hub (Sonar + Agent GW + Agentless GW)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Phạm vi hạ tầng</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Chủ yếu <strong>On-Premises</strong> (Oracle, MSSQL, DB2, PG, MySQL, Sybase cài trên OS tự quản).</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Hybrid + Multi-Cloud</span>: On-Prem + AWS RDS/Redshift + Azure SQL/Synapse + GCP BigQuery + Snowflake + MongoDB Atlas + File Shares.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Công suất Gateway</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>X2530</code>: 6.9K | <code>X4530</code>: 12.5K | <code>X6530</code>: 25K TPS.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>X2530</code>: <strong>18K</strong> | <code>X4530</code>: <strong>30K</strong> | <code>X6530</code>: <strong>60K TPS</strong> (tăng 2.4×–2.6×).</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Lưu trữ &amp; Tra cứu Audit</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Online Audit ngắn hạn trên GW/MX; lưu dài hạn phải Archive nén ra NAS/NFS/SMB (muốn tra cứu năm cũ phải Restore lại).</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Multi-year Online Analysis</strong> ngay trên Sonar Data Lake — truy vấn log 1–5 năm trực tuyến siêu nhanh không cần Restore thủ công.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Phân tích Hành vi (UEBA)</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Cần triển khai thêm máy chủ <strong>DRA</strong> riêng nhận log từ GW.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tích hợp sẵn năng lực phân tích mối đe dọa, UEBA &amp; <strong>SQL-to-SOC Translation</strong> ngay trong nền tảng DSF Hub.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Tích hợp Hệ sinh thái</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Chủ yếu đẩy 1 chiều (SIEM Syslog, SMTP, LDAP, ITSM cơ bản).</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Hàng nghìn tích hợp <strong>2 chiều</strong> dựng sẵn: SIEM/SOAR, <strong>CMDB Enrichment</strong> (ServiceNow, BMC Helix), PAM, Data Masking.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Khi nào nên chọn?</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Ngân hàng/tổ chức <strong>100% On-Premises</strong>, quy mô DB vừa phải, ngân sách gọn, cần đáp ứng nhanh tuân thủ NHNN/PCI-DSS.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Ngân hàng lớn có tải <strong>TPS siêu cao</strong>, đang dịch chuyển <strong>Cloud/Data Lake</strong>, hoặc cần hợp nhất quản trị đa nền tảng dài hạn.</td>
    </tr>
  </tbody>
</table>

---

### 2.6. Giải phẫu Bản chất Bên trong Agent, Gateway & Kiến trúc Phân tán DSF Hub (First Principles)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>IPC</strong> <em>(Inter-Process Communication)</em>: Kênh giao tiếp nội bộ giữa các tiến trình trên cùng máy chủ (Unix Socket, Pipe, Shared Memory) không đi qua card mạng.</li>
    <li><strong>LD_PRELOAD</strong>: Cơ chế nạp thư viện chia sẻ trước của Linux cho phép chèn hàm móc (hook) vào thư viện chuẩn/TLS.</li>
    <li><strong>KTP / eBPF</strong> <em>(Kernel Tracking Package / Extended BPF)</em>: Thành phần cảm biến chạy ở tầng nhân OS để bắt lưu lượng nội bộ và mạng.</li>
    <li><strong>AST</strong> <em>(Abstract Syntax Tree)</em>: Cây cú pháp trừu tượng biểu diễn cấu trúc câu lệnh SQL sau khi phân tích ngữ pháp.</li>
    <li><strong>IOPS</strong> <em>(Input/Output Operations Per Second)</em>: Số tác vụ đọc/ghi đĩa mỗi giây — nút cổ chai kinh điển của ổ HDD cơ học.</li>
    <li><strong>JSON / Columnar</strong>: Định dạng dữ liệu bán cấu trúc và cơ chế lưu trữ theo cột tối ưu ghi tốc độ cực cao &amp; nén sâu trên DSF Hub.</li>
  </ul>
</div>

Để thực sự làm chủ kiến trúc Imperva (chứ không chỉ thuộc lòng tên hộp thiết bị trên slide), bạn cần nhìn xuyên vào **bên trong mã nguồn & luồng dữ liệu ở cấp hệ điều hành (OS), bộ nhớ (RAM) và ổ đĩa (Disk I/O)** của 3 thành phần quan trọng nhất: **Agent**, **Gateway** và **DSF Hub**.

#### A. Bên trong Imperva DB Agent hoạt động thế nào? (Bí mật đọc Plaintext TLS & Local IPC với chỉ `~3%–7% CPU`)

Nhiều kỹ sư mới luôn thắc mắc: *"Kết nối giữa App và Oracle đang mã hóa **TLS 1.3 (ECDHE — PFS)**, khóa phiên đổi liên tục, thậm chí Imperva không hề cầm Private Key của DB Server — làm sao Agent vẫn đọc được câu lệnh SQL dạng chữ trần (plaintext)? Và tại sao nó không làm chậm DB?"*

Hãy hình dung một **ví von trực quan**:
- **Cổng SPAN/TAP trên Switch** giống như người đứng ngoài đường nhìn vào chiếc xe bọc thép dán kính đen (gói tin TLS) — thấy xe chạy qua nhưng **không thể thấy bên trong chở gì**.
- **Imperva DB Agent** giống như một cảm biến siêu nhỏ đặt **ngay trên mặt bàn bên trong phòng giao dịch**: dù khách gửi lá thư trong phong bì niêm phong kín cỡ nào (TLS 1.3), thì đến lúc nhân viên ngân hàng (tiến trình DBMS) **xé phong bì giải mã ra để đọc lệnh**, lá thư bắt buộc phải tồn tại dưới dạng chữ trần trong bộ nhớ RAM trong tích tắc! Agent đọc bản sao ngay tại đúng khoảnh khắc đó!

Cụ thể, bên trong OS của máy chủ DB, Imperva Agent kết hợp **2 tầng móc kỹ thuật (Hooking Layers)**:
1. **Tầng Móc Thư viện Người dùng & Bộ nhớ (*User-Space Shared Library Hook / Memory Inspection*, ví dụ cơ chế `LD_PRELOAD` / Function Interposition):**
   - Khi App Server gửi câu SQL mã hóa TLS 1.3 tới Oracle/PostgreSQL/MSSQL, tiến trình DBMS phải gọi hàm giải mã trong thư viện mật mã (như `SSL_read()` / `SSL_write()` của OpenSSL, `libnnz` của Oracle, hoặc `Schannel` trên Windows).
   - Hàm giải mã này nhận vào chuỗi byte rác đã mã hóa từ Socket mạng và **trả ra chuỗi SQL bản rõ (plaintext)** vào một vùng đệm bộ nhớ (RAM buffer) của tiến trình DB.
   - Imperva Agent đặt một điểm móc (*inline hook / library interposition*) ngay lối ra của hàm giải mã (và lối vào hàm mã hóa phản hồi) để **chụp lại bản sao chuỗi SQL plaintext + kết quả trả về** mà **hoàn toàn không cần biết Private Key** và **không phá vỡ bất kỳ quy chuẩn bảo mật TLS 1.3 nào**!
2. **Tầng Cảm biến Nhân OS (*Kernel Sensor — KTP / Kernel Module / eBPF*) bắt Kênh Local IPC:**
   - Khi DBA SSH vào máy chủ Linux chạy `sqlplus / as sysdba` (Oracle Bequeath) hoặc `psql` cục bộ, câu lệnh SQL **KHÔNG đi qua card mạng vật lý (`eth0`) và KHÔNG có gói tin TCP/IP nào**! Thay vào đó, tiến trình client nói chuyện trực tiếp với tiến trình DBMS qua kênh **Local IPC** (*Unix Domain Socket*, *Named/Unnamed Pipes*, hoặc *Shared Memory*).
   - Cảm biến tầng nhân (Kernel Sensor) của Agent móc vào các lời gọi hệ thống (*syscalls* như `read`, `write`, `recvmsg`, pipe/socket I/O trong nhân OS) gắn với đúng **PID (Process ID)** của tiến trình DB → tóm gọn 100% lệnh Local DBA kèm đầy đủ danh tính tầng OS (`OS User / UID`, tên chương trình `sqlplus`, đường dẫn thực thi).
3. **Tại sao Agent chỉ tốn `~3%–7% CPU` (Triết lý "Dumb Collector — Smart Gateway")?**
   - Agent **KHÔNG** phân tích cây cú pháp SQL (*AST Parsing*), **KHÔNG** chạy 1,500 chữ ký Regex, **KHÔNG** tra cứu Dynamic Profile và **KHÔNG** ghi file Audit xuống ổ cứng DB Server (*zero local audit Disk I/O*).
   - Công việc duy nhất của Agent nằm gọn trong 3 bước siêu nhẹ: **(1) Chụp nhanh (*Capture*)** bản sao byte vào một **bộ đệm vòng cố định trong RAM (*Ring Buffer*)** → **(2) Gom lô & Nén nhẹ (*Batching & Fast Compression*)** → **(3) Bắn bất đồng bộ (*Async Stream*)** qua kênh TCP mã hóa sang Gateway. Toàn bộ gánh nặng tính toán nặng nhất được đẩy sạch ra khỏi máy chủ Core Banking!

<div style="clear:both;"></div>

#### B. Bên trong Imperva Gateway: Giải phẫu 6 Tầng Xử lý Trong Lõi (6-Stage Core Pipeline)

Ngay khi luồng sự kiện từ hàng chục Agent (hoặc gói tin mạng SPAN/Inline) đổ vào Gateway (`X2530 / X4530 / X6530`), dữ liệu chạy xuyên qua một **dây chuyền xử lý tốc độ cao gồm đúng 6 tầng liên tiếp** trong vài mili-giây:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:9%;">Tầng</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Tên Module Lõi</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:41%;">Cơ chế xử lý kỹ thuật bên trong (Under-the-Hood)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Ví dụ đầu ra của tầng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">Tầng 1</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Packet / Stream Receiver</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tiếp nhận và giải nén luồng sự kiện mã hóa từ các Agent (<code>TCP 443/9443</code>). Nếu chạy SPAN/Inline, tầng này thực hiện <strong>TCP Stream Reassembly</strong> (ghép lại các gói tin bị phân mảnh theo đúng <code>Seq Number</code> thành dòng byte liền mạch).</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Dòng byte thô theo từng phiên (Session ID) kèm IP/Port/OS User.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">Tầng 2</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Protocol Decoder</strong><br>(<code>TNS / TDS / PG / DRDA</code>)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Bóc bỏ lớp vỏ nhị phân đặc thù tầng 7 của từng hãng DBMS: tách biệt gói <code>Login/Handshake</code>, câu lệnh SQL, tham số <code>Bind Variables</code>, số dòng phản hồi (<code>Row Count</code>) và mã lỗi DB (vd <code>ORA-00942</code>, <code>MSSQL 18456</code>).</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>DB=Oracle</code>, <code>User=svc_app</code>, <code>SQL="SELECT..."</code>, <code>Rows=95000</code>, <code>Err=0</code>.</td>
    </tr>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">Tầng 3</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>SQL Parser &amp; Normalizer</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Phân tích từ vựng &amp; cú pháp SQL (Lexer → Token → Cấu trúc), nhận diện chính xác loại lệnh (<code>SELECT/UPDATE/DROP</code>), danh sách bảng/cột tác động, và <strong>chuẩn hóa</strong> thay các hằng số bằng dấu <code>?</code> để tạo <em>Parsed Query</em>.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Op=SELECT</code>, <code>Table=CUSTOMERS</code>, <code>Parsed="SELECT ... WHERE id=?"</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 8px; border-radius:4px; font-weight:700;">Tầng 4</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Profile Matcher</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tra cứu siêu tốc trong bảng băm trên RAM (<code>O(1) Hash Lookup</code>) để đối chiếu bộ 5 yếu tố (<em>Parsed Query, User, Source IP, Client Tool, Time</em>) với <strong>Dynamic Profile</strong> đang nạp sẵn.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Cờ đánh dấu: <code>Profile_Match = FALSE (New Tool: SQL Developer)</code>.</td>
    </tr>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">Tầng 5</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Policy / Rule Engine</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đánh giá các luật <strong>Security Policy</strong> (chữ ký SQLi/CVE từ ADC, tương quan CAV, ngưỡng rút dữ liệu &gt;10K dòng) và luật <strong>Audit Policy</strong> (áp dụng bộ lọc <em>Exclusion</em> loại bỏ ping rác <code>SELECT 1</code>).</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Quyết định: <code>Audit=YES</code>, <code>Alert=CRITICAL</code>, <code>Action=Terminate</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 8px; border-radius:4px; font-weight:700;">Tầng 6</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Audit Aggregator &amp; Alert Dispatcher</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Gom nhóm các câu SQL giống nhau trong cửa sổ thời gian (<em>Aggregation</em>); bắn tức thời <strong>Alert</strong> lên MX (và phát lệnh cắt phiên <code>TCP RST</code> / Agent Kill nếu bật Block); đưa bản ghi Audit vào đường xuất sang MX hoặc DSF Hub.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Alert đẩy về MX trong &lt;1 giây; luồng Audit nén gửi đi theo lô.</td>
    </tr>
  </tbody>
</table>

#### C. Bản chất Hệ thống: Tại sao DSF Hub (Sonar) giúp Gateway tăng Công suất lên `2.4×–2.6×`?

Để hiểu tận gốc bước nhảy từ **`25,000 TPS` → `60,000 TPS`** trên **cùng một phần cứng `X6530`** (`128GB RAM`, `2×4TB RAID 1 HDD`), hãy nhìn vào **3 nút cổ chai vật lý** (CPU, Disk I/O và Indexing) xảy ra ở **Tầng 6**:

- **Ví von trực quan:** Hãy tưởng tượng Gateway là một **nhân viên hải quan soi hộ chiếu** tại cửa khẩu.
  - Ở **mô hình DAM truyền thống**, anh hải quan không chỉ soi hộ chiếu (Tầng 1–5) mà sau mỗi lượt khách lại phải **tự chạy đi photo hộ chiếu, tự viết mục lục tra cứu theo bảng chữ cái, tự cất vào tủ hồ sơ nặng nề sau lưng, rồi thỉnh thoảng lại dừng soi để lục tủ lấy hồ sơ gửi lên sếp (MX)**! Kết quả: hơn một nửa thời gian của anh ta bị mất cho việc *ghi chép và lục tủ*, nên chỉ soi được `25,000` lượt/giây.
  - Ở **mô hình DSF Hub (Sonar)**, đằng sau anh hải quan đặt một **băng chuyền siêu tốc** nối thẳng sang một **Siêu kho lưu trữ tự động chuyên biệt (DSF Hub)**. Anh hải quan chỉ việc tập trung 100% công lực soi hộ chiếu rồi thả tờ phiếu lên băng chuyền! Tốc độ soi lập tức vọt lên **`60,000` lượt/giây** trên chính con người đó!

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:20%;">Tài nguyên vật lý</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:40%;">Mô hình DAM Truyền thống (Gateway tự gánh Audit)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:40%;">Mô hình DSF Hub / Sonar (Offload Streaming)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>1. Ngân sách CPU</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">~<strong>50%–60% CPU</strong> của Gateway bị tiêu tốn cho việc nén sâu tệp Audit, xây dựng chỉ mục (indexing) cục bộ, đóng gói gửi về MX và phục vụ truy vấn tìm kiếm ngược từ MX.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Giải phóng CPU</span>: ~<strong>90%+ CPU</strong> tập trung toàn lực cho Protocol Decoding, SQL Parsing và Security Policy.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>2. Nút cổ chai Disk I/O (<code>2×4TB RAID 1 HDD</code>)</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Ổ cứng cơ học (HDD) trong RAID 1 chỉ chịu được ~<strong>150–250 IOPS ngẫu nhiên</strong>. Vừa ghi log mới, vừa cập nhật Index, vừa đọc lại file cũ gửi MX tạo ra <code>%iowait</code> cao, bóp nghẹt toàn bộ luồng xử lý!</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Gateway <strong>stream thẳng sự kiện</strong> qua card mạng <code>10GbE</code> sang DSF Hub từ RAM — gần như <strong>không chạm đĩa cứng</strong> (ổ RAID 1 chỉ dùng làm bộ đệm dự phòng khi mất mạng sang Hub).</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>3. Lưu trữ, Indexing &amp; Phân tích UEBA</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Index truyền thống trên MX/GW khó mở rộng ngang; muốn tra cứu log năm cũ phải Restore file nén từ NAS; muốn chạy UEBA phải cấp thêm máy chủ DRA riêng.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">DSF Hub dùng <strong>kho dữ liệu phân tán / Columnar JSON (NoSQL)</strong> tối ưu ghi nối tiếp (<em>append-only</em>) tốc độ hàng trăm nghìn sự kiện/giây trên cụm SSD/NVMe, nén cột siêu sâu và chạy UEBA song song mà <strong>không lấy 1% CPU nào của Gateway</strong>!</td>
    </tr>
  </tbody>
</table>

---

## 3. Ánh xạ Trực tiếp vào Hạ tầng Ngân hàng: Ma trận Chọn Mô hình Triển khai

Trong thực tế 1 Ngân hàng, bạn **hiếm khi chỉ dùng 1 kiểu duy nhất** cho mọi hệ thống, mà phải chọn đúng mô hình cho từng nhóm CSDL:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:20%;">Nhóm hệ thống tại Bank</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:22%;">Đặc thù kỹ thuật</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:22%;">Mô hình khuyến nghị</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:36%;">Lý do &amp; Lưu ý triển khai thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Core Banking &amp; Hệ thống Thẻ (Card)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Oracle RAC / IBM DB2 trên AIX/RHEL; bật <strong>TLS 1.2 ECDHE / TLS 1.3</strong>; DBA hay SSH vào xử lý sự cố; cấm downtime mạng.</td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">Agent Global Mode</span><br>+ GW Cluster N+1</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Đọc được 100% TLS 1.3 &amp; Local DBA; không can thiệp dây mạng Core; bắt buộc cấu hình <strong>CPU Threshold &amp; Fail-Safe</strong> bảo vệ DB.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Data Warehouse (DWH) / MIS Batch cực nặng</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Tải CPU DB thường chạm <code>85%–95%</code> khi chạy báo cáo cuối ngày; lưu lượng App nội bộ chưa bật TLS 1.3 (hoặc tách VLAN riêng).</td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">SPAN/TAP</span> +<br><span style="background:#2e1065; color:#c4b5fd; padding:2px 8px; border-radius:4px; font-weight:700;">Agent Local Mode</span></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Giảm tải CPU tối đa cho máy chủ DWH vì 95% traffic mạng đã do Gateway bắt qua SPAN; Agent Local chỉ tốn &lt;1% CPU để bắt DBA cục bộ.</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>DB Legacy / Appliance đóng (không cài được Agent)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">OS quá cũ (EOL) không có trong Agent Compatibility Matrix, hoặc yêu cầu <strong>chặn SQLi tức thời</strong> trước khi gói tin chạm DB.</td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">Inline Bridge (L2)</span><br>+ Hardware Fail-Open</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Bắt buộc mua card <strong>Bypass NIC</strong> (Hardware Fail-Open), xác nhận không bị <strong>Asymmetric Routing</strong>, và biết trước là không bắt được Local DBA.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Ngân hàng số trên Cloud (Open Banking / Data Lake)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">AWS RDS/Aurora/Redshift, Azure SQL/Synapse, GCP BigQuery, Snowflake, MongoDB Atlas (PaaS/DBaaS — không có quyền SSH vào OS).</td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#065f46; color:#a7f3d0; padding:2px 8px; border-radius:4px; font-weight:700;">Agentless Gateway</span><br>+ DSF Hub (Sonar)</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Thu log chuẩn qua CloudWatch / EventHub / PubSub / Native Audit API; không ảnh hưởng hiệu năng DBaaS; quản trị chung với On-Prem.</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Hệ thống Chấm công / Ứng dụng Web công khai</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Dùng Connection Pooling (mọi User Web đi qua 1 tài khoản <code>web_pool_usr</code> xuống DB); cần chống cả Web SQLi lẫn rò rỉ DB.</td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">Agent Global</span> +<br><strong>UUT / WAF+DBF</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Kích hoạt <strong>Universal User Tracking (UUT)</strong> hoặc kết hợp Imperva WAF để truy vết đúng End-User trên Web nào đã bắn câu SQL đó.</td>
    </tr>
  </tbody>
</table>

---

## 4. Bộ Công cụ & Mẫu Kiểm tra Kiến trúc Thực chiến (Hands-on)

Khi bạn tiếp quản một hệ thống Imperva DAM đang chạy (hoặc kiểm thử sau khi cài đặt HLD/LLD), dưới đây là các kiểm tra thực tế trên CLI của **MX**, **Gateway**, và **DB Server** để xác minh kiến trúc đang hoạt động đúng thiết kế:

```bash
# =========================================================================
# 1. KIỂM TRA TRẠNG THÁI DỊCH VỤ TRÊN MX MANAGEMENT SERVER (M180 / VM)
# =========================================================================
# Kiểm tra toàn bộ dịch vụ SecureSphere (MX server, PostgreSQL/Oracle nội bộ, Tomcat)
impctl server status

# Kiểm tra trạng thái High Availability (nếu chạy cặp MX Active–Standby)
impctl server ha status

# Kiểm tra phiên bản v14.19 & bản cập nhật ADC đang nạp
impctl platform show
impctl server show

# =========================================================================
# 2. KIỂM TRA TRẠNG THÁI TRÊN IMPERVA GATEWAY (X2530 / X4530 / X6530)
# =========================================================================
# Xem trạng thái dịch vụ Gateway, kết nối lên MX và các tiến trình phân tích SQL
impctl gateway status

# Xem danh sách các cổng mạng & chế độ (Management, Sniffing/SPAN hay Inline Bridge)
impctl network interface list

# Xem kết nối thực tế từ các DB Agent đang đổ về Gateway
ss -tnp | grep -E ":(443|9443|8083)"

# =========================================================================
# 3. KIỂM TRA TRẠNG THÁI IMPERVA AGENT TRÊN MÁY CHỦ DB (LINUX)
# =========================================================================
# Xem Agent đang chạy ở chế độ nào, kết nối Primary/Secondary GW nào, có đang Bypass không
/opt/imperva/ragent/bin/racli status

# Xem cấu hình kết nối Gateway và ngưỡng CPU/RAM bảo vệ DB
/opt/imperva/ragent/bin/racli show
```

### Cách đọc nhanh trạng thái "Khỏe mạnh" (*Healthy Architecture Check*)
- **Trên MX:** `impctl server status` báo `Running`; giao diện `https://<MX-VIP>:8083` hiển thị toàn bộ Gateway xanh (`Running / Connected`) và các Agent xanh (`Running`), không có cảnh báo `License Exceeded` hay `Disk Full`.
- **Trên Gateway:** `impctl gateway status` báo kết nối `MX: Connected`, lưu lượng `TPS` tăng đều khi có giao dịch DB, dung lượng phân vùng `/var/imperva` (spool buffer) còn trống `> 30%`.
- **Trên Agent:** `racli status` báo `Agent Status: Running`, `Gateway Connection: Connected (Primary)`, `Bypass Mode: Inactive (Normal)`.

---

## 5. 5 "Cạm bẫy" Kiến trúc Thực tế & Troubleshooting (Real-World Pitfalls)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:25%;">Triệu chứng (Symptom)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:35%;">Nguyên nhân gốc rễ (Root Cause)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:35%;">Cách kiểm tra &amp; Khắc phục</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thiết kế dùng <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">SPAN + Agent Local</span> cho Core Banking nhưng sau khi go-live chỉ thấy log DBA, mất sạch 95% truy vấn từ App.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kết nối App → DB bật <strong>TLS 1.3 / ECDHE (PFS)</strong> nên Gateway cắm SPAN không thể giải mã gói tin mạng; trong khi Agent ở Local Mode chỉ bắt DBA cục bộ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Dùng <code>tcpdump</code> / <code>openssl s_client</code> xác nhận TLS trên cổng DB → chuyển Agent sang <strong>Global Mode</strong> (tăng sizing Gateway tương ứng nếu cần).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Sizing theo số <code>60,000 TPS</code> của <code>X6530</code> nhưng thực tế triển khai đến <code>26,000 TPS</code> Gateway đã báo quá tải CPU &amp; rớt gói Audit.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đọc nhầm dòng Datasheet! Khách hàng chỉ mua <strong>DAM thuần (MX + GW)</strong> không có <strong>DSF Hub</strong>, nên trần công suất thực tế của <code>X6530</code> chỉ là <strong><code>25,000 TPS</code></strong> chứ không phải <code>60,000 TPS</code>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra lại BOM xem có DSF Hub không; bổ sung DSF Hub để offload Audit hoặc mua bổ sung thêm node Gateway vào Cluster.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đẩy toàn bộ Audit Log từ MX thẳng vào SIEM khiến SIEM ngốn sạch EPS License và đội SOC phớt lờ toàn bộ cảnh báo DB.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mắc "Hội chứng Nhiễu" (Slide 9 MTech): đẩy <strong>Raw Audit Events</strong> (hàng triệu câu <code>SELECT</code> vô hại) sang SIEM thay vì chỉ đẩy <strong>Security Alerts &amp; DRA Incidents</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Giữ Raw Audit Log trên NAS/SAN hoặc DSF Hub Data Lake; chỉ cấu hình đẩy <strong>Alerts đã tinh chỉnh</strong> và sự cố từ <strong>DRA / DSF UEBA</strong> sang SIEM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cả 100,000 giao dịch Core Banking trên MX đều chỉ ghi nhận 1 tên user duy nhất là <code>app_pool_user</code>, kiểm toán viên đánh rớt vì không biết nhân viên nào truy vấn.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Ứng dụng dùng <strong>Connection Pooling</strong> mà chưa cấu hình <strong>Universal User Tracking (UUT)</strong> hoặc chưa truyền <code>CLIENT_IDENTIFIER</code> xuống DB.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bật tính năng <strong>UUT</strong> trên Imperva (kết hợp WAF hoặc phối hợp đội App ghi nhận danh tính End-User vào DB session context).</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Ngân hàng lên AWS RDS PostgreSQL, kỹ sư cố tải file cài <code>Imperva Agent</code> rồi loay hoay vì không SSH được vào máy chủ RDS.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">AWS RDS là dịch vụ <strong>DBaaS (PaaS)</strong> quản lý bởi AWS — khách hàng không có quyền truy cập hệ điều hành để cài Agent.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bật Native Audit (<code>pgaudit</code>) trên AWS RDS đẩy ra <strong>CloudWatch</strong> và triển khai <strong>Imperva Agentless Gateway + DSF Hub</strong> thu log tự động.</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Tra cứu Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ / Thành phần</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Vai trò cốt lõi cần nhớ ngay</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>MX (Management Server)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bộ não quản trị (<code>M180</code> / VM), Web UI <code>HTTPS 8083</code>, quản lý Policy, VA, URM, Report, Archive; không nằm trên luồng SQL.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SOM (Security Ops Manager)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tầng quản trị siêu tập trung đứng trên nhiều máy chủ MX (dùng cho tập đoàn đa DC / đa chi nhánh).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Gateway / Collector</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bộ máy phân tích SQL Tầng 7 (<code>X2530/X4530/X6530</code>), áp Security Policy &amp; chạy Cluster <code>N+1</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Agent Global vs Local Mode</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Global:</strong> bắt cả mạng (kể cả TLS 1.3) + Local DBA. <strong>Local:</strong> chỉ bắt Local DBA (phải đi kèm SPAN bắt mạng).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DRA (Data Risk Analytics)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Máy chủ Machine Learning (UEBA) tại giao điểm <code>USER × DATA</code>, bắt 8 bất thường và chuyển SQL sang ngôn ngữ SOC.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DSF Hub (Sonar)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Nền tảng hợp nhất On-Prem + Multi-Cloud + File; Data Lake tra cứu nhiều năm; nâng công suất GW lên <code>2.4×–2.6×</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Agentless Gateway</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cổng thu log gốc từ DBaaS (AWS CloudWatch, Azure EventHub, GCP PubSub, Snowflake) không cần cài Agent.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>ADC (App Defense Center)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kho cập nhật chữ ký tấn công SQL, Virtual Patching CVE, >1,500 bài quét VA (CIS/STIG) và mẫu tuân thủ.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>UUT &amp; CAV</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>UUT:</strong> truy vết End-User xuyên qua Connection Pool. <strong>CAV:</strong> tương quan nhiều lớp vi phạm để triệt tiêu cảnh báo giả.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SoD (Separation of Duties)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Phân tách trách nhiệm: đội InfoSec/Audit vận hành Imperva độc lập, DBA không thể tự xóa log giám sát của mình.</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Cơ bản → Chuyên sâu)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>EPS</strong> <em>(Events Per Second)</em>: Số sự kiện log/giây — đơn vị tính phí bản quyền rất đắt trên các hệ thống SIEM.</li>
    <li><strong>SIEM / SOC</strong> <em>(Security Info &amp; Event Mgmt / Security Operations Center)</em>: Hệ thống quản trị cảnh báo tập trung và trung tâm trực an ninh 24×7.</li>
    <li><strong>HA</strong> <em>(High Availability)</em>: Khả năng dự phòng tự chuyển đổi (Failover) khi thiết bị gặp sự cố.</li>
    <li><strong>RAC</strong> <em>(Real Application Clusters)</em>: Kiến trúc cụm Active–Active nhiều Node của Oracle Database.</li>
    <li><strong>AWS RDS</strong> <em>(Amazon Relational Database Service)</em>: Dịch vụ CSDL đám mây quản trị sẵn (DBaaS/PaaS) của Amazon.</li>
    <li><strong>EOL</strong> <em>(End of Life)</em>: Hệ điều hành/phần mềm đã kết thúc vòng đời hỗ trợ, không còn tương thích cài Agent mới.</li>
    <li><strong>NIC</strong> <em>(Network Interface Card)</em>: Card mạng vật lý (cần loại Bypass NIC Fail-Open cho mô hình Inline Bridge).</li>
  </ul>
</div>

1. **[Cơ bản — Tách tầng Control Plane vs Data Plane]:** Trong giờ giao dịch cao điểm của Ngân hàng, máy chủ quản trị **MX (`M180`)** bất ngờ bị treo nguồn và sập hoàn toàn (giả sử chưa kịp failover). Hỏi: (a) Giao dịch của khách hàng vào Core Banking có bị gián đoạn không? (b) Các **Gateway** và **DB Agent** có ngừng giám sát ngay lập tức không? Giải thích cơ chế!
2. **[Cơ bản — Agent Global vs Local Mode]:** Sự khác nhau bản chất giữa **Agent Global Mode** và **Agent Local Mode** là gì? Tại sao khi dùng **Agent Local Mode** bạn *bắt buộc* phải kết hợp thêm thiết bị/cấu hình mạng gì nữa?
3. **[Trung cấp — Giải mã hệ số 2.4×–2.6× của DSF Hub]:** Trưởng ban Mua sắm của Ngân hàng thắc mắc: *"Cùng là cục phần cứng `X4530` (128GB RAM, 2×4TB RAID 1), sao bên em báo giá chạy DAM thuần chỉ gánh được `12,500 TPS`, còn mua thêm **DSF Hub** lại gánh được `30,000 TPS`? Có phải hãng khóa phần mềm để bán thêm không?"* — Bạn giải thích cơ chế kỹ thuật ra sao để thuyết phục khách hàng?
4. **[Nâng cao — Vai trò DRA & Chống quá tải SIEM]:** Đội SOC của Ngân hàng yêu cầu bạn cấu hình đẩy **100% câu lệnh SQL (Raw Audit Log)** từ Imperva sang QRadar SIEM để "giám sát cho yên tâm". Hãy phân tích **2 rủi ro lớn** của yêu cầu này và đề xuất kiến trúc tích hợp chuẩn với **DRA / DSF Hub + NAS + SIEM**.
5. **[Nâng cao — Thiết kế Hybrid Multi-Cloud]:** Một Ngân hàng số có 3 nhóm tài sản:
   - Nhóm A: Cụm **Oracle 19c RAC** Core Banking On-Premises (bật TLS 1.3).
   - Nhóm B: **12 DB AWS RDS PostgreSQL** & **1 kho dữ liệu Snowflake** trên Cloud.
   - Nhóm C: **1 máy chủ Sybase cũ** (hệ điều hành đã EOL không hỗ trợ Agent, chạy trên mạng nội bộ không mã hóa TLS, yêu cầu chặn SQLi tức thời).
   Hãy chỉ định **mô hình triển khai Imperva chính xác** cho từng nhóm A, B, C và thành phần quản trị trung tâm phù hợp nhất!

<div style="clear:both;"></div>

### B. Bài tập Mini Thực hành (Vẽ Luồng Dữ liệu Sự cố)
Một lập trình viên cũ bị nghỉ việc nhưng tài khoản DB `dev_legacy` chưa bị thu hồi. Lúc `02:15 sáng`, người này từ IP lạ dùng `SSMS` đăng nhập vào **MS SQL Server** nội bộ (đang cài Agent Global Mode) và chạy `SELECT * FROM dbo.credit_cards` kéo ra `120,000` bản ghi.
👉 Hãy liệt kê theo đúng **4 bước tuần tự** cách sự kiện này đi qua `Agent → Gateway → MX / DRA → SIEM`, chỉ rõ tại mỗi bước thành phần đó **làm nhiệm vụ gì** và gắn nhãn những **bất thường nào của DRA** sẽ bị kích hoạt!

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 6 (Site Survey, Sizing & BOM)

- [ ] Giải thích rõ vai trò của từng thành phần: `MX`, `SOM`, `Gateway`, `Agent (Global/Local)`, `DRA`, `DSF Hub`, `Agentless Gateway`, và `ADC`.
- [ ] Nắm chắc vì sao `MX` sập không làm chết giao dịch DB và không làm mất ngay Audit (nhờ spool buffer trên Gateway).
- [ ] Giải thích rành mạch bản chất kỹ thuật vì sao ghép với **DSF Hub** giúp tăng công suất TPS của `X2530/X4530/X6530` lên **`2.4×–2.6×`**.
- [ ] Thuộc thông số TPS chuẩn vs TPS DSF Hub, số Agent và số VA Scan đi kèm của cả 3 dòng `X2530`, `X4530`, `X6530`.
- [ ] Chọn đúng mô hình triển khai (`Agent Global`, `SPAN + Agent Local`, `Inline Bridge + Fail-Open`, `Agentless GW`) cho từng loại CSDL trong dự án Ngân hàng.
- [ ] Hiểu rõ sự khác biệt giữa đẩy **Raw Audit Log** (lưu NAS/DSF Hub) và đẩy **Security Alerts / DRA Incidents** (sang SIEM).

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

> **Hướng dẫn tự học:** Hãy tự trả lời trọn vẹn 5 câu hỏi và bài tập vẽ luồng dữ liệu ở Mục 7 trước khi mở từng mục đáp án bên dưới. Mọi thông số TPS, Agent, VA và kiến trúc đều đối chiếu chuẩn theo **Datasheet Imperva Hardware DSF Appliances 2024** và tài liệu **MTech Aug 2023**.

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — Tách tầng Control Plane vs Data Plane khi MX sập)</strong></summary>

### Đáp án chốt
- **(a) Giao dịch Core Banking của khách hàng: KHÔNG bị gián đoạn 1 mili-giây nào!**
- **(b) Các Gateway và DB Agent: KHÔNG ngừng giám sát ngay lập tức!** Hệ thống vẫn tiếp tục thu thập, phân tích, áp Security Policy và lưu đệm log cục bộ bình thường.

### Giải thích bản chất kỹ thuật
Kiến trúc Imperva tách bạch hoàn toàn **Control Plane (Tầng quản trị — MX)** khỏi **Data Plane (Tầng xử lý dữ liệu — Agent & Gateway)**:
1. **MX không nằm trên đường đi của lưu lượng SQL sản xuất:** Mọi truy vấn từ App Core Banking đi thẳng tới Oracle/MSSQL Server (Agent hoạt động độc lập, không phụ thuộc MX). Vì thế MX mất điện hay treo cứng hoàn toàn không chạm tới đường giao dịch tiền tệ của Ngân hàng.
2. **Cơ chế tự chủ & Spool Buffer của Gateway:**
   - Toàn bộ cấu hình **Audit Policy**, **Security Policy**, **Dynamic Profile** và **Virtual Patching** đã được MX đẩy xuống và lưu cục bộ trong bộ nhớ/ổ đĩa của mỗi **Gateway** (`X2530/X4530/X6530`).
   - Khi mất liên lạc với MX, **Agent** vẫn gửi SQL về Gateway bình thường; **Gateway** vẫn bóc tách giao thức Tầng 7, vẫn thực thi chặn vi phạm (Block/Terminate) theo chính sách sẵn có.
   - Toàn bộ bản ghi Audit và Alert phát sinh trong thời gian MX sập sẽ được **ghi đệm cục bộ (*local spool/buffer*)** vào ổ cứng **`2 × 4TB RAID 1`** trên Gateway (phân vùng `/var/imperva`). Ngay khi MX sống lại (hoặc Failover sang MX Standby), Gateway tự động đẩy đồng bộ ngược toàn bộ dữ liệu đệm lên MX — **không mất bằng chứng kiểm toán**.
3. **Những gì bị ảnh hưởng tạm thời khi MX sập?** Chỉ các tác vụ Control Plane: không vào được Web UI `HTTPS 8083`, không sửa/đẩy Policy mới, không xuất báo cáo hoặc chạy chiến dịch VA Scan / URM / Discovery mới cho đến khi MX hoạt động trở lại.

### Bẫy hay nhầm
- **Lầm tưởng MX giống Firewall lõi:** Nghĩ MX chết sẽ làm đứt kết nối Core Banking → gây tâm lý lo ngại sai cho đội DBA khi họp HLD.
- **Chủ quan để MX chết kéo dài nhiều ngày:** Tuy Gateway có ổ cứng đệm `2 × 4TB RAID 1`, nhưng nếu để phân vùng `/var/imperva` đầy 100% mà không khôi phục MX thì dữ liệu Audit mới bắt đầu bị ghi đè hoặc rớt (*drop*)! Do đó Ngân hàng luôn khuyến nghị triển khai **MX HA Active–Standby (`2 × M180`)**.

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — Agent Global Mode vs Local Mode)</strong></summary>

### Đáp án chốt
- **Agent Global Mode:** Thu thập **100% toàn bộ lưu lượng vào DB** = **Kết nối mạng TCP/TLS** (từ App, BI, Developer — đọc bản rõ kể cả **TLS 1.2 ECDHE / TLS 1.3** và Oracle NNE) **+ Kết nối cục bộ (Local IPC / Bequeath / Unix Socket / Shared Memory)** của DBA trên OS.
- **Agent Local Mode:** **CHỈ** thu thập các kết nối cục bộ của DBA đăng nhập trực tiếp trên OS máy chủ DB, **bỏ qua toàn bộ** lưu lượng mạng TCP từ bên ngoài.
- **Thành phần BẮT BUỘC phải đi kèm Agent Local Mode:** Phải triển khai thêm **Imperva Gateway cắm cổng mạng SPAN (Port Mirroring) hoặc Network TAP** (hoặc Inline Bridge) trên Switch để thu toàn bộ lưu lượng mạng TCP từ App Server/Client!

### Giải thích bản chất kỹ thuật

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Tiêu chí so sánh</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:39%;">Agent Global Mode (Mặc định #1 ở Bank)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:39%;">Agent Local Mode (+ SPAN / TAP bắt buộc)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Phạm vi bắt của Agent</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Mạng TCP/TLS + Local IPC</strong> (100% luồng vào DB).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chỉ Local IPC / Bequeath / Console</strong>; luồng mạng giao cho Gateway SPAN gánh.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>CPU Overhead trên DB</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Trung bình <strong><code>~3% – 7% CPU</code></strong> (tùy TPS).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cực thấp (<strong><code>&lt; 1% CPU</code></strong>) vì bỏ qua 95% traffic App.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Xử lý TLS 1.3 / ECDHE (PFS)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Bắt bản rõ 100%</span> (hook ngay sau tầng giải mã thư viện TLS của DBMS).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">KHÔNG giải mã được</span> ở cổng SPAN (PFS sinh khóa phiên động không giải bằng Private Key tĩnh được).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Khi nào dùng tại Bank?</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Core Banking, Thẻ, Internet Banking (có TLS 1.3, cấm chỉnh dây mạng, đòi độ phủ 100%).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Data Warehouse (DWH) / MIS Batch CPU luôn 85%–95% và mạng nội bộ <strong>chưa bật TLS 1.3 (PFS)</strong>.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Triển khai SPAN + Agent Local Mode mà không `tcpdump` kiểm tra TLS trước:** Nếu đường App → DB đã bật **TLS 1.3** hoặc **TLS 1.2 ECDHE (PFS)** (hoặc Oracle NNE), Gateway cắm SPAN sẽ chỉ thấy gói tin mã hóa vô nghĩa → sau khi go-live mất sạch ~95% lưu lượng App, chỉ thu được mỗi vài lệnh DBA cục bộ (xem Bẫy #1 ở Mục 5)!

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — Giải mã hệ số tăng 2.4×–2.6× khi ghép DSF Hub)</strong></summary>

### Đáp án chốt
- **KHÔNG phải hãng khóa phần mềm để ép khách hàng mua thêm!**
- Bước nhảy công suất của cùng phần cứng **`X4530`** (`128GB DDR4`, `2×4TB RAID 1`) từ **`12,500 TPS`** lên **`30,000 TPS`** (tăng đúng **`2.40×`**) đến từ **cơ chế giải phóng tải xử lý & lưu trữ Audit (*Audit Offload Architecture*)** sang nền tảng **DSF Hub (Sonar)**.

### Giải thích bản chất kỹ thuật (để thuyết phục Ban Mua sắm & CIO)

![Cơ chế tăng 2.4x TPS khi ghép DSF Hub và luồng Hybrid Multi-Cloud hợp nhất](./assets/bai05-ans-dam-vs-dsf-multicloud-flow.svg)

1. **Khi chạy DAM thuần (không có DSF Hub — trần `12,500 TPS`):** Con `X4530` phải đồng thời ôm **2 nhóm việc nặng** trên cùng CPU và ổ đĩa `2×4TB RAID 1`:
   - *Việc 1 (Data Plane Security):* Bóc tách giao thức SQL Tầng 7 (`TNS`, `TDS`, `DRDA`...) + đối chiếu Security Policy & Dynamic Profile thời gian thực.
   - *Việc 2 (Audit Processing & Storage):* Gom nhóm (*aggregation*), đánh chỉ mục (*indexing*), lưu trữ tệp Audit cục bộ và phục vụ các lệnh truy vấn tìm kiếm ngược từ MX khi xuất báo cáo. **Chính việc xử lý & ghi/đọc Audit làm nghẽn cổ chai CPU và Disk I/O**, kéo trần TPS xuống còn `12,500 TPS`.
2. **Khi ghép với DSF Hub / Sonar (trần `30,000 TPS`):**
   - Toàn bộ gánh nặng về **lưu trữ, đánh chỉ mục, phân tích hành vi và tìm kiếm Audit nhiều năm** được **Offload hoàn toàn** sang **DSF Hub (Sonar Data Lake)** (hệ thống NoSQL tối ưu hóa cho ghi luồng siêu tốc).
   - Con `X4530` lúc này được giải phóng Disk I/O và CPU, chỉ làm đúng 1 việc duy nhất là **bóc tách SQL + áp Real-time Security Policy** rồi đẩy luồng dữ liệu thô nhẹ (*streaming*) sang DSF Hub → thông lượng thực tế tăng vọt gấp **`2.40×–2.61×`** trên chính cùng phần cứng đó!

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:18%;">Model (Datasheet 2024)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:20%;">DAM Thuần</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:20%;">DAM + DSF Hub</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:14%;">Hệ số tăng</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:28%;">Agents / VA đi kèm</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>X2530</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">6,900 TPS</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>18,000 TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>2.61×</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">25 Agents / 100 VA</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>X4530</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">12,500 TPS</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">30,000 TPS</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>2.40×</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">50 Agents / 200 VA</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>X6530</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">25,000 TPS</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>60,000 TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>2.40×</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">100 Agents / 400 VA</td>
    </tr>
  </tbody>
</table>

- **Giá trị kinh tế cho Ban Mua sắm:** Ở các Ngân hàng tải cao (`40,000–90,000 TPS`), ghép DSF Hub giúp **giảm tới 50% số lượng máy vật lý Gateway**, tiết kiệm lớn chi phí phần cứng, không gian tủ Rack, điện/làm mát và phí bảo trì Support hàng năm — đồng thời có thêm Data Lake lưu nhiều năm và năng lực giám sát Cloud!

### Bẫy hay nhầm
- **Đọc nhầm cột công suất khi lập BOM:** Lấy số `30,000 TPS` (hoặc `60,000 TPS`) để tính sizing cho khách hàng chỉ mua **DAM thuần không có DSF Hub** → khi chạy thực tế vượt `12,500 TPS` (hoặc `25,000 TPS`) Gateway lập tức báo quá tải CPU và drop Audit!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — Chống quá tải SIEM & Kiến trúc chuẩn với DRA / DSF Hub)</strong></summary>

### Đáp án chốt
Tuyệt đối **không đẩy 100% Raw Audit Log (mọi câu lệnh SQL) sang QRadar SIEM** vì sẽ gây ngay **2 rủi ro lớn**:
1. **Vỡ trần bản quyền EPS & Quá tải hạ tầng SIEM:** Một Ngân hàng phát sinh hàng chục đến hàng trăm triệu câu SQL/ngày (tương đương hàng nghìn đến hàng chục nghìn **EPS**). QRadar/Splunk tính giá license cực đắt theo EPS/GB-ngày — đổ 100% SQL thô (mà &gt;95% là lệnh nghiệp vụ sạch) sẽ ngốn cạn License EPS, làm rớt log của các hệ thống trọng yếu khác (Firewall, AD, EDR) và quá tải bộ phân tích của SIEM.
2. **Hội chứng Nhiễu (*Alert Fatigue*):** Nhân sự SOC trực 24×7 không phải DBA; khi màn hình SIEM ngập tràn hàng triệu dòng SQL thô không có ngữ cảnh, cảnh báo tấn công thật sự bị chìm nghỉm và đội SOC dần phớt lờ toàn bộ cảnh báo từ hệ thống DB.

### Kiến trúc tích hợp chuẩn (Tách bạch Lưu trữ Kiểm toán vs Phát hiện Sự cố SOC)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Loại dữ liệu</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Nơi lưu trữ / Xử lý chuẩn</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:48%;">Vai trò &amp; Giá trị vận hành</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. Raw Audit Log (100% sự kiện kiểm toán)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>NAS/SAN (NFS/SMB)</strong> (với DAM thuần) hoặc <strong>DSF Hub / Sonar Data Lake</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chi phí lưu trữ cực rẻ, giữ nguyên vẹn 1–5 năm phục vụ <strong>Kiểm toán (NHNN, PCI-DSS)</strong> và điều tra truy vết sâu (Forensics) mà không tốn 1 EPS nào của SIEM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. Phân tích Hành vi (UEBA / ML)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DRA</strong> (nhận log từ GW) hoặc <strong>UEBA tích hợp trong DSF Hub</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Phân tích giao điểm <code>USER × DATA</code>, nén hàng triệu câu SQL thành vài <strong>Incidents</strong> chấm điểm rủi ro (<code>Critical/High</code>) kèm dịch <strong>SQL-to-SOC Translation</strong> dễ hiểu.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>3. Cảnh báo &amp; Sự cố ưu tiên cao</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đẩy sang <strong>QRadar SIEM</strong> qua <strong>Syslog TLS (<code>TCP 6514</code>)</strong> định dạng LEEF/CEF.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">CHỈ đẩy Security Alerts đã tinh chỉnh từ MX + DRA Incidents!</span> Tốn cực ít EPS, độ chính xác cao, SOC xử lý ngay trong vài phút.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Lo lắng rằng "không đẩy Raw SQL sang SIEM thì kiểm toán hỏi sẽ không có bằng chứng":** Sai! Toàn bộ Raw Audit vẫn được lưu đầy đủ, bảo toàn tính chống chỉnh sửa (SoD) trên **NAS Read-Only / DSF Hub Data Lake**. Khi SIEM báo có Incident, SOC chỉ cần drill-down về MX/DSF Hub để xem toàn bộ lịch sử SQL liên quan.

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Nâng cao — Thiết kế Kiến trúc Hybrid Multi-Cloud cho 3 Nhóm Tài sản)</strong></summary>

### Đáp án chốt
Áp dụng kiến trúc **Hybrid Multi-Cloud quản trị hợp nhất bằng Imperva DSF Hub (Sonar)** (phối hợp cùng cụm **MX HA** quản trị tầng On-Premises), chọn đúng mô hình thu thập tối ưu cho từng nhóm tài sản:

![Cơ chế tăng 2.4x TPS khi ghép DSF Hub và luồng Hybrid Multi-Cloud hợp nhất](./assets/bai05-ans-dam-vs-dsf-multicloud-flow.svg)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Nhóm tài sản</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Mô hình Imperva chỉ định</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:50%;">Lý do kỹ thuật &amp; Lưu ý triển khai bắt buộc</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Nhóm A:</strong><br/>Oracle 19c RAC Core Banking On-Prem (TLS 1.3)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Agent Global Mode</span><br/>+ Gateway Cluster <code>N+1</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bắt bản rõ 100% <strong>TLS 1.3 (PFS)</strong> lẫn kết nối <strong>Oracle Bequeath</strong> cục bộ của DBA mà không can thiệp dây mạng Core. Phải cài Agent trên <strong>100% các Node RAC</strong> (và Node DR) + bật CPU Threshold/Fail-Safe.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Nhóm B:</strong><br/>12 DB AWS RDS PostgreSQL &amp; Snowflake</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#065f46; color:#a7f3d0; padding:2px 6px; border-radius:4px; font-weight:700;">Agentless Gateway</span><br/>+ DSF Hub (Sonar)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">AWS RDS và Snowflake là <strong>DBaaS/SaaS</strong>, không có quyền truy cập OS để cài Agent. Bật Native Audit (<code>pgaudit</code> → <strong>AWS CloudWatch</strong>; Snowflake Audit API) để Agentless GW kéo log qua <code>HTTPS 443</code> đổ về DSF Hub.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Nhóm C:</strong><br/>Sybase cũ (OS EOL, không TLS, cần chặn SQLi tức thời)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Inline Bridge (Layer 2)</span><br/>+ <strong>Hardware Fail-Open (Bypass NIC)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">OS đã EOL không cài được Agent; đường truyền không mã hóa TLS nên Gateway parse được trọn vẹn gói tin và <strong>chặn SQLi ngay trước khi chạm DB</strong>. Bắt buộc gắn <strong>Bypass NIC</strong> (tự thông mạch nếu GW mất điện) và kiểm tra không bị Asymmetric Routing.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Quản trị trung tâm</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva DSF Hub (Sonar)</strong> + <strong>MX HA (<code>M180</code>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>MX</strong> quản trị Agent/Gateway/Blocking Policy cho On-Prem (Nhóm A &amp; C); <strong>DSF Hub</strong> hợp nhất toàn bộ Audit On-Prem + Multi-Cloud (Nhóm B), chạy UEBA chung, nâng TPS Gateway lên <code>2.4×–2.6×</code> và tích hợp 2 chiều SIEM/SOAR/CMDB.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Cố cài Imperva Agent lên AWS RDS:** Bất khả thi vì AWS quản trị lớp OS; phải chuyển sang **Agentless Gateway**.
- **Đặt Inline Bridge cho Sybase nhưng quên Bypass NIC & quên giới hạn Local DBA:** Thiếu Bypass NIC sẽ biến Gateway thành *Single Point of Failure* làm chết mạng Sybase khi mất điện; đồng thời phải ghi rõ trong HLD rằng Inline Bridge **không bắt được Local DBA** đăng nhập tại Console OS máy chủ Sybase (cần kiểm soát bù bằng PAM/OS Audit).

</details>

<details>
<summary><strong>Xem đáp án Phần B — Bài tập Mini Thực hành (Luồng 4 bước xử lý sự cố <code>dev_legacy</code> lúc 02:15 sáng)</strong></summary>

### Đáp án chốt: Hành trình 4 bước `Agent → Gateway → MX / DRA → SIEM`

![Hành trình 4 bước xử lý sự cố đánh cắp dữ liệu thẻ dev_legacy lúc 02:15 AM](./assets/bai05-ans-mini-4step-incident-trace.svg)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 8px; border:1px solid #334155; text-align:center; width:8%;">Bước</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:20%;">Thành phần</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:44%;">Nhiệm vụ xử lý kỹ thuật chi tiết</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Luồng / Đầu ra bước tiếp theo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva DB Agent</strong><br/><em>(Global Mode trên MS SQL)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hook tầng OS/mạng, đọc bản rõ câu SQL <code>SELECT * FROM dbo.credit_cards</code> (kể cả khi SSMS mã hóa TLS) kèm đủ metadata: <code>DB User = dev_legacy</code>, <code>Source IP = IP lạ</code>, <code>Tool = SSMS</code>, <code>Time = 02:15 AM</code>, <code>Rows = 120,000</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đóng gói nén nhẹ, gửi qua kênh mã hóa <code>TCP 443 / 9443</code> về <strong>Primary Gateway</strong> (~0.5 ms).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva Gateway</strong><br/><em>(<code>X2530/4530/6530</code>)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bóc tách giao thức MS SQL <strong><code>TDS</code> (Tầng 7)</strong>. So khớp <strong>Audit Policy</strong> (bảng nhạy cảm <code>dbo.credit_cards</code>) và <strong>Security Policy</strong> (kéo vượt ngưỡng dòng từ SSMS, ngoài giờ hành chính, IP lạ). Nếu Policy bật <strong>Block/Terminate</strong> → lập tức gửi lệnh qua Agent hoặc bắn <code>TCP RST</code> <strong>cắt đứt phiên ngay</strong>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bắn <strong>Real-time Alert</strong> lên <strong>MX</strong> (<code>TCP 8083</code>) và đẩy luồng <strong>Audit Event</strong> sang <strong>DRA</strong> (<code>TCP 8443/443</code>) hoặc DSF Hub.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>MX (<code>M180</code>) &amp; DRA</strong><br/><em>(Hoặc DSF Hub)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>• Trên MX:</strong> Ghi nhận Alert lên Dashboard, lưu Audit phục vụ báo cáo PCI-DSS/Archive NAS.<br/><strong>• Trên DRA (ML tại giao điểm <code>USER × DATA</code>):</strong> So sánh đường cơ sở 6 chiều (<em>Who, How, What, Peers, How much, When</em>), kết hợp ngữ cảnh AD/URM → gom thành <strong>1 Incident mức <code>Critical</code></strong> kèm mô tả <strong>SQL-to-SOC Translation</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kích hoạt đồng loạt các bất thường DRA (xem danh sách bên dưới) và đẩy sự cố sang SIEM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>SIEM (Splunk/QRadar) &amp; Đội SOC</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nhận <strong>Security Alert (MX) + Critical Incident (DRA)</strong> qua <strong>Syslog TLS (<code>TCP 6514</code>)</strong> chuẩn CEF/LEEF (không lẫn rác Raw SQL). Đội SOC 24×7 nhìn rõ ngay kẻ trộm, mở ticket ITSM (ServiceNow), khóa khẩn cấp <code>dev_legacy</code>, chặn IP nguồn và kích hoạt quy trình ứng cứu rò rỉ dữ liệu thẻ!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cô lập sự cố trong vài phút; trích xuất Raw Audit từ MX/NAS/DSF Hub phục vụ điều tra pháp lý.</td>
    </tr>
  </tbody>
</table>

### Các nhóm Bất thường DRA (ML/UEBA) bị kích hoạt trong kịch bản này
1. **Non-standard Time (Truy cập ngoài khung giờ bình thường):** Thực hiện vào lúc **`02:15 sáng`**, hoàn toàn lệch khỏi lịch sử làm việc hành chính.
2. **Excessive Database Record Access (Truy xuất khối lượng bản ghi bất thường):** Kéo tới **`120,000` bản ghi** từ bảng nhạy cảm `dbo.credit_cards`.
3. **Machine Takeover / Suspicious Source IP & Tool (Truy cập từ máy/IP lạ bằng công cụ quản trị):** Dùng `SSMS` đăng nhập từ **IP lạ** chưa từng xuất hiện trong hồ sơ hành vi (*baseline*) của tài khoản đó.
4. **Ngữ cảnh tăng nặng (Dormant / Terminated Account Abuse):** Tài khoản `dev_legacy` của nhân viên đã nghỉ việc không hoạt động thời gian dài bỗng truy cập dữ liệu thẻ nhạy cảm → DRA đẩy điểm rủi ro lên kịch trần (**`Critical`**).

### Bẫy hay nhầm
- **Nghĩ rằng Gateway phải chờ MX ra lệnh mới chặn được phiên:** Sai! Gateway giữ sẵn Security Policy cục bộ và tự quyết định Terminate/Block chỉ trong `1–3 ms`.
- **Quên vai trò phòng ngừa của URM (User Rights Management):** Nếu dự án chạy báo cáo **URM** định kỳ mỗi tháng/quý để rà soát **Dormant Accounts** (cột *Last Used* + đối chiếu nhân sự nghỉ việc), tài khoản `dev_legacy` đã bị phát hiện và thu hồi từ trước khi sự cố xảy ra!

</details>
