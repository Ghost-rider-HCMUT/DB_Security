# BÀI 1 (A–Z DEEP DIVE): Bức tranh Toàn cảnh Hệ thống Ngân hàng & Bảo mật Cơ sở Dữ liệu (DB Security)

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 1: Nền tảng Hạ tầng
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Dự án Ngân hàng (Imperva DAM `v14.19` / DSF)
- **Tài liệu liên quan trong máy:** [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md) | [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DAM / DSF</strong> <em>(Database Activity Monitoring / Data Security Fabric)</em>: Giải pháp giám sát, kiểm toán CSDL theo thời gian thực và nền tảng bảo mật dữ liệu hợp nhất của Imperva.</li>
    <li><strong>SI</strong> <em>(System Integrator)</em>: Kỹ sư/đơn vị tích hợp và triển khai hệ thống cho doanh nghiệp, ngân hàng.</li>
    <li><strong>WAF / IPS</strong> <em>(Web Application Firewall / Intrusion Prevention System)</em>: Tường lửa bảo vệ ứng dụng Web và hệ thống chống xâm nhập tầng mạng.</li>
    <li><strong>DBA</strong> <em>(Database Administrator)</em>: Quản trị viên vận hành, tối ưu và sao lưu máy chủ CSDL.</li>
    <li><strong>ATTT</strong> <em>(An toàn Thông tin / InfoSec)</em>: Khối chuyên trách bảo mật thông tin trong Ngân hàng.</li>
    <li><strong>LLD / UAT</strong> <em>(Low-Level Design / User Acceptance Testing)</em>: Tài liệu thiết kế kỹ thuật chi tiết và quy trình kiểm thử nghiệm thu với khách hàng.</li>
    <li><strong>NHNN / PCI-DSS</strong> <em>(Ngân hàng Nhà nước / Payment Card Industry Data Security Standard)</em>: Cơ quan quản lý ban hành Thông tư bắt buộc và chuẩn bảo mật quốc tế cho hệ thống thẻ.</li>
    <li><strong>SoD</strong> <em>(Separation of Duties)</em>: Nguyên tắc phân tách trách nhiệm — người vận hành DB không được tự giữ/xóa log giám sát.</li>
    <li><strong>AppSec / DataSec / AVDF</strong> <em>(Application Security / Data Security / Oracle Audit Vault &amp; DB Firewall)</em>: Bảo mật lớp ứng dụng, bảo mật lớp dữ liệu lõi và giải pháp DB Security của Oracle.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SQLi</strong> <em>(SQL Injection)</em>: Lỗ hổng chèn câu lệnh SQL độc hại qua ứng dụng để đọc/sửa/xóa dữ liệu trái phép.</li>
    <li><strong>SSH</strong> <em>(Secure Shell)</em>: Giao thức đăng nhập dòng lệnh từ xa có mã hóa vào máy chủ Linux.</li>
    <li><strong>IPC</strong> <em>(Inter-Process Communication)</em>: Giao tiếp cục bộ trong bộ nhớ máy chủ DB (Shared Memory), không đi ra dây mạng.</li>
    <li><strong>SPAN</strong> <em>(Switched Port Analyzer)</em>: Cổng sao chép lưu lượng mạng trên Switch để thiết bị giám sát nghe ngoại tuyến.</li>
    <li><strong>BI / LAN</strong> <em>(Business Intelligence / Local Area Network)</em>: Hệ thống báo cáo phân tích dữ liệu và mạng nội bộ doanh nghiệp.</li>
    <li><strong>DBMS</strong> <em>(Database Management System)</em>: Hệ quản trị CSDL như Oracle, MS SQL, PostgreSQL, DB2, MongoDB.</li>
    <li><strong>CPU / Disk I/O</strong> <em>(Central Processing Unit / Input-Output)</em>: Tài nguyên vi xử lý và tốc độ đọc/ghi ổ đĩa của máy chủ DB.</li>
    <li><strong>CVE</strong> <em>(Common Vulnerabilities and Exposures)</em>: Mã định danh chuẩn toàn cầu cho các lỗ hổng bảo mật phần mềm đã công bố.</li>
    <li><strong>SIEM / SOC / EPS</strong> <em>(Security Info &amp; Event Management / Security Operations Center / Events Per Second)</em>: Hệ thống gom log tập trung, trung tâm giám sát an ninh 24/7 và tốc độ sự kiện/giây tính phí SIEM.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>TT 09 / TT 50</strong> <em>(Thông tư 09/2020 &amp; 50/2024/TT-NHNN)</em>: Quy định bắt buộc của NHNN về an toàn HTTT và dịch vụ ngân hàng trực tuyến.</li>
    <li><strong>ISO 27001</strong> <em>(ISO/IEC 27001)</em>: Chuẩn quốc tế về hệ thống quản lý an toàn thông tin (ISMS).</li>
    <li><strong>SoD</strong> <em>(Separation of Duties)</em>: Tách bạch hoàn toàn quyền vận hành DB (DBA), quyền giám sát (ATTT/SOC) và quyền kiểm tra (Auditor).</li>
    <li><strong>DDL / DCL / DML</strong> <em>(Data Definition / Control / Manipulation Language)</em>: 3 nhóm lệnh SQL — thay đổi cấu trúc (<code>DROP</code>), phân quyền (<code>GRANT</code>), thao tác dữ liệu (<code>SELECT/UPDATE</code>).</li>
    <li><strong>PII / CHD / PAN</strong> <em>(Personally Identifiable Info / Cardholder Data / Primary Account Number)</em>: Dữ liệu định danh cá nhân (CCCD/SĐT), dữ liệu chủ thẻ và số thẻ thanh toán.</li>
    <li><strong>VA / URM</strong> <em>(Vulnerability Assessment / User Rights Management)</em>: Quét lỗ hổng cấu hình CSDL và rà soát quyền truy cập người dùng DB.</li>
    <li><strong>NTP / NAS / SAN</strong> <em>(Network Time Protocol / Network-Attached Storage / Storage Area Network)</em>: Đồng bộ thời gian log và hạ tầng lưu trữ mạng để Archive 1–5 năm.</li>
    <li><strong>MX</strong> <em>(Management Server)</em>: Máy chủ quản trị trung tâm của Imperva DAM (quản lý Policy, Audit, Report).</li>
  </ul>
</div>

Đây là khái niệm **bắt buộc phải thuộc lòng** khi nói chuyện với Kiểm toán viên và Khách hàng:
- **Đội DBA (Khối Vận hành / IT Ops):** Có quyền vận hành, tối ưu, sao lưu và quản trị máy chủ CSDL — nhưng **TUYỆT ĐỐI KHÔNG** có tài khoản quản trị Imperva MX/Gateway, không thể tắt giám sát mà không bị báo động, và không thể sửa/xóa bản ghi Audit đã đẩy về Imperva.
- **Đội An toàn Thông tin / SOC (Khối Bảo mật):** Quản trị hệ thống Imperva MX/Gateway, viết chính sách giám sát, nhận cảnh báo và báo cáo kiểm toán — nhưng **TUYỆT ĐỐI KHÔNG** có quyền sửa dữ liệu hay thay đổi số dư trong CSDL Core Banking.
- **Đội Kiểm toán Nội bộ (Internal Audit):** Chỉ có quyền đọc (*Read-Only Auditor Role*) trên MX để trích xuất báo cáo kiểm chứng cả đội DBA lẫn đội Security.

> **Câu chốt ăn điểm trước Hội đồng Kiểm toán:** *"Native Audit giống như để chính thủ kho tự giữ cuốn sổ ghi chép xuất nhập kho. Imperva DAM giống như lắp hệ thống camera độc lập do phòng An ninh quản lý và lưu băng hình ở tòa nhà khác — thủ kho làm gì cũng bị ghi lại và không thể tự xóa băng!"*

<div style="clear:both;"></div>

---

### 2.4. Hệ sinh thái "Protecting All Paths to Data" của Imperva

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DDoS / SLA</strong> <em>(Distributed Denial of Service / Service Level Agreement)</em>: Tấn công từ chối dịch vụ phân tán và cam kết mức độ dịch vụ (vd chặn DDoS trong 3 giây).</li>
    <li><strong>API</strong> <em>(Application Programming Interface)</em>: Giao diện kết nối trao đổi dữ liệu giữa Mobile/Web App và máy chủ Backend.</li>
    <li><strong>RASP</strong> <em>(Runtime Application Self-Protection)</em>: Cơ chế tự bảo vệ nhúng ngay trong môi trường thực thi ứng dụng.</li>
    <li><strong>DBF</strong> <em>(Database Firewall)</em>: Tường lửa chuyên sâu phân tích và chặn tấn công ngay ở tầng giao thức SQL.</li>
    <li><strong>DRA / ML</strong> <em>(Data Risk Analytics / Machine Learning)</em>: Phân hệ học máy phân tích hành vi bất thường (<code>USER × DATA</code>) giúp giảm cảnh báo giả.</li>
    <li><strong>DSF / SaaS</strong> <em>(Data Security Fabric / Software as a Service)</em>: Nền tảng bảo mật dữ liệu hợp nhất phủ cả On-Premises lẫn dịch vụ đám mây (Snowflake, Atlas).</li>
    <li><strong>TPS</strong> <em>(Transactions Per Second)</em>: Số giao dịch/câu SQL xử lý mỗi giây — thông số chọn công suất Gateway.</li>
    <li><strong>FAM</strong> <em>(File Activity Monitoring)</em>: Giám sát truy cập bất thường đối với máy chủ tập tin (File Server).</li>
  </ul>
</div>

Imperva (nay thuộc tập đoàn **Thales**) nổi tiếng nhờ triết lý **Bảo vệ mọi con đường dẫn tới dữ liệu (*Protecting All Paths to Data*)**, kết nối mượt mà 2 mảnh ghép lớn:

1. **Application Security (AppSec — Lớp ngoài & Lớp ứng dụng):**
   - **Cloud WAF / DDoS Protection** (SLA chống DDoS 3 giây), **Advanced Bot Protection**, **API Security**, **Client-Side Protection**.
   - **On-Premises WAF Gateway** (chạy chung nền tảng quản trị với DAM) & **RASP** (bảo vệ bên trong runtime ứng dụng).
2. **Data Security (DataSec — Lớp dữ liệu lõi, trọng tâm sự nghiệp của bạn):**
   - **DAM / DBF (Database Activity Monitoring / Database Firewall):** Giám sát, kiểm toán, chặn SQLi/vi phạm và vá ảo (*Virtual Patching*) cho CSDL On-Premises (`MX` + `Gateway` + `Agent`).
   - **DRA (Data Risk Analytics):** Phân tích hành vi bằng Machine Learning (giao điểm `USER × DATA`) bắt **8 nhóm bất thường kinh điển** (Service Account Abuse, Mass Exfiltration, Machine Takeover, Odd-hour Access...).
   - **DSF Hub (Data Security Fabric / Sonar):** Nền tảng thế hệ mới hợp nhất giám sát cả **On-Premises (qua Agent)** lẫn **Multi-Cloud / SaaS (Agentless** cho AWS RDS, Azure SQL, GCP, Snowflake, MongoDB Atlas), đồng thời giúp tăng công suất xử lý của Gateway phần cứng lên **2.4× – 2.6×** (ví dụ `X6530` từ 25,000 TPS lên **60,000 TPS**!).
   - **File Activity Monitoring (FAM)** & **Data Masking / Encryption** (che dữ liệu nhạy cảm cho môi trường Test/UAT).

<div style="clear:both;"></div>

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

### 2.6. Giải phẫu Bản chất Tận gốc (First-Principles Deep Dive): Đường đi 1 Giao dịch, Defense-in-Depth & Mô hình SoD 3 Chân

Để không học vẹt bề nổi, hãy "mổ xẻ" tận bản chất 3 trụ cột nền tảng quyết định toàn bộ kiến trúc bảo mật Cơ sở Dữ liệu trong Ngân hàng.

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>HTTPS / TLS 1.3</strong> <em>(Hypertext Transfer Protocol Secure / Transport Layer Security)</em>: Giao thức mã hóa đầu-cuối bảo vệ gói tin giao dịch khi đi qua mạng Internet công cộng.</li>
    <li><strong>DMZ</strong> <em>(Demilitarized Zone)</em>: Vùng mạng đệm nằm giữa Internet và mạng nội bộ Ngân hàng, nơi đặt Load Balancer và WAF.</li>
    <li><strong>JWT / OTP</strong> <em>(JSON Web Token / One-Time Password)</em>: Thẻ phiên xác thực điện tử và mã mật khẩu dùng một lần cho giao dịch.</li>
    <li><strong>SGA / Buffer Pool</strong> <em>(System Global Area)</em>: Vùng bộ nhớ RAM tốc độ cao bên trong DBMS dùng để đọc/sửa dữ liệu trước khi xả xuống đĩa.</li>
    <li><strong>WAL / Redo Log</strong> <em>(Write-Ahead Logging)</em>: Nhật ký giao dịch ghi tuần tự xuống đĩa cứng trước khi xác nhận <code>COMMIT</code> nhằm chống mất tiền khi cúp điện.</li>
    <li><strong>APT</strong> <em>(Advanced Persistent Threat)</em>: Tấn công có chủ đích, nằm vùng dài ngày bên trong mạng nội bộ để dò đường đánh cắp dữ liệu lõi.</li>
    <li><strong>QSA</strong> <em>(Qualified Security Assessor)</em>: Kiểm toán viên độc lập được hội đồng PCI cấp chứng chỉ đánh giá tuân thủ PCI-DSS.</li>
    <li><strong>5W1H</strong> <em>(Who, What, When, Where, Why/Which, How)</em>: 6 trục thông tin truy vết đầy đủ của một bản ghi kiểm toán chuẩn pháp y.</li>
  </ul>
</div>

#### A. Giải phẫu 7 Chặng của 1 Giao dịch Chuyển tiền Core Banking (Từ nút bấm điện thoại → Đĩa cứng DB)

Hãy tưởng tượng khách hàng mở Mobile Banking và bấm **"Chuyển 10,000,000 VND"**. Trong vòng chưa đầy **300 mili-giây**, yêu cầu đó không hề "bay thẳng" vào Cơ sở Dữ liệu mà phải đi xuyên qua **7 trạm kiểm soát kỹ thuật** liên tiếp:

1. **Chặng 1 — Điện thoại khách hàng → HTTPS / TLS 1.3 (Mạng Internet):** Ứng dụng đóng gói thông tin giao dịch thành bản tin JSON (`from_acc`, `to_acc`, `amount`, `otp_token`), mã hóa bằng **TLS 1.3** để kẻ nghe lén trên Wi-Fi quán cà phê chỉ thấy chuỗi bit vô nghĩa.
2. **Chặng 2 — Perimeter Firewall & Load Balancer (Vùng DMZ):** Firewall biên chỉ mở duy nhất cổng `TCP 443` tới địa chỉ VIP của **Load Balancer** (vd F5 BIG-IP). Load Balancer giải mã TLS (*TLS Termination*) hoặc chuyển tiếp để chia đều hàng chục nghìn kết nối sang cụm máy chủ bên trong, tránh quá tải một điểm duy nhất.
3. **Chặng 3 — WAF (Web Application Firewall):** Khi bản tin HTTP đã được giải mã, WAF đứng soi nội dung tầng ứng dụng (HTTP Header, Cookie, JSON Body) để chặn các mẫu tấn công Web (XSS, Bot, HTTP SQLi). *Lưu ý bản chất:* WAF chỉ nhìn thấy lưu lượng đi từ hướng Web/API — nó **không hề thấy** DBA hay ứng dụng nội bộ kết nối thẳng vào DB!
4. **Chặng 4 — API Gateway & Khối Xác thực (Auth / eKYC / OTP):** Kiểm tra chữ ký phiên **JWT**, xác thực mã **OTP** hoặc sinh trắc học khuôn mặt (bắt buộc theo Thông tư 50/2024/TT-NHNN với giao dịch trên 10 triệu đồng), áp giới hạn tốc độ (*Rate Limit*) rồi định tuyến bản tin vào máy chủ **Core Banking Application Server** trong vùng App Zone.
5. **Chặng 5 — App Server & Connection Pool (Vùng App Zone → DB Zone):** Thay vì mở/đóng kết nối mới cho từng khách hàng (rất tốn CPU bắt tay TCP/TLS), App Server mượn ngay 1 kết nối TCP đang mở sẵn trong **Connection Pool** (đăng nhập bằng 1 tài khoản dịch vụ chung như `app_core_svc`) để bắn câu lệnh SQL qua Firewall nội bộ (cổng `TCP 1521` / `TLS 2484`) vào máy chủ Database. *Điểm mù nảy sinh ngay đây:* Nếu không có tính năng **UUT**, Database chỉ thấy `app_core_svc` mà không biết giao dịch viên hay khách hàng nào bấm nút!
6. **Chặng 6 — Database Engine & SQL Transaction (Trong RAM — SGA / Buffer Pool):** Trái tim DBMS mở một **Transaction** (`BEGIN`), chạy 2 câu `UPDATE` (trừ tài khoản nguồn 10 triệu, cộng tài khoản đích 10 triệu) và 1 câu `INSERT` lịch sử giao dịch. Toàn bộ thay đổi ban đầu được thực hiện cực nhanh trên các trang dữ liệu nằm trong **RAM (Buffer Pool / SGA)** — tạo ra các trang nhớ đã sửa gọi là *Dirty Pages*.
7. **Chặng 7 — Ghi Redo Log (WAL) → Ghi Datafile xuống đĩa SAN (Lưu vĩnh viễn):** Trước khi DBMS dám trả tín hiệu `COMMIT OK` về App để hiện màn hình *"Chuyển tiền thành công"*, nó **bắt buộc phải ghi tuần tự nhật ký thay đổi xuống tệp Redo Log / WAL** trên ổ đĩa lưu trữ SAN (*Write-Ahead Logging*). Chỉ sau khi đĩa cứng xác nhận đã ghi xong Redo Log, tiền mới thực sự được chốt; sau đó tiến trình nền mới từ từ xả các trang dữ liệu từ RAM xuống tệp **Datafile** chính. Nhờ cơ chế này, dù 1 mili-giây sau cả Data Center mất điện, bật máy lại hệ thống vẫn khôi phục nguyên vẹn 10 triệu đồng!

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:7%;">Chặng</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:21%;">Thành phần đi qua</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:30%;">Bản chất xử lý kỹ thuật</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:20%;">Lớp bảo mật gác cổng</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Nếu chặng này bị lọt, điểm chạm tiếp theo?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1–2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TLS 1.3 → Perimeter FW → Load Balancer</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mã hóa đường truyền Internet; lọc IP/Port (<code>443</code>); chia tải &amp; giải mã TLS tại DMZ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">DDoS Protection, L3/L4 Firewall</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tấn công ẩn trong HTTPS hợp lệ đi thẳng qua → <strong>WAF</strong> phải soi tiếp.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3–4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>WAF → API Gateway</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Phân tích HTTP/JSON Layer 7; xác thực JWT, OTP/Sinh trắc học, giới hạn tần suất gọi API.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">WAF, Bot/API Security, IAM</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nếu lỗ hổng logic/Zero-day bypass WAF hoặc hacker đi từ mạng LAN → <strong>DAM/DBF</strong> bắt ở tầng SQL!</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>App Server → Connection Pool</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Biên dịch nghiệp vụ thành câu SQL, mượn kết nối TCP sẵn có (<code>app_core_svc</code>) bắn sang cổng DB (<code>1521</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Internal FW (L4) + <strong>Imperva DAM/DBF + UUT</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Internal FW mù SQL → <strong>Imperva Agent/Gateway</strong> giải phẫu cú pháp SQL, gắn danh tính UUT &amp; chặn SQLi.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6–7</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DB Engine (SGA RAM → Redo Log → Datafile)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thực thi Transaction ACID trên RAM, ghi chặt nhật ký WAL/Redo Log xuống đĩa SAN rồi mới xả Datafile.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva Agent (Kernel/IPC)</strong> + TDE mã hóa đĩa</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tuyến phòng ngự cuối cùng:</strong> Bắt trọn cả kết nối Local IPC của <code>SYSDBA</code> lẫn truy vấn rút trộm dữ liệu!</td>
    </tr>
  </tbody>
</table>

#### B. Bản chất Defense-in-Depth (Phòng thủ theo chiều sâu) & Zero Trust ở Tầng Dữ liệu

Người mới rất hay hỏi: *"Đã có WAF rồi sao còn phải mua DAM? Đã có DAM rồi sao còn cần Firewall?"*. Câu trả lời nằm ở **Mô hình Phô mai Thụy Sĩ (*Swiss Cheese Model*)**:
- Hãy hình dung mỗi lớp bảo mật (Firewall, WAF, Antivirus/EDR, PAM, Imperva DAM) là **một lát phô mai Thụy Sĩ có các lỗ thủng tự nhiên**:
  - **Lát Firewall mạng:** Chặn tốt quét cổng nhưng *thủng* trước tấn công đi qua đúng cổng được phép (`443`, `1521`).
  - **Lát WAF:** Chặn tốt tấn công Web nhưng *thủng* trước tấn công nội bộ (Insider), kết nối trực tiếp từ máy trạm LAN, hoặc kỹ thuật ẩn mã hóa vượt mặt WAF (*WAF Bypass*).
  - **Lát EDR trên máy tính nhân viên:** Chặn tốt virus cũ nhưng có thể *thủng* trước mã độc **APT** tùy biến gửi qua email lừa đảo (*Spear Phishing*), giúp hacker chiếm máy nhân viên IT rồi nhảy ngang (*Lateral Movement*) sang App Server hoặc DB Server.
- **Defense-in-Depth (Phòng thủ theo chiều sâu)** xếp nhiều lát phô mai độc lập chồng lên nhau sao cho **lỗ thủng của lớp này bị phần thịt đặc của lớp kế tiếp che kín**. Để đánh cắp được tiền/dữ liệu, kẻ tấn công không thể chỉ thắng 1 lớp mà phải phá vỡ đồng thời mọi lớp phòng vệ.
- **Zero Trust ở Tầng Dữ liệu (*"Never Trust, Always Verify — Giả định kẻ địch đã vào trong nhà"*):**
  - Tư duy bảo mật cổ điển kiểu *"Lâu đài có hào nước"* (*Castle-and-Moat*) tin rằng cứ xây tường rào biên thật dày, còn mọi thứ đã ở bên trong mạng LAN nội bộ thì đều là "người nhà" nên tin tưởng. Thực tế các vụ lộ dữ liệu lớn nhất toàn cầu chứng minh: khi hacker đã lọt qua tường biên hoặc chính "người nhà" làm phản, mô hình này sụp đổ hoàn toàn.
  - **Zero Trust tầng Dữ liệu** mặc định **không tin bất kỳ ai** — kể cả App Server hợp lệ lẫn tài khoản `SYSDBA` ngồi tại chỗ. Mọi câu lệnh SQL chạm vào kho dữ liệu đều bị **Imperva DAM/DBF** kiểm tra liên tục theo **6 trục 5W1H** (*Ai chạy? Chạy lệnh gì? Khi nào? Từ IP/chương trình nào? Trên bảng nhạy cảm nào? Kéo ra bao nhiêu dòng?*).
  - Chính vì vậy, **Imperva DAM là "Tuyến phòng ngự cuối cùng" (*Last Line of Defense*)**: dù WAF bị vượt mặt hay máy tính nội bộ đã dính APT, kẻ tấn công muốn rút tài sản lõi (hồ sơ khách hàng, số dư, số thẻ) ra khỏi Ngân hàng **bắt buộc phải gửi câu SQL vào DB** — và ngay tại cửa hầm vàng đó, Imperva sẽ phát hiện, ghi dấu vết không thể xóa và cắt đứt phiên tức thì!

#### C. Bản chất Phân tách Trách nhiệm (SoD) dưới góc nhìn Kiểm toán Nhà nước & PCI-DSS

Tại sao Kiểm toán Nhà nước (theo Thông tư 09/2020/TT-NHNN) và Kiểm toán viên **QSA (PCI-DSS v4.0 — Req 7 & Req 10.3)** lại cực kỳ khắt khe với **SoD (Separation of Duties)** đến mức sẵn sàng **đánh rớt toàn bộ kỳ kiểm toán** nếu thấy tài khoản DBA có quyền đăng nhập quản trị Imperva MX?

Bản chất khoa học của SoD dựa trên **2 quy luật kiểm soát rủi ro cốt lõi**:
1. **Triệt tiêu khả năng "Vừa đá bóng vừa thổi còi":** Nếu 1 người (hoặc 1 nhóm) vừa nắm **Quyền Thực thi (Execute)** trên CSDL vừa nắm **Quyền Giám sát/Sửa sổ ghi chép (Monitor/Log)**, thì khi xảy ra gian lận nội bộ hoặc bị hacker chiếm đúng 1 tài khoản đó (*Single Point of Compromise*), kẻ xấu vừa sửa được số dư/rút được dữ liệu, vừa xóa sạch log giám sát → hệ thống bị "mù hoàn toàn", không thể điều tra pháp y!
2. **Kiểm soát chéo 3 chân (3-Way Independent Check & Balance):** Để gian lận mà không để lại dấu vết, kẻ xấu phải thông đồng được cùng lúc cả 3 khối độc lập thuộc 3 Giám đốc khác nhau — điều cực kỳ khó xảy ra trong tổ chức Ngân hàng:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:21%;">Vai trò độc lập</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:29%;">Quyền ĐƯỢC PHÉP (Can Do)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:28%;">Quyền CẤM TUYỆT ĐỐI (Must NOT Do)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:22%;">Ai kiểm soát ngược lại vai trò này?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Chân 1: Vận hành</span><br/><strong>DBA / IT Ops</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Cài đặt, tối ưu hiệu năng, sao lưu/khôi phục, vá lỗi và vận hành máy chủ CSDL (<code>SYSDBA</code> / <code>sa</code>).</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Cấm</strong> đăng nhập quản trị Imperva MX/GW; <strong>cấm</strong> sửa/xóa Audit Log; <strong>cấm</strong> tự ý tắt Agent mà không sinh cảnh báo SOC.</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Bị <strong>Đội Security (Chân 2)</strong> giám sát 24/7 và <strong>Auditor (Chân 3)</strong> đối chiếu phiếu CR.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Chân 2: Giám sát</span><br/><strong>Security / ATTT / SOC</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Quản trị Imperva MX/Gateway, cấu hình Policy Audit/Block, nhận cảnh báo SIEM và ứng cứu sự cố.</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Cấm</strong> có quyền sửa/xóa dữ liệu khách hàng hay số dư trong Core Banking; <strong>cấm</strong> xóa lén System Audit Log của chính MX.</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Mọi thao tác sửa/tắt Policy trên MX đều bị ghi vào <strong>MX System Audit</strong> &amp; đẩy SIEM để <strong>Auditor (Chân 3)</strong> kiểm tra!</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><span style="background:#2e1065; color:#c4b5fd; padding:2px 7px; border-radius:4px; font-weight:700;">Chân 3: Kiểm toán</span><br/><strong>Internal Audit / QSA / NHNN</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Truy cập chế độ <strong>Read-Only (Chỉ đọc)</strong> trên MX/SIEM để trích xuất báo cáo, đối chiếu log DBA và log thay đổi Policy của ATTT.</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Cấm</strong> thao tác thay đổi cấu hình cả DB lẫn Imperva (để giữ tính khách quan tuyệt đối của người chấm điểm).</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Báo cáo trực tiếp lên Hội đồng Quản trị / Cơ quan Thanh tra Giám sát NHNN.</td>
    </tr>
  </tbody>
</table>

> **Bài học cốt lõi cho Kỹ sư SI:** Khi viết tài liệu LLD bàn giao cho Ngân hàng, bạn **bắt buộc phải thiết kế sẵn 3 nhóm quyền RBAC tách biệt trên Imperva MX** (tích hợp AD/LDAP): `Imperva_SecAdmin` (Chân 2), `Imperva_Auditor_RO` (Chân 3), và **tuyệt đối không cấp bất kỳ tài khoản MX nào cho nhóm DBA (Chân 1)** — chỉ cần làm chuẩn bước này, hồ sơ nghiệm thu của bạn sẽ vượt qua vòng Kiểm toán & PCI-DSS một cách thuyết phục tuyệt đối!

---

## 3. Ánh xạ Trực tiếp vào Imperva DAM / DSF & Vòng đời 4 Bước của Kỹ sư Triển khai (SI)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>HLD / LLD</strong> <em>(High-Level / Low-Level Design)</em>: Tài liệu thiết kế kiến trúc tổng thể và thiết kế kỹ thuật chi tiết (IP/Port/Policy).</li>
    <li><strong>HA / FTL</strong> <em>(High Availability / First Time Login)</em>: Kiến trúc dự phòng Active–Standby và bước khởi tạo cấu hình lần đầu trên Appliance.</li>
    <li><strong>CR</strong> <em>(Change Request)</em>: Phiếu xin phê duyệt thay đổi bắt buộc trước khi thao tác trên hệ thống Production.</li>
    <li><strong>AD / LDAP / RBAC</strong> <em>(Active Directory / Lightweight Directory Access Protocol / Role-Based Access Control)</em>: Xác thực tập trung và phân quyền quản trị theo vai trò chuẩn SoD.</li>
    <li><strong>CEF / LEEF</strong> <em>(Common / Log Event Extended Format)</em>: Hai định dạng chuẩn đẩy log Syslog từ Imperva sang SIEM (Splunk/QRadar).</li>
    <li><strong>UAT / SOP</strong> <em>(User Acceptance Testing / Standard Operating Procedure)</em>: Kiểm thử nghiệm thu bàn giao và quy trình vận hành chuẩn.</li>
  </ul>
</div>

Một dự án triển khai **Imperva DAM `v14.19` / DSF** tại Ngân hàng kéo dài từ **1 đến 4 tháng** luôn đi qua đúng **4 giai đoạn chuẩn**. Đây chính là "bản đồ nghề nghiệp" hằng ngày của bạn:

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>RAC</strong> <em>(Real Application Clusters)</em>: Kiến trúc chạy cụm nhiều Node song song của Oracle DB (mỗi Node cần 1 License Agent).</li>
    <li><strong>EOD</strong> <em>(End of Day)</em>: Chu kỳ chạy tác vụ khóa sổ cuối ngày của Ngân hàng — thời điểm TPS đạt đỉnh.</li>
    <li><strong>TLS / NNE</strong> <em>(Transport Layer Security / Native Network Encryption)</em>: Mã hóa đường truyền DB (nếu bật TLS 1.3/NNE thì bắt buộc dùng Agent).</li>
    <li><strong>PDU / SFP+</strong> <em>(Power Distribution Unit / Small Form-Factor Pluggable Plus)</em>: Thanh nguồn dự phòng tủ Rack và module thu phát quang 10GbE.</li>
    <li><strong>VIP / OOB / IPMI</strong> <em>(Virtual IP / Out-of-Band / Intelligent Platform Management Interface)</em>: IP ảo cho cụm HA và cổng mạng quản trị phần cứng độc lập.</li>
    <li><strong>SMTP / SNMP</strong> <em>(Simple Mail Transfer / Simple Network Management Protocol)</em>: Giao thức gửi email báo cáo và giám sát sức khỏe thiết bị.</li>
  </ul>
</div>

Khi bước vào cuộc họp khảo sát ngày đầu tiên tại Ngân hàng, Kỹ sư SI **không bao giờ đi tay không**. Dưới đây là **10 câu hỏi khảo sát "sống còn"** bạn phải thu thập đủ thông tin trước khi viết LLD:

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>NGFW</strong> <em>(Next-Generation Firewall)</em>: Tường lửa mạng thế hệ mới kiểm soát lưu lượng vùng mạng tầng L3–L4 (mù ở tầng SQL nội bộ).</li>
    <li><strong>eKYC</strong> <em>(Electronic Know Your Customer)</em>: Hệ thống định danh khách hàng điện tử (CCCD, sinh trắc học) của Ngân hàng số.</li>
    <li><strong>AWS RDS</strong> <em>(Amazon Web Services Relational Database Service)</em>: Dịch vụ CSDL quan hệ trên đám mây AWS.</li>
    <li><strong>AVDF</strong> <em>(Audit Vault and Database Firewall)</em>: Giải pháp kiểm toán và tường lửa CSDL của hãng Oracle.</li>
    <li><strong>DC / DR</strong> <em>(Data Center / Disaster Recovery)</em>: Trung tâm dữ liệu chính và trung tâm dự phòng thảm họa (cả 2 site đều phải tính License Agent).</li>
    <li><strong>BOM</strong> <em>(Bill of Materials)</em>: Bảng kê chi tiết số lượng phần cứng, phụ kiện và License của dự án.</li>
    <li><strong>CR / LLD</strong> <em>(Change Request / Low-Level Design)</em>: Phiếu duyệt thay đổi trên Production và tài liệu thiết kế chi tiết.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 2 (Networking Thực chiến)

- [ ] Giải thích trôi chảy bằng lời của mình **3 điểm mù** của Network Firewall, WAF và Native DB Audit.
- [ ] Nắm rõ **4 chuỗi lỗ hổng** dẫn đến lộ lọt dữ liệu (Insider, Shared Credentials, Excessive Privileges, Misconfig) và "hội chứng SIEM Noise".
- [ ] Nêu được các yêu cầu cốt lõi liên quan đến DB Security của **TT 09/2020/TT-NHNN**, **TT 50/2024/TT-NHNN** và **PCI-DSS v4.0**.
- [ ] Hiểu sâu và lấy được ví dụ thực tế về nguyên tắc **Separation of Duties (SoD)** giữa DBA, Security và Auditor.
- [ ] Phân biệt được bức tranh tổng thể **AppSec vs DataSec** và vị trí của **Imperva DAM/DSF vs IBM Guardium vs Oracle AVDF**.
- [ ] Thuộc lòng **vòng đời 4 bước của Kỹ sư SI** (*Site Survey/LLD → Deployment → Integration → UAT/Handover*) và 10 hạng mục khảo sát bắt buộc.

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

> **Hướng dẫn học chủ động:** Hãy tự phác thảo câu trả lời ra giấy hoặc nhẩm trong đầu trước khi bấm mở từng mục đáp án bên dưới. Sau khi đối chiếu, đánh dấu lại những ý bạn bị thiếu để ôn nhanh trước khi chuyển sang Bài 2.

### A. Đáp án 5 Câu hỏi Tình huống

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — 3 Điểm mù của Firewall &amp; WAF)</strong></summary>

- **Đáp án chốt:** NGFW và WAF chỉ bảo vệ vòng ngoài và tầng mạng L3–L4, hoàn toàn không thay thế được **Imperva DAM** vì vẫn tồn tại ít nhất **2 luồng tấn công/truy cập trọng yếu** đi xuyên qua hoặc bỏ qua hoàn toàn cả hai lớp này:
  1. **Luồng xuyên qua Firewall bằng cổng hợp lệ (Điểm mù Tầng 7 — SQL Protocol):** Kẻ tấn công vượt qua WAF (qua lỗ hổng Zero-day, API nội bộ không đi qua WAF, hoặc chiếm quyền máy chủ ứng dụng) rồi gửi câu lệnh SQL độc hại (vd `SELECT cccd, balance FROM customers` lấy trộm 5 triệu bản ghi) đi qua đúng cặp `IP App → IP DB` và đúng cổng `TCP 1521`. NGFW thấy đúng IP, đúng Port nên **cho qua 100%**.
  2. **Luồng đường vòng Nội bộ &amp; Kết nối Cục bộ (Điểm mù Insider / Local IPC):**
     - **Local IPC / Shared Memory:** DBA hoặc kẻ chiếm quyền tài khoản OS SSH thẳng vào máy chủ DB rồi gõ `sqlplus / as sysdba`. Lưu lượng SQL đi trực tiếp trong bộ nhớ nội bộ của máy DB, **không hề bước ra dây mạng** → cả NGFW, WAF lẫn cổng SPAN đều **mù 100%**.
     - **Truy cập trực tiếp trong mạng LAN:** Máy trạm của nhân viên phân tích BI, lập trình viên, vendor bảo trì hoặc ứng dụng nội bộ kết nối thẳng tới DB mà **không đi qua WAF** ở vùng DMZ.

- **Giải thích bản chất kỹ thuật:** WAF chỉ phân tích giao thức HTTP/HTTPS đi từ Internet vào Web/Mobile App; NGFW chỉ kiểm soát lưu lượng vượt ranh giới vùng mạng ở tầng IP/Port (L3–L4) và không giải mã/hiểu ngữ nghĩa câu lệnh SQL (`SELECT` 1 dòng vs 1 triệu dòng, `GRANT DBA`, truy cập bảng PII). Chỉ **Imperva DAM** (đặt Agent trực tiếp tại máy chủ DB hoặc Gateway chuyên sâu tầng L7 SQL) mới nhìn thấy đủ **5W1H** (*Who – What – When – Where – How – Result*) của mọi truy cập dữ liệu từ cả ngoài vào lẫn trong ra.

![Sơ đồ 2 luồng xuyên thủng WAF/NGFW và nguy cơ Native Audit so với Imperva DAM](./assets/bai01-ans-firewall-blindspot-flow.svg)

- **Bảng đối chiếu tầm nhìn 3 lớp bảo mật tại Ngân hàng:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:34%;">Luồng tấn công / Truy cập CSDL</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:20%;">WAF (DMZ)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:22%;">NGFW (App ↔ DB)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:24%;">Imperva DAM (Agent)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;">SQLi từ App đã qua WAF / RCE App Server qua <code>TCP 1521</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Đã bị vượt qua</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">MÙ (Đúng IP/Port)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">PHÁT HIỆN &amp; CHẶN</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;">Nhân viên nội bộ / BI / Vendor kết nối trực tiếp LAN → DB</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">BỎ QUA 100%</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Chỉ thấy IP/Port</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">AUDIT &amp; CẢNH BÁO</span></td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;">DBA SSH vào DB chạy <code>sqlplus / as sysdba</code> (Local IPC)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">MÙ 100%</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">MÙ 100%</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">BẮT TRỌN LOCAL IPC</span></td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Người mới thường nghĩ *"Next-Gen Firewall có chữ Next-Gen là soi được hết mọi câu lệnh SQL"* — thực tế NGFW không có bộ phân tích ngữ pháp SQL chuyên sâu cho 65+ DBMS, không giải mã được TLS 1.3 nội bộ DB và tuyệt đối không nhìn thấy kết nối cục bộ Local IPC.

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — Tại sao Oracle Unified Audit không đạt chuẩn Core Banking)</strong></summary>

