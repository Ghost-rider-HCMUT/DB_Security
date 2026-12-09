# BÀI 5 (A–Z DEEP DIVE): Kiến trúc Imperva DAM `v14.19` & Hệ sinh thái DSF Hub (Sonar)

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 2: Chuyên sâu Lõi Imperva DAM / DSF
- **Mức độ:** Từ số 0 → Chuyên sâu Thiết kế Kiến trúc Dự án Ngân hàng (Imperva DAM `v14.19` / DSF Hub)
- **Tài liệu liên quan trong máy:** [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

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

---

## 2. Giải phẫu Kiến thức Kiến trúc Imperva từ A–Z (Deep Dive)

### 2.1. Tại sao Imperva tách thành kiến trúc phân tầng (3 Lớp + Phân tích)?

Trong kỹ thuật bảo mật CSDL, người ta **tuyệt đối không** nhồi bộ máy phân tích SQL, giao diện quản trị và kho lưu trữ dữ liệu vào cùng một tiến trình chạy trên máy chủ DB:
- **Nguyên tắc 1 — Tách biệt Khai thác và Phân tích (*Offload Compute*):** Nếu cài một phần mềm tự giải mã, tự phân tích cú pháp SQL, tự so khớp hàng trăm Security Policy ngay trên máy chủ Oracle Core Banking → CPU máy chủ DB sẽ vọt lên `40%–60%`, làm chậm giao dịch chuyển tiền! Do đó, Imperva chỉ đặt một **Agent siêu nhẹ (`3%–7% CPU`)** trên DB để *thu thập*, rồi đẩy toàn bộ việc phân tích nặng về **Gateway** chuyên dụng.
- **Nguyên tắc 2 — Phân tách Trách nhiệm (*Separation of Duties — SoD*):** DBA nắm quyền `root` / `SYSDBA` trên máy chủ DB. Nếu Audit Log lưu cục bộ tại DB (Native Audit), DBA xấu có thể tự xóa dấu vết. Với kiến trúc phân tầng, log rời khỏi DB ngay lập tức theo thời gian thực (*real-time*) sang **Gateway → MX / DSF Hub / NAS chỉ đọc (Read-Only)** thuộc quyền quản lý của đội An toàn Thông tin (InfoSec/SOC).
- **Nguyên tắc 3 — Mở rộng Độc lập (*Horizontal Scaling*):** Khi Ngân hàng mở thêm 50 CSDL mới, bạn chỉ cần bổ sung thêm node **Gateway** vào cụm `Cluster N+1`, không phải thay đổi hệ thống quản trị `MX` hay cấu trúc lại mạng lõi.

![So sánh kiến trúc Imperva DAM truyền thống và Hệ sinh thái DSF Hub](./assets/bai05-dam-vs-dsf-hub-architecture.svg)

---

### 2.2. Giải phẫu 7 Thành phần Cốt lõi trong Hệ sinh thái Imperva (`v14.19` & DSF)

#### 1. Management Server (`MX` — chạy trên Appliance `M180` hoặc VM)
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

#### 5. Data Risk Analytics (`DRA` — Máy chủ Phân tích Hành vi Machine Learning)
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

---

### 2.3. Truy vết Hành trình 1 Câu SQL (End-to-End Data Flow)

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
1. **Ở mô hình DAM truyền thống (không có DSF Hub):** Bản thân Gateway ngoài việc phân tích gói tin SQL (`Protocol Parsing` + `Security Policy`) còn phải **gánh rất nặng phần xử lý Audit cục bộ**: gom nhóm (*aggregation*), đánh chỉ mục (*indexing*), lưu trữ tệp Audit ngay trên ổ đĩa nội bộ và phục vụ truy vấn tìm kiếm ngược từ MX khi xuất báo cáo. Nút cổ chai nằm ở **CPU xử lý Audit + Disk I/O**.
2. **Ở mô hình ghép với DSF Hub (Sonar):** Gateway được **giải phóng hoàn toàn (Offload)** khỏi gánh nặng lưu trữ, đánh chỉ mục và phục vụ truy vấn Audit! Gateway chỉ tập trung làm đúng việc sở trường là **bóc tách SQL & chạy Real-time Security Policy**, sau đó đẩy luồng dữ liệu audit thô nhẹ nhàng (*streaming*) sang **DSF Hub** (nơi có kiến trúc NoSQL/Data Lake tối ưu hóa cho ghi siêu tốc và tìm kiếm nhiều năm).
3. **Ý nghĩa thương mại & kiến trúc cực lớn:** Với một Ngân hàng có tổng tải **`90,000 TPS`**, nếu chạy DAM thuần cần tới **4–5 thiết bị `X6530`** (kể cả HA `N+1`), nhưng khi chạy cùng **DSF Hub** chỉ cần **2–3 thiết bị `X6530`** (kể cả HA `N+1`) — giảm một nửa số thiết bị Gateway, tiết kiệm không gian Rack, điện, nhiệt và phí bảo trì hằng năm!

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

1. **[Cơ bản — Tách tầng Control Plane vs Data Plane]:** Trong giờ giao dịch cao điểm của Ngân hàng, máy chủ quản trị **MX (`M180`)** bất ngờ bị treo nguồn và sập hoàn toàn (giả sử chưa kịp failover). Hỏi: (a) Giao dịch của khách hàng vào Core Banking có bị gián đoạn không? (b) Các **Gateway** và **DB Agent** có ngừng giám sát ngay lập tức không? Giải thích cơ chế!
2. **[Cơ bản — Agent Global vs Local Mode]:** Sự khác nhau bản chất giữa **Agent Global Mode** và **Agent Local Mode** là gì? Tại sao khi dùng **Agent Local Mode** bạn *bắt buộc* phải kết hợp thêm thiết bị/cấu hình mạng gì nữa?
3. **[Trung cấp — Giải mã hệ số 2.4×–2.6× của DSF Hub]:** Trưởng ban Mua sắm của Ngân hàng thắc mắc: *"Cùng là cục phần cứng `X4530` (128GB RAM, 2×4TB RAID 1), sao bên em báo giá chạy DAM thuần chỉ gánh được `12,500 TPS`, còn mua thêm **DSF Hub** lại gánh được `30,000 TPS`? Có phải hãng khóa phần mềm để bán thêm không?"* — Bạn giải thích cơ chế kỹ thuật ra sao để thuyết phục khách hàng?
4. **[Nâng cao — Vai trò DRA & Chống quá tải SIEM]:** Đội SOC của Ngân hàng yêu cầu bạn cấu hình đẩy **100% câu lệnh SQL (Raw Audit Log)** từ Imperva sang QRadar SIEM để "giám sát cho yên tâm". Hãy phân tích **2 rủi ro lớn** của yêu cầu này và đề xuất kiến trúc tích hợp chuẩn với **DRA / DSF Hub + NAS + SIEM**.
5. **[Nâng cao — Thiết kế Hybrid Multi-Cloud]:** Một Ngân hàng số có 3 nhóm tài sản:
   - Nhóm A: Cụm **Oracle 19c RAC** Core Banking On-Premises (bật TLS 1.3).
   - Nhóm B: **12 DB AWS RDS PostgreSQL** & **1 kho dữ liệu Snowflake** trên Cloud.
   - Nhóm C: **1 máy chủ Sybase cũ** (hệ điều hành đã EOL không hỗ trợ Agent, chạy trên mạng nội bộ không mã hóa TLS, yêu cầu chặn SQLi tức thời).
   Hãy chỉ định **mô hình triển khai Imperva chính xác** cho từng nhóm A, B, C và thành phần quản trị trung tâm phù hợp nhất!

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
