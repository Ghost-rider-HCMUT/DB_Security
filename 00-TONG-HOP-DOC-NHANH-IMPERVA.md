# Bản đồ Đọc Nhanh Toàn Bộ Tài Liệu Imperva DB Security (Speed-Reading Master Guide)

> **Mục tiêu file này:** Giúp bạn **tăng tốc**, nắm trọn **80–90% kiến thức cốt lõi của toàn bộ thư mục `security_db` chỉ trong ~30–45 phút**, biết chính xác **file nào phải đọc, trang nào nên lướt, và phần nào nên bỏ qua** trước khi chuyển sang học cấu hình chuyên sâu trên Docs Thales `v14.19`.

---

## 1. Bản đồ Phân loại Toàn bộ Tài liệu trong máy (Đọc gì — Bỏ gì)

| Thứ tự | Tài liệu | Mức độ ưu tiên | Thời gian đọc nhanh | Nên đọc phần nào / Bỏ phần nào |
| :---: | :--- | :---: | :---: | :--- |
| **1** | [Imperva DB Security Solution proposal.pdf](file:///d:/Engify/docs/security_db/Imperva/MiSoft/Imperva%20DB%20Security%20Solution%20proposal.pdf) *(8 trang, Tiếng Việt)* | ⭐⭐⭐ **BẮT BUỘC** | **10 phút** | **Đọc cả 8 trang.** Ngắn gọn, tiếng Việt cực dễ hiểu, giải thích trọn vẹn từ lý do cần DAM, kiến trúc 3 lớp, đến 5 nhóm tính năng & 8 bất thường ML. |
| **2** | [DBF Overview_MTVNHCM_Aug2023.pdf](file:///d:/Engify/docs/security_db/Imperva/From%20MTech/DBF%20Overview_MTVNHCM_Aug2023.pdf) *(36 slide, 2023)* — **[Bản dịch đầy đủ](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md)** | ⭐⭐⭐ **BẮT BUỘC** | **15 phút** | **Chỉ xem kỹ các slide:** `2, 5, 8, 12, 13, 15, 19, 22, 24, 29, 31, 32, 35`. Bỏ qua slide tiêu đề/thống kê marketing. Đây là tài liệu **cập nhật nhất** (2023) về hệ sinh thái **DSF + AppSec**. |
| **3** | [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) *(Bản dịch đầy đủ 4/4 trang PDF 2024)* | ⭐⭐ **NÊN ĐỌC** | **5 phút** | Nhớ 2 dòng máy (`X2530/X4530/X6530` & `M180`), TPS chuẩn vs TPS với **DSF Hub** (tăng 2.4–2.6×). |
| **4** | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md) *(Bản dịch đầy đủ 27/27 trang PDF 2024)* | ⭐⭐ **NÊN ĐỌC** | **5 phút** | Bản dịch nguyên văn đủ 10 phần & Phụ lục A–E. Đọc kỹ Phần 03 (SLA), Phần 05 (Mở case), Phần 08 (RMA) và Phụ lục A (Điều khoản loại trừ). |
| **5** | [Imperva DAM_gpkt_03022013 (2).docx](file:///d:/Engify/docs/security_db/Imperva/Imperva%20DAM_gpkt_03022013%20%282%29.docx) *(2013, Tiếng Việt)* | ⭐ **LƯỚT NHANH** | **3 phút** | **Bỏ qua** cấu hình server IBM/V2500 cũ. Chỉ lấy ý so sánh **Agent Global Mode** vs **SPAN + Agent Local Mode** (đã trích ở Mục 3 bên dưới). |
| **6** | [DS_SecureSphere_DSG0707LK.pdf](file:///d:/Engify/docs/security_db/Imperva/DS_SecureSphere_DSG0707LK.pdf) *(2007, rất cũ)* — **[Bản dịch đầy đủ](file:///d:/Engify/docs/security_db/DS-SecureSphere-DSG0707LK-VI.md)** | ⭐ **LƯỚT NHANH** | **2 phút** | **Bỏ qua hoàn toàn trang 4** (phần cứng 2007 lỗi thời). Chỉ nhớ 3 khái niệm ở trang 2–3: **UUT**, **CAV**, **WAF+DBF correlation** (đã trích ở Mục 5 bên dưới). |
| **7** | [DB FW.docx](file:///d:/Engify/docs/security_db/Imperva/DB%20FW.docx) *(1 trang, Tiếng Việt)* | ⭐ **LƯỚT NHANH** | **1 phút** | Bản gạch đầu dòng ngắn gọn + ví dụ chia license 25/50 agent theo từng site. |
| **✕** | Thư mục `Imperva\Imperva\` và `Imperva\New folder\` | ❌ **BỎ QUA** | **0 phút** | `Imperva\Imperva\` là bản copy trùng lặp; `New folder` là tài liệu SAN 2015 / ảo hóa dữ liệu, không liên quan DAM. |

---

## 2. Tại sao Firewall mạng & Native Audit không đủ? *(Bản chất bài toán ở Bank)*

Tổng hợp từ *MiSoft Proposal* + *MTech Overview 2023*:
1. **Network Firewall / IPS bị "mù" ở tầng SQL:** Chỉ kiểm soát IP và Port, không hiểu câu lệnh SQL đang `SELECT`/`DELETE`/`DROP` bảng dữ liệu nhạy cảm nào, cũng không kiểm soát được App nằm cùng mạng LAN hay DBA đăng nhập trực tiếp vào máy chủ DB.
2. **Native Audit của DB có 3 điểm yếu chết người:**
   - Gây **suy giảm hiệu năng** máy chủ CSDL nếu bật đầy đủ;
   - **DBA có thể tự sửa/xóa log** → vi phạm nguyên tắc **Phân tách trách nhiệm (Separation of Duties)** trong kiểm toán NHNN, PCI-DSS, ISO 27001;
   - Mỗi loại DB (Oracle, MSSQL, DB2, Postgres, MySQL...) xuất log một kiểu khác nhau, rất khó tổng hợp.
3. **4 chuỗi lỗ hổng dẫn đến lộ lọt dữ liệu (Slide 8 MTech):**
   - *Insider Threat (DBA / nhân sự nội bộ)* → đánh cắp dữ liệu (*Exfiltration*);
   - *Shared Credentials (dùng chung tài khoản)* → mất dấu vết kiểm toán (*Failed Audit*);
   - *Lenient Entitlements (phân quyền quá rộng)* → leo thang đặc quyền không bị phát hiện;
   - *Misconfigured Database* → lộ thông tin đăng nhập / lỗ hổng chưa vá.
4. **Hội chứng "Noise" làm quá tải SIEM (Slide 9 MTech):** Đẩy thô hàng triệu câu SQL/ngày vào SIEM không mang lại khả năng quan sát (*visibility*) vì thiếu ngữ cảnh (bảng đó có chứa dữ liệu nhạy cảm không? user đó có bình thường không?).

---

## 3. Kiến trúc Triển khai Imperva: Truyền thống (DAM) vs Hiện đại (DSF)

### 3.1. Kiến trúc 3 lớp cốt lõi (On-Premises DAM — Slide 35 MTech & MiSoft)

```mermaid
flowchart TB
    subgraph DataLayer["1. Tầng CSDL - On-Premises"]
        App["Ứng dụng / Web App"]
        DBA["DBA / Privileged User"]
        App2["Ứng dụng 2"]
        DB1["DB Server 1 + DB Agent"]
        DB2["DB Server 2 + DB Agent"]
    end

    subgraph AnalysisLayer["2. Tầng Phân tích - Gateway Cluster N+1"]
        GW1["Imperva Gateway X2530/X4530/X6530"]
        GW2["Imperva Gateway X2530/X4530/X6530"]
        DRA["Data Risk Analytics - DRA"]
    end

    subgraph MgmtLayer["3. Tầng Quản trị và Tích hợp"]
        MX["Management Server MX - M180"]
        Admin["Security Admin - Web UI"]
        Storage["Long-Term Storage - NAS/SAN/NFS"]
        Eco["SIEM, LDAP, Ticketing ITSM"]
    end

    App -->|SQL qua mạng| DB1
    DBA -->|Local, SSH, Console| DB1
    App2 -->|SQL qua mạng| DB2

    DB1 -->|Traffic và Events| GW1
    DB2 -->|Traffic và Events| GW2
    GW1 -->|Phân tích hành vi ML| DRA

    GW1 -->|Audit và Policy| MX
    GW2 -->|Audit và Policy| MX
    Admin -->|Quản trị| MX
    MX -->|Lưu trữ dài hạn| Storage
    MX -->|Đẩy cảnh báo| Eco
```

- **DB Agent:** Cài trực tiếp lên DB Server. **Không** tự phân tích SQL nặng mà chỉ thu thập sự kiện gửi về Gateway xử lý → tiêu tốn rất ít CPU (**~3%–7% CPU**).
- **Gateway (`X2530/X4530/X6530`):** Bộ máy phân tích giao thức SQL, áp policy cảnh báo/chặn, lưu đệm audit; thường chạy **Cluster (N+1)** để dự phòng HA.
- **Management Server (`MX` trên `M180`):** Cấu hình tập trung, quản lý policy/gateway/agent, báo cáo tuân thủ, đẩy log ra Storage dài hạn & SIEM. *(Hệ thống cực lớn có thêm **SOM** quản trị nhiều MX).*
- **Data Risk Analytics (`DRA`):** Máy chủ phân tích hành vi bằng **Machine Learning** để phát hiện bất thường và gom thành sự cố ưu tiên cho SOC.

### 3.2. Các Mô hình Triển khai (rất hay hỏi phỏng vấn & thiết kế!)

| Mô hình | Cách hoạt động | Ưu điểm | Nhược điểm / Lưu ý |
| :--- | :--- | :--- | :--- |
| **1. Agent Global Mode + Gateway Collector** *(Phổ biến nhất ở Bank)* | Agent bắt **cả traffic qua mạng lẫn local DBA** (kể cả mã hóa **TLS/SSL**), gửi về Gateway phân tích và ra lệnh chặn nếu vi phạm. | Bắt được 100% traffic (kể cả TLS & local), triển khai dễ cho DB phân tán, có thể chặn/ngắt phiên. | Tốn khoảng 3%–7% CPU trên DB Server (cần cấu hình ngưỡng an toàn CPU). |
| **2. Switch SPAN (Sniffing) + Agent Local Mode** *(Mô hình kết hợp trong file GPKT 2013)* | Gateway cắm cổng **SPAN/Mirror** của Switch để bắt traffic mạng từ App; Agent chạy **Local mode** chỉ bắt DBA đăng nhập trực tiếp trên server. | **Giảm tải tối đa cho DB Server** (vì phần lớn traffic là từ App đã do Gateway bắt ngoài mạng). | Không giải mã được traffic mạng dùng TLS 1.3 nếu không có key/agent; chế độ SPAN thuần không chặn inline gói tin. |
| **3. Inline (Bridge / Reverse Proxy)** | Đặt Gateway trực tiếp trên đường mạng đi vào DB (có cổng **Fail-open**). | Chặn tức thời ở tầng mạng mà không cần sửa App/DB. | Phức tạp khi đi dây mạng Data Center, yêu cầu thiết kế HA/bypass nghiêm ngặt; không bắt được local login của DBA nếu không có Agent. |
| **4. Kiến trúc DSF Hub hiện đại (Slide 12 MTech)** | Kết hợp **Agent Gateway Cluster** (On-prem) + **Agentless Gateways** (Cloud: AWS CloudWatch, Azure EventHub, GCP PubSub, Snowflake, MongoDB Atlas) → đổ tập trung về **Imperva DSF Hub (Sonar)**. | Phủ cả **On-prem + Multi-cloud + Files**; tăng công suất Gateway lên **2.4×–2.6×** (`X6530`: 25K → 60K TPS); tích hợp sẵn SIEM, CMDB (ServiceNow), Data Masking. | Cần thêm thành phần DSF Hub trong kiến trúc tổng thể. |

---

## 4. Khung 5 Bước Bảo vệ Dữ liệu (Imperva Data Protection Framework)

Toàn bộ các tính năng trải dài trong cả 7 file thực chất quy về đúng **5 bước khép kín** *(Slide 15–33 MTech + MiSoft)*:

### Bước 1: Identify — Nhận diện dữ liệu nhạy cảm & Rủi ro
- **1a. Discovery & Classification:** Quét toàn mạng/cloud tìm mọi CSDL *(kể cả DB "lậu" — Rogue instances)* và đánh dấu bảng/cột chứa dữ liệu nhạy cảm (PII, thẻ tín dụng, CCCD/SSN...) bằng **Từ điển (Dictionary)** và **Regex (Pattern Matching)**.
- **1b. Vulnerability Assessment (VA):** Chạy **>1,500 bài kiểm tra** theo chuẩn **CIS, DISA STIG, PCI-DSS, SOX, HIPAA, CVE** (tìm bản vá thiếu, mật khẩu mặc định, cấu hình yếu) và chấm điểm rủi ro theo **CVSS (NIST)** kết hợp độ nhạy cảm dữ liệu.
- **1c. User Rights Management (URM):** Trả lời 4 câu hỏi trong 1 bảng duy nhất: **Ai? (User) — Có quyền gì? (Rights) — Trên dữ liệu nhạy cảm không? (Sensitivity) — Lần cuối dùng khi nào? (Usage)**. Giúp phát hiện tài khoản ngủ đông (*dormant account*), nhân viên không phải DBA nhưng có đặc quyền hệ thống, hoặc quyền cấp quá tay (*excessive privileges*).

### Bước 2: Ensure Compliant Behavior — Thiết lập chính sách & Cảnh báo thời gian thực
- Áp dụng **Audit Policies** (có sẵn mẫu cho PCI-DSS, SOX, HIPAA, GDPR, ISO hoặc tùy biến theo bảng/user/role/IP).
- **Real-time Alerts** ghi nhận đủ **5W1H**: *When, Where, Who, How (tool nào như SSMS/SQLPlus/Toad), What (câu SQL), Why (ngữ cảnh enrichment)*.

### Bước 3: Audit — Ghi vết độc lập & Báo cáo tuân thủ
- **Complete Audit Trail** độc lập hoàn toàn với DBMS (DBA không xóa được), **mã hóa & ký số** đảm bảo tính toàn vẹn làm bằng chứng điều tra (*forensic*).
- **5 nhóm cần Audit theo chuẩn PCI-DSS / ISO:**
  1. *System Access* (Login thành công/thất bại, đổi user/role/password);
  2. *Data Access* (`SELECT` dữ liệu nhạy cảm);
  3. *Data Changes* (`INSERT`, `UPDATE`, `DELETE` — DML);
  4. *Privileged User Activity* (mọi thao tác của DBA);
  5. *Schema Changes* (`CREATE`, `DROP`, `ALTER`, `GRANT`, `REVOKE` — DDL/DCL).
- Hỗ trợ lưu trữ phân tầng (Archiving/Purging theo quy định lưu log nhiều năm) và xuất báo cáo tự động/API/ELK.

### Bước 4: Secure — Phòng vệ chủ động & Phân tích hành vi bằng AI/ML
- **Security Policies & Virtual Patching:** Ngăn chặn **SQL Injection, Buffer Overflow, Brute Force**, kiểm tra hợp lệ giao thức SQL (*SQL Protocol Validation*), chặn thao tác trái quyền hoặc chặn kết quả truy vấn chứa dữ liệu nhạy cảm. **Virtual Patching** bảo vệ lỗ hổng DB ngay lập tức trong lúc chờ DBA có lịch downtime để vá thật.
- **Dynamic Profiling:** Tự học hành vi chuẩn (*whitelist*) của từng user/ứng dụng (đối tượng hay truy cập, giờ làm việc, công cụ kết nối) → phát hiện/chặn ngay khi lệch chuẩn.
- **Data Risk Analytics (DRA — Machine Learning):** Hoạt động tại giao điểm **USER × DATA** để tự động bắt **8 bất thường kinh điển** *(MiSoft trang 7 & MTech slide 29–32)*:
  1. *Database Service Account Abuse* (dùng tài khoản dịch vụ của app để truy cập tay);
  2. *Suspicious Application Data Access* (user thường đọc trực tiếp bảng chỉ dành cho app);
  3. *Machine Takeover* (tài khoản DB đăng nhập từ máy tính lạ — dấu hiệu bị đánh cắp);
  4. *Excessive Database Record Access* (kéo số lượng bản ghi lớn bất thường);
  5. *Excessive Multiple Database Access* (vd: 1 user truy cập 29 DB trong 2 giờ 45 phút);
  6. *Excessive Failed Logins from Application Server*;
  7. *Database Access at Non-standard Time* (truy cập ngoài giờ làm việc);
  8. *Suspicious Database Command Execution* (lệnh DB đáng ngờ).

### Bước 5: Remediate — Điều tra & Phản ứng sự cố
- Xếp hạng sự cố theo điểm rủi ro (*Critical / High*), diễn giải bằng **ngôn ngữ tự nhiên dễ hiểu** để kỹ sư SOC không cần là chuyên gia DB vẫn nắm ngay chuyện gì đang xảy ra và xử lý nhanh.

---

## 5. Bộ Từ điển 7 Thuật ngữ "Ăn Tiền" cần nhớ ngay

1. **Universal User Tracking (UUT):** Ánh xạ được *người dùng thật trên tầng Web/App* với *câu SQL thực thi dưới DB* — giải quyết bài toán **Connection Pooling** (khi mọi query từ App vào DB chỉ dùng chung 1 tài khoản `app_user`).
2. **Correlated Attack Validation (CAV):** Tương quan nhiều vi phạm từ nhiều lớp (lệch Profile + khớp Signature tấn công) để khẳng định chắc chắn đó là tấn công thật, giảm tối đa cảnh báo giả (*false positive*).
3. **WAF + DBF Correlation (Protecting All Paths to Data — Slide 2 MTech):** Imperva mạnh ở chỗ bảo vệ **cả chuỗi**: Ngoài mạng (*Cloud WAF, DDoS 3s SLA, Bot Protection, API Security*) → Trong mạng (*WAF Gateway, RASP*) → Tầng dữ liệu (*DAM, DBF, DRA, DSF, File Security, Masking/Encryption*), và tương quan sự kiện Web với DB trên cùng hệ thống quản trị.
4. **Virtual Patching:** Lớp khiên chặn khai thác lỗ hổng CVE ngay tại Gateway mà chưa cần tắt DB để vá bản vá của hãng DBMS.
5. **Separation of Duties (SoD):** Nhóm Security/Audit vận hành Imperva độc lập với nhóm DBA — DBA vận hành CSDL nhưng không thể tắt hay xóa log giám sát của chính mình.
6. **ADC (Application Defense Center):** Đội ngũ nghiên cứu bảo mật của Imperva, liên tục cập nhật gói chữ ký tấn công SQL, mẫu báo cáo tuân thủ, quy tắc đánh giá lỗ hổng (nhớ bật thông báo **ADC content updates** trong Portal).
7. **DSF Hub (Sonar) vs MX truyền thống:** `MX` quản trị tập trung cụm Gateway/Agent On-prem; `DSF Hub` là nền tảng thế hệ mới hợp nhất dữ liệu bảo mật của cả On-prem + Cloud (Agentless) + phân tích lớn, đồng thời giúp giải phóng tải cho Gateway (tăng TPS 2.4–2.6×).

---

## 6. Checklist 30 Phút "Quét Sạch" Toàn Bộ Kho Tài Liệu Hiện Có

Nếu bạn muốn lướt tận mắt các file gốc thật nhanh mà không sa đà:
- **Phút 0–10:** Mở [Imperva DB Security Solution proposal.pdf](file:///d:/Engify/docs/security_db/Imperva/MiSoft/Imperva%20DB%20Security%20Solution%20proposal.pdf) — đọc lướt 8 trang, dừng kỹ ở **sơ đồ trang 3** và **bảng PCI/ISO trang 5**.
- **Phút 10–22:** Mở [DBF Overview_MTVNHCM_Aug2023.pdf](file:///d:/Engify/docs/security_db/Imperva/From%20MTech/DBF%20Overview_MTVNHCM_Aug2023.pdf) — cuộn thẳng tới đúng **6 slide "đinh"**:
  - **Slide 2:** Bức tranh AppSec + DataSec toàn diện.
  - **Slide 12:** Kiến trúc DSF Hub (Cloud + On-prem).
  - **Slide 15:** Khung 5 bước bảo vệ dữ liệu.
  - **Slide 19:** Bảng User Rights Management (Who/What/Sensitive/When).
  - **Slide 31–32:** Giao diện cảnh báo thực tế của DRA.
  - **Slide 35:** Kiến trúc On-prem DAM không dùng DSF (so sánh trực tiếp với Slide 12!).
- **Phút 22–30:** Đọc lại **Mục 2.1 + Mục 4** trong [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) và **Mục 8** trong [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md).

**Xong 30 phút này là bạn chính thức "tốt nghiệp" 100% thư mục tài liệu nội bộ và sẵn sàng bước thẳng sang 3 link Docs kỹ thuật Thales `v14.19`!**