- **Đáp án chốt:** Dùng **Oracle Unified Audit** tích hợp sẵn để thay thế Imperva DAM cho Core Banking sẽ **trượt kiểm toán và gây rủi ro vận hành** vì 3 lý do cốt lõi:
  1. **Vi phạm nghiêm trọng nguyên tắc Phân tách Trách nhiệm (Separation of Duties — SoD):** DBA giữ quyền `SYSDBA` / `AUDIT_ADMIN` hoàn toàn có khả năng tạm tắt chính sách Audit, xóa/sửa bảng log `AUDSYS` hoặc ngắt luồng đẩy log sang SIEM để xóa dấu vết gian lận → vi phạm trực tiếp yêu cầu bảo vệ tính toàn vẹn log của **TT 09/2020/TT-NHNN** và **PCI-DSS Req 10**.
  2. **Suy giảm hiệu năng nặng nề trên Core Banking (Overhead 10%–30% CPU &amp; Disk I/O):** Khi bật ghi log chi tiết cho lệnh `SELECT` trên các bảng tài khoản/giao dịch có TPS cao, Oracle phải trực tiếp xử lý và ghi khối lượng lớn vào tablespace `SYSAUX`/ổ đĩa cục bộ, rất dễ gây chậm hoặc treo Core Banking vào giờ cao điểm trả lương / chạy Batch EOD.
  3. **Phân mảnh đa DBMS &amp; thiếu năng lực phòng vệ chủ động:** Ngân hàng không chỉ có Oracle mà còn chạy MS SQL, PostgreSQL, DB2, MongoDB... Mỗi hãng có định dạng log riêng, không thể chuẩn hóa hay phát hiện tấn công thời gian thực; Native Audit chỉ ghi chép bị động (*post-mortem*), không có khả năng **chặn chủ động (Blocking / Virtual Patching)**, không có **UUT** ánh xạ người dùng cuối qua Connection Pooling và đẩy log thô sang SIEM dễ gây nhiễu nặng.

