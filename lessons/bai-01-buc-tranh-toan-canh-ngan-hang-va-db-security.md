# BÀI 1 (A–Z DEEP DIVE): Bức tranh Toàn cảnh Hệ thống Ngân hàng & Bảo mật Cơ sở Dữ liệu (DB Security)

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 1: Nền tảng Hạ tầng
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Dự án Ngân hàng (Imperva DAM `v14.19` / DSF)
- **Tài liệu liên quan trong máy:** [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md) | [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

Trước khi chạm tay vào dòng lệnh Linux hay cấu hình thiết bị **Imperva DAM / DSF**, một Kỹ sư Triển khai & Tích hợp (*Implementation & Integration Engineer — SI*) giỏi phải trả lời được câu hỏi cốt lõi nhất: **"Tại sao Ngân hàng sẵn sàng chi hàng tỷ đến hàng chục tỷ đồng để mua giải pháp Bảo mật Cơ sở Dữ liệu (Database Activity Monitoring — DAM) trong khi họ đã có Firewall mạng đắt tiền, WAF, IPS và cả tính năng Audit có sẵn của Oracle/SQL Server?"**

Nếu bạn không nắm bức tranh tổng thể này:
- Khi đi họp **Kick-off / Site Survey** với Giám đốc CNTT, Khối An toàn thông tin (ATTT), đội DBA và Kiểm toán nội bộ Ngân hàng, bạn sẽ không hiểu vì sao **đội DBA rất "ngại" cài Imperva**, còn **đội ATTT & Kiểm toán lại kiên quyết ép cài 100% máy chủ DB Core**.
- Bạn sẽ không biết viết tài liệu **LLD (Low-Level Design)** và **UAT (User Acceptance Testing)** sao cho "trúng huyệt" các yêu cầu tuân thủ của **Ngân hàng Nhà nước (NHNN)** và **PCI-DSS**.
- Bạn sẽ dễ rơi vào cái bẫy của kỹ sư làm máy móc: cài xong phần mềm nhưng không hiểu dữ liệu thật đang chảy qua đâu, điểm mù nằm ở chỗ nào, và giá trị bảo mật thực sự mình bàn giao cho khách hàng là gì.

**Học xong bài này, bạn sẽ nắm vững từ gốc đến ngọn:**
1. Bản đồ kiến trúc hệ thống CNTT của một Ngân hàng hiện đại và **bề mặt tấn công (Attack Surface)** nhắm vào CSDL.
2. **3 điểm mù chí mạng** của Firewall mạng truyền thống & Native Database Audit + **4 chuỗi lỗ hổng** dẫn đến lộ lọt dữ liệu.
3. Khung pháp lý bắt buộc tại Việt Nam & Quốc tế: **Thông tư 09/2020/TT-NHNN**, **Thông tư 50/2024/TT-NHNN**, **PCI-DSS v4.0**, **ISO/IEC 27001:2022** và nguyên tắc vàng **Phân tách trách nhiệm (Separation of Duties — SoD)**.
4. Chiến lược **"Protecting All Paths to Data"** của Imperva (kết hợp **AppSec** + **DataSec**) và so sánh khách quan **Imperva DAM/DSF vs IBM Guardium vs Oracle AVDF**.
5. **Vòng đời 4 bước thực chiến** của một Kỹ sư Triển khai & Tích hợp trên dự án Ngân hàng: *Site Survey/LLD → Deployment → Integration → UAT/Handover*.

---

## 2. Giải phẫu Kiến thức từ A–Z (Deep Dive)

### 2.1. Bản đồ Hệ thống CNTT Ngân hàng & "Kho báu" Cơ sở Dữ liệu

Hãy hình dung một Ngân hàng như một **pháo đài chứa vàng kỹ thuật số**. Tiền của khách hàng thực chất không nằm trong két sắt vật lý mà là những **dòng bản ghi (`row`) trong bảng số dư (`ACCOUNTS`)** nằm sâu trong các máy chủ Cơ sở Dữ liệu (**Database Server**). Toàn bộ hệ thống CNTT Ngân hàng được chia thành 5 nhóm hệ thống chính xoay quanh "trái tim" CSDL:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Nhóm hệ thống Bank</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">DBMS phổ biến</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:30%;">Dữ liệu trọng yếu lưu trữ</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:22%;">Mức độ ưu tiên DAM</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>1. Core Banking</strong><br/><em>(T24, Flexcube, Finacle)</em></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Oracle RAC / Exadata, IBM DB2</td>
      <td style="padding:9px 12px; border:1px solid #334155;">CIF khách hàng, số dư tài khoản, sổ tiết kiệm, lịch sử hạch toán, khoản vay</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 8px; border-radius:4px; font-weight:700;">CỰC KỲ TRỌNG YẾU (Tier 0)</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>2. Hệ thống Thẻ &amp; Chuyển mạch</strong><br/><em>(Card / NAPAS / Visa / MC)</em></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Oracle, MS SQL AlwaysOn, PostgreSQL</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Số thẻ (PAN), ngày hết hạn, mã hóa PIN/CVV, giao dịch POS/ATM</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 8px; border-radius:4px; font-weight:700;">BẮT BUỘC PCI-DSS</span></td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>3. Ngân hàng Số</strong><br/><em>(Mobile / Internet Banking, eKYC)</em></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Oracle, PostgreSQL, MS SQL, MongoDB</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Thông tin đăng nhập, OTP, sinh trắc học, ảnh CCCD, lịch sử chuyển khoản</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">RẤT CAO (TT 50/2024)</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>4. Data Warehouse / BI / Báo cáo</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Oracle, Teradata, Greenplum, Snowflake</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Bản sao tổng hợp hàng triệu hồ sơ PII khách hàng (mục tiêu số 1 của Insider!)</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">CAO (Nguy cơ lộ PII hàng loạt)</span></td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>5. Môi trường UAT / Staging / Test</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đa dạng (bản clone từ Prod)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Thường chứa dữ liệu thật chưa che mặt nạ (<em>unmasked data</em>) — hay bị quên bảo vệ!</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">TRUNG BÌNH – CAO</span></td>
    </tr>
  </tbody>
</table>

---

### 2.2. Bề mặt Tấn công CSDL & 3 Điểm mù Chí mạng

Hãy quan sát luồng dữ liệu thực tế từ ngoài Internet lẫn từ bên trong nội bộ Ngân hàng đi vào máy chủ Core Banking, để thấy rõ **3 điểm mù** mà hạ tầng bảo mật truyền thống không thể nhìn thấy:

![Bề mặt tấn công CSDL Ngân hàng, 3 điểm mù và vị trí Imperva DAM/DSF](./assets/bai01-bank-attack-surface-and-dam.svg)

#### Giải phẫu 3 Điểm mù (Blind Spots) làm sụp đổ phòng thủ truyền thống:

1. **Điểm mù #1 — Network Firewall & IPS bị "mù" ở Tầng 7 (SQL Protocol):**
   - Firewall vòng ngoài và Firewall nội bộ chỉ hiểu **IP nguồn, IP đích và Port** (Tầng 3–4). Ví dụ: Firewall có rule *"Cho phép App Server `10.10.20.15` gọi Oracle DB `10.10.50.10` qua TCP `1521`"*.
   - Nếu hacker khai thác lỗi **SQL Injection** trên Mobile Banking để gửi lệnh `SELECT cccd, balance FROM customers` qua chính đường kết nối hợp lệ `:1521` đó, Firewall vẫn **vui vẻ cho qua 100%** vì đúng IP, đúng Port! Firewall không biết câu SQL bên trong đang đọc 1 dòng hay đánh cắp 5 triệu dòng dữ liệu!
2. **Điểm mù #2 — Đường vòng Nội bộ & Kết nối Cục bộ (DBA / Insider Bypass):**
   - Tấn công nguy hiểm nhất ở Ngân hàng không chỉ đến từ hacker bên ngoài mà đến từ **mối đe dọa nội gián (Insider Threat)** hoặc tài khoản DBA/Dev bị chiếm quyền.
   - Khi DBA SSH thẳng vào máy chủ DB rồi gõ `sqlplus / as sysdba` (kết nối cục bộ qua **IPC / Shared Memory**), gói tin SQL **không hề bước ra dây mạng** → cả Perimeter Firewall, WAF lẫn thiết bị nghe lén mạng (SPAN) đều **mù hoàn toàn 100%**!
   - Tương tự, các ứng dụng nội bộ, máy trạm của nhân viên phân tích BI hay vendor bảo trì ngồi cùng mạng LAN kết nối thẳng vào DB cũng hoàn toàn **bỏ qua WAF**.
3. **Điểm mù #3 — Native Database Audit (Tính năng ghi log có sẵn của Oracle / MSSQL / Postgres):**
   - **Suy giảm hiệu năng nặng nề:** Bật ghi log chi tiết (bao gồm `SELECT` bảng nhạy cảm) ngay bên trong DBMS làm CPU và Disk I/O tăng vọt **10%–30%**, rất dễ gây chậm/treo Core Banking giờ cao điểm.
   - **DBA toàn quyền sửa/xóa dấu vết:** Tài khoản `SYSDBA` (Oracle) hay `sa` (MSSQL) là "chúa tể" trên chính CSDL đó — nếu DBA cố tình gian lận hoặc bị hacker chiếm tài khoản `SYSDBA`, kẻ tấn công chỉ cần gõ 1 lệnh tắt Audit hoặc `TRUNCATE` bảng log là xóa sạch mọi bằng chứng!
   - **Phân mảnh định dạng:** Ngân hàng lớn chạy đồng thời 5–7 loại DBMS (Oracle, MSSQL, DB2, PostgreSQL, MySQL, MongoDB...). Mỗi hãng có một kiểu log khác nhau, không thể kiểm tra tập trung hay phát hiện tấn công theo thời gian thực.

#### 4 Chuỗi lỗ hổng kinh điển dẫn đến lộ lọt dữ liệu (theo Tài liệu MTech/Imperva):
- **Insider Threat (Nội gián):** DBA hoặc nhân viên có quyền truy xuất trái phép hàng triệu bản ghi khách hàng đem bán (*Data Exfiltration*).
- **Shared Credentials (Dùng chung tài khoản):** Cả 5 ông DBA cùng đăng nhập bằng 1 tài khoản `SYSTEM` hoặc 10 ứng dụng dùng chung tài khoản `app_user` → khi xảy ra sự cố không truy vết được đích danh ai làm (*Failed Audit*).
- **Lenient / Excessive Entitlements (Phân quyền quá tay):** Nhân viên cũ đã nghỉ việc hoặc chuyển bộ phận nhưng tài khoản ngủ đông (*Dormant Account*) vẫn còn nguyên quyền `DBA` hoặc quyền `SELECT ANY TABLE`.
- **Misconfigured & Unpatched Database:** DB chạy mật khẩu mặc định, bật dịch vụ thừa, hoặc dính lỗ hổng CVE nghiêm trọng nhưng không thể tắt Core Banking để vá ngay (*Downtime window* chỉ có vào 2 giờ sáng Chủ nhật 3 tháng/lần!).
- **Cộng thêm "Hội chứng SIEM Noise":** Nếu ngân hàng đẩy thô hàng chục triệu câu lệnh SQL/ngày vào SIEM (Splunk/QRadar) mà không phân loại độ nhạy cảm và hành vi, đội SOC sẽ bị "ngợp" trong biển rác log, tốn tiền bản quyền SIEM (tính theo GB/day hoặc EPS) mà vẫn bỏ sót tấn công thật!

---

### 2.3. Quy định NHNN, Chuẩn Quốc tế & Nguyên tắc Vàng SoD

Tại sao Ngân hàng **không thể không mua** DAM? Vì đó là yêu cầu **bắt buộc về mặt pháp lý** và **kiểm toán tuân thủ (Compliance)**:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Quy định / Tiêu chuẩn</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:40%;">Yêu cầu cốt lõi liên quan đến DB Security</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Cách Imperva DAM đáp ứng trực tiếp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Thông tư 09/2020/TT-NHNN</strong><br/><em>(An toàn HTTT trong hoạt động ngân hàng)</em></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Quản lý chặt chẽ tài khoản đặc quyền (DBA); ghi nhận đầy đủ nhật ký truy cập &amp; thay đổi dữ liệu trọng yếu; lưu trữ log tối thiểu <strong>3 tháng online + 1 năm offline</strong> (nhiều Bank lưu 3–5 năm); bảo vệ tính toàn vẹn của log không bị chỉnh sửa.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Audit 100% thao tác DBA/DDL/DCL/DML nhạy cảm; log lưu độc lập ngoài DB, <strong>mã hóa &amp; ký số</strong>; tự động Archive lên NAS/SAN nhiều năm.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Thông tư 50/2024/TT-NHNN</strong><br/><em>(An toàn bảo mật dịch vụ trực tuyến — hiệu lực 01/01/2025)</em></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Siết chặt bảo mật cho Internet/Mobile Banking, dữ liệu sinh trắc học &amp; thông tin khách hàng; yêu cầu rà soát lỗ hổng định kỳ, giám sát phát hiện xâm nhập bất thường và phản ứng sự cố thời gian thực.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Quét lỗ hổng DB định kỳ (<strong>VA &gt;1,500 checks</strong>); phát hiện truy cập dữ liệu khách hàng bất thường bằng <strong>DRA (ML)</strong>; đẩy cảnh báo real-time về SOC/SIEM.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>PCI-DSS v4.0</strong><br/><em>(Hệ thống Thẻ thanh toán)</em></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Req 7 &amp; 8:</strong> Hạn chế quyền tối thiểu (Least Privilege), định danh cá nhân; <strong>Req 10:</strong> Ghi log mọi truy cập vào dữ liệu chủ thẻ (CHD) và thao tác admin, chống sửa xóa log, đồng bộ thời gian NTP, rà soát log hằng ngày.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Bộ báo cáo mẫu <strong>PCI-DSS có sẵn trên MX</strong>; URM kiểm soát quyền truy cập bảng thẻ; log ký số chống giả mạo; kiểm toán 5W1H đầy đủ.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>ISO/IEC 27001:2022</strong> &amp; <strong>Nghị định 13/2023/NĐ-CP</strong><br/><em>(Bảo vệ dữ liệu cá nhân)</em></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Phân loại tài sản thông tin &amp; dữ liệu cá nhân (PII); tách biệt nhiệm vụ vận hành và giám sát (Control A.5.3); ngăn chặn rò rỉ dữ liệu cá nhân nhạy cảm.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Discovery &amp; Classification</strong> tự động tìm bảng chứa CCCD/SĐT/Email; tách quyền vận hành Imperva cho đội Security độc lập với DBA.</td>
    </tr>
  </tbody>
</table>

#### Nguyên tắc Vàng: Phân tách Trách nhiệm (*Separation of Duties — SoD*)
Đây là khái niệm **bắt buộc phải thuộc lòng** khi nói chuyện với Kiểm toán viên và Khách hàng:
- **Đội DBA (Khối Vận hành / IT Ops):** Có quyền vận hành, tối ưu, sao lưu và quản trị máy chủ CSDL — nhưng **TUYỆT ĐỐI KHÔNG** có tài khoản quản trị Imperva MX/Gateway, không thể tắt giám sát mà không bị báo động, và không thể sửa/xóa bản ghi Audit đã đẩy về Imperva.
- **Đội An toàn Thông tin / SOC (Khối Bảo mật):** Quản trị hệ thống Imperva MX/Gateway, viết chính sách giám sát, nhận cảnh báo và báo cáo kiểm toán — nhưng **TUYỆT ĐỐI KHÔNG** có quyền sửa dữ liệu hay thay đổi số dư trong CSDL Core Banking.
- **Đội Kiểm toán Nội bộ (Internal Audit):** Chỉ có quyền đọc (*Read-Only Auditor Role*) trên MX để trích xuất báo cáo kiểm chứng cả đội DBA lẫn đội Security.

> **Câu chốt ăn điểm trước Hội đồng Kiểm toán:** *"Native Audit giống như để chính thủ kho tự giữ cuốn sổ ghi chép xuất nhập kho. Imperva DAM giống như lắp hệ thống camera độc lập do phòng An ninh quản lý và lưu băng hình ở tòa nhà khác — thủ kho làm gì cũng bị ghi lại và không thể tự xóa băng!"*

---

### 2.4. Hệ sinh thái "Protecting All Paths to Data" của Imperva

Imperva (nay thuộc tập đoàn **Thales**) nổi tiếng nhờ triết lý **Bảo vệ mọi con đường dẫn tới dữ liệu (*Protecting All Paths to Data*)**, kết nối mượt mà 2 mảnh ghép lớn:

1. **Application Security (AppSec — Lớp ngoài & Lớp ứng dụng):**
   - **Cloud WAF / DDoS Protection** (SLA chống DDoS 3 giây), **Advanced Bot Protection**, **API Security**, **Client-Side Protection**.
   - **On-Premises WAF Gateway** (chạy chung nền tảng quản trị với DAM) & **RASP** (bảo vệ bên trong runtime ứng dụng).
2. **Data Security (DataSec — Lớp dữ liệu lõi, trọng tâm sự nghiệp của bạn):**
   - **DAM / DBF (Database Activity Monitoring / Database Firewall):** Giám sát, kiểm toán, chặn SQLi/vi phạm và vá ảo (*Virtual Patching*) cho CSDL On-Premises (`MX` + `Gateway` + `Agent`).
   - **DRA (Data Risk Analytics):** Phân tích hành vi bằng Machine Learning (giao điểm `USER × DATA`) bắt **8 nhóm bất thường kinh điển** (Service Account Abuse, Mass Exfiltration, Machine Takeover, Odd-hour Access...).
   - **DSF Hub (Data Security Fabric / Sonar):** Nền tảng thế hệ mới hợp nhất giám sát cả **On-Premises (qua Agent)** lẫn **Multi-Cloud / SaaS (Agentless** cho AWS RDS, Azure SQL, GCP, Snowflake, MongoDB Atlas), đồng thời giúp tăng công suất xử lý của Gateway phần cứng lên **2.4× – 2.6×** (ví dụ `X6530` từ 25,000 TPS lên **60,000 TPS**!).
   - **File Activity Monitoring (FAM)** & **Data Masking / Encryption** (che dữ liệu nhạy cảm cho môi trường Test/UAT).

---

### 2.5. So sánh nhanh 3 "Ông lớn" DB Security tại Ngân hàng Việt Nam

Khi đi triển khai hoặc họp kỹ thuật, khách hàng rất hay hỏi so sánh **Imperva DAM/DSF** với 2 đối thủ lớn là **IBM Guardium** và **Oracle AVDF**:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:18%;">Tiêu chí</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Imperva DAM / DSF (Thales)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:27%;">IBM Guardium (Data Protection)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:27%;">Oracle Audit Vault &amp; DB Firewall (AVDF)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Hỗ trợ đa DBMS</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Rất mạnh</span> Phủ 65+ nguồn On-prem + Cloud (Oracle, MSSQL, DB2, PG, MySQL, NoSQL, Snowflake...)</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Rất mạnh</span> Mạnh đặc biệt ở môi trường IBM Mainframe, DB2, và đa DBMS truyền thống</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Thiên về Oracle</span> Cực sâu cho hệ sinh thái Oracle/Exadata; hỗ trợ non-Oracle hạn chế hơn</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Khả năng Chặn (Blocking) &amp; DBF</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Mạnh cả <strong>Inline Bridge</strong>, <strong>Agent Blocking / TCP RST</strong>, <strong>Virtual Patching</strong> và tương quan <strong>WAF + DBF</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Mạnh về Audit &amp; S-TAP Agent; có S-GATE chặn phiên nhưng thiên về giám sát/tuân thủ hơn WAF correlation</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Có Database Firewall chạy Proxy/Inline rất chuẩn SQL Grammar cho Oracle</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Kiến trúc &amp; Vận hành</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Giao diện MX trực quan, dễ học; <strong>DSF Hub</strong> mở rộng Cloud/Agentless mượt mà, tối ưu TPS</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Kiến trúc Collector + Aggregator + Central Manager khá đồ sộ, học thuật cao, cấu hình chi tiết phức tạp hơn</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Audit Vault Server + DB Firewall; quản trị gần gũi với đội Oracle DBA (nhưng dễ vướng tranh cãi SoD nếu giao DBA giữ!)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Phân tích Hành vi (ML/UEBA)</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>DRA</strong> tích hợp mượt, gom hàng triệu event thành vài chục sự cố có ngôn ngữ tự nhiên cho SOC</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Guardium Insights / Outlier Detection mạnh ở quy mô lớn</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Chủ yếu dựa trên Policy/Baseline và tích hợp Oracle Data Safe (Cloud)</td>
    </tr>
  </tbody>
</table>

---

## 3. Ánh xạ Trực tiếp vào Imperva DAM / DSF & Vòng đời 4 Bước của Kỹ sư Triển khai (SI)

Một dự án triển khai **Imperva DAM `v14.19` / DSF** tại Ngân hàng kéo dài từ **1 đến 4 tháng** luôn đi qua đúng **4 giai đoạn chuẩn**. Đây chính là "bản đồ nghề nghiệp" hằng ngày của bạn:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:14%;">Giai đoạn</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Công việc chính của Kỹ sư SI</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Tài liệu đầu ra (Deliverables)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Đội phối hợp tại Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:3px 8px; border-radius:4px; font-weight:700;">Bước 1</span><br/><strong>Site Survey &amp; LLD</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Khảo sát danh sách DB (OS, Kernel, DBMS version, TPS đỉnh, TLS, RAC/AlwaysOn), quy hoạch IP/VLAN, chọn mô hình Agent vs SPAN vs Inline, viết <strong>Firewall Port Matrix</strong> &amp; sizing phần cứng (<code>M180</code>, <code>X2530/4530/6530</code>).</td>
      <td style="padding:9px 12px; border:1px solid #334155;">• Site Survey Report<br/>• HLD / LLD (Low-Level Design)<br/>• Firewall Port Matrix<br/>• Implementation Plan (IP/Rack)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">IT Infra, Network/FW, DBA, ATTT (InfoSec)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:3px 8px; border-radius:4px; font-weight:700;">Bước 2</span><br/><strong>Deployment &amp; Hardening</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Lắp Rack thiết bị <code>M180</code> / <code>X-series</code> (2 nguồn, Bonding NIC, IPMI), cài OS/FTL (First Time Login), dựng <strong>MX HA Active–Standby</strong>, join <strong>Gateway Cluster N+1</strong>, nạp License, cài <strong>Imperva Agent</strong> lên DB UAT trước rồi mới cuốn chiếu lên DB Production theo lịch Change Request (CR).</td>
      <td style="padding:9px 12px; border:1px solid #334155;">• Installation Checklist<br/>• Agent Compatibility Matrix Sign-off<br/>• Baseline Health Report (CPU/RAM DB trước &amp; sau cài)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">DC Ops, Linux/Windows SysAdmin, DBA</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#c4b5fd; padding:3px 8px; border-radius:4px; font-weight:700;">Bước 3</span><br/><strong>Policy &amp; Integration</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tích hợp <strong>AD/LDAP</strong> (RBAC SoD), <strong>NTP</strong>, <strong>SIEM</strong> (Syslog CEF/LEEF qua TCP/TLS), <strong>NAS/NFS</strong> (Audit Archiving), <strong>SMTP/SNMP</strong>; cấu hình Discovery/Classification, VA Scan, Audit &amp; Security Policy; chạy chế độ <strong>Learning/Monitor</strong> để tinh chỉnh giảm cảnh báo giả (<em>False Positive</em>).</td>
      <td style="padding:9px 12px; border:1px solid #334155;">• Policy &amp; Audit Design<br/>• SIEM Integration Mapping<br/>• Tuning Log &amp; Whitelist Report</td>
      <td style="padding:9px 12px; border:1px solid #334155;">SOC/SIEM, Storage, AD Team, ATTT</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:3px 8px; border-radius:4px; font-weight:700;">Bước 4</span><br/><strong>UAT, Training &amp; Handover</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Chạy kịch bản nghiệm thu <strong>UAT</strong> cùng khách hàng (giả lập SQLi, DBA chạy <code>DROP/GRANT</code>, test rút nguồn HA Failover, test ngắt mạng Gateway để kiểm chứng Agent tự bypass bảo vệ DB); đào tạo vận hành &amp; bàn giao tài liệu hoàn công.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">• UAT Testbook &amp; Biên bản nghiệm thu<br/>• As-Built Document (Hoàn công)<br/>• Runbook / SOP Vận hành &amp; Khắc phục sự cố</td>
      <td style="padding:9px 12px; border:1px solid #334155;">PM, ATTT, SOC, Kiểm toán Nội bộ</td>
    </tr>
  </tbody>
</table>

---

## 4. Bộ Công cụ & Mẫu Khảo sát Thực chiến (Site Survey Questionnaire)

Khi bước vào cuộc họp khảo sát ngày đầu tiên tại Ngân hàng, Kỹ sư SI **không bao giờ đi tay không**. Dưới đây là **10 câu hỏi khảo sát "sống còn"** bạn phải thu thập đủ thông tin trước khi viết LLD:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 8px; border:1px solid #334155; text-align:center; width:6%;">#</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Hạng mục khảo sát</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:36%;">Thông tin chính xác cần xin từ Khách hàng</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:30%;">Tại sao thiếu mục này sẽ "chết" dự án?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Danh sách DB &amp; DBMS Version</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Oracle 19c RAC (bao nhiêu Node?), MSSQL 2019 AlwaysOn, DB2, PG 15...</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tính đúng số <strong>License Agent</strong> (mỗi Node RAC = 1 Agent!) và kiểm tra hỗ trợ DBMS.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>OS &amp; Kernel Version chính xác</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kết quả lệnh <code>uname -r</code> &amp; <code>/etc/os-release</code> trên từng máy chủ DB.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kernel không nằm trong <strong>Imperva Compatibility Matrix</strong> sẽ không load được Agent hoặc gây kernel panic!</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Lưu lượng TPS đỉnh (Peak TPS)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Số giao dịch/câu SQL mỗi giây lúc cao điểm (cuối tháng, giờ trả lương, chạy Batch EOD).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chọn đúng model Gateway (<code>X2530</code> / <code>X4530</code> / <code>X6530</code>) để không bị quá tải rớt log.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Mã hóa đường truyền (TLS / NNE)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Có bật TLS 1.2/1.3 hoặc Oracle Native Network Encryption (ASO/NNE) không?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nếu bật TLS 1.3/NNE → <strong>bắt buộc dùng Agent</strong>, không thể cắm SPAN!</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Phạm vi Giám sát vs Chặn</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ Audit/Alert (Passive) hay yêu cầu Chặn chủ động (Blocking / Terminate)?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quyết định thiết kế Fail-Open, ngưỡng an toàn CPU Agent và kịch bản UAT.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hạ tầng Rack, Nguồn &amp; Cổng quang</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Còn bao nhiêu U tủ Rack, 2 nguồn PDU A/B, cổng Switch là 1GbE Đồng hay 10GbE Quang SR?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tránh đặt sai module SFP+ hoặc thiếu dây quang lúc đến Data Center lắp máy.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>7</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Quy hoạch IP, VLAN, VIP &amp; OOB</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">IP tĩnh cho MX Primary/Secondary/VIP, từng Gateway, và dải IPMI/OOB riêng.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cơ sở lập bảng <strong>Firewall Port Matrix</strong> gửi duyệt trước ít nhất 1–2 tuần.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>8</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hệ thống Tích hợp xung quanh</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">SIEM (Splunk/QRadar — định dạng CEF/LEEF?), AD/LDAPS, NTP, DNS, SMTP, SNMP.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thiếu bất kỳ hệ thống nào đều làm kẹt nghiệm thu Tích hợp (Bước 3).</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>9</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chính sách lưu trữ (Retention)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cần lưu Audit online bao lâu trên MX (vd 90 ngày) &amp; Archive bao lâu trên NAS (1–5 năm)?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tính toán dung lượng NAS/NFS cần xin và thiết lập lịch Purge/Archive tự động để không đầy đĩa MX.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>10</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tài khoản Quét (VA / Discovery) &amp; CR</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Xin tài khoản Read-only cho VA/Classification và lịch bảo trì (Change Window) của Bank.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Không có Change Request (CR) được duyệt thì không ai cho phép chạm vào DB Production!</td>
    </tr>
  </tbody>
</table>

---

## 5. 5 "Cạm bẫy" Thực tế trên Dự án Ngân hàng & Cách Xử lý

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:26%;">Triệu chứng / Tình huống (Symptom)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:34%;">Nguyên nhân gốc rễ (Root Cause)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:35%;">Cách kiểm tra &amp; Xử lý chuẩn Senior</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đội DBA <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">phản đối gay gắt</span> không cho cài Imperva Agent lên Core Banking vì sợ sập DB.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">DBA từng bị ám ảnh bởi các Agent đời cũ nặng CPU hoặc chưa hiểu cơ chế <strong>Auto-Bypass</strong> khi CPU cao.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chứng minh bằng số liệu trên <strong>môi trường UAT/Stress Test</strong> trước; trình bày tính năng <em>CPU/Memory Threshold Auto-Bypass</em> (Agent tự nhả tải nếu DB vượt ngưỡng CPU quy định, không bao giờ làm chết DB).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Dự án cài xong toàn bộ nhưng <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">bị Kiểm toán đánh trượt (Fail Audit)</span> dù log ghi đầy đủ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Trong lúc triển khai đã bàn giao tài khoản <code>admin</code> của MX cho đội DBA vận hành chung → <strong>vi phạm Separation of Duties (SoD)</strong>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tích hợp AD/LDAP phân quyền RBAC chặt chẽ: chỉ đội ATTT/SOC giữ quyền quản trị MX; đội Kiểm toán giữ Role Read-Only; thu hồi mọi quyền MX của DBA.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">SIEM khách hàng <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">báo quá tải License EPS</span> ngay ngày đầu bật đẩy log từ Imperva.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bật đẩy <strong>toàn bộ Audit Log thô</strong> (hàng triệu câu <code>SELECT</code> của App mỗi giờ) sang SIEM thay vì chỉ đẩy <strong>Alert &amp; sự kiện trọng yếu</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lưu Audit Log đầy đủ trên <strong>MX + Archive NAS</strong> phục vụ tra cứu tuân thủ; chỉ cấu hình <em>Action Set Syslog</em> đẩy <strong>Security Alert, DRA Incident, DDL/DCL, Login Fail &amp; thao tác DBA</strong> sang SIEM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Triển khai bật chế độ <strong>Blocking</strong> ngay tuần đầu → <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">chặn nhầm job Batch chạy đêm</span> của Core Banking!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bỏ qua giai đoạn <strong>Learning / Monitor-Only (Baseline Tuning)</strong> tối thiểu 2–4 tuần để ghi nhận đủ các chu kỳ batch cuối ngày/cuối tháng.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Luôn chạy chế độ <strong>Alert-Only</strong> trước ít nhất 1 chu kỳ cuối tháng, whitelist đầy đủ các Job/IP/User hợp lệ rồi mới xin CR chuyển từng Policy chọn lọc sang Blocking.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mua thiếu License Agent cho cụm Oracle RAC 4 Node hoặc quên môi trường DR (Disaster Recovery).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lúc khảo sát chỉ đếm "1 hệ thống Core Banking" mà quên rằng 1 cụm RAC có 4 máy chủ vật lý ở DC + 4 máy chủ ở DR = <strong>8 OS Hosts cần Agent</strong>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Luôn khảo sát chi tiết đến cấp <strong>OS Host / Instance / Node</strong> cả ở site chính (DC) lẫn site dự phòng (DR) trước khi chốt BOM &amp; LLD.</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Tra cứu Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Giải thích ngắn gọn chuẩn dự án Ngân hàng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DAM / DBF</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><em>Database Activity Monitoring / Database Firewall</em> — Giám sát, kiểm toán độc lập và phòng vệ chủ động ở tầng giao thức SQL.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SoD (Separation of Duties)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Phân tách trách nhiệm: Đội DBA vận hành CSDL nhưng không có quyền quản trị hay xóa log trên hệ thống DAM do đội Security quản lý.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>PII / CHD (Sensitive Data)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><em>Personally Identifiable Information</em> (CCCD, SĐT, địa chỉ, sinh trắc học) và <em>Cardholder Data</em> (PAN thẻ thanh toán).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DSF Hub (Sonar)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Nền tảng bảo mật dữ liệu hợp nhất (On-Premises + Multi-Cloud Agentless) giúp mở rộng phân tích và tăng 2.4–2.6× công suất Gateway.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DRA (Data Risk Analytics)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Phân hệ Machine Learning của Imperva phát hiện 8 nhóm hành vi bất thường (<code>USER × DATA</code>) giúp giảm tải nhiễu cho SOC.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Virtual Patching</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chặn khai thác lỗ hổng CVE của DBMS ngay tại Gateway mà chưa cần tắt máy chủ DB Production để cài bản vá của hãng.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>UUT (Universal User Tracking)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ánh xạ đúng người dùng cuối trên tầng App/Web với câu lệnh SQL thực thi dưới DB bất chấp cơ chế Connection Pooling.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>TT 09/2020 &amp; TT 50/2024</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Hai Thông tư trụ cột của NHNN quy định an toàn hệ thống thông tin ngân hàng và an toàn bảo mật dịch vụ trực tuyến.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>HLD / LLD / UAT / As-Built</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bộ 4 tài liệu chuẩn dự án SI: Thiết kế tổng thể → Thiết kế chi tiết (IP/Port/Policy) → Nghiệm thu thực tế → Tài liệu hoàn công.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Change Request (CR)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Phiếu xin phép thay đổi hệ thống bắt buộc phải được phê duyệt trước khi chạm vào bất kỳ máy chủ Production nào của Ngân hàng.</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Cơ bản → Nâng cao)

1. **[Cơ bản — 3 Điểm mù]:** Một lãnh đạo CNTT đặt câu hỏi: *"Ngân hàng anh đã trang bị tường lửa Next-Gen Firewall đắt tiền ngăn cách vùng App và vùng DB, đồng thời đã mua Imperva WAF đứng trước Web/Mobile Banking rồi. Tại sao vẫn phải đầu tư thêm Imperva DAM?"* — Hãy nêu rõ ít nhất **2 luồng tấn công/truy cập** có thể xuyên qua hoặc bỏ qua hoàn toàn cả Firewall lẫn WAF.
2. **[Cơ bản — Separation of Duties]:** Đội DBA đề xuất: *"Để tiết kiệm tiền mua Imperva DAM, tụi anh sẽ bật tính năng Oracle Unified Audit có sẵn của Oracle rồi đẩy log sang SIEM"*. Hãy phân tích **3 lý do kỹ thuật & kiểm toán** chứng minh giải pháp này không đạt chuẩn cho Core Banking.
3. **[Trung cấp — Quy định & Kiến trúc SIEM]:** Trong dự án triển khai cho một Ngân hàng tuân thủ **TT 09/2020/TT-NHNN** và **PCI-DSS**, đội SOC yêu cầu đẩy **100% toàn bộ câu lệnh `SELECT` từ mọi ứng dụng** vào hệ thống SIEM (Splunk tính phí theo dung lượng log/ngày). Là Kỹ sư SI, bạn nên tư vấn kiến trúc lưu trữ và đẩy log như thế nào cho vừa đạt chuẩn kiểm toán vừa không gây "nổ" License SIEM?
4. **[Nâng cao — Bảo vệ dữ liệu đa môi trường & So sánh]:** Ngân hàng đang dùng hỗn hợp **Oracle RAC 19c (Core)**, **MS SQL AlwaysOn (Thẻ)**, **PostgreSQL (eKYC)** và bắt đầu đẩy một phần hệ thống Phân tích dữ liệu lên **AWS RDS & Snowflake**. Nếu khách hàng phân vân giữa **Oracle AVDF** và **Imperva DAM + DSF Hub**, bạn sẽ đưa ra **3 luận điểm kỹ thuật khách quan** nào?
5. **[Nâng cao — Xử lý xung đột thực tế]:** Trong buổi họp triển khai Bước 2, Trưởng nhóm DBA từ chối ký duyệt Change Request cài Imperva Agent lên 2 node Oracle Core Banking vì lo ngại *"Agent treo sẽ làm sập giao dịch toàn Ngân hàng"*. Bạn sẽ đưa ra quy trình triển khai từng bước và cơ chế kỹ thuật nào của Imperva để thuyết phục anh ấy yên tâm ký CR?

### B. Bài tập Mini Thiết kế (Site Survey & LLD)
Bạn nhận được yêu cầu khảo sát ban đầu từ một Ngân hàng thương mại quy mô vừa:
- **Core Banking:** 1 cụm Oracle 19c RAC gồm **2 Node vật lý** ở Data Center chính (DC) và **2 Node** ở trung tâm dự phòng (DR), kết nối từ App chạy **TLS 1.3**.
- **Hệ thống Thẻ:** 1 cụm MS SQL Server 2019 AlwaysOn gồm **2 Node** ở DC (chỉ lưu trữ & xử lý giao dịch thẻ PCI-DSS).
- **Yêu cầu tuân thủ:** Lưu trữ Audit Log online 90 ngày, lưu dài hạn 3 năm; đẩy cảnh báo thời gian thực về QRadar SIEM; tuyệt đối đảm bảo SoD.

👉 Hãy phác thảo nhanh **4 gạch đầu dòng đề xuất kiến trúc** cho bản LLD:
1. Tổng số **Agent License** tối thiểu cần tính cho 2 hệ thống trên (giải thích vì sao)?
2. Chọn mô hình thu thập nào (**Agent Global Mode** hay **SPAN**) và tại sao?
3. Thiết kế phân tầng lưu trữ log 90 ngày vs 3 năm và luồng đẩy về QRadar SIEM như thế nào?
4. Phân quyền 3 nhóm **DBA / Security (SOC) / Kiểm toán Nội bộ** trên Imperva MX ra sao?

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 2 (Networking Thực chiến)

- [ ] Giải thích trôi chảy bằng lời của mình **3 điểm mù** của Network Firewall, WAF và Native DB Audit.
- [ ] Nắm rõ **4 chuỗi lỗ hổng** dẫn đến lộ lọt dữ liệu (Insider, Shared Credentials, Excessive Privileges, Misconfig) và "hội chứng SIEM Noise".
- [ ] Nêu được các yêu cầu cốt lõi liên quan đến DB Security của **TT 09/2020/TT-NHNN**, **TT 50/2024/TT-NHNN** và **PCI-DSS v4.0**.
- [ ] Hiểu sâu và lấy được ví dụ thực tế về nguyên tắc **Separation of Duties (SoD)** giữa DBA, Security và Auditor.
- [ ] Phân biệt được bức tranh tổng thể **AppSec vs DataSec** và vị trí của **Imperva DAM/DSF vs IBM Guardium vs Oracle AVDF**.
- [ ] Thuộc lòng **vòng đời 4 bước của Kỹ sư SI** (*Site Survey/LLD → Deployment → Integration → UAT/Handover*) và 10 hạng mục khảo sát bắt buộc.
