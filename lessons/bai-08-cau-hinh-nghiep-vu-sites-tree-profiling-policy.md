# BÀI 8 (A–Z DEEP DIVE): Cấu hình Nghiệp vụ trên Imperva MX — Sites Tree, Classification, VA/URM, Dynamic Profiling, Audit & Security Policy

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 2: Chuyên sâu Kỹ thuật Imperva DAM & DSF (`v14.19`)
- **Mức độ:** Từ số 0 → Senior Implementation Engineer (Cấu hình Nghiệp vụ & Go-Live Ngân hàng)
- **Tài liệu gốc đối chiếu:** [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [DS-SecureSphere-DSG0707LK-VI.md](file:///d:/Engify/docs/security_db/DS-SecureSphere-DSG0707LK-VI.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md) | Imperva DAM `v14.19` User Guide

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

Sau khi bạn đã hoàn tất cài đặt phần cứng/VM (`M180`, `X2530/X4530/X6530`), dựng HA, cài **DB Agent** lên các máy chủ Oracle/MSSQL/PostgreSQL và thấy trạng thái `Running / Green` trên MX, đó mới chỉ là **50% chặng đường**. 50% còn lại — phần quyết định khách hàng Ngân hàng có **ký nghiệm thu UAT** và **dùng được hệ thống hằng ngày hay không** — chính là **Cấu hình Nghiệp vụ trên Management Server (MX)**.

Trong thực tế triển khai tại các Ngân hàng Việt Nam, 3 "thảm họa" phổ biến nhất của kỹ sư thiếu kinh nghiệm ở giai đoạn Policy là:
1. **Bật Audit "ghi tất tần tật" (`Audit All`)** trên Core Banking (hàng chục nghìn TPS) → chỉ sau 48 giờ làm **đầy 100% ổ đĩa MX/NAS** và **vỡ tung hạn mức EPS của SIEM**, bị khách hàng bắt tắt gấp toàn bộ Audit!
2. **Xây cây `Sites Tree` lộn xộn** (gộp chung PROD và UAT, đặt tên theo IP khó nhớ) → đến kỳ kiểm toán PCI-DSS / NHNN không tách nổi báo cáo riêng cho vùng dữ liệu thẻ và Core Banking.
3. **Nóng vội bật `Blocking (TCP RST)` ngay khi chưa qua giai đoạn Learning / Tuning** → chặn nhầm 1 câu query hợp lệ của Job chạy cuối ngày (*End-of-Day / EOD Batch*) → làm treo chốt sổ toàn Ngân hàng (sự cố Severity 1)!

**Học xong bài này, bạn sẽ làm chủ trọn vẹn từ A–Z:**
1. Cách thiết kế **Sites Tree** 4 cấp chuẩn Ngân hàng (`Site → Server Group → DB Service → Application`) tận dụng cơ chế kế thừa Policy.
2. Quy trình chạy **Discovery & Data Classification** (tìm Rogue DB, gắn nhãn dữ liệu nhạy cảm PII/PAN/CCCD bằng Dictionary & Regex).
3. Cách vận hành **Vulnerability Assessment (VA)** (>1,500 bài quét CIS/STIG/PCI/CVSS) và **User Rights Management (URM)** để bắt Dormant Account & Excessive Privileges.
4. Bản chất **Dynamic Profiling** (Learning Mode → Lock/Protect Mode) và 5 thành phần hồ sơ hành vi.
5. Kỹ thuật thiết kế **5 nhóm Audit Policy bắt buộc** chuẩn PCI-DSS/ISO/NHNN kết hợp **Lọc nhiễu (Noise Reduction) & Gộp sự kiện (Aggregation)**.
6. Thiết kế **Security Policies, Virtual Patching, CAV, Action Sets** và **lộ trình 3 pha từ Alert-only lên Blocking an toàn tuyệt đối**.
7. Tự động hóa **Báo cáo Tuân thủ (Compliance Reporting)** và quy trình ký duyệt (*Sign-off*).

---

## 2. Giải phẫu Kiến thức từ A–Z (Deep Dive)

![Cây tài nguyên Sites Tree và Pipeline cấu hình nghiệp vụ 5 bước trên Imperva MX](./assets/bai08-sites-tree-and-policy-pipeline.svg)

### 2.1. Tổ chức Cây Tài nguyên `Sites Tree` Chuẩn Dự án Ngân hàng

Trên giao diện web quản trị **Imperva MX (`Main > Setup > Sites`)**, mọi tài sản CSDL đều được tổ chức theo cấu trúc cây phân cấp đúng **4 tầng** từ ngoài vào trong. Hiểu sai 4 tầng này sẽ khiến bạn cấu hình trùng lặp hàng trăm lần khi dự án mở rộng từ 20 lên 200 DB.

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:10%;">Cấp bậc</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:20%;">Đối tượng trên MX</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:35%;">Ý nghĩa kỹ thuật &amp; Vai trò</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:35%;">Ví dụ đặt tên chuẩn tại Ngân hàng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 8px; border-radius:4px; font-weight:700;">Cấp 1</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Site</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Ranh giới cao nhất: thường đại diện cho <strong>Data Center (DC / DR)</strong> hoặc <strong>Môi trường (PROD / UAT / DEV)</strong>.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>SITE-DC-HCM-PROD</code><br><code>SITE-DR-HN-PROD</code><br><code>SITE-DC-HCM-UAT</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">Cấp 2</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Server Group</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Gom các máy chủ DB thuộc <strong>cùng 1 khối nghiệp vụ / cùng cụm HA</strong> (Oracle RAC 2–4 node, MSSQL AlwaysOn AG) và cùng yêu cầu tuân thủ (vd: vùng PCI-DSS).</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>SG-CORE-BANKING</code><br><code>SG-CARD-PCIDSS</code><br><code>SG-DIGITAL-EBANKING</code></td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">Cấp 3</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Database Service</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Định danh <strong>1 thực thể CSDL cụ thể</strong> (DBMS Type + IP/VIP/SCAN IP + Port + SID/Service Name). Đây là nơi gắn <strong>DB Agent / Gateway, Audit Policy, VA Scan &amp; Security Policy</strong>.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>SVC-ORA-T24-1521</code><br><code>SVC-MSSQL-LOS-1433</code><br><code>SVC-PG-MBANK-5432</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">Cấp 4</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Application</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tầng con bên dưới Service để tách riêng <strong>Dynamic Profiling</strong> và <strong>Universal User Tracking (UUT)</strong> cho từng ứng dụng hoặc nhóm nghiệp vụ cùng dùng chung 1 DB.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>APP-CORE-T24</code><br><code>APP-REPORT-BI</code><br><code>APP-DBA-ADMIN</code></td>
    </tr>
  </tbody>
</table>

**3 Quy tắc "vàng" khi dựng Sites Tree cho dự án Ngân hàng:**
1. **Tận dụng kế thừa (Policy Inheritance):** Gắn các chính sách dùng chung (như *Audit Privileged Users*, *Audit Schema Changes*) ở cấp **Server Group** thay vì gán thủ công vào từng Service. Sau này Bank mở rộng thêm Node 3 Oracle RAC vào Server Group, chính sách tự động áp xuống không bao giờ bị sót!
2. **Tách biệt hoàn toàn `PROD` và `UAT/DEV` ở cấp `Site`:** Dev thường xuyên chạy `DROP TABLE`, `ALTER`, test lỗi đăng nhập sai trên UAT. Nếu để chung Server Group với PROD, cảnh báo giả từ UAT sẽ nhấn chìm SOC và làm sai lệch báo cáo tuân thủ PROD.
3. **Xử lý Cụm Cluster (Oracle RAC / MSSQL AlwaysOn):** Gom tất cả các node vật lý của cùng 1 cụm RAC vào **1 Database Service duy nhất** (khai báo tất cả IP node + SCAN IP trong mục *Protected IPs* của Service đó) để mọi câu lệnh SQL dù chạy trên Node 1 hay Node 2 đều ghi vào cùng 1 lịch sử Audit và cùng 1 Dynamic Profile!

---

### 2.2. Bước 1 Pipeline: Discovery & Data Classification (Khám phá & Phân loại Dữ liệu)

Bạn **không thể bảo vệ thứ mà bạn không biết nó nằm ở đâu**. Slide 11 & 17 tài liệu MTech chỉ ra: trung bình mất tới **206 ngày** để phát hiện rò rỉ dữ liệu nếu tổ chức không biết dữ liệu nhạy cảm đang nằm ở bảng nào, máy chủ nào.

#### A. Database Discovery (Tìm kiếm CSDL & Bắt "Rogue DB")
- **Cơ chế:** Imperva MX thực hiện quét dải mạng nội bộ (vd `10.10.50.0/24`) trên các cổng DBMS chuẩn và không chuẩn (`1521, 1433, 5432, 3306, 50000...`) kết hợp fingerprinting giao thức để phát hiện mọi máy chủ CSDL đang chạy.
- **Giá trị thực chiến:** Phát hiện các **Rogue Databases (CSDL "lậu" / Shadow IT)** — ví dụ: một lập trình viên tự dựng 1 con PostgreSQL trên máy test rồi copy nguyên bảng `CUSTOMERS` từ PROD sang để debug nhưng không báo bộ phận An toàn thông tin!
- **Lịch chạy:** Thiết lập chạy tự động định kỳ (*Repeat on Schedule*, ví dụ hàng tuần vào Chủ nhật 02:00 sáng) và gửi cảnh báo ngay nếu phát hiện IP/Instance mới chưa nằm trong `Sites Tree`.

#### B. Data Classification (Phân loại Dữ liệu Nhạy cảm)
Sau khi có danh sách DB, MX dùng 1 tài khoản DB chỉ đọc (**Read-only Discovery/Scan User**) kết nối vào từng CSDL (qua cổng `1521/1433/5432` đã mở ở Port Matrix Bài 2) để quét metadata và lấy mẫu dữ liệu (*sampling*, thường chỉ đọc vài chục đến vài trăm dòng đầu mỗi bảng để **không gây tải cho DB PROD**).

Imperva kết hợp **2 kỹ thuật song song** để tránh bỏ sót và tránh nhận nhầm:
1. **Dictionary Matching (So khớp Từ điển tên bảng/cột):** Tìm các cột có tên gợi ý như `CARD_NUMBER`, `PAN`, `CCCD`, `CMND`, `NATIONAL_ID`, `PHONE`, `EMAIL`, `SALARY`, `BALANCE`, `TAX_CODE`.
2. **Regex / Content Pattern Matching & Checksum (So khớp nội dung dữ liệu thật):** Ngay cả khi lập trình viên đặt tên cột đánh đố là `COL_01` hay `EXT_INFO`, Imperva vẫn đọc mẫu giá trị bên trong:
   - **Thẻ thanh toán (PAN — PCI-DSS):** Khớp định dạng 13–19 chữ số (Visa đầu `4`, Mastercard đầu `51–55`, JCB đầu `35`) **KÈM kiểm tra thuật toán Luhn Checksum** (loại bỏ ngay các chuỗi số ngẫu nhiên như mã hóa đơn không thỏa Luhn!).
   - **CCCD Việt Nam (12 chữ số — Nghị định 13/2023/NĐ-CP về Bảo vệ Dữ liệu Cá nhân):** Khớp biểu thức chính quy đặc thù Việt Nam (3 số đầu mã tỉnh `001–096`, số thứ 4 mã giới tính/thế kỷ `0–9`, 2 số năm sinh, 6 số ngẫu nhiên).

👉 **Đầu ra quan trọng nhất của Classification:** Kết quả phân loại sẽ tự động gom các bảng/cột nhạy cảm vào các nhóm **Sensitive Data Groups** (ví dụ: `GRP_PCI_CARDHOLDER`, `GRP_PII_CUSTOMERS`, `GRP_FIN_ACCOUNTS`). Từ đây, thay vì phải gõ tay tên 500 bảng vào Audit Policy, bạn chỉ cần viết 1 luật duy nhất: *"Audit mọi lệnh `SELECT` vào nhóm `GRP_PCI_CARDHOLDER`"* — cực kỳ gọn gàng và tự cập nhật khi Bank tạo thêm bảng mới!

---

### 2.3. Bước 2 Pipeline: Vulnerability Assessment (VA) & User Rights Management (URM)

#### A. Vulnerability Assessment (VA — Đánh giá Lỗ hổng CSDL)
- **Thư viện chuẩn:** Imperva tích hợp sẵn **hơn 1,500 bài kiểm tra bảo mật (Tests)** được đội nghiên cứu **ADC** cập nhật liên tục, bám sát các khung chuẩn: **CIS Benchmarks**, **DISA STIG**, **PCI-DSS**, **SOX**, **HIPAA**, và cơ sở dữ liệu lỗ hổng **CVE**.
- **5 mảng VA kiểm tra sâu bên trong DBMS:**
  1. *Software Flaws / Missing Patches:* Phiên bản Oracle/MSSQL đang chạy có thiếu bản vá Critical Patch Update (CPU) nào không?
  2. *Weak Passwords & Authentication:* Tài khoản mặc định (`SCOTT/TIGER`, `sa` mật khẩu yếu, `DBSNMP`), tài khoản chưa bật chính sách khóa sau `N` lần đăng nhập sai.
  3. *Insecure Configuration:* Bật `xp_cmdshell` trên MSSQL, bật `UTL_FILE` / `UTL_HTTP` bừa bãi trên Oracle, chưa bật mã hóa truyền dẫn TLS.
  4. *Excessive Privileges:* Gán quyền `PUBLIC` cho các gói hệ thống nguy hiểm, cấp `DBA` / `sysadmin` quá rộng.
  5. *External Objects:* Liên kết `DB Link` trỏ tới DB không tin cậy hoặc file OS permissions lỏng lẻo.
- **Chấm điểm rủi ro thông minh:** Imperva dùng điểm **CVSS (NIST)** kết hợp với **mức độ nhạy cảm của dữ liệu** (từ Bước 1). Cùng 1 lỗ hổng thiếu bản vá, nhưng trên DB Core chứa dữ liệu thẻ sẽ được ưu tiên mức **Critical**, còn trên DB danh mục công khai chỉ là **Medium**.

#### B. User Rights Management (URM — Quản lý Quyền Người dùng)
Theo Slide 19 tài liệu MTech, sức mạnh "ăn tiền" của Imperva là **Góc nhìn Hợp nhất (Unified View)** kết nối dữ liệu từ 3 nguồn (`Classification` + `URM Scan` + `DAM Real-time Usage`) vào **1 bảng duy nhất trả lời đủ 4 câu hỏi**:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:20%;">Câu hỏi URM</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Nguồn dữ liệu</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Ví dụ thực tế trên MX</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:30%;">Rủi ro phát hiện được</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>1. WHO?</strong> (Ai?)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">URM + Active Directory</td>
      <td style="padding:9px 12px; border:1px solid #334155;">User <code>hung.nv</code> — Phòng <code>IT-Dev</code></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Nhân sự đã nghỉ việc hoặc chuyển phòng ban nhưng tài khoản DB chưa bị khóa!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>2. WHAT RIGHTS?</strong> (Quyền gì?)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">URM Privilege Scan</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>SELECT, UPDATE</code> trên bảng <code>BILLS.CUSTOMER</code> + <code>DBA Role</code></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Excessive Privileges:</strong> Dev nhưng lại có quyền sửa dữ liệu PROD hoặc quyền hệ thống của DBA.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>3. IS SENSITIVE?</strong> (Có nhạy cảm?)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Data Classification</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Sensitive — Credit Card / PII</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Giúp phân biệt ngay quyền trên bảng nhạy cảm cần thu hồi gấp so với bảng danh mục bình thường.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>4. WHEN LAST USED?</strong> (Dùng lần cuối?)</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>DAM Activity Monitoring</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Object Last Used: 2025-04-12</code> (&gt; 180 ngày không dùng!)</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Dormant Account / Unused Rights:</strong> Có quyền cực lớn nhưng nửa năm không dùng → đề xuất <code>REVOKE</code> ngay để thu hẹp bề mặt tấn công!</td>
    </tr>
  </tbody>
</table>

---

### 2.4. Bước 3 Pipeline: Dynamic Profiling (Lập hồ sơ Hành vi Động)

Tại sao không viết luật thủ công kiểu *"User A chỉ được chạy 300 câu SQL này"*? Vì một hệ thống Core Banking có hàng nghìn bảng và hàng chục nghìn mẫu truy vấn thay đổi sau mỗi đợt nâng cấp ứng dụng — viết tay là bất khả thi!

**Dynamic Profiling** giải quyết bài toán này bằng cơ chế tự động học (*Adaptive Learning*) theo chu trình **2 pha bắt buộc**:

1. **Pha 1 — Learning Mode (Chế độ Học — Khuyến nghị tối thiểu 2–4 tuần, BẮT BUỘC quét qua ít nhất 1 chu kỳ cuối tháng EOM):**
   - Gateway quan sát mọi câu SQL chạy thật trong môi trường PROD (đã được chuẩn hóa loại bỏ hằng số tham số — ví dụ `SELECT * FROM acc WHERE id = 101` và `id = 205` được gom chung thành 1 mẫu truy vấn chuẩn `SELECT * FROM acc WHERE id = ?`).
   - MX tự xây dựng 1 **Hồ sơ chuẩn (Verified Baseline Profile / Whitelist)** gồm đúng **5 thành phần cốt lõi** (theo Datasheet SecureSphere):
     1. **Database Objects (Đối tượng CSDL):** Những câu query mẫu, stored procedures, thao tác SQL, bảng và đối tượng hệ thống nào được phép gọi.
     2. **Users (Người dùng):** Tách biệt rõ hồ sơ cho từng nhóm: *End-user*, *Application Service Account*, và *DBA/Admin*.
     3. **Normal Business Activities & Transactions (Hoạt động Nghiệp vụ Bình thường):** Chuỗi thao tác đặc trưng của từng nghiệp vụ — ngăn hành vi dùng quyền hợp pháp cho mục đích bất hợp pháp (vd: chuyên viên Marketing chỉ hay đọc bảng `ADDRESS`, đột nhiên đọc bảng `CREDIT_CARDS`).
     4. **Time of Day and Location (Thời gian & Vị trí):** Khung giờ làm việc chuẩn (vd `08:00–18:00` Thứ 2–Thứ 6) và dải IP nguồn hợp lệ.
     5. **Application / Access Method (Ứng dụng / Công cụ Truy cập):** Công cụ kết nối hợp lệ (vd: tài khoản `app_t24` chỉ được phép kết nối qua `JDBC Thin Client` từ IP App Server, **cấm tuyệt đối** kết nối bằng `TOAD`, `SQL Developer`, `DBeaver`, `sqlplus` từ máy trạm nhân viên!).
2. **Pha 2 — Lock / Protect Mode (Khóa Hồ sơ & Giám sát Sai lệch):**
   - Sau khi Security Admin và chủ sở hữu ứng dụng rà soát xong hồ sơ đã học (xóa bỏ những hành vi bất thường lọt vào lúc học), chuyển Profile sang trạng thái **Locked (Protected)**.
   - Từ thời điểm này, **bất kỳ truy vấn, bảng, công cụ, IP hay khung giờ nào nằm NGOÀI hồ sơ** sẽ lập tức kích hoạt cảnh báo (*Profile Deviation Alert*) — kể cả đó là cuộc tấn công **Zero-Day SQL Injection** chưa hề có chữ ký nhận diện!
   - *(Lưu ý thực chiến: Mỗi khi Bank chuẩn bị release phiên bản App mới có thêm bảng/query mới, phải bật chế độ **Update/Re-learning** trong thời gian kiểm thử hoặc phê duyệt bổ sung mẫu query mới vào Profile để tránh bùng nổ cảnh báo giả!)*

---

### 2.5. Bước 4 Pipeline: Thiết kế Audit Policies Chuẩn & Kỹ thuật Lọc nhiễu (Noise Reduction)

#### A. 5 Nhóm Audit Policy Bắt buộc Chuẩn PCI-DSS / ISO 27001 / NHNN
Mọi bộ hồ sơ thiết kế LLD cho Ngân hàng đều phải chứng minh hệ thống Imperva DAM ghi vết đầy đủ **5 nhóm sự kiện bắt buộc** sau (độc lập với Native Audit của DB để đảm bảo **Separation of Duties — DBA không thể tự xóa log**):

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:6%;">#</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Nhóm Audit Bắt buộc</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Sự kiện &amp; Lệnh SQL cần ghi nhận</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:34%;">Phạm vi áp dụng &amp; Chiến lược tối ưu</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">System Access</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đăng nhập thành công (<code>Login</code>), đăng nhập thất bại (<code>Failed Login</code>), đăng xuất, đổi mật khẩu, khóa/mở tài khoản.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ghi <strong>100%</strong> Failed Login; với Login thành công của App Pool dày đặc nên bật <strong>Aggregation</strong> theo phiên/phút.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Data Access</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Lệnh đọc dữ liệu (<code>SELECT</code>, <code>FETCH</code>, thực thi báo cáo) trên các bảng chứa <strong>dữ liệu nhạy cảm (PII/PAN/CCCD)</strong>.</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Chỉ áp dụng lên Sensitive Data Groups</strong> (hoặc User cá nhân/DBA) — <strong>KHÔNG</strong> ghi <code>SELECT</code> vô tội vạ của App trên bảng danh mục!</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Data Changes (DML)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Thao tác thay đổi dữ liệu: <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, <code>MERGE</code>, <code>TRUNCATE</code> trên bảng nghiệp vụ nhạy cảm / tài chính.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ghi chi tiết 100% đối với <strong>DBA / Human Users</strong>; với <strong>App Service Account</strong> có thể ghi theo bảng trọng yếu (Số dư, Hạn mức, Giao dịch) + bật Aggregation nếu cần.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Privileged Activity</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>MỌI câu lệnh</strong> (từ <code>SELECT</code> đến <code>ALTER/EXEC</code>) của các tài khoản đặc quyền: <code>SYS</code>, <code>SYSTEM</code>, <code>SYSDBA</code>, <code>sa</code>, <code>postgres</code>, <code>root</code>, <code>dba_*</code>.</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>BẮT BUỘC GHI 100% FULL AUDIT TRAIL</strong> (không bỏ sót, không nén mất câu SQL chi tiết), bao gồm cả kết nối local SSH/IPC qua Agent!</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">Schema &amp; Rights (DDL/DCL)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Thay đổi cấu trúc &amp; quyền: <code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>, <code>GRANT</code>, <code>REVOKE</code>, <code>DENY</code>, sửa <code>TRIGGER/PROCEDURE/VIEW</code>.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Lưu lượng thấp nhưng tác động cực lớn → <strong>Ghi 100% cho MỌI user</strong> và gắn kèm Cảnh báo thời gian thực (Alert) để đối soát với Change Ticket!</td>
    </tr>
  </tbody>
</table>

#### B. Nghệ thuật Lọc nhiễu (*Noise Reduction*) & Gộp sự kiện (*Audit Aggregation*)
Đây là bí kíp sống còn giúp kỹ sư triển khai giữ cho MX và SIEM sống khỏe giữa cơn bão **50,000+ TPS** của Core Banking:
1. **Loại trừ lưu lượng rác kỹ thuật (*Exclusion / Ignore Filters*):**
   - Các câu lệnh ping kiểm tra kết nối từ Connection Pool / Load Balancer (`SELECT 1 FROM DUAL`, `SELECT 1`, `SELECT SYSDATE FROM DUAL`, `sp_reset_connection`).
   - Các tài khoản giám sát hiệu năng nội bộ đã được phê duyệt bằng văn bản (vd: Oracle Enterprise Manager `DBSNMP`, Zabbix monitor `mon_user`, tài khoản backup `RMAN`) — *lưu ý: chỉ loại trừ các câu `SELECT` vào bảng hệ thống `V$*` / `SYS.*`, vẫn giữ nguyên luật Alert nếu tài khoản monitor đó dám chạy `SELECT` vào bảng khách hàng hoặc `ALTER/DROP`!*
2. **Bật Audit Aggregation (Gộp bản ghi trùng lặp):**
   - Trong 1 phút, App Server chạy cùng 1 câu lệnh chuẩn hóa `SELECT balance FROM accounts WHERE id = ?` lặp lại **8,500 lần** từ cùng 1 `Source IP`, cùng `DB User`, cùng `Source App`.
   - Nếu tắt Aggregation → sinh **8,500 dòng log** (tốn ~15 MB/phút cho 1 câu SQL!).
   - Nếu bật **Aggregation** (theo khóa: *Parsed Query + User + Source IP + App + Time Window 1–5 phút*) → MX chỉ lưu **1 dòng log duy nhất** kèm cột `Hits / Count = 8,500` và `Total Response Rows` → **giảm 80%–95% dung lượng ổ đĩa & EPS** mà vẫn giữ nguyên 100% thông tin thống kê!
3. **Bật `Log Bind Variables` có chọn lọc:**
   - Chỉ bật ghi giá trị tham số thực (`Bind Variables`, vd biết chính xác `id = 998877`) cho **Privileged Users** và các bảng siêu nhạy cảm; tắt cho App Pool thông thường để tránh vừa tốn dung lượng vừa vô tình lưu lộ mật khẩu/CVV dạng rõ trong kho log Audit!

---

### 2.6. Bước 5 Pipeline: Security Policies, Virtual Patching, CAV & Lộ trình lên Blocking An toàn

#### A. 3 Lớp Phòng vệ trong Security Policy
1. **Signature-based & Protocol Validation (ADC Signatures):** Phát hiện ngay lập tức các mẫu tấn công đã biết: **SQL Injection** (`UNION SELECT`, `' OR 1=1--`, `WAITFOR DELAY`), **Buffer Overflow**, **Command Injection** (`xp_cmdshell`), **Brute Force Login**, và **SQL Protocol Violations** (gói tin TNS/TDS dị dạng cố tình đánh sập parser của DBMS).
2. **Virtual Patching (Vá ảo):** Khi Oracle hay Microsoft công bố 1 lỗ hổng **CVE nghiêm trọng** trên CSDL nhưng Ngân hàng cần tới **2–3 tháng** để kiểm thử UAT và xin lịch downtime Core Banking để vá thật → đội nghiên cứu **Imperva ADC** lập tức phát hành chữ ký **Virtual Patching** cho MX → Gateway chặn đứng mọi gói tin cố tình khai thác CVE đó ngay từ vòng ngoài mà **không cần khởi động lại DB**!
3. **Custom Security Policies (Luật nghiệp vụ đặc thù Bank):**
   - *Chặn lạm dụng Service Account:* Nếu `DB User = app_t24` nhưng `Source IP` KHÔNG thuộc cụm App Server hoặc `Source App` là `TOAD / DBeaver / SQL Developer` → **Severity: Critical!**
   - *Chặn rút ruột dữ liệu (Data Exfiltration):* Bất kỳ User cá nhân nào chạy `SELECT` trả về **> 10,000 bản ghi** trên bảng `GRP_PII_CUSTOMERS` trong 1 truy vấn → **Alert / Terminate!**
   - *Chặn hành vi phá hoại ngoài cửa sổ bảo trì:* `DROP TABLE` / `TRUNCATE` / `GRANT DBA` ngoài khung giờ Change Window (`22:00–05:00`) → **Alert ngay lập tức lên SOC!**

#### B. Correlated Attack Validation (CAV — Xác thực Tấn công Tương quan)
Cảnh báo giả (*False Positive*) là kẻ thù lớn nhất khiến SOC bỏ qua cảnh báo thật. Công nghệ **CAV** độc quyền của Imperva giải quyết việc này bằng cách **tương quan nhiều tín hiệu độc lập** trước khi kết luận:
- *Ví dụ:* Một câu truy vấn hơi lạ chỉ vi phạm **Profile (lệch nhẹ)** → mức độ tin cậy mới 50% (chỉ ghi Low Alert). Nhưng nếu **cùng 1 phiên / 1 User đó** vừa vi phạm **Dynamic Profile**, vừa khớp **Signature SQL Injection**, vừa truy cập bảng **Sensitive Data** → **CAV tổng hợp lại thành 1 Incident mức Critical (độ chắc chắn ~99%)** và kích hoạt **Action Set** chặn ngay!

#### C. Action Sets & Lộ trình 3 Pha từ Alert-only → Blocking (`TCP RST`) An toàn cho Bank
Trong Imperva MX, **Action Set** là tập hợp các hành động tự động khi 1 Security Policy bị kích hoạt (gửi Syslog sang SIEM, gửi Email, bắn SNMP Trap, chạy Script, hoặc **Terminate / Block**).

> **QUY TẮC SINH TỬ TẠI NGÂN HÀNG:** **TUYỆT ĐỐI KHÔNG BAO GIỜ** bật `Block / Terminate` đồng loạt ngay ngày đầu Go-Live! Hãy tuân thủ nghiêm ngặt lộ trình 3 giai đoạn sau:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:14%;">Giai đoạn</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:20%;">Chế độ Action</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:16%;">Thời lượng</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:50%;">Công việc thực chiến &amp; Điều kiện qua cửa (Exit Gate)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">Pha 1</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Alert-Only</strong><br>(Monitor Mode)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">2 – 4 tuần<br>(phủ qua EOM)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Bật toàn bộ Security Policy &amp; Virtual Patching ở chế độ <strong>chỉ ghi Alert</strong> (không cắt kết nối). Thu thập toàn bộ False Positive từ App thật, báo cáo EOD/EOM, job ETL.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">Pha 2</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Tuning &amp; UAT Sign-off</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">1 – 2 tuần</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Họp cùng DBA + App Owner + SOC: tinh chỉnh Exception (Whitelist đúng IP/User/Query hợp lệ), khóa Dynamic Profile. <strong>Điều kiện qua cửa:</strong> 7 ngày liên tiếp đạt <strong>0 False Positive</strong> trên các rule dự kiến bật Block.</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">Pha 3</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Selective Blocking</strong><br>(TCP RST / Agent Kill)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Vận hành chính thức</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Bật chặn có chọn lọc trước:</strong> (1) Chặn 100% tài khoản App đăng nhập từ IP/Tool lạ (<code>TOAD/DBeaver</code>); (2) Chặn Brute Force / SQLi xác thực bởi CAV; (3) Chặn câu lệnh <code>DROP/TRUNCATE</code> của user không phải DBA. <em>Với Connection Pool của Core Banking, chỉ chặn câu lệnh ở mức Inline/Agent-Kill khi đã có văn bản duyệt rủi ro của CISO!</em></td>
    </tr>
  </tbody>
</table>

---

### 2.7. Reporting & Compliance Tự động (Báo cáo Tuân thủ)

Để vượt qua các đợt thanh tra **PCI-DSS, ISO 27001, Thông tư 09/2020/TT-NHNN**, Imperva MX cung cấp bộ báo cáo dựng sẵn (*Out-of-the-Box Reports*) và cơ chế tự động hóa hoàn toàn:
- **Các báo cáo "đinh" mọi Bank đều yêu cầu trong UAT:**
  1. `DB Audit - Privileged Query Overview` (Tổng hợp 100% hoạt động DBA theo ngày/tuần).
  2. `DB Audit - DDL Commands Analysis` (Mọi lệnh `CREATE/ALTER/DROP/GRANT/REVOKE` để đối soát Change Ticket).
  3. `DB Audit - Failed Logins` (Phát hiện dò mật khẩu / tài khoản cấu hình sai).
  4. `Sensitive Data Access Report` (Ai đã đọc bảng chứa thẻ PAN / CCCD trong kỳ).
  5. `VA Executive Summary & Remediation Report` (Điểm lỗ hổng theo CIS/PCI-DSS).
  6. `URM User Privileges & Dormant Accounts Report` (Danh sách quyền dư thừa cần thu hồi).
- **Quy trình ký duyệt (Report Sign-off) & Lưu bằng chứng:** Lập lịch chạy tự động (hằng ngày 06:00 sáng hoặc hằng tuần Thứ Hai), xuất định dạng `PDF` (có **Executive Summary** cho lãnh đạo + chi tiết cho kiểm toán) và `CSV`, tự động đẩy qua **SMTP Email** hoặc lưu lên thư mục chỉ đọc (**Read-only NAS/SFTP**) để đảm bảo tính toàn vẹn pháp lý (*Audit Integrity*).

---

## 3. Ánh xạ Trực tiếp vào Giao diện Imperva MX (`v14.19`)

Khi đăng nhập vào `https://<MX-VIP>:8083`, bảng dưới đây giúp bạn tìm đúng đường dẫn menu cho từng bước trong Pipeline mà không bị lạc:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Bước Nghiệp vụ</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Đường dẫn Menu trên Imperva MX GUI</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:40%;">Lưu ý Cấu hình Thực chiến</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>1. Dựng Sites Tree</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Setup &gt; Sites</code></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tạo Site → Server Group → DB Service → Application; kiểm tra thẻ <code>Definitions</code> khai báo đúng IP, Port, Service Name/SID.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>2. Discovery &amp; Classification</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Discovery &amp; Classification &gt; Scans Management</code></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tạo <em>DB Discovery Scan</em> &amp; <em>Data Classification Scan</em>; gắn tài khoản DB Read-only; giới hạn <em>Sample Rows</em> (vd 50–100 dòng/bảng) và chạy ngoài giờ cao điểm.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>3. VA &amp; URM Assessment</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Risk Management &gt; DB Assessment Policies / User Rights</code></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Clone các bộ chuẩn <code>CIS / PCI-DSS / DISA STIG</code> có sẵn để tinh chỉnh (không sửa trực tiếp bản gốc của hãng); kích hoạt liên kết DAM Usage cho URM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>4. Dynamic Profiling</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Profile &gt; Application View</code></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Kiểm tra trạng thái <code>Learning</code> → xem thanh tiến độ học &amp; danh sách <em>Learned Queries / Users / Source Apps</em> → nhấn <code>Lock</code> khi đủ chu kỳ EOM.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>5. Audit Policies</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Policies &gt; Audit</code></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tạo riêng 5 Policy tương ứng 5 nhóm; khai báo <code>Match Criteria</code> chặt chẽ; cấu hình <code>Audit Data Aggregation</code> và <code>Apply To</code> ở cấp Server Group.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>6. Security Policies &amp; Action Sets</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Policies &gt; Security</code><br><code>Main &gt; Policies &gt; Action Sets</code></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Gán Action Set (Syslog SIEM / Email / Block) vào từng Security Policy; bật <code>Severity</code> rõ ràng (High/Critical mới đẩy sang SOC tạo Ticket).</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>7. Báo cáo &amp; Lập lịch</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>Main &gt; Reports &gt; Manage Reports</code></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Chọn mẫu Compliance Report → thiết lập <code>Schedule</code> + <code>Followed Action</code> (gửi Email hoặc Archive lên NAS).</td>
    </tr>
  </tbody>
</table>

---

## 4. Bộ Mẫu Cấu hình & Policy Templates Thực chiến (Hands-on)

### 4.1. Mẫu Quy ước Đặt tên Sites Tree & Global Objects (Dùng thẳng trong LLD Bank)

```text
[SITES TREE CHUẨN NGÂN HÀNG]
├── SITE-DC-HCM-PROD
│   ├── SG-CORE-BANKING                   <-- Áp: AUD-01..05, SEC-CORE-PROD
│   │   ├── SVC-ORA-T24-RAC-1521          (Protected IPs: 10.10.50.10, .11, .12-SCAN)
│   │   │   ├── APP-CORE-T24              (Dynamic Profile: LOCKED)
│   │   │   └── APP-EOD-BATCH             (Dynamic Profile: LOCKED - Window 22:00-04:00)
│   │   └── SVC-ORA-DW-1521
│   ├── SG-CARD-PCIDSS                    <-- Áp: AUD-PCI-FULL, SEC-PCI-STRICT
│   │   └── SVC-MSSQL-WAY4-1433
│   │       └── APP-WAY4-SWITCH
│   └── SG-DIGITAL-CHANNELS
│       └── SVC-PG-MOBILEBANK-5432
├── SITE-DR-HN-PROD
│   └── SG-CORE-BANKING-DR
└── SITE-DC-HCM-UAT                       <-- Tách riêng, KHÔNG đẩy Alert sang SOC PROD!
    └── SG-UAT-SANDBOX
```

### 4.2. Bộ Regex Mẫu Phân loại Dữ liệu Nhạy cảm cho Ngân hàng Việt Nam

```regex
# 1. Căn cước công dân (CCCD) Việt Nam — 12 chữ số (mã tỉnh 001-096)
\b0(0[1-9]|[1-8][0-9]|9[0-6])[0-9]{9}\b

# 2. Số thẻ thanh toán quốc tế (Visa / Mastercard / JCB — kết hợp Luhn Checksum trên MX)
\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|35(?:2[89]|[3-8][0-9])[0-9]{12})\b

# 3. Số điện thoại di động Việt Nam (đầu 03, 05, 07, 08, 09 hoặc +84)
\b(?:\+84|0)(?:3[2-9]|5[2689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7}\b

# 4. Từ điển tên cột nhạy cảm bổ sung tiếng Việt (Custom Dictionary)
(?i)(cccd|cmnd|so_the|so_tai_khoan|so_du|luong|sdt|di_dong|ma_pin|cvv|pan_no|cust_id_no)
```

### 4.3. Bảng Thiết kế 5 Audit Policies + 4 Security Policies Mẫu Chuẩn Go-Live Bank

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Tên Policy</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:40%;">Match Criteria (Điều kiện khớp)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:20%;">Loại trừ / Aggregation</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:18%;">Action / Mức độ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>AUD-01-PRIV-FULL</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>DB User IN (GRP_DBA_USERS)</code> OR <code>Privileged Operation = TRUE</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TẮT Aggregation</strong> (ghi 100% chi tiết + Bind Vars)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Audit Full</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><code>AUD-02-DDL-DCL</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>Operation IN (CREATE, ALTER, DROP, GRANT, REVOKE, TRUNCATE)</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tắt Aggregation; loại trừ bảng tạm <code>TMP_*</code> của ETL nếu cần</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Audit + Alert</span></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>AUD-03-SENSITIVE-DATA</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>Table Group IN (GRP_PCI_CARD, GRP_PII_CUST)</code> AND <code>Op IN (SELECT, UPDATE, DELETE)</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>BẬT Aggregation 5 phút</strong> cho <code>GRP_APP_USERS</code>; tắt cho User cá nhân</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Audit + SIEM</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><code>AUD-04-LOGIN-FAILED</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>Event Type = Failed Login</code> (mọi DB User, mọi IP)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bật Aggregation 1 phút để chống ngập log khi App sai mật khẩu</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Audit + SIEM</span></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>AUD-05-NOISE-IGNORE</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>DB User IN (DBSNMP, ZABBIX_MON)</code> AND <code>Parsed Query = "SELECT 1 FROM DUAL"</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đặt ở <strong>Filter loại trừ</strong> của các Audit Policy nền</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#1e293b; color:#cbd5e1; padding:2px 6px; border-radius:4px; font-weight:700;">Ignore / Drop</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><code>SEC-01-SVC-ACC-ABUSE</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>DB User IN (GRP_APP_SVC)</code> AND (<code>Src IP NOT IN GRP_APP_SERVERS</code> OR <code>Src App IN (TOAD, DBeaver, SQLDev)</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Không loại trừ! Độ chính xác ~100%</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Critical + Block (RST)</span></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>SEC-02-SQLI-CAV</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>ADC SQL Injection Signature</code> + <code>Correlated Profile Deviation (CAV)</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tuning 2 tuần trước khi bật Block</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Critical + SIEM</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><code>SEC-03-MASS-EXTRACT</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>Table IN (GRP_PII_CUST)</code> AND <code>DB User NOT IN (GRP_ETL_BI)</code> AND <code>Response Rows &gt; 5000</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Loại trừ Job BI/ETL có lịch cố định</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">High + SIEM + Email</span></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>SEC-04-VIRTUAL-PATCH</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bộ chữ ký <code>ADC DB Vulnerability / CVE Signatures</code> tương ứng phiên bản Oracle/MSSQL chưa vá</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cập nhật gói ADC tự động hằng tuần</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Critical + Alert/Block</span></td>
    </tr>
  </tbody>
</table>

---

## 5. 6 "Cạm bẫy" Thực tế & Troubleshooting khi Cấu hình Nghiệp vụ MX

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
      <td style="padding:8px 10px; border:1px solid #334155;">Ổ đĩa MX/Gateway tăng vọt đạt <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">95% Disk</span> sau 2 ngày bật Audit; MX Web UI chậm đơ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bật <code>Audit All</code> trên Core Banking không có Exclusion Filter và không bật <strong>Audit Aggregation</strong> → hàng chục triệu câu <code>SELECT</code> heartbeat/app tràn ổ đĩa.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Vào <code>Audit Analytics</code> xem Top 5 <em>Parsed Queries / Users</em> sinh nhiều sự kiện nhất → bổ sung Exclusion cho healthcheck, bật Aggregation 5 phút cho App Pool, chỉnh chính sách <em>Purging</em>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khóa Dynamic Profile xong, đến ngày cuối tháng (EOM) nổ <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">hàng nghìn Alert giả</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thời gian Learning Mode quá ngắn (chỉ học 5–7 ngày giữa tháng), chưa kịp học các câu SQL của <strong>Job chốt sổ cuối tháng (EOM) / cuối quý</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Luôn giữ Learning Mode tối thiểu 1 chu kỳ EOM; nếu đã khóa, rà soát các query hợp lệ từ Job EOM rồi bấm <code>Approve / Add to Profile</code> thay vì xóa luật.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <strong>Data Classification</strong> hoặc <strong>VA Scan</strong> vào 10 giờ sáng → DBA gọi báo DB PROD bị chậm (High I/O).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lập lịch Scan vào giờ giao dịch cao điểm hoặc để số dòng lấy mẫu (<em>Sample Rows</em>) quá lớn gây <em>Full Table Scan</em> trên bảng hàng trăm triệu dòng.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Dời toàn bộ lịch VA/Classification sang khung giờ thấp điểm (vd Chủ nhật <code>01:00–04:00</code>); hạ Sample Rows xuống <code>50–100</code> dòng và giới hạn số luồng quét song song.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bật <code>Blocking (TCP RST)</code> trên rule SQLi làm <strong>rớt kết nối cả cụm App Server</strong>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">App dùng <strong>Connection Pooling</strong> (1 phiên TCP chạy chung cho hàng trăm người dùng) — khi Imperva cắt phiên <code>TCP RST</code> vì 1 truy vấn báo giả, toàn bộ giao dịch đang mượn kết nối đó lỗi dây chuyền!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Không bật <code>TCP RST</code> mù lên Connection Pool khi chưa tuning 0% False Positive; ưu tiên chặn bằng <strong>WAF ở tầng Web</strong> hoặc chỉ bật Block trên kết nối trực tiếp của User/Tool lạ.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đã tạo Audit Policy &amp; bật <code>Enabled</code> nhưng vào mục Audit hoàn toàn <strong>trống trơn (0 records)</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quên gắn Policy vào mục <code>Apply To</code> (Server Group / DB Service), hoặc quên bấm nút <strong><code>Save</code></strong> trên góc phải MX, hoặc Agent đang ở trạng thái <code>Bypass / Disconnected</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra 3 điểm theo thứ tự: (1) Tab <code>Apply To</code> của Policy đã tick đúng Service chưa; (2) Trạng thái Agent/Gateway đang <code>Running</code>; (3) Match Criteria có đặt điều kiện `AND` mâu thuẫn nhau không.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bảng URM không hiện cột <code>Object Last Used</code> (toàn trống), không tìm ra Dormant Account.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chưa chạy thành công cả 2 nhánh song song: <em>URM Scan</em> (đọc quyền tĩnh) và <em>DAM Audit/Activity</em> (ghi lịch sử sử dụng), hoặc chưa liên kết đúng tên <code>DB Service</code> giữa URM và DAM.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Xác minh URM Scan Job đã hoàn thành không lỗi quyền đọc catalog (`DBA_TAB_PRIVS` / `sys.database_permissions`) và DAM đang thu thập traffic bình thường trên đúng Service đó.</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Tra cứu Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ / Khái niệm</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Ý nghĩa cốt lõi cần nhớ ngay khi cấu hình MX</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Sites Tree (4 cấp)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Site → Server Group → DB Service → Application</code>; áp Policy ở Server Group để kế thừa tự động.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Rogue Database</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">CSDL tự dựng trái phép không đăng ký trong CMDB — phát hiện nhờ chạy <em>Database Discovery Scan</em> định kỳ.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Sensitive Data Group</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Nhóm các bảng/cột chứa PII/PAN/CCCD (đầu ra của Classification) dùng làm mục tiêu trung tâm cho Audit &amp; Security Policy.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>VA (&gt;1,500 Tests)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Quét đánh giá lỗ hổng cấu hình/bản vá DB theo CIS, DISA STIG, PCI-DSS, CVE và chấm điểm theo CVSS.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>URM Unified View</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kết hợp 4 góc nhìn <em>Who / Rights / Sensitivity / Last Used</em> để thu hồi Dormant Accounts &amp; Excessive Privileges.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Dynamic Profiling</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tự học hành vi bình thường (5 thành phần) ở <em>Learning Mode</em> rồi khóa ở <em>Lock/Protect Mode</em> để bắt sai lệch &amp; Zero-day.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Audit Aggregation</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Gom hàng nghìn câu SQL lặp giống nhau trong 1 cửa sổ thời gian thành 1 bản ghi + số đếm <code>Count</code> (giảm 80–95% dung lượng/EPS).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Virtual Patching</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chặn khai thác lỗ hổng CVE ngay tại Gateway nhờ chữ ký ADC mà không cần downtime DB để vá bản vá thật.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>CAV</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><em>Correlated Attack Validation</em> — tương quan đa lớp (Profile + Signature) để khẳng định tấn công thật, triệt tiêu False Positive.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Action Set</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bộ hành động phản ứng gắn vào Policy: đẩy Syslog SIEM, gửi Email, bắn SNMP Trap, hoặc cắt phiên <code>TCP RST</code>.</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Cơ bản → Senior Dự án Bank)

1. **[Cơ bản — Sites Tree]:** Ngân hàng có 1 cụm **Oracle RAC 3 node** chạy Core Banking (PROD) và 1 máy chủ Oracle UAT đặt cùng Data Center HCM. Bạn nên tổ chức 4 máy chủ này vào `Site`, `Server Group` và `DB Service` như thế nào trên MX? Tại sao không gom cả 3 node RAC thành 3 DB Service riêng lẻ?
2. **[Cơ bản — Data Classification]:** Khi quét phân loại dữ liệu nhạy cảm trên bảng `TBL_TXN_2026` có cột tên là `REF_NO` chứa chuỗi 16 chữ số ngẫu nhiên (mã tham chiếu giao dịch, không phải số thẻ). Làm sao Imperva phân biệt được đó là mã giao dịch chứ **không phải số thẻ tín dụng (PAN)** để tránh báo nhầm phạm vi PCI-DSS?
3. **[Trung cấp — URM]:** Kiểm toán viên yêu cầu danh sách *"Tất cả tài khoản không phải DBA nhưng đang có quyền `SELECT` lên bảng chứa CCCD/Thẻ tín dụng mà 90 ngày qua không hề sử dụng"*. Hãy chỉ ra đúng **4 mảnh dữ liệu** trong bảng **URM Unified View** bạn sẽ lọc để xuất ra danh sách đó.
4. **[Nâng cao — Noise Reduction]:** Một hệ thống Mobile Banking tạo ra **18,000 câu SQL/giây**, trong đó 70% là các câu `SELECT` đọc tỷ giá/danh mục công khai từ `app_mb` và 10% là `SELECT 1 FROM DUAL` từ Load Balancer. Nếu bật Audit Policy không khéo sẽ làm sập ổ đĩa MX trong 2 ngày. Hãy đề xuất **3 kỹ thuật tối ưu cụ thể** để vừa đáp ứng 100% chuẩn PCI-DSS/NHNN vừa giảm >85% dung lượng log Audit.
5. **[Senior — Go-Live Blocking]:** Sếp dự án bên Ngân hàng ép bạn: *"Mai Go-Live rồi, em bật sẵn chế độ Block (`TCP RST`) hết cho tất cả Security Policy và Dynamic Profile trên Core Banking cho chắc ăn!"* — Là Kỹ sư Triển khai chính, bạn sẽ giải thích những rủi ro nào và trình bày **lộ trình 3 pha** thuyết phục khách hàng ra sao?

### B. Bài tập Mini Thiết kế (Design Policy cho 1 Hệ thống Thật)
Giả sử bạn triển khai Imperva DAM cho hệ thống **Phát hành Thẻ (Card Management System — MS SQL Server 2019)** gồm:
- 2 App Server (`10.10.20.31`, `10.10.20.32`) dùng tài khoản `svc_card_app`;
- 3 DBA kết nối qua Jump Host (`10.99.5.10`) dùng `sa` và `dba_card_*`;
- Bảng nhạy cảm nhất là `dbo.CARD_HOLDER_PAN` (chứa số thẻ PAN và CCCD).

👉 Hãy phác thảo nhanh:
1. Tên **Site → Server Group → DB Service → Application**;
2. **2 Audit Policies** tối quan trọng nhất (nêu rõ Match Criteria & có bật Aggregation hay không);
3. **1 Security Policy** có thể tự tin bật **Blocking (`TCP RST`)** sớm nhất với **0% nguy cơ ảnh hưởng App thật**!

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 9 (Tích hợp Hệ thống Doanh nghiệp)

- [ ] Giải thích và vẽ lại được 4 tầng `Sites Tree` (`Site → Server Group → DB Service → Application`) và biết cách gom cụm Oracle RAC / MSSQL AlwaysOn vào 1 Service.
- [ ] Phân biệt được **Discovery** (tìm Rogue DB) vs **Classification** (Dictionary + Regex + Luhn Checksum) và biết cách dùng *Sensitive Data Groups*.
- [ ] Nắm được quy mô **VA (>1,500 tests CIS/STIG/PCI/CVSS)** và đọc hiểu 4 cột của **URM Unified View** để phát hiện Dormant Accounts & Excessive Privileges.
- [ ] Giải thích rành mạch cơ chế **Dynamic Profiling** (Learning 2–4 tuần phủ qua EOM → Lock/Protect) và liệt kê đủ **5 thành phần hồ sơ**.
- [ ] Thuộc lòng **5 nhóm Audit Policy bắt buộc** (System Access, Data Access, DML, Privileged, DDL/DCL) và biết áp dụng **Noise Reduction + Audit Aggregation**.
- [ ] Phân biệt được **Virtual Patching**, **CAV**, **Action Sets** và nắm vững lộ trình 3 pha **Alert-only → Tuning → Selective Blocking** không làm sập Bank.
- [ ] Biết lập lịch tự động xuất các báo cáo tuân thủ trọng yếu (Privileged Overview, DDL Analysis, Sensitive Data Access) phục vụ kiểm toán.