- **Giải thích bản chất kỹ thuật:** Native Audit chạy *bên trong* chính tiến trình quản trị của DBMS nên vừa tranh chấp trực tiếp CPU/Disk I/O với giao dịch khách hàng, vừa nằm dưới quyền sinh sát của tài khoản quản trị DB đó. Ngược lại, **Imperva DAM** tách biệt hoàn toàn cả về **hiệu năng** (Agent chỉ hook nhẹ ~3%–7% CPU, đẩy việc phân tích sang Gateway phần cứng độc lập) lẫn **quyền kiểm soát** (log được mã hóa, ký số và lưu trên hệ thống MX do đội ATTT/SOC quản lý độc lập).

![Sơ đồ so sánh Oracle Unified Audit vi phạm SoD với Imperva DAM chuẩn SoD](./assets/bai01-ans-firewall-blindspot-flow.svg)

- **Bảng đối chiếu nhanh Oracle Unified Audit vs Imperva DAM:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:24%;">Tiêu chí đánh giá</th>
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:38%;">Oracle Unified Audit (Native)</th>
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:38%;">Imperva DAM / DSF</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Phân tách quyền (SoD)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kém — <code>SYSDBA</code> có quyền can thiệp trực tiếp trên DB &amp; tiến trình đẩy log</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chuẩn tuyệt đối — đội ATTT quản trị MX, log ký số độc lập ngoài DB</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tác động hiệu năng DB</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cao (10%–30% CPU &amp; Disk I/O khi audit chi tiết <code>SELECT</code>)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Thấp (~3%–7% CPU), có <em>Auto-Bypass</em> khi DB vượt ngưỡng tải</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Đa DBMS &amp; Chặn real-time</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chỉ Oracle, chỉ ghi log bị động, không có Blocking/Virtual Patching</td>
      <td style="padding:8px 12px; border:1px solid #334155;">65+ DBMS tập trung, hỗ trợ Blocking, TCP RST, Virtual Patching, DRA ML</td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Nhiều kỹ sư chỉ nhớ lý do *"tốn CPU"* mà quên mất lý do quyết định nhất trước Hội đồng Kiểm toán là **vi phạm SoD** ("thủ kho tự giữ sổ ghi chép xuất nhập kho").

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — Kiến trúc lưu trữ &amp; đẩy log SIEM không nổ License)</strong></summary>

