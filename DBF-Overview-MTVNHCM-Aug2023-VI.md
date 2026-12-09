# BẢN DỊCH ĐẦY ĐỦ: Tổng quan Bảo mật Cơ sở dữ liệu (Database Security Overview — Aug 2023)

- **Tài liệu gốc:** [DBF Overview_MTVNHCM_Aug2023.pdf](file:///d:/Engify/docs/security_db/Imperva/From%20MTech/DBF%20Overview_MTVNHCM_Aug2023.pdf)
- **Hãng:** Imperva (tài liệu trình bày bởi MTech / Imperva, tháng 8/2023)
- **Diễn giả trên slide bìa:** Kheng Hwa, Teo (*Regional Sales Director*) & Sing Lei, Ho (*Sr. Sales Engineer*)
- **Loại tài liệu:** Bản dịch đầy đủ nguyên văn theo từng slide (Slide 1 – Slide 36).

---

## Slide 1: Bìa
**Tổng quan Bảo mật Cơ sở dữ liệu *(Database Security Overview)***
- Kheng Hwa, Teo — Giám đốc Kinh doanh Khu vực (*Regional Sales Director*)
- Sing Lei, Ho — Kỹ sư Kinh doanh Cao cấp (*Sr. Sales Engineer*)

---

## Slide 2: Bảo vệ Mọi Đường dẫn tới Dữ liệu *(Protecting All Paths to Data)*

Sơ đồ luồng bảo vệ xuyên suốt từ ngoài mạng đến dữ liệu bên trong tổ chức:
- **Ngoài mạng của bạn *(Outside Your Network)* — Mối đe dọa từ bên ngoài *(Outsider Threats)* →** đi qua lớp phòng vệ biên:
  - Phân tích Tấn công (*Attack Analytics - AA*)
  - Chống DDoS (cam kết SLA 3 giây — *DDoS 3 Sec SLA*)
  - Cloud WAF
  - Bảo mật API Nâng cao (*Advance API Security*)
  - Chống Bot Nâng cao (*Advance Bot Protection - ABP*)
  - Bảo vệ Phía Máy khách (*Client-Side Protection*)
  - Phòng chờ điều tiết lưu lượng (*Waiting Room*)
- **Bên trong Tổ chức *(Inside Your Organization)*:**
  - **Mạng *(Network)* →** lớp phòng vệ ứng dụng nội bộ:
    - WAF Gateway, Attack Analytics, Client Reputation, ABP Connector, API Anywhere
  - **Ứng dụng Công khai/Nội bộ & APIs *(Public/Private Applications & APIs)* → Microservices:**
    - Bảo vệ bằng **Tự bảo vệ Ứng dụng Thời gian chạy *(Run-time Application Self-Protect - RASP)***
  - **Dữ liệu Phi cấu trúc / Có cấu trúc *(Unstructured / Structured Data)* ← Mối đe dọa từ bên trong *(Insider Threats)*:**
    - Bảo vệ bởi lớp Bảo mật Dữ liệu:
      - Phân tích Rủi ro Dữ liệu (*Data Risk Analytics - DRA*)
      - Giám sát Hoạt động CSDL (*Database Activity Monitoring - DAM*)
      - Tường lửa CSDL (*Database Firewall - DBF*)
      - Nền tảng Bảo mật Dữ liệu (*Data Security Fabric - DSF*)
      - Bảo mật Dữ liệu Đám mây (*Cloud Data Security - CDS*)
      - Bảo mật Tệp tin (*File Security*)
      - Mã hóa (*Encryption*)
      - Mã hóa thay thế bằng mã định danh (*Tokenization*)
- **Hỗ trợ bảo vệ Workload chạy trên:** Microsoft Azure, AWS, Google Cloud (và On-premises).

---

## Slide 3: Tiêu đề phần
**Tại sao Bảo mật Dữ liệu lại Đầy thách thức? *(Why is Data Security Challenging?)***

---

## Slide 4: Bảo vệ Dữ liệu Tốt Đòi hỏi Rất Nhiều Công việc *(Good Data Protection is a lot of work)*

Bản đồ 10 mảng công việc xoay quanh CSDL:
1. **Phân tích Mối đe dọa *(Threat analytics)*:** Kết nối quá mức (*Excessive connections*), trích xuất dữ liệu quá mức (*Excessive data extrusion*), sửa đổi dữ liệu quá mức (*Excessive data modifications*), thời điểm truy cập bất thường (*Nonstandard access times*), dùng ký tự đáng ngờ, dùng lệnh đáng ngờ, xuất dữ liệu đáng ngờ (*Suspicious data unload*), cấp quyền đáng ngờ (*Suspicious grants*), lạm dụng quyền (*Privilege misuse*), leo thang đặc quyền (*Privilege escalation*), lạm dụng tài khoản dịch vụ (*Service account abuse*), chiếm đoạt tài khoản (*Account compromise*), đăng nhập vét cạn (*Brute force login*), nỗ lực thoát/chiếm quyền máy (*Machine takeover breakout attempt*), lan truyền chiếm máy (*Machine takeover propagation*), chèn mã (*Code injection*).
2. **Khám phá *(Discovery)*:** Khối lượng dữ liệu, vị trí dữ liệu, ngữ cảnh dữ liệu; CSDL đám mây, CSDL tại chỗ (on-premise), nền tảng Big Data, Data Lakes, Data Warehouses; dữ liệu có cấu trúc, bán cấu trúc và phi cấu trúc.
3. **Phân loại *(Classification)*:** Dữ liệu công khai (*Public*), chỉ nội bộ (*Internal only*), mật (*Confidential*), hạn chế (*Restricted*), dữ liệu cá nhân (*Personal data*); mức rủi ro Thấp / Trung bình / Cao; phân loại theo nội dung (*Content-based*), theo ngữ cảnh (*Context-based*), theo người dùng (*User-based*).
4. **Quản lý Kiểm toán *(Audit management)*:** Giám sát truy cập người dùng, tạo dấu vết kiểm toán (*audit trail*), xây dựng chính sách audit, xuất báo cáo audit, bằng chứng toàn vẹn audit, bằng chứng kiểm soát thay đổi xác minh được, đáp ứng yêu cầu lưu giữ dữ liệu audit theo luật định.
5. **Quản lý Bản vá *(Patch management)*:** Cập nhật thông tin từ hãng, quét môi trường, nhận diện & đánh giá lỗ hổng, kiểm thử bản vá, tải & triển khai bản vá, giám sát kết quả, tạo báo cáo.
6. **Quản lý Quyền hạn *(Entitlements)*:** Vai trò (*Role*), trách nhiệm (*Responsibility*), nhóm thành viên (*Group membership*), quyền người dùng, quyền cấp CSDL, quyền cấp bảng, quyền cấp đối tượng, người dùng leo thang quyền.
7. **Cảnh báo *(Alerts)*:** Theo dõi và gắn cờ hoạt động về: truy cập dữ liệu người dùng, thao tác dữ liệu, thao tác đặc quyền; tạo sự cố (*Create an incident*), giao việc (*Assign a task*), xác định mức nghiêm trọng (*Identify severity*).
8. **Tích hợp *(Integrations)*:** Metadata, SIEM, CMDB, IAM, VA (Vulnerability Assessment), SOAR, ITSM.
9. **Kiểm soát Truy cập *(Access control)*:** Tùy chọn theo luật người dùng (*Discretionary*), bắt buộc theo cấp độ bảo mật (*Mandatory*), theo vai trò (*Role-based*), theo thuộc tính (*Attribute-based*), Zero Trust, xác thực hai yếu tố (*2FA*), giới hạn truy cập.
10. **Quyền riêng tư *(Privacy)*:** Kiểm kê tài sản, ánh xạ dữ liệu (*Data mapping*), phân loại dữ liệu nhạy cảm, sự đồng thuận (*Consents*), chính sách, quản lý rủi ro nhà cung cấp, quản lý sự cố, xóa dữ liệu, yêu cầu truy cập dữ liệu của chủ thể dữ liệu (*DSAR*).
11. **Quy trình Nghiệp vụ *(Business processes)*:** Tạo & quản lý chính sách, yêu cầu thay đổi (*Change requests*), đối soát quản lý thay đổi (*Change management reconciliation*), rà soát quyền (*Entitlement review*), đối soát tài khoản đặc quyền, ký duyệt báo cáo (*Report sign-off*), lập hồ sơ kết nối tin cậy (*Trusted connection profiling*), xác thực kết nối tin cậy, quản lý lỗ hổng.

---

## Slide 5 & Slide 6: Bảo vệ Dữ liệu Tốt Giúp Đơn giản hóa Sự phức tạp *(Good Data Protection Makes Complexity as Simple as Possible / Reduces Complexity)*

Chia toàn bộ các mảng phức tạp ở Slide 4 thành **3 trụ cột lớn** bao phủ mọi hạ tầng (*Hybrid, Multicloud, On-Premises* và *Data Lakes, EDWs, SQL/NoSQL, Legacy Platforms*):

### 1. Trụ cột Bảo mật *(Security)*
- **Threat Analytics** *(Phân tích mối đe dọa — toàn bộ 16 chỉ dấu ở Slide 4)*
- **Incident Response and Alerting** *(Ứng phó sự cố & Cảnh báo)*: Nhận diện hành vi xấu, phân tích dự đoán, phân biệt mức nghiêm trọng, **chuyển dịch SQL sang ngôn ngữ SOC (*SQL to SOC Translation*)**, chính sách tĩnh & động, chính sách an ninh & doanh nghiệp, phân tích trực tuyến nhiều năm (*Multi-year Online Analysis*).

### 2. Trụ cột Rủi ro & Ưu tiên *(Risk & Priority)*
- **Discovery (Where — Ở đâu?)**
- **Classification (What — Cái gì?)**
- **Cloud Posture Management:** Nhận diện cấu hình sai (*Misconfigurations*), sửa thói quen xấu, tìm dữ liệu cá nhân nhạy cảm, phát hiện lỗ hổng, tìm CSDL chưa vá, nhận diện rủi ro bảo mật.

### 3. Trụ cột Tuân thủ *(Compliance)*
- **Regulatory Governance:** Kiểm kê dữ liệu nhạy cảm, báo cáo truy cập dữ liệu, báo cáo quyền hạn, phát hiện hoạt động bất thường, phản ứng sự cố nhanh, lưu giữ dữ liệu dài hạn, **Phân tách trách nhiệm (*Separation of Duties*)**, phát hiện quyền dư thừa (*Excessive Rights*) & quyền không dùng (*Unused Rights*), giám sát người dùng & hoạt động đặc quyền, đáp ứng DSAR.
- **Business Processes:** Quản lý chính sách, đối soát Change Requests, rà soát quyền & tài khoản đặc quyền, ký duyệt báo cáo, hồ sơ kết nối tin cậy, quản lý lỗ hổng.

### Lớp Nền tảng Chung bên dưới *(Shared Capabilities)*
- **Privacy (When — Khi nào?):** Thêm *Static data masking* (che giấu dữ liệu tĩnh).
- **Access Control (How — Như thế nào?):** Thêm *UEBA* (Phân tích hành vi người dùng & thực thể).
- **Audit Management**
- **Integrations:** Metadata, SIEM, SOAR, Endpoint Threat Systems, CMDB, IAM, VA, ITSM.
- **Entitlements (Who — Ai?)**
- **Patch Management**

---

## Slide 7: Thách thức — Các cuộc Tấn công Đang leo thang ở Tốc độ Chưa từng có *(Attacks are escalating at an unprecedented rate)*

- Các vụ rò rỉ dữ liệu thường là **một chuỗi các điểm thất bại (*a series of failure points*)**.
- Nhiều cuộc tấn công CSDL bắt nguồn từ **lỗi cấu hình đơn giản (*misconfiguration*)** và **leo thang đặc quyền (*privilege escalation*)**.
- Mở rộng mục đích sử dụng dữ liệu và **APIs** tạo ra những đường truy cập mới đầy nguy hiểm.
- **Thống kê số vụ rò rỉ dữ liệu *(nguồn cshub.com)*:**
  - `2017`: 488 vụ — 826 triệu bản ghi bị lộ
  - `2018`: 557 vụ — 2.3 tỷ bản ghi bị lộ
  - `2019`: 956 vụ — 12.3 tỷ bản ghi bị lộ
  - `2020`: 1,120 vụ — 20.2 tỷ bản ghi bị lộ
  - `2022`: **> 4,100 vụ — 22 tỷ bản ghi bị lộ**

---

## Slide 8: Thách thức — Rò rỉ Dữ liệu Thường là Một Chuỗi Điểm Thất bại *(Data breaches often are a series of failure points)*

4 kịch bản nguyên nhân → hệ quả:
1. **Mối đe dọa nội bộ *(Insider Threat)*** → **Đánh cắp dữ liệu ra ngoài *(Exfiltration)***
2. **Dùng chung tài khoản *(Shared credentials)*** → **Thất bại kiểm toán *(Failed audit)***
3. **Phân quyền lỏng lẻo *(Lenient Entitlements)*** → **Leo thang đặc quyền không bị phát hiện *(Undetected privilege escalation)***
4. **CSDL cấu hình sai *(Misconfigured database)*** → **Lộ hoặc phơi bày thông tin đăng nhập *(Leaked or exposed credentials)***

---

## Slide 9: Thách thức — Chương trình Thất bại khi Sự kiện Biến thành "Nhiễu" *(Programs fail when events become “noise”)*

- Đổ dữ liệu thô ra hàng loạt **không phải là khả năng quan sát (*Dumping raw information is not visibility*)**.
- Thông tin rời rạc **thiếu ngữ cảnh (*lacks context*)** khiến bạn không thể biết phải nhìn vào đâu.
- Vô số biện pháp kiểm soát bảo mật nằm rời rạc ở các **ốc đảo khác nhau (*different silos*)** cản trở việc điều tra và tạo giá trị.
- **Các công cụ SIEM bị quá tải (*overwhelmed*)** bởi lưu lượng hoạt động dữ liệu thô.

---

## Slide 10: Thách thức — Kiến trúc Dữ liệu Tiến hóa Nhanh, Bỏ lại Bảo mật Phía sau *(Data Architectures evolve quickly, leaving Security behind)*

- **Dữ liệu mới là mục tiêu của kẻ tấn công**, nhưng hầu hết các biện pháp kiểm soát lại chỉ tập trung vào người dùng và hệ thống.
- **Khối lượng và độ phức tạp của dữ liệu** liên tục tăng trưởng.
- **Tốc độ thay đổi nhanh** làm mở rộng bề mặt tấn công (*attack surface*).

---

## Slide 11: Thách thức về Tuân thủ và Quản lý Rủi ro *(Compliance and Risk Management Challenges)*

1. **Không biết** dữ liệu nhạy cảm ở đâu hoặc đã bị xâm phạm chưa → **Trung bình 206 ngày** trước khi vụ rò rỉ được phát hiện *(Ponemon Group 2019)*.
2. **Chỉ cần 1 người dùng bất cẩn, bị chiếm tài khoản hoặc có ý đồ xấu** → **52% nhân viên** không thấy rủi ro bảo mật khi chia sẻ thông tin đăng nhập công việc của mình *(Ponemon Group 2019)*.
3. **Thiếu chuyên gia có kỹ năng và nhân sự quá tải** → **90% CISO** tin rằng tình trạng thiếu hụt nhân sự ảnh hưởng đến an toàn dữ liệu *(Black Hat USA 2019)*.

---

## Slide 12: Data Security Fabric Mang lại Phạm vi Phủ rộng nhất trên Đa đám mây, Lai và Tại chỗ *(Multicloud, Hybrid, and On-Premises)*

Sơ đồ kiến trúc trung tâm **Imperva Data Security Fabric Hub** (đặt tại Data Center khách hàng hoặc trên Cloud):
- **Bên trái — Public Cloud & 3rd Party Cloud Services** đi qua **Agentless Gateways** *(đặt tại Datacenter hoặc Cloud)*:
  - **AWS:** RDS, Redshift, S3 *(ví dụ thu thập qua CloudWatch)*
  - **Azure:** Azure SQL *(ví dụ thu thập qua EventHub)*
  - **Google Cloud:** GoogleDB *(ví dụ thu thập qua PubSub)*
  - **Dịch vụ Cloud bên thứ 3:** MongoDB Atlas, DataStax, Snowflake
- **Bên phải — Datacenter / On-premises & Private Cloud:**
  - **Datacenter / On-premises:** Cụm **Agent Gateway Cluster** kết nối tới các DB Server có cài Agent.
  - **Private Cloud:** Kết nối qua **Agentless Gateways**.
- **Bên dưới — Tích hợp hai chiều với DSF Hub:**
  - **SIEM Integration:** Splunk, Exabeam, Securonix...
  - **CMDB Enrichment:** ServiceNow, BMC Helix...
  - **Data Masking & Encryption** *(Che giấu & Mã hóa dữ liệu)*.

---

## Slide 13: Bảo vệ Mọi Nguồn và Loại Dữ liệu — Từ Có cấu trúc, Bán cấu trúc đến Phi cấu trúc

- Đáp ứng cả **nhu cầu trước mắt và tích hợp tương lai** khi mở rộng bài toán sử dụng.
- Hỗ trợ **hàng trăm kho lưu trữ dữ liệu** (*hundreds of data repositories*).
- Cung cấp **hàng nghìn tích hợp dựng sẵn** (*thousands of built-in integrations*).
- Bao phủ **DBaaS, On-premises, Files:**
  - **DBaaS:** Azure (CosmosDB, PostgreSQL, MariaDB, MySQL, SQL Azure, Azure Synapse Analytics), Google Cloud (BigQuery, PostgreSQL, MySQL, SQL Server), AWS (Athena, RDS MySQL/PostgreSQL/SQL Server/Oracle/MariaDB, Aurora, DocumentDB, DynamoDB, EMR, Redshift), Snowflake, MarkLogic, MongoDB Atlas, Couchbase, CockroachDB, Neo4j, Hadoop, Oracle Cloud.
  - **On-premises:** MySQL, SQL Server, IBM (DB2), Oracle, PostgreSQL, Sybase.
  - **Files:** Network File Shares, Windows Network Drives (SMB), Google Drive, OneDrive, Amazon S3, Azure Blob.
  - **Metadata tích hợp:** CMDB, Change Control, Privileged Access Management (PAM), Identity, SIEM.

---

## Slide 14: Tiêu đề phần
**Chúng tôi Thực hiện Điều đó Như thế nào? *(How We Do It?)***

---

## Slide 15: Khung Bảo vệ Dữ liệu Imperva *(Imperva Data Protection Framework)*

*Ánh xạ giữa tuân thủ và bảo mật vào quy trình nghiệp vụ — Tự động và Liên tục (Automated and Continuous):*

| Bước 1: Nhận diện Dữ liệu Nhạy cảm & Rủi ro *(Identify)* | Bước 2: Đảm bảo Hành vi Tuân thủ *(Ensure Compliant Behavior)* | Bước 3: Kiểm toán *(Audit)* | Bước 4: Bảo vệ *(Secure)* | Bước 5: Khắc phục *(Remediate)* |
| :--- | :--- | :--- | :--- | :--- |
| • Discovery (Khám phá)<br>• Classification (Phân loại)<br>• Assessment (Đánh giá) | • Policy (Chính sách)<br>• Monitoring (Giám sát)<br>• Response (Phản ứng) | • Retention (Lưu giữ)<br>• Reporting (Báo cáo)<br>• Optimize (Tối ưu) | • Detection (Phát hiện)<br>• Protection (Bảo vệ)<br>• Analytics (Phân tích) | • Forensic Reports (Báo cáo điều tra)<br>• Actionable Insights (Thông tin hành động được) |

---

## Slide 16: Bước 1 — Nhận diện Dữ liệu Nhạy cảm & Rủi ro *(Identify Sensitive Data and Risks)*
*Bạn có biết mức độ phơi nhiễm rủi ro của mình không?*
1. Khám phá CSDL và dữ liệu nhạy cảm (*Discover databases and sensitive data*)
2. Đánh giá lỗ hổng CSDL (*Assess database vulnerabilities*)
3. Đánh giá và quản lý quyền truy cập người dùng (*Assess and manage user access rights*)

---

## Slide 17: Bước 1a — Khám phá & Phân loại *(Discovery & Classification)*
*Nhận diện dữ liệu cần bảo vệ:*
1. **Tìm kiếm CSDL** *(bao gồm cả các CSDL trái phép / rogue instances)*: trên mạng nội bộ và trên các dịch vụ đám mây.
2. **Phân loại** dữ liệu chịu điều chỉnh quy định hoặc dữ liệu nhạy cảm.
- **Lợi ích:** Biết bạn đang giữ **dữ liệu nhạy cảm nào**; biết dữ liệu đó được **lưu ở đâu**; theo dõi dữ liệu nằm rải rác khắp tổ chức; xác định phạm vi tuân thủ (*scope for compliance*).
- **Quy trình:** `Discover` (Tìm kiếm) → `Scan` (Quét) → `Identify Sensitive Data` (Nhận diện dữ liệu nhạy cảm) → `Repeat on Schedule` (Lặp lại theo lịch).

---

## Slide 18: Bước 1b — Đánh giá Lỗ hổng *(Vulnerability Assessments)*
*Nhận diện và xử lý các lỗ hổng đã biết:*
- **Quét Đánh giá CSDL *(DB Assessment Scan)*:** Theo mẫu có sẵn (*Templatized*), chính sách dựng sẵn (*Out-of-the-box*), cho phép tạo chính sách tùy chỉnh (*Custom policies*).
- **Các Khung Chuẩn Ngành *(Industry Frameworks)*:** Hơn **1,500 bài kiểm tra lỗ hổng dựng sẵn**, chuẩn **CIS**, **DISA STIG Benchmarks**, các **CVE đã biết**.
- **Lợi ích:** Đơn giản hóa phát hiện rủi ro lỗ hổng; cập nhật liên tục bởi đội nghiên cứu Imperva; báo cáo chi tiết kèm khuyến nghị khắc phục.
- **Quy trình:** `Scan` → `Identify Vulnerability` → `Fix` → `Repeat on Schedule`.

---

## Slide 19: Bước 1c — Quản lý Quyền Người dùng *(User Rights Management)*
*Đánh giá quyền truy cập người dùng để phát hiện đặc quyền dư thừa theo yêu cầu của hầu hết các quy định:*

**Góc nhìn Hợp nhất: Ai, Cái gì, Khi nào *(Unified View: Who, What, When)***
- **Từ Classification & User Rights Management:**
  - *Ai? (Who is? — User):* Tài khoản `John`, Phòng ban `RND`
  - *Quyền gì? (What rights? — Rights):* Kiểu quyền `SELECT`, Quyền hệ thống `Normal`, Đối tượng `Customer`, Schema `Bills`, Loại `Table`
  - *Có nhạy cảm không? (Is sensitive? — Sensitivity):* Mức độ `Sensitive`, Phân loại `Credit Card`
- **Từ Data Activity Monitoring:**
  - *Dùng lần cuối khi nào? (When used? — Usage):* `Object Last Used: 2023-03-20`

---

## Slide 20: Bước 2 — Đảm bảo Hành vi Tuân thủ *(Ensure Compliant Behavior)*
*Imperva tăng tốc quy trình bằng các thủ tục mẫu hóa:*
1. Thiết lập Chính sách (*Set Policy*)
2. Giám sát (*Monitor*)
3. Kích hoạt Phản ứng (*Enable Response*)

---

## Slide 21: Bước 2a — Thiết lập Chính sách Kiểm toán *(Set Audit Policies)*
*Triển khai các quy tắc tuân thủ (và bảo mật):*
- **Dựng sẵn và/hoặc Tùy chỉnh:** SOX, PCI, HIPAA, CCPA, GDPR, v.v.; tùy biến theo bảng, người dùng, vai trò, IP...
- **Lợi ích:** Dấu vết kiểm toán (*Audit trail*) ai truy cập dữ liệu gì; kiểm toán người dùng đặc quyền và tài khoản dịch vụ; phát hiện truy cập không tuân thủ; nhận diện truy cập trái phép; áp dụng kiểm soát nhất quán trên toàn bộ CSDL.
- **Chuỗi áp dụng Policy:** `Audit Policy` → `Truy cập Dữ liệu Tài chính` → `Bởi Người dùng Cụ thể` → `Thực hiện Thao tác Cụ thể`.

---

## Slide 22: Bước 2b — Giám sát Cảnh báo Thời gian thực *(Alert Monitoring in Real-time)*
*Khả năng quan sát liên tục và phản ứng sự cố nhanh:*
- **Theo dõi & gắn cờ:** Người dùng, dữ liệu bị truy cập, thao tác dữ liệu, thao tác đặc quyền.
- **Lợi ích:** Góc nhìn tập trung trên toàn bộ dữ liệu; chi tiết sự cố toàn diện; phục vụ cả đội tuân thủ lẫn đội bảo mật.
- **Ví dụ 1 Cảnh báo Thời gian thực đầy đủ 5W1H:**
  - *Mô tả (Description):* Ứng dụng truy cập SQL Server từ IP trái phép `172.165.10.23`
  - *Khi nào? (When?):* `March 20, 2020 8:35:14`
  - *Ở đâu? (Where?):* `MS SQL Server, Arlington VA Data Center`
  - *Ai? (Who?):* `User: dev_app`
  - *Bằng cách nào? (How?):* `MS SQL Studio Management Studio Express`
  - *Làm gì? (What?):* `SELECT * from 'ShortPositions'`
  - *Tại sao/Ngữ cảnh? (Why?):* `Enrichment: Dev_Admin`

---

## Slide 23: Bước 3 — Kiểm toán *(Audit)*
*Tạo dấu vết kiểm toán và xuất báo cáo kiểm toán:*
1. Mọi truy cập dữ liệu *(bao gồm người dùng đặc quyền)*
2. Báo cáo kiểm toán (*Audit Reporting*)
3. Tối ưu hóa (*Optimize*)

---

## Slide 24: Bước 3a — Kiểm toán Người dùng Dữ liệu và Người dùng Đặc quyền *(Audit Data User and Privileged User Access)*
- **Thu thập mọi thứ:**
  - Chính sách Audit chi tiết (*Granular Audit Policies*)
  - Lưu trữ và Lưu giữ (*Storage and Retention*): gán vùng lưu trữ theo chính sách (*Policy Based Storage Assignment*), cơ chế lưu kho và xóa cũ (*Archiving and Purging Mechanism*)
  - Quyền truy cập chỉ đọc (**“READ-ONLY” access**) để bảo toàn tính toàn vẹn
- **Ví dụ Bảng Complete Audit Trail (đủ When / Who / Where / How / What):**
  - Ghi rõ: `Event Date And Time` | `Source IP` | `User` | `Destination IP` | `Service` (IBM Db2, MySQL) | `Source Application` (`sqlplusw.exe`) | `Query` (`SELECT * from users`, `SELECT * from CreditCards...`).
- **Lợi ích:** Bằng chứng đáp ứng tính toàn vẹn audit; bằng chứng kiểm soát thay đổi xác minh được; đáp ứng thời hạn lưu giữ dữ liệu theo quy định.

---

## Slide 25: Bước 3b — Báo cáo Kiểm toán *(Audit Reporting)*
*Đơn giản hóa việc chứng minh tuân thủ:*
- **Dựng sẵn và/hoặc Tùy chỉnh:** SOX, PCI, HIPAA, CCPA, GDPR...; tùy chỉnh theo độ nhạy cảm, vai trò, CSDL...
- **Tích hợp hệ thống khác:** ELK stack; sẵn sàng cho DevOps — điều khiển qua API (*API driven*).
- **Lợi ích:** Giảm công việc thủ công; lập lịch tự động hoặc chạy theo yêu cầu (*Scheduled or on-demand*); có bản tóm tắt điều hành nội bộ (*Internal executive summary*); bao gồm đầy đủ chi tiết bằng chứng tuân thủ.
- *(Minh họa trên slide: Báo cáo “DB Audit - DDL Commands analysis” và “DB Audit - Privileged Query Overview”).*

---

## Slide 26: Bước 4 — Bảo vệ *(Secure)*
*Triển khai các quy tắc tuân thủ và bảo mật:*
1. Phát hiện (*Detection*)
2. Phân tích (*Analytics*)
3. Bảo vệ (*Protection*)

---

## Slide 27: Bước 4a — Thiết lập Chính sách Bảo mật *(Set Security Policies)*
- **Dựng sẵn và/hoặc Tùy chỉnh:** Đơn giản, dễ triển khai; nhắm vào các tài sản trọng yếu nhất trước với tiêu chí rộng; thông báo (*notify*), cảnh báo (*alert*) hoặc **chặn (*block*)** trên các hành vi cụ thể.
- **Lợi ích:** Áp dụng ngay best practices cho các kịch bản phổ biến; tùy biến theo nhu cầu đặc thù; giúp đội bảo mật mở rộng quy mô dễ dàng.

---

## Slide 28: Tận dụng Data Risk Analytics (DRA) để Tạo Giá trị Nhanh *(Leveraging Data Risk Analytics for Fast Time to Value)*
Quy trình 4 bước:
1. Giám sát các tài sản trọng yếu bằng các chính sách dựng sẵn (*out of box policies*) →
2. Dùng dữ liệu audit để xây dựng đường cơ sở hành vi bình thường (*normal behavior baseline*) →
3. Tận dụng **Imperva DRA** để phát hiện bất thường sử dụng và hành vi rủi ro khác →
4. Áp dụng bổ sung các chính sách tùy chỉnh cho yêu cầu nghiệp vụ đặc thù.

---

## Slide 29: Học máy: Data Risk Analytics (DRA) *(Machine Learning: Data Risk Analytics)*
*Phân tích Hành vi — Xây dựng Đường cơ sở cho Mọi Truy cập Dữ liệu của Người dùng:*
DRA học và trả lời 6 câu hỏi xung quanh CSDL nhạy cảm:
1. **Ai (*Who*)** đang kết nối tới CSDL?
2. Họ kết nối tới CSDL **bằng cách nào (*How*)**?
3. Họ đang truy cập **dữ liệu gì (*What*)**?
4. **Đồng nghiệp cùng nhóm (*peers*)** của họ có truy cập dữ liệu theo cách tương tự không?
5. Họ truy vấn **bao nhiêu dữ liệu (*How much*)**?
6. Họ thường làm việc **vào lúc nào (*When*)**?

---

## Slide 30: Imperva DRA Hoạt động tại Giao điểm giữa NGƯỜI DÙNG và DỮ LIỆU — Nơi Phát hiện Các Vụ Xâm phạm
*“IMPERVA DATA RISK ANALYTICS (DRA) WORKS AT THE INTERSECTION OF USERS AND DATA WHERE BREACHES ARE FOUND”*
- **Trục NGƯỜI DÙNG *(USER)*:** Server IP, User domain, Client application, Client port, Database user name, File share IP, OS user, User identity, Client IP, User department, Endpoint host name.
- **Trục DỮ LIỆU *(DATA)*:** Độ nhạy cảm dữ liệu (*Data sensitivity*), File type, Database name, Number of rows, Database error code, Server response time, SQL operation and type, Table name, Affected rows, File name, Operation response time, File operation, Schema.
- **Giao điểm:** **BREACHES (Các vụ rò rỉ/xâm phạm dữ liệu)**.

---

## Slide 31: DRA — Thông tin Hành động được *(Imperva Actionable Insights)*
*Mọi thứ bạn cần biết trên 1 màn hình duy nhất:*
Trả lời trực quan 4 câu hỏi cho mỗi sự cố (ví dụ sự cố mức High 65: *Suspicious Application Data Access*):
- **AI? *(WHO?)*** — User `nate.civian` (Junior UI Developer, Engineering - UI), dùng `microsoft office 2010` từ IP `10.10.20.70`.
- **CÁI GÌ? *(WHAT?)*** — Dùng tài khoản dịch vụ `svc_gen` truy vấn trực tiếp các bảng ứng dụng nhạy cảm (`contract` 315,432 bản ghi, `customer` 93,541 bản ghi, `asset` 25,614 bản ghi, `employee` 35,716 bản ghi).
- **Ở ĐÂU? *(WHERE?)*** — Máy chủ Teradata `eu-customers-38` (`10.51.45.181`), CSDL `db_gen109`.
- **CÓ BÌNH THƯỜNG KHÔNG? *(IS IT OK?)*** — Nêu rõ các yếu tố làm tăng mức nghiêm trọng: truy cập bảng chứa dữ liệu nhạy cảm (ảnh hưởng lớn), dùng service account (ảnh hưởng trung bình), số bản ghi lớn bất thường (ảnh hưởng nhỏ) + tab so sánh *Typical Behavior*.

---

## Slide 32: Năng lực Phát hiện Nâng cao *(Advanced Detection Capabilities)*
*Tương quan các sự kiện khác nhau trên nhiều mục tiêu:*
- **Ví dụ thực tế trên màn hình (Critical 95 — Excessive Multiple Database Access):** Người dùng `john.heidorn` (IT Contractor) cố truy cập **29 CSDL khác nhau** (`10.51.45.118`, `10.51.45.116`, `10.51.45.120`...) chỉ trong vòng **2 giờ 45 phút**.
- Ưu tiên hóa những gì quan trọng nhất (*Prioritize what matters the most*).
- Diễn giải sự cố bảo mật bằng **ngôn ngữ đơn giản, dễ hiểu** (*Interpret security incident in plain language*).

---

## Slide 33: Bước 5a — Khắc phục *(Remediate — How Imperva empowers your teams)*
- Báo cáo sự cố được **xếp hạng theo điểm rủi ro** (*Risk ranked incident reporting* — ví dụ Critical 99, High 69, High 68, High 66).
- Ngôn ngữ rõ ràng và đơn giản.
- **Không cần phải là chuyên gia CSDL** (*Don’t need to be a database expert*).
- Phát hiện hành vi rủi ro trước khi nó biến thành sự cố lớn.
- Truy cập mọi chi tiết tại một nơi duy nhất.

---

## Slide 34: Những Điểm Đúc kết Chính *(Key Takeaways)*
- **Bắt đầu từ điều quan trọng nhất:**
  - Bạn có biết **dữ liệu nhạy cảm của mình đang ở đâu** không?
  - Bạn có thể cho biết **ai đang truy cập dữ liệu nào và sử dụng ra sao** không?
- **Đã tuân thủ chưa?**
  - Bạn có xác định được **truy cập dữ liệu nào là phù hợp** không?
  - Bạn có thể **phát hiện truy cập dữ liệu đáng ngờ** với độ tin cậy cao không?
  - Bạn có đủ **bản ghi cần thiết** cho kiểm toán và ứng phó sự cố không?
- **Trở nên An toàn và Duy trì An toàn:**
  - Khả năng quan sát liên tục (*Continuous visibility*)
  - Tự động hóa các thực hành tốt nhất về quản lý rủi ro (*Automate risk management best practices*)
  - Nâng cao hiệu quả của đội ngũ nhân sự bảo mật (*Improve security staff effectiveness*)

---

## Slide 35: Kiến trúc Imperva Data Security KHÔNG dùng Data Security Fabric *(Imperva Data Security without Data Security Fabric)*

Sơ đồ phân 3 tầng rõ rệt (so sánh đối chiếu trực tiếp với Slide 12):
- **Tầng Quản trị *(Admin)*:** Quản trị viên SecureSphere qua Trình duyệt Web (*Web Browser*) → kết nối vào Management Server (MX).
- **Tầng Quản lý *(Management)*:**
  - **Management Server (MX):** kết nối với **Lưu trữ dài hạn *(Long Term Storage — NAS / SAN / NFS / CIFS File Share)*** lưu *Audit Data, Online Audit, Config Backup*, và kết nối với **Hệ sinh thái CNTT bên thứ 3 *(Third Party IT Ecosystems — LDAP, Ticketing, SIEM, SQL)***.
- **Tầng Phân tích *(Analysis)*:**
  - **Cụm Imperva Agent Gateway Cluster (N+1):** nhiều Agent Gateway lưu tạm Audit Data, kết nối lên MX và gửi dữ liệu sang **Data Risk Analytics (DRA)** *(khối LEARN AND DETECT gồm Behavioral Analytics + Giao diện Admin DRA)*.
- **Tầng CSDL bên dưới:** Các **DB Server** cài **DB Agent** gửi các hoạt động audit CSDL theo thời gian thực (*Real-time DB audit activities*) lên cụm Agent Gateway Cluster.

---

## Slide 36: Kết thúc
**Cảm ơn *(Thank You)*** — Imperva