- **Đáp án chốt:** Tuyệt đối **KHÔNG** đẩy 100% câu lệnh `SELECT` thô của mọi ứng dụng sang Splunk SIEM. Hãy tư vấn **kiến trúc phân tầng 3 lớp**: lưu Audit đầy đủ 90 ngày trên **Imperva MX**, tự động **Archive dài hạn 1–5 năm lên NAS/SAN**, và chỉ đẩy **Alert + sự kiện bảo mật giá trị cao (Filtered Events)** sang Splunk.

- **Giải thích bản chất kỹ thuật:** Splunk tính phí bản quyền theo dung lượng nạp vào mỗi ngày (GB/day). Hàng chục triệu câu `SELECT` lặp đi lặp lại mỗi ngày từ Service Account của Mobile/Core Banking hầu như không mang giá trị cảnh báo thời gian thực cho SOC (gây *SIEM Noise* và tốn hàng trăm nghìn USD bản quyền), nhưng vẫn cần lưu trữ phục vụ điều tra và tuân thủ pháp lý (**TT 09/2020/TT-NHNN** yêu cầu lưu tối thiểu 3 tháng online + 1 năm offline; **PCI-DSS Req 10** yêu cầu lưu ít nhất 1 năm, trong đó 3 tháng sẵn sàng tra cứu ngay). Imperva MX sinh ra chính là để gánh tầng lưu trữ Audit nén + ký số này với chi phí bản quyền không tính theo GB log.

- **Bảng thiết kế phân tầng lưu trữ &amp; đẩy SIEM chuẩn Ngân hàng:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:20%;">Tầng xử lý</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:36%;">Loại dữ liệu lưu / đẩy</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Thời gian &amp; Cơ chế</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Đáp ứng tuân thủ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. Imperva MX (Online)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">100% Audit Log theo chính sách (bao gồm <code>SELECT</code> bảng PII/CHD, DML, DDL, DCL, DBA)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>90 ngày online</strong> (nén &amp; ký số toàn vẹn)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">TT 09/2020 (≥ 3 tháng online) &amp; PCI-DSS Req 10.7</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. NAS / SAN (Archive)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bản sao toàn bộ Audit Log định kỳ xuất tự động từ MX qua NFS/SMB</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1 – 5 năm offline/nearline</strong> (mã hóa + ký số)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">TT 09/2020 (≥ 1 năm) &amp; yêu cầu Kiểm toán NH</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>3. Splunk SIEM (Real-time)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ đẩy <strong>Security Alert, DRA Incident (ML), thao tác DBA, DDL/DCL (<code>DROP/GRANT</code>), Failed Login, đọc dữ liệu vượt ngưỡng</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Real-time qua <strong>Syslog CEF over TCP/TLS</strong> (tiết kiệm &gt;95% dung lượng SIEM)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">TT 50/2024 (giám sát &amp; phản ứng thời gian thực)</td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Kỹ sư mới hay chiều ý khách hàng bật tùy chọn *"Forward All Audit Events to Syslog"* ngay trên MX — hậu quả là ngay đêm đầu tiên Splunk báo vượt Quota License và đội SOC bị nhấn chìm trong hàng triệu dòng log vô nghĩa.

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — So sánh khách quan Oracle AVDF vs Imperva DAM + DSF Hub)</strong></summary>

- **Đáp án chốt:** Với hệ sinh thái đa DBMS On-Premises (*Oracle + MS SQL + PostgreSQL*) kết hợp mở rộng Multi-Cloud (*AWS RDS + Snowflake*), **Imperva DAM + DSF Hub** là lựa chọn chiến lược vượt trội hơn **Oracle AVDF** dựa trên **3 luận điểm kỹ thuật khách quan**:
  1. **Độ phủ Hybrid / Multi-Cloud thống nhất:** Oracle AVDF tối ưu rất sâu cho Oracle/Exadata nhưng hỗ trợ non-Oracle (MS SQL, PostgreSQL) hạn chế hơn và không phải nền tảng hợp nhất cho Cloud Data Warehouse hiện đại như Snowflake hay AWS RDS. Trong khi đó, **Imperva DAM + DSF Hub** phủ **65+ nguồn dữ liệu** trên cùng 1 mặt phẳng quản trị — kết hợp mượt **Agent On-Premises** (Oracle, MSSQL, PG) và **Agentless Cloud** (AWS RDS, Snowflake, Azure, GCP).
  2. **Hiệu năng mở rộng, phân tích hành vi (ML) &amp; tương quan AppSec–DataSec:** DSF Hub tích hợp sẵn **DRA (Data Risk Analytics)** dùng Machine Learning gom hàng triệu event thành vài chục sự cố có ngữ cảnh `USER × DATA` cho SOC; đồng thời DSF Hub giúp **tăng công suất xử lý của phần cứng Gateway (`X-series`) lên 2.4× – 2.6×** (vd `X6530` từ 25,000 lên 60,000 TPS) và kết nối trực tiếp với hệ sinh thái Imperva WAF (*Protecting All Paths to Data*).
  3. **Bảo đảm tuyệt đối SoD &amp; vận hành tập trung cho đội InfoSec:** Oracle AVDF mang tư duy quản trị gắn chặt hệ sinh thái Oracle nên thực tế nhiều ngân hàng dễ giao nhầm cho đội Oracle DBA quản trị (gây tranh cãi vi phạm SoD). Imperva là giải pháp bảo mật độc lập thiết kế chuẩn cho đội ATTT/SOC, có sẵn bộ báo cáo tuân thủ PCI-DSS / NHNN đồng nhất trên toàn bộ các hệ CSDL khác nhau.

- **Giải thích bản chất kỹ thuật:** Khi ngân hàng bước vào giai đoạn **Hybrid Cloud**, bài toán không còn là "giám sát riêng Core Oracle" mà là kiểm soát đồng nhất mọi bản sao PII từ Core Banking đổ sang hệ thống Thẻ, eKYC và Data Warehouse trên Cloud (Snowflake). Dùng công cụ thiên về một hãng DBMS duy nhất sẽ tạo ra các "ốc đảo giám sát" (*monitoring silos*) khiến đội SOC phải vận hành 2–3 hệ thống rời rạc.

- **Bảng so sánh nhanh cho kiến trúc Hybrid của Ngân hàng:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:24%;">Hạng mục so sánh</th>
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:38%;">Oracle AVDF</th>
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:38%;">Imperva DAM + DSF Hub</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Oracle + MSSQL + PG + AWS RDS/Snowflake</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cực mạnh trên Oracle; non-Oracle &amp; Multi-Cloud (Snowflake/RDS) hạn chế</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>65+ nguồn đồng nhất</strong> (On-prem Agent + Cloud Agentless)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Phân tích hành vi &amp; Công suất</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chủ yếu dựa trên Policy/SQL Grammar, mở rộng Cloud qua Oracle Data Safe</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tích hợp <strong>DRA (ML)</strong> + tăng <strong>2.4×–2.6× TPS</strong> Gateway qua DSF Hub</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tách bạch SoD</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Dễ bị gộp vào tay đội Oracle DBA nếu không quản trị chặt</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Thiết kế độc lập hoàn toàn cho đội InfoSec/SOC &amp; Auditor</td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Khi so sánh với đối thủ, đừng chê bai cảm tính *"Oracle AVDF dở"* (trước mặt đội Oracle DBA sẽ gây phản cảm) — hãy công nhận AVDF rất mạnh cho môi trường thuần Oracle, rồi dùng yêu cầu **đa DBMS + Multi-Cloud (Snowflake/AWS) + SoD độc lập** để chốt lợi thế khách quan của Imperva.

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Nâng cao — Thuyết phục Trưởng nhóm DBA ký CR cài Agent trên Core Oracle)</strong></summary>

- **Đáp án chốt:** Không tranh cãi lý thuyết suông với DBA — hãy thuyết phục bằng **3 cơ chế bảo vệ kỹ thuật (Safety Guardrails)** của Imperva kết hợp **quy trình triển khai cuốn chiếu 4 bước giảm rủi ro về 0**, có số liệu đo kiểm thực tế từ môi trường UAT trước khi chạm vào Production.

- **Giải thích bản chất kỹ thuật (3 cơ chế bảo vệ Core DB của Imperva Agent):**
  1. **Kiến trúc Offload nhẹ tải:** Imperva Agent không chạy bộ máy phân tích SQL nặng trên máy DB; nó chỉ thu thập, nén và đẩy về Gateway chuyên dụng xử lý → tiêu thụ tài nguyên rất thấp (**~3%–7% CPU**).
  2. **Cơ chế tự ngắt an toàn (*CPU/Memory Threshold Auto-Bypass / Fail-Open*):** Thiết lập ngưỡng cứng (vd nếu tổng CPU máy DB vượt 80%–85% hoặc tiến trình Agent ăn quá ngưỡng quy định, hoặc mất kết nối tới Gateway), Agent **tự động nhả giám sát (Bypass)** để trả lại 100% CPU/RAM cho Oracle, tuyệt đối không làm nghẽn hay treo giao dịch.
  3. **Kiểm soát tương thích Kernel &amp; Chế độ Passive ban đầu:** Đối chiếu chính xác `uname -r` với **Imperva Compatibility Matrix** trước khi cài (loại trừ rủi ro Kernel Panic) và chạy **Monitor-Only (không Blocking)** trong suốt giai đoạn đầu.

- **Quy trình 4 bước đưa vào hồ sơ CR để DBA yên tâm ký duyệt:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:12%;">Bước</th>
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:44%;">Hành động thực thi</th>
      <th style="padding:9px 12px; border:1px solid #334155; text-align:left; width:44%;">Bằng chứng / Cam kết cho DBA</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cài &amp; Stress Test trên <strong>Oracle UAT/Staging</strong> cùng OS/Kernel với Prod</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Xuất báo cáo so sánh CPU/RAM/AWR trước &amp; sau cài; <strong>demo trực tiếp Auto-Bypass</strong> khi kéo tải cao hoặc ngắt Gateway</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ghi rõ <strong>Kế hoạch Rollback &lt; 2 phút</strong> ngay trong phiếu CR</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chuẩn bị sẵn lệnh dừng/gỡ Agent tức thì; cấu hình ngưỡng <em>Auto-Bypass</em> được DBA phê duyệt bằng số cụ thể</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Triển khai cuốn chiếu (Rolling)</strong> vào Change Window thấp điểm (2h sáng)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cài <strong>Node 2 trước</strong>, theo dõi ổn định 24–72h (qua 1 chu kỳ EOD) rồi mới cài <strong>Node 1</strong> — luôn giữ 1 Node sạch dự phòng</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Hypercare &amp; Monitor-Only</strong> tối thiểu 2–4 tuần</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cam kết không bật Blocking khi chưa hoàn tất Tuning qua ít nhất 1 chu kỳ batch cuối tháng</td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Đừng bao giờ lấy quyền lực từ phòng ATTT hay kiểm toán để "ép" DBA ký CR cài thẳng một lúc lên cả 2 Node Production mà bỏ qua Stress Test UAT và kế hoạch Rollback — nếu có sự cố bất kỳ, chính kỹ sư SI sẽ mất uy tín hoàn toàn trên dự án.

</details>

### B. Đáp án Bài tập Mini Thiết kế (Site Survey &amp; LLD)

<details>
<summary><strong>Xem đáp án Bài tập Mini Thiết kế LLD (4 hạng mục kiến trúc chuẩn)</strong></summary>

- **Đáp án chốt (Tóm tắt 4 quyết định kiến trúc):**
  1. **Tổng số Agent License tối thiểu:** **6 Agent Licenses** (4 Node Oracle RAC gồm 2 DC + 2 DR, cộng 2 Node MS SQL AlwaysOn tại DC).
  2. **Mô hình thu thập:** **Imperva Agent — Global Mode** trên toàn bộ 6 Node.
  3. **Phân tầng lưu trữ &amp; QRadar SIEM:** Lưu **90 ngày online** trên Imperva MX (HA Active–Standby) → tự động **Archive 3 năm lên NAS/SAN** (NFSv4/SMB, mã hóa &amp; ký số) → đẩy **cảnh báo &amp; sự kiện trọng yếu định dạng LEEF qua Syslog TCP/TLS** về QRadar SIEM.
  4. **Phân quyền SoD (RBAC qua AD/LDAPS):** Tách biệt hoàn toàn **3 nhóm quyền độc lập** (DBA không có tài khoản MX; InfoSec/SOC quản trị MX nhưng không có quyền dữ liệu DB; Kiểm toán Nội bộ giữ quyền Read-Only Auditor trên MX).

- **Giải thích bản chất kỹ thuật từng hạng mục:**
  - **Về số lượng License (6 Agent):** Bản quyền Imperva Database Agent được tính trên từng **OS Host / Node chạy DBMS**, không tính theo số lượng "hệ thống nghiệp vụ". Cụm Oracle RAC có 2 máy chủ ở DC và 2 máy chủ ở DR = 4 OS Host (bắt buộc cài sẵn ở DR để khi diễn tập chuyển đổi DR Drill hoặc Failover sự cố không tạo ra điểm mù kiểm toán). Cụm MS SQL AlwaysOn gồm 2 Node (Primary + Secondary) = 2 OS Host để khi failover giao dịch thẻ vẫn tuân thủ 100% PCI-DSS. *(Ghi chú thực chiến: nếu hệ thống Thẻ có thêm Node DR hoặc ngân hàng cần UAT thì phải dự trù bổ sung ngoài 6 license tối thiểu này).*
  - **Về mô hình Agent Global Mode:** Tuyệt đối **không chọn SPAN** vì 2 lý do không thể đảo ngược: (a) Core Banking bật **TLS 1.3** (bắt buộc có *Perfect Forward Secrecy — PFS*) khiến SPAN nạp Private Key không thể giải mã bất kỳ câu SQL nào; (b) Cần ghi nhận 100% truy cập cục bộ (**Local IPC** trên Oracle Linux và truy cập nội bộ trên Windows MS SQL) của DBA để đạt **PCI-DSS Req 10** và **TT 09/2020/TT-NHNN**.
  - **Về lưu trữ &amp; QRadar:** IBM QRadar dùng chuẩn định dạng gốc tối ưu là **LEEF** (hỗ trợ cả CEF) qua **Syslog TLS (`TCP 6514`)** để bảo mật log trên đường truyền. Việc tách tầng 90 ngày trên MX + 3 năm trên NAS giúp QRadar chỉ nhận Security Alerts, DRA Incidents, thao tác DBA, DDL/DCL, Failed Login và truy cập bất thường bảng thẻ CHD — giữ EPS ở mức thấp nhất mà vẫn vượt chuẩn lưu trữ pháp lý.

![Sơ đồ kiến trúc triển khai Imperva DAM 6 Agents cho Bài tập Mini LLD Ngân hàng](./assets/bai01-ans-mini-bank-architecture.svg)

- **Bảng tổng hợp Thiết kế LLD (Mẫu đưa vào tài liệu gửi Khách hàng):**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Hạng mục LLD</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:38%;">Đề xuất kiến trúc</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:40%;">Căn cứ kỹ thuật &amp; Tuân thủ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. BOM Agent License</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>6 Agents</strong>: 4× Oracle RAC (2 DC + 2 DR) + 2× MS SQL AlwaysOn (DC)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">1 Agent / OS Host; bảo toàn giám sát liên tục khi RAC/AlwaysOn hoặc DC→DR Failover</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. Mô hình thu thập</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Agent Global Mode</strong> (kết nối về cụm Gateway Cluster N+1)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Giải quyết triệt để <strong>TLS 1.3 (PFS)</strong> trên Core &amp; bắt trọn <strong>Local IPC</strong> của DBA</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>3. Lưu trữ &amp; QRadar</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">MX HA lưu <strong>90 ngày online</strong>; NAS NFSv4 Archive <strong>3 năm</strong>; đẩy <strong>LEEF/TLS</strong> sang QRadar</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đạt TT 09/2020 &amp; PCI-DSS Req 10; lọc Alert/DBA/DDL/CHD sang QRadar tránh nổ EPS</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>4. Phân quyền SoD</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">• <strong>DBA:</strong> Không có quyền trên MX<br/>• <strong>InfoSec/SOC:</strong> Quản trị MX, viết Policy<br/>• <strong>Audit Nội bộ:</strong> Read-Only Auditor trên MX</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tích hợp AD/LDAPS phân quyền RBAC; kiểm toán chéo độc lập đúng ISO 27001 &amp; NHNN</td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Kỹ sư mới rất hay đếm thiếu còn **2 hoặc 4 License** vì chỉ tính 2 hệ thống Core/Thẻ hoặc bỏ quên 2 Node DR của Oracle RAC — đến khi diễn tập DR bị kiểm toán soi ra không có giám sát mới tá hỏa xin mua bổ sung ngân sách.

</details>
