# BÀI 8 (A–Z DEEP DIVE): Cấu hình Nghiệp vụ trên Imperva MX — Sites Tree, Classification, VA/URM, Dynamic Profiling, Audit & Security Policy

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 2: Chuyên sâu Kỹ thuật Imperva DAM & DSF (`v14.19`)
- **Mức độ:** Từ số 0 → Senior Implementation Engineer (Cấu hình Nghiệp vụ & Go-Live Ngân hàng)
- **Tài liệu gốc đối chiếu:** [DBF-Overview-MTVNHCM-Aug2023-VI.md](file:///d:/Engify/docs/security_db/DBF-Overview-MTVNHCM-Aug2023-VI.md) | [DS-SecureSphere-DSG0707LK-VI.md](file:///d:/Engify/docs/security_db/DS-SecureSphere-DSG0707LK-VI.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md) | Imperva DAM `v14.19` User Guide

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>MX / DAM</strong> <em>(Management Server / Database Activity Monitoring)</em>: Máy chủ quản trị trung tâm và giải pháp giám sát hoạt động CSDL.</li>
    <li><strong>TPS / EPS</strong> <em>(Transactions Per Second / Events Per Second)</em>: Số giao dịch/giây của DB và số sự kiện log/giây đẩy vào SIEM.</li>
    <li><strong>SIEM / NAS</strong> <em>(Security Information &amp; Event Management / Network Attached Storage)</em>: Hệ thống tương quan log SOC và thiết bị lưu trữ mạng.</li>
    <li><strong>PCI-DSS / NHNN</strong> <em>(Payment Card Industry Data Security Standard)</em>: Chuẩn bảo mật dữ liệu thẻ quốc tế và quy định Ngân hàng Nhà nước.</li>
    <li><strong>TCP RST / EOD</strong> <em>(TCP Reset / End of Day)</em>: Gói tin cắt ngang kết nối mạng tức thì; chu kỳ chạy batch chốt sổ cuối ngày.</li>
    <li><strong>PII / PAN / CCCD</strong>: Dữ liệu định danh cá nhân (<em>Personally Identifiable Information</em>), số thẻ thanh toán (<em>Primary Account Number</em>), Căn cước công dân.</li>
    <li><strong>VA / URM</strong> <em>(Vulnerability Assessment / User Rights Management)</em>: Quét lỗ hổng cấu hình DB và quản lý quyền truy cập người dùng.</li>
    <li><strong>CAV</strong> <em>(Correlated Attack Validation)</em>: Công nghệ tương quan đa lớp xác thực tấn công thật, giảm cảnh báo giả.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>PROD / UAT / DEV</strong>: Môi trường Vận hành thật (<em>Production</em>), Kiểm thử nghiệm thu (<em>User Acceptance Testing</em>) và Phát triển (<em>Development</em>).</li>
    <li><strong>DC / DR</strong> <em>(Data Center / Disaster Recovery)</em>: Trung tâm dữ liệu chính và trung tâm dự phòng thảm họa.</li>
    <li><strong>RAC</strong> <em>(Real Application Clusters)</em>: Cụm máy chủ Oracle đa node chạy song song truy cập chung 1 CSDL.</li>
    <li><strong>SCAN IP</strong> <em>(Single Client Access Name)</em>: Địa chỉ định tuyến phân tải tập trung vào các node của cụm Oracle RAC.</li>
    <li><strong>UUT</strong> <em>(Universal User Tracking)</em>: Tính năng truy vết định danh người dùng cuối xuyên qua tầng ứng dụng.</li>
    <li><strong>SOC</strong> <em>(Security Operations Center)</em>: Trung tâm giám sát an ninh mạng tiếp nhận và xử lý cảnh báo.</li>
  </ul>
</div>

**3 Quy tắc "vàng" khi dựng Sites Tree cho dự án Ngân hàng:**
1. **Tận dụng kế thừa (Policy Inheritance):** Gắn các chính sách dùng chung (như *Audit Privileged Users*, *Audit Schema Changes*) ở cấp **Server Group** thay vì gán thủ công vào từng Service. Sau này Bank mở rộng thêm Node 3 Oracle RAC vào Server Group, chính sách tự động áp xuống không bao giờ bị sót!
2. **Tách biệt hoàn toàn `PROD` và `UAT/DEV` ở cấp `Site`:** Dev thường xuyên chạy `DROP TABLE`, `ALTER`, test lỗi đăng nhập sai trên UAT. Nếu để chung Server Group với PROD, cảnh báo giả từ UAT sẽ nhấn chìm SOC và làm sai lệch báo cáo tuân thủ PROD.
3. **Xử lý Cụm Cluster (Oracle RAC / MSSQL AlwaysOn):** Gom tất cả các node vật lý của cùng 1 cụm RAC vào **1 Database Service duy nhất** (khai báo tất cả IP node + SCAN IP trong mục *Protected IPs* của Service đó) để mọi câu lệnh SQL dù chạy trên Node 1 hay Node 2 đều ghi vào cùng 1 lịch sử Audit và cùng 1 Dynamic Profile!

<div style="clear:both;"></div>

---

### 2.2. Bước 1 Pipeline: Discovery & Data Classification (Khám phá & Phân loại Dữ liệu)

Bạn **không thể bảo vệ thứ mà bạn không biết nó nằm ở đâu**. Slide 11 & 17 tài liệu MTech chỉ ra: trung bình mất tới **206 ngày** để phát hiện rò rỉ dữ liệu nếu tổ chức không biết dữ liệu nhạy cảm đang nằm ở bảng nào, máy chủ nào.

#### A. Database Discovery (Tìm kiếm CSDL & Bắt "Rogue DB")
- **Cơ chế:** Imperva MX thực hiện quét dải mạng nội bộ (vd `10.10.50.0/24`) trên các cổng DBMS chuẩn và không chuẩn (`1521, 1433, 5432, 3306, 50000...`) kết hợp fingerprinting giao thức để phát hiện mọi máy chủ CSDL đang chạy.
- **Giá trị thực chiến:** Phát hiện các **Rogue Databases (CSDL "lậu" / Shadow IT)** — ví dụ: một lập trình viên tự dựng 1 con PostgreSQL trên máy test rồi copy nguyên bảng `CUSTOMERS` từ PROD sang để debug nhưng không báo bộ phận An toàn thông tin!
- **Lịch chạy:** Thiết lập chạy tự động định kỳ (*Repeat on Schedule*, ví dụ hàng tuần vào Chủ nhật 02:00 sáng) và gửi cảnh báo ngay nếu phát hiện IP/Instance mới chưa nằm trong `Sites Tree`.

#### B. Data Classification (Phân loại Dữ liệu Nhạy cảm)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DBMS</strong> <em>(Database Management System)</em>: Hệ quản trị cơ sở dữ liệu (Oracle, MSSQL, PostgreSQL, MySQL...).</li>
    <li><strong>Regex</strong> <em>(Regular Expression)</em>: Biểu thức chính quy dùng để nhận diện mẫu chuỗi dữ liệu nhạy cảm.</li>
    <li><strong>PAN</strong> <em>(Primary Account Number)</em>: Chuỗi 13–19 chữ số trên thẻ thanh toán (Visa/Mastercard/JCB), kiểm chứng bằng Luhn Checksum.</li>
    <li><strong>PII</strong> <em>(Personally Identifiable Information)</em>: Dữ liệu định danh cá nhân (họ tên, SĐT, email, số tài khoản, lương).</li>
    <li><strong>CCCD / NĐ-CP</strong>: Căn cước công dân Việt Nam (12 chữ số) được điều chỉnh bởi Nghị định 13/2023/NĐ-CP.</li>
    <li><strong>PCI-DSS</strong> <em>(Payment Card Industry Data Security Standard)</em>: Bộ tiêu chuẩn an ninh bắt buộc cho dữ liệu chủ thẻ.</li>
  </ul>
</div>

Sau khi có danh sách DB, MX dùng 1 tài khoản DB chỉ đọc (**Read-only Discovery/Scan User**) kết nối vào từng CSDL (qua cổng `1521/1433/5432` đã mở ở Port Matrix Bài 2) để quét metadata và lấy mẫu dữ liệu (*sampling*, thường chỉ đọc vài chục đến vài trăm dòng đầu mỗi bảng để **không gây tải cho DB PROD**).

Imperva kết hợp **2 kỹ thuật song song** để tránh bỏ sót và tránh nhận nhầm:
1. **Dictionary Matching (So khớp Từ điển tên bảng/cột):** Tìm các cột có tên gợi ý như `CARD_NUMBER`, `PAN`, `CCCD`, `CMND`, `NATIONAL_ID`, `PHONE`, `EMAIL`, `SALARY`, `BALANCE`, `TAX_CODE`.
2. **Regex / Content Pattern Matching & Checksum (So khớp nội dung dữ liệu thật):** Ngay cả khi lập trình viên đặt tên cột đánh đố là `COL_01` hay `EXT_INFO`, Imperva vẫn đọc mẫu giá trị bên trong:
   - **Thẻ thanh toán (PAN — PCI-DSS):** Khớp định dạng 13–19 chữ số (Visa đầu `4`, Mastercard đầu `51–55`, JCB đầu `35`) **KÈM kiểm tra thuật toán Luhn Checksum** (loại bỏ ngay các chuỗi số ngẫu nhiên như mã hóa đơn không thỏa Luhn!).
   - **CCCD Việt Nam (12 chữ số — Nghị định 13/2023/NĐ-CP về Bảo vệ Dữ liệu Cá nhân):** Khớp biểu thức chính quy đặc thù Việt Nam (3 số đầu mã tỉnh `001–096`, số thứ 4 mã giới tính/thế kỷ `0–9`, 2 số năm sinh, 6 số ngẫu nhiên).

👉 **Đầu ra quan trọng nhất của Classification:** Kết quả phân loại sẽ tự động gom các bảng/cột nhạy cảm vào các nhóm **Sensitive Data Groups** (ví dụ: `GRP_PCI_CARDHOLDER`, `GRP_PII_CUSTOMERS`, `GRP_FIN_ACCOUNTS`). Từ đây, thay vì phải gõ tay tên 500 bảng vào Audit Policy, bạn chỉ cần viết 1 luật duy nhất: *"Audit mọi lệnh `SELECT` vào nhóm `GRP_PCI_CARDHOLDER`"* — cực kỳ gọn gàng và tự cập nhật khi Bank tạo thêm bảng mới!

<div style="clear:both;"></div>

---

### 2.3. Bước 2 Pipeline: Vulnerability Assessment (VA) & User Rights Management (URM)

#### A. Vulnerability Assessment (VA — Đánh giá Lỗ hổng CSDL)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>VA / ADC</strong> <em>(Vulnerability Assessment / Application Defense Center)</em>: Quét lỗ hổng CSDL bằng thư viện chuẩn do đội nghiên cứu Imperva cập nhật.</li>
    <li><strong>CIS</strong> <em>(Center for Information Security)</em>: Chuẩn cấu hình cứng hóa (Benchmarks) phổ biến nhất cho DBMS và OS.</li>
    <li><strong>DISA STIG</strong> <em>(Security Technical Implementation Guide)</em>: Bộ chuẩn kỹ thuật bảo mật khắt khe của Cơ quan Hệ thống Thông tin Quốc phòng Mỹ.</li>
    <li><strong>SOX / HIPAA</strong>: Luật kiểm soát tài chính (<em>Sarbanes-Oxley</em>) và bảo vệ dữ liệu y tế (<em>Health Insurance Portability &amp; Accountability Act</em>).</li>
    <li><strong>CVE</strong> <em>(Common Vulnerabilities and Exposures)</em>: Mã định danh công khai toàn cầu cho từng lỗ hổng phần mềm.</li>
    <li><strong>CPU</strong> <em>(Critical Patch Update)</em>: Bản vá bảo mật trọng yếu phát hành định kỳ hằng quý của Oracle DBMS.</li>
    <li><strong>CVSS / NIST</strong> <em>(Common Vulnerability Scoring System)</em>: Thang điểm (0–10) chấm mức độ nghiêm trọng lỗ hổng theo Viện Tiêu chuẩn Quốc gia Mỹ.</li>
    <li><strong>URM</strong> <em>(User Rights Management)</em>: Quản lý, rà soát quyền người dùng và phát hiện tài khoản ngủ đông (Dormant Account).</li>
  </ul>
</div>

- **Thư viện chuẩn:** Imperva tích hợp sẵn **hơn 1,500 bài kiểm tra bảo mật (Tests)** được đội nghiên cứu **ADC** cập nhật liên tục, bám sát các khung chuẩn: **CIS Benchmarks**, **DISA STIG**, **PCI-DSS**, **SOX**, **HIPAA**, và cơ sở dữ liệu lỗ hổng **CVE**.
- **5 mảng VA kiểm tra sâu bên trong DBMS:**
  1. *Software Flaws / Missing Patches:* Phiên bản Oracle/MSSQL đang chạy có thiếu bản vá Critical Patch Update (CPU) nào không?
  2. *Weak Passwords & Authentication:* Tài khoản mặc định (`SCOTT/TIGER`, `sa` mật khẩu yếu, `DBSNMP`), tài khoản chưa bật chính sách khóa sau `N` lần đăng nhập sai.
  3. *Insecure Configuration:* Bật `xp_cmdshell` trên MSSQL, bật `UTL_FILE` / `UTL_HTTP` bừa bãi trên Oracle, chưa bật mã hóa truyền dẫn TLS.
  4. *Excessive Privileges:* Gán quyền `PUBLIC` cho các gói hệ thống nguy hiểm, cấp `DBA` / `sysadmin` quá rộng.
  5. *External Objects:* Liên kết `DB Link` trỏ tới DB không tin cậy hoặc file OS permissions lỏng lẻo.
- **Chấm điểm rủi ro thông minh:** Imperva dùng điểm **CVSS (NIST)** kết hợp với **mức độ nhạy cảm của dữ liệu** (từ Bước 1). Cùng 1 lỗ hổng thiếu bản vá, nhưng trên DB Core chứa dữ liệu thẻ sẽ được ưu tiên mức **Critical**, còn trên DB danh mục công khai chỉ là **Medium**.

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>EOM</strong> <em>(End of Month)</em>: Chu kỳ chạy job chốt sổ cuối tháng — bắt buộc phủ qua trong pha Learning Mode.</li>
    <li><strong>SQL</strong> <em>(Structured Query Language)</em>: Ngôn ngữ truy vấn cơ sở dữ liệu được Gateway chuẩn hóa để học mẫu.</li>
    <li><strong>DBA</strong> <em>(Database Administrator)</em>: Quản trị viên CSDL có hồ sơ hành vi tách riêng khỏi App Service Account.</li>
    <li><strong>JDBC</strong> <em>(Java Database Connectivity)</em>: Trình điều khiển chuẩn để ứng dụng Java kết nối hợp lệ vào CSDL.</li>
    <li><strong>Zero-Day</strong>: Kiểu tấn công hoặc lỗ hổng mới hoàn toàn chưa có chữ ký nhận diện trước đó.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DDL</strong> <em>(Data Definition Language)</em>: Lệnh thay đổi cấu trúc CSDL (<code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>, <code>TRUNCATE</code>).</li>
    <li><strong>DML</strong> <em>(Data Manipulation Language)</em>: Lệnh thao tác dữ liệu (<code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, <code>MERGE</code>).</li>
    <li><strong>DCL</strong> <em>(Data Control Language)</em>: Lệnh cấp và thu hồi quyền hạn (<code>GRANT</code>, <code>REVOKE</code>, <code>DENY</code>).</li>
    <li><strong>LLD</strong> <em>(Low-Level Design)</em>: Tài liệu thiết kế kỹ thuật chi tiết làm chuẩn triển khai dự án.</li>
    <li><strong>RMAN</strong> <em>(Recovery Manager)</em>: Công cụ sao lưu và khôi phục chuẩn của Oracle Database.</li>
    <li><strong>EPS / TPS</strong> <em>(Events / Transactions Per Second)</em>: Lưu lượng sự kiện log/giây vào SIEM và giao dịch/giây của DB.</li>
    <li><strong>CVV</strong> <em>(Card Verification Value)</em>: Mã bảo mật thẻ thanh toán — tránh lưu lộ dạng rõ trong Bind Variables.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

---

### 2.6. Bước 5 Pipeline: Security Policies, Virtual Patching, CAV & Lộ trình lên Blocking An toàn

#### A. 3 Lớp Phòng vệ trong Security Policy

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>ADC</strong> <em>(Application Defense Center)</em>: Trung tâm nghiên cứu Imperva phát hành chữ ký SQLi và Virtual Patching.</li>
    <li><strong>TNS / TDS</strong> <em>(Transparent Network Substrate / Tabular Data Stream)</em>: Giao thức truyền thông tầng ứng dụng của Oracle và MS SQL Server.</li>
    <li><strong>CVE</strong> <em>(Common Vulnerabilities and Exposures)</em>: Lỗ hổng bảo mật đã công bố được chặn khai thác sớm nhờ Virtual Patching.</li>
    <li><strong>CAV</strong> <em>(Correlated Attack Validation)</em>: Xác thực tấn công tương quan đa lớp giúp triệt tiêu cảnh báo giả (<em>FP — False Positive</em>).</li>
    <li><strong>TCP RST</strong> <em>(TCP Reset)</em>: Gói tin cắt phiên kết nối mạng tức thì khi kích hoạt chế độ Blocking.</li>
    <li><strong>SNMP</strong> <em>(Simple Network Management Protocol)</em>: Giao thức gửi cảnh báo Trap về hệ thống giám sát hạ tầng.</li>
  </ul>
</div>

1. **Signature-based & Protocol Validation (ADC Signatures):** Phát hiện ngay lập tức các mẫu tấn công đã biết: **SQL Injection** (`UNION SELECT`, `' OR 1=1--`, `WAITFOR DELAY`), **Buffer Overflow**, **Command Injection** (`xp_cmdshell`), **Brute Force Login**, và **SQL Protocol Violations** (gói tin TNS/TDS dị dạng cố tình đánh sập parser của DBMS).
2. **Virtual Patching (Vá ảo):** Khi Oracle hay Microsoft công bố 1 lỗ hổng **CVE nghiêm trọng** trên CSDL nhưng Ngân hàng cần tới **2–3 tháng** để kiểm thử UAT và xin lịch downtime Core Banking để vá thật → đội nghiên cứu **Imperva ADC** lập tức phát hành chữ ký **Virtual Patching** cho MX → Gateway chặn đứng mọi gói tin cố tình khai thác CVE đó ngay từ vòng ngoài mà **không cần khởi động lại DB**!
3. **Custom Security Policies (Luật nghiệp vụ đặc thù Bank):**
   - *Chặn lạm dụng Service Account:* Nếu `DB User = app_t24` nhưng `Source IP` KHÔNG thuộc cụm App Server hoặc `Source App` là `TOAD / DBeaver / SQL Developer` → **Severity: Critical!**
   - *Chặn rút ruột dữ liệu (Data Exfiltration):* Bất kỳ User cá nhân nào chạy `SELECT` trả về **> 10,000 bản ghi** trên bảng `GRP_PII_CUSTOMERS` trong 1 truy vấn → **Alert / Terminate!**
   - *Chặn hành vi phá hoại ngoài cửa sổ bảo trì:* `DROP TABLE` / `TRUNCATE` / `GRANT DBA` ngoài khung giờ Change Window (`22:00–05:00`) → **Alert ngay lập tức lên SOC!**

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>ISO 27001</strong>: Tiêu chuẩn quốc tế về Hệ thống Quản lý An toàn Thông tin.</li>
    <li><strong>TT-NHNN</strong>: Thông tư của Ngân hàng Nhà nước Việt Nam (vd Thông tư 09/2020/TT-NHNN về an toàn thông tin).</li>
    <li><strong>PDF / CSV</strong>: Định dạng báo cáo trình ký cho lãnh đạo (<code>PDF</code>) và bảng dữ liệu cho kiểm toán đối soát (<code>CSV</code>).</li>
    <li><strong>SMTP</strong> <em>(Simple Mail Transfer Protocol)</em>: Giao thức gửi email tự động báo cáo tuân thủ và cảnh báo.</li>
    <li><strong>NAS / SFTP</strong> <em>(Network Attached Storage / SSH File Transfer Protocol)</em>: Lưu trữ mạng chỉ đọc và giao thức truyền file bảo mật giữ toàn vẹn bằng chứng kiểm toán.</li>
  </ul>
</div>

Để vượt qua các đợt thanh tra **PCI-DSS, ISO 27001, Thông tư 09/2020/TT-NHNN**, Imperva MX cung cấp bộ báo cáo dựng sẵn (*Out-of-the-Box Reports*) và cơ chế tự động hóa hoàn toàn:
- **Các báo cáo "đinh" mọi Bank đều yêu cầu trong UAT:**
  1. `DB Audit - Privileged Query Overview` (Tổng hợp 100% hoạt động DBA theo ngày/tuần).
  2. `DB Audit - DDL Commands Analysis` (Mọi lệnh `CREATE/ALTER/DROP/GRANT/REVOKE` để đối soát Change Ticket).
  3. `DB Audit - Failed Logins` (Phát hiện dò mật khẩu / tài khoản cấu hình sai).
  4. `Sensitive Data Access Report` (Ai đã đọc bảng chứa thẻ PAN / CCCD trong kỳ).
  5. `VA Executive Summary & Remediation Report` (Điểm lỗ hổng theo CIS/PCI-DSS).
  6. `URM User Privileges & Dormant Accounts Report` (Danh sách quyền dư thừa cần thu hồi).
- **Quy trình ký duyệt (Report Sign-off) & Lưu bằng chứng:** Lập lịch chạy tự động (hằng ngày 06:00 sáng hoặc hằng tuần Thứ Hai), xuất định dạng `PDF` (có **Executive Summary** cho lãnh đạo + chi tiết cho kiểm toán) và `CSV`, tự động đẩy qua **SMTP Email** hoặc lưu lên thư mục chỉ đọc (**Read-only NAS/SFTP**) để đảm bảo tính toàn vẹn pháp lý (*Audit Integrity*).

<div style="clear:both;"></div>

---

### 2.8. Bản chất Xử lý Ngôn ngữ SQL, Thuật toán Phân loại & Toán học Độ chính xác Policy (First Principles)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>Lexer / Tokenizer</strong>: Bộ tách chuỗi SQL thô thành từng mảnh từ vựng có nghĩa (từ khóa, tên bảng, toán tử, hằng số).</li>
    <li><strong>Literal vs Parsed Query</strong>: Câu SQL nguyên bản chứa giá trị thật so với câu SQL đã chuẩn hóa thay hằng số bằng <code>?</code>.</li>
    <li><strong>BIN / IIN</strong> <em>(Bank / Issuer Identification Number)</em>: 6–8 chữ số đầu trên thẻ thanh toán định danh tổ chức phát hành (Visa, Mastercard...).</li>
    <li><strong>Luhn (Mod 10)</strong>: Thuật toán toán học kiểm tra chữ số kiểm chứng cuối cùng của mọi số thẻ thanh toán hợp lệ.</li>
    <li><strong>TP / TN / FP / FN</strong>: True Positive (bắt đúng), True Negative (cho qua đúng), False Positive (báo động giả), False Negative (bỏ lọt tấn công).</li>
    <li><strong>CAV</strong> <em>(Correlated Attack Validation)</em>: Cơ chế nhân xác suất tương quan nhiều tín hiệu độc lập để đạt độ tin cậy ~99.99%.</li>
  </ul>
</div>

Đằng sau giao diện web đơn giản của Imperva MX là những thuật toán khoa học máy tính cực kỳ tinh vi. Hiểu rõ **3 cơ chế bản chất** dưới đây sẽ giúp bạn giải thích rành mạch tại sao Dynamic Profiling không bị vỡ RAM, tại sao Classification phân biệt được số thẻ Visa thật với mã đơn hàng 16 số, và tại sao CAV cho phép bật **TCP RST Blocking** an toàn!

#### A. Bản chất Query Normalization & Tokenization (`Literal Query` → `Parsed Query`)

Hãy theo dõi cách **SQL Lexer & Normalizer** bên trong Gateway biến đổi **2 câu truy vấn thực tế (Literal Queries)** tưởng chừng khác nhau của 2 khách hàng khác nhau:
- **Câu A:** `SELECT balance, status FROM core.accounts WHERE cif_id = 10012345 AND branch = 'HCM01' /* req-991 */`
- **Câu B:** `select   balance, status   from core.accounts where cif_id = 99988877 and branch = 'HN02'`

Bên trong Gateway, cả 2 câu đi qua **4 bước chuẩn hóa trong vài micro-giây**:
1. **Tokenization (Tách Từ vựng):** Chặt chuỗi ký tự thành luồng token có nhãn kiểu:
   `[KW:SELECT] [ID:balance] [,] [ID:status] [KW:FROM] [OBJ:core.accounts] [KW:WHERE] [ID:cif_id] [OP:=] [NUM:10012345] [KW:AND] [ID:branch] [OP:=] [STR:'HCM01'] [CMT:/* req-991 */]`
2. **Canonicalization (Đồng nhất Hình thức):** Xóa khoảng trắng thừa, xóa chú thích vô hại (`/* req-991 */` — *lưu ý: các chú thích chứa payload khai thác kiểu MySQL `/*!50000 UNION*/` vẫn được Parser giữ lại phân tích!*), chuẩn hóa hoa/thường cho từ khóa.
3. **Parameter Abstraction (Trừu tượng hóa Hằng số):** Giữ nguyên cấu trúc câu lệnh (từ khóa, tên bảng/cột, toán tử logic `AND`/`OR`), nhưng thay toàn bộ hằng số số học (`[NUM]`) và chuỗi (`[STR]`) bằng ký hiệu đại diện `?`.
4. **Query Fingerprinting (Tạo Mã băm cấu trúc):** Cả Câu A và Câu B đều hội tụ về **đúng 1 Parsed Query duy nhất**:
   `SELECT balance, status FROM core.accounts WHERE cif_id = ? AND branch = ?` → sinh ra **cùng 1 mã băm (Hash)**!

**Tại sao cơ chế nhỏ này là "Trái tim" của cả Imperva DAM?**
- **Tránh "nổ" Dynamic Profile:** Core Banking có 10 triệu khách hàng (`cif_id` khác nhau). Nhờ chuẩn hóa, 10 triệu truy vấn chỉ chiếm đúng **1 dòng duy nhất** trong bộ nhớ Profile! Ngược lại, nếu hacker chèn SQL Injection `WHERE cif_id = 1001 OR 1=1`, cấu trúc Token biến thành `WHERE cif_id = ? OR ? = ?` → sinh **mã băm hoàn toàn khác** → bị tóm ngay lập tức kể cả khi là tấn công **Zero-Day**!
- **Sức mạnh nén của Audit Aggregation:** Khi App chạy câu truy vấn trên `100,000` lần trong 1 phút cho 100,000 khách hàng khác nhau, Gateway gom chung theo mã băm *Parsed Query* thành **1 dòng Audit duy nhất kèm `Hits = 100,000`** — giảm **`90%–99%`** dung lượng lưu trữ và SIEM EPS!

<div style="clear:both;"></div>

#### B. Bản chất Phân loại Dữ liệu Nhạy cảm: Dictionary + Regex + Thuật toán Kiểm tra Luhn (Mod 10)

Nhiều người mới nghĩ: *"Tìm số thẻ tín dụng trong DB chỉ cần viết Regex 16 chữ số `\d{16}` là xong!"*. Nếu làm vậy trên DB Ngân hàng, hệ thống sẽ báo nhầm hàng trăm bảng (mã giao dịch `TXN_ID`, số tham chiếu chứng từ, mã vạch 16 số đều khớp `\d{16}`)!

Để đạt độ chính xác cực cao, Imperva Data Classification áp dụng **3 lớp kiểm định nối tiếp** cho số thẻ **PAN**:
1. **Lớp 1 — Tiền tố phát hành (`BIN / IIN`) & Độ dài:** Kiểm tra đầu số đúng quy ước quốc tế (Visa đầu `4`, Mastercard `51–55` / `2221–2720`, JCB `3528–3589`...) và độ dài `13–19` số.
2. **Lớp 2 — Ngữ cảnh Từ điển (*Dictionary Context*):** Đối chiếu tên bảng/cột (`CARD_NO`, `PAN`, `CC_NUM`) và cột lân cận (`EXP_DATE`, `CARD_HOLDER`) để tăng điểm tin cậy.
3. **Lớp 3 — Thuật toán Kiểm tra Toán học Luhn (Mod 10 Checksum):** Mọi số thẻ thanh toán thật trên thế giới đều có chữ số cuối cùng là **Check Digit** tuân thủ nghiêm ngặt quy tắc **Luhn (Mod 10)**.

**Thực hành tính tay Thuật toán Luhn (Mod 10) từng bước** với một số thẻ Visa mẫu **`4532 0151 1283 0366`**:
- **Quy tắc:** Đi từ **phải sang trái**: giữ nguyên chữ số ở các vị trí lẻ (vị trí 1, 3, 5... từ phải); **nhân đôi ($\times 2$)** mọi chữ số ở các vị trí chẵn (vị trí 2, 4, 6... từ phải). Nếu kết quả sau khi nhân đôi $\ge 10$, **cộng 2 chữ số lại** (tương đương trừ đi `9`, vd `16 → 1 + 6 = 7`). Cuối cùng cộng tất cả 16 số: **chia hết cho 10 ($\bmod 10 = 0$) là thẻ hợp lệ**!

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 8px; border:1px solid #334155; text-align:left;">Bước tính Luhn</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">4</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">5</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">3</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">2</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">0</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">1</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">5</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">1</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">1</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">2</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">8</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">3</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">0</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">3</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">6</th>
      <th style="padding:8px 4px; border:1px solid #334155; text-align:center;">6</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:7px 8px; border:1px solid #334155;"><strong>Thao tác (từ phải)</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#38bdf8;">×2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">giữ</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#38bdf8;">×2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">giữ</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#38bdf8;">×2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">giữ</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#38bdf8;">×2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">giữ</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#38bdf8;">×2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">giữ</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#38bdf8;">×2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">giữ</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#38bdf8;">×2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">giữ</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#38bdf8;">×2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">giữ</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:7px 8px; border:1px solid #334155;"><strong>Sau nhân đôi</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">8</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">5</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">6</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">0</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">1</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#fbbf24;">10</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">1</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">2</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#fbbf24;">16</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">3</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">0</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">3</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#fbbf24;">12</td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;">6</td>
    </tr>
    <tr>
      <td style="padding:7px 8px; border:1px solid #334155;"><strong>Rút gọn (nếu ≥ 10)</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>8</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>0</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#34d399;"><strong>1</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#34d399;"><strong>7</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>0</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center; color:#34d399;"><strong>3</strong></td>
      <td style="padding:7px 4px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
    </tr>
  </tbody>
</table>

- **Tổng cộng:** $8+5+6+2+0+1+1+1+2+2+7+3+0+3+3+6 = \mathbf{50}$. Vì $50 \bmod 10 = \mathbf{0}$ → **Số thẻ PAN hợp lệ!**
- **Sức mạnh loại nhiễu bằng xác suất:** Một mã đơn hàng 16 số sinh ngẫu nhiên có `90%` cơ hội bị loại ngay ở dòng đầu tiên (vd đổi số cuối thành `7` → tổng `51`, không chia hết cho 10!). Khi Imperva lấy mẫu **50 dòng** trong 1 cột bảng và yêu cầu tỷ lệ khớp Luhn cao, xác suất để 1 cột mã đơn hàng ngẫu nhiên "ăn may" vượt qua cả 50 dòng là $(0.1)^{50} = 10^{-50}$ — **gần như bằng 0 tuyệt đối**!

#### C. Bản chất `False Positive (FP)` vs `False Negative (FN)` & Toán học Độ chính xác của `CAV`

Trong bảo mật, mọi quyết định của Security Policy đều rơi vào **Ma trận Nhầm lẫn 2×2 (Confusion Matrix)** dưới đây:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Thực tế \ Quyết định của DAM</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">DAM Cảnh báo / Chặn (Positive)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">DAM Cho qua im lặng (Negative)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Tấn công thật (Attack)</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">TP — True Positive</span><br>Bắt đúng tội phạm SQLi / rò rỉ dữ liệu!</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">FN — False Negative (Nguy hiểm)</span><br><strong>Bỏ lọt tội phạm!</strong> Hacker rút sạch dữ liệu mà SOC không hề hay biết.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Giao dịch bình thường (Legit)</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">FP — False Positive (Thảm họa nếu Block)</span><br><strong>Bắt oan người lành!</strong> Ở Alert-only gây mỏi SOC; ở chế độ <code>TCP RST</code> gây <strong>sập Core Banking (Sev 1)!</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TN — True Negative</span><br>Cho qua trơn tru các giao dịch hợp lệ của khách hàng.</td>
    </tr>
  </tbody>
</table>

- **Nghịch lý của Rule đơn lẻ:**
  - Nếu **chỉ dùng Signature / Regex:** Dễ bị **FN cao** khi hacker dùng kỹ thuật né tránh (*obfuscation*) hoặc Zero-Day; hoặc dính **FP** khi nội dung chuyển khoản hợp lệ chứa từ khóa giống SQL (ví dụ tên công ty `"Union Select Trading"` hay họ `"O'Reilly"`).
  - Nếu **chỉ dùng Dynamic Profile:** Bắt được Zero-Day (**FN rất thấp**), nhưng mỗi khi ứng dụng chạy báo cáo quý mới chưa học → dễ sinh **FP**!
- **Toán học Phép nhân Xác suất của Công nghệ `CAV` (Correlated Attack Validation):**
  Thay vì bấm nút cắt phiên chỉ dựa vào 1 cảm biến đơn lẻ, **CAV** kết hợp đồng thời **3 lớp tín hiệu độc lập** trên cùng một phiên kết nối:
  1. *Lớp 1 — Sai lệch Hồ sơ (Dynamic Profile Deviation):* Câu truy vấn có cấu trúc mới lạ chưa từng thấy trên App đó (giả sử xác suất báo oan $P(\text{FP}_1) = 5\% = 0.05$).
  2. *Lớp 2 — Khớp Chữ ký Tấn công (SQL Signature):* Xuất hiện mẫu khai thác như `UNION SELECT`, hàm ngủ `WAITFOR DELAY`, hay truy vấn siêu dữ liệu `ALL_TABLES` (giả sử $P(\text{FP}_2) = 2\% = 0.02$).
  3. *Lớp 3 — Tín hiệu Phản hồi từ DB (Error Code / Sensitive Volume):* Phiên đó vừa sinh liên tiếp lỗi cú pháp `ORA-00933 / ORA-01789` (dấu hiệu hacker đang dò số cột) hoặc đọc bảng nhạy cảm bất thường (giả sử $P(\text{FP}_3) = 5\% = 0.05$).
  - Khi cả 3 tín hiệu độc lập cùng xuất hiện đồng thời trên một phiên, xác suất đó chỉ là trùng hợp ngẫu nhiên (cảnh báo giả) giảm theo **quy tắc nhân xác suất**:
    $$P(\text{FP}_{\text{CAV}}) \approx 0.05 \times 0.02 \times 0.05 = 0.00005 = \mathbf{0.005\%}$$
    Tương ứng độ chính xác xác thực tấn công thật lên tới **`99.995%`**! Chính cơ sở toán học đa lớp này cho phép đội Security và CISO **đủ niềm tin kích hoạt chế độ Blocking (`TCP RST` / Agent Kill)** ở Pha 3 mà không phải đánh cược sự ổn định của hệ thống Core Banking!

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>CMS</strong> <em>(Card Management System)</em>: Hệ thống quản lý và phát hành thẻ thanh toán thuộc phạm vi PCI-DSS.</li>
    <li><strong>CISO</strong> <em>(Chief Information Security Officer)</em>: Giám đốc An toàn Thông tin phê duyệt rủi ro trước khi bật Blocking.</li>
    <li><strong>FP</strong> <em>(False Positive)</em>: Cảnh báo giả (bắt nhầm truy vấn hợp lệ), bắt buộc đưa về 0 trước khi bật <code>TCP RST</code>.</li>
    <li><strong>BIN / IIN</strong> <em>(Bank / Issuer Identification Number)</em>: 6–8 chữ số đầu của thẻ thanh toán xác định tổ chức phát hành.</li>
    <li><strong>ETL / BI</strong> <em>(Extract-Transform-Load / Business Intelligence)</em>: Luồng trích xuất, tổng hợp dữ liệu báo cáo định kỳ.</li>
  </ul>
</div>

1. **[Cơ bản — Sites Tree]:** Ngân hàng có 1 cụm **Oracle RAC 3 node** chạy Core Banking (PROD) và 1 máy chủ Oracle UAT đặt cùng Data Center HCM. Bạn nên tổ chức 4 máy chủ này vào `Site`, `Server Group` và `DB Service` như thế nào trên MX? Tại sao không gom cả 3 node RAC thành 3 DB Service riêng lẻ?
2. **[Cơ bản — Data Classification]:** Khi quét phân loại dữ liệu nhạy cảm trên bảng `TBL_TXN_2026` có cột tên là `REF_NO` chứa chuỗi 16 chữ số ngẫu nhiên (mã tham chiếu giao dịch, không phải số thẻ). Làm sao Imperva phân biệt được đó là mã giao dịch chứ **không phải số thẻ tín dụng (PAN)** để tránh báo nhầm phạm vi PCI-DSS?
3. **[Trung cấp — URM]:** Kiểm toán viên yêu cầu danh sách *"Tất cả tài khoản không phải DBA nhưng đang có quyền `SELECT` lên bảng chứa CCCD/Thẻ tín dụng mà 90 ngày qua không hề sử dụng"*. Hãy chỉ ra đúng **4 mảnh dữ liệu** trong bảng **URM Unified View** bạn sẽ lọc để xuất ra danh sách đó.
4. **[Nâng cao — Noise Reduction]:** Một hệ thống Mobile Banking tạo ra **18,000 câu SQL/giây**, trong đó 70% là các câu `SELECT` đọc tỷ giá/danh mục công khai từ `app_mb` và 10% là `SELECT 1 FROM DUAL` từ Load Balancer. Nếu bật Audit Policy không khéo sẽ làm sập ổ đĩa MX trong 2 ngày. Hãy đề xuất **3 kỹ thuật tối ưu cụ thể** để vừa đáp ứng 100% chuẩn PCI-DSS/NHNN vừa giảm >85% dung lượng log Audit.
5. **[Senior — Go-Live Blocking]:** Sếp dự án bên Ngân hàng ép bạn: *"Mai Go-Live rồi, em bật sẵn chế độ Block (`TCP RST`) hết cho tất cả Security Policy và Dynamic Profile trên Core Banking cho chắc ăn!"* — Là Kỹ sư Triển khai chính, bạn sẽ giải thích những rủi ro nào và trình bày **lộ trình 3 pha** thuyết phục khách hàng ra sao?

<div style="clear:both;"></div>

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

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — Sites Tree: Tổ chức Cụm Oracle RAC 3 Node PROD & 1 Oracle UAT)</strong></summary>

### Đáp án chốt
1. **Tách hoàn toàn `PROD` và `UAT` ở ngay cấp cao nhất (`Site`)** — dù cả 4 máy nằm chung 1 Data Center HCM!
2. **Gom cả 3 node vật lý của cụm Oracle RAC PROD vào CHUNG 1 `Database Service` duy nhất** (khai báo đầy đủ IP của cả 3 node + VIP + SCAN IP vào mục *Protected IPs* của Service đó), tuyệt đối **không tách thành 3 DB Service riêng lẻ**.

### Giải thích bản chất kỹ thuật & Sơ đồ cấu trúc chuẩn

```text
├── SITE-DC-HCM-PROD
│   └── SG-CORE-BANKING                       <-- Gắn Audit & Security Policy dùng chung (kế thừa)
│       └── SVC-ORA-CORE-RAC-1521             <-- 1 Service DUY NHẤT (Protected IPs: Node1, Node2, Node3, SCAN IP)
│           ├── APP-CORE-T24                  <-- Dynamic Profile dùng chung xuyên suốt cả 3 node!
│           └── APP-EOD-BATCH
└── SITE-DC-HCM-UAT                           <-- Tách hẳn Site: Policy nhẹ hơn, KHÔNG đẩy Alert sang SOC PROD!
    └── SG-CORE-UAT
        └── SVC-ORA-CORE-UAT-1521
```

**Tại sao KHÔNG được tách 3 node Oracle RAC thành 3 DB Service riêng lẻ?**

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Khía cạnh vận hành</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">Tách SAI thành 3 DB Service riêng</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">Gom ĐÚNG vào 1 DB Service RAC</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Dynamic Profiling</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">SCAN Listener điều phối SQL ngẫu nhiên giữa 3 node → query học trên Node 1 nhưng sang tuần sau chạy trên Node 3 sẽ <strong>nổ bão Alert giả (Profile Deviation)</strong>!</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Học và khóa <strong>1 Hồ sơ hành vi thống nhất</strong> cho toàn cụm Core Banking bất kể phiên đang rơi vào node nào.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Audit Trail &amp; URM</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Lịch sử truy vấn của 1 phiên/user bị xé lẻ 3 nơi; cột <code>Object Last Used</code> trong URM bị sai lệch cục bộ.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Lịch sử Audit &amp; báo cáo tuân thủ hợp nhất 100%; URM phản ánh đúng thời điểm dùng gần nhất trên toàn cụm.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Quản trị Policy &amp; Mở rộng</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Sửa 1 luật phải cập nhật tay 3 lần, rất dễ lệch cấu hình giữa Node 1–2–3.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Quản trị 1 điểm duy nhất; sau này Bank thêm Node 4 RAC chỉ cần bổ sung IP/Agent vào Service là xong!</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Đặt UAT chung `Site` với PROD vì "cùng nằm ở Data Center HCM":** Dev/Tester trên UAT chạy `DROP TABLE`, test SQLi, gõ sai mật khẩu hàng ngày — nếu dùng chung chính sách kế thừa sẽ làm nhiễu báo cáo tuân thủ PROD và tạo hàng trăm cảnh báo giả cho SOC!

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — Data Classification: Phân biệt Mã giao dịch 16 số <code>REF_NO</code> với Số thẻ PAN)</strong></summary>

### Đáp án chốt
Imperva Data Classification không nhận diện thẻ thanh toán chỉ dựa vào độ dài 16 chữ số, mà dùng cơ chế xác thực **3 lớp kết hợp**: **(1) Đầu số nhà phát hành thẻ (BIN/IIN Prefix)** + **(2) Thuật toán kiểm tra tổng Luhn Checksum (Mod-10)** + **(3) Từ điển tên cột & Ngưỡng tỷ lệ khớp trên tập mẫu (*Match Threshold*)**.

### Giải thích bản chất kỹ thuật
Khi quét bảng `TBL_TXN_2026`, MX lấy mẫu (vd `50–100` dòng) của cột `REF_NO` và kiểm tra qua 3 bộ lọc liên tiếp:
1. **Kiểm tra định dạng đầu số BIN/IIN:** Số thẻ thanh toán thật (PAN) phải bắt đầu bằng các đầu số quy định quốc tế (Visa: `4...`, Mastercard: `51–55` hoặc `2221–2720`, JCB: `3528–3589`, Amex: `34/37`...). Chuỗi 16 số ngẫu nhiên của `REF_NO` phần lớn không khớp dải BIN chuẩn.
2. **Kiểm tra Thuật toán Luhn Checksum (Mod-10):** Chữ số cuối cùng của mọi số thẻ thanh toán hợp lệ là *check digit* được tính toán toán học từ 15 số trước đó theo thuật toán Luhn. Với một chuỗi số ngẫu nhiên hoàn toàn, xác suất tình cờ thỏa Luhn chỉ là `10%` (`1/10`). Khi kết hợp cả BIN + Luhn trên 100 dòng mẫu, số dòng khớp ngẫu nhiên rất thấp — không đạt ngưỡng xác nhận (*Threshold*) để MX gắn nhãn là cột PAN.
3. **So khớp Từ điển tên cột (*Dictionary Matching*):** Tên cột `REF_NO` không thuộc bộ từ khóa nhạy cảm (`PAN`, `CARD_NO`, `CREDIT_CARD`...), nên MX giảm trọng số nghi ngờ và không gán nhầm vào nhóm `GRP_PCI_CARDHOLDER`. *(Trong trường hợp đặc biệt ngân hàng tự sinh mã giao dịch nội bộ có dùng thuật toán Luhn, kỹ sư chỉ cần đánh dấu loại trừ thủ công cột `REF_NO` sau khi xác minh nghiệp vụ).*

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Tiêu chí kiểm tra của MX</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:37%;">Cột <code>CARD_NUMBER</code> (PAN thật)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:37%;">Cột <code>REF_NO</code> (Mã giao dịch 16 số ngẫu nhiên)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Đầu số BIN/IIN</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">~100% khớp dải Visa (<code>4</code>), Master (<code>51-55</code>), JCB (<code>35</code>)...</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Phân bố ngẫu nhiên, đa số nằm ngoài dải BIN.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Luhn Checksum (Mod-10)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">~100% dòng mẫu thỏa Luhn</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chỉ ~10% tình cờ thỏa Luhn → <strong>bị loại ngay!</strong></td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Từ điển tên cột</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Khớp từ khóa nhạy cảm (<code>CARD</code>, <code>PAN</code>).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Không khớp (<code>REF_NO</code> là mã tham chiếu).</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Tự viết Custom Regex cẩu thả kiểu `\b[0-9]{16}\b` mà không bật Luhn Checksum:** Dẫn đến "báo dương tính giả hàng loạt" trên mọi cột mã hóa đơn/số tài khoản 16 số, làm phình to sai phạm vi tuân thủ **PCI-DSS Scope** của Ngân hàng!

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — URM: 4 Mảnh dữ liệu lọc trong URM Unified View cho Kiểm toán)</strong></summary>

### Đáp án chốt
Để xuất chính xác danh sách *"Tài khoản không phải DBA có quyền `SELECT` lên bảng CCCD/Thẻ nhưng 90 ngày không sử dụng"*, bạn lọc đồng thời trên đúng **4 cột của bảng URM Unified View** (tổng hợp tự động từ 3 nguồn: `AD/URM` + `Data Classification` + `DAM Activity`):
1. **`WHO` (Người dùng / Phòng ban / Nhóm quyền):** Lọc `User / Role NOT IN (DBA / GRP_DBA_USERS)`.
2. **`WHAT RIGHTS` (Quyền được cấp):** Lọc `Privileges CONTAINS SELECT` (bao gồm cả quyền cấp trực tiếp và kế thừa qua Role).
3. **`IS SENSITIVE` (Nhãn nhạy cảm dữ liệu):** Lọc `Sensitive Data Group IN (GRP_PII_CCCD, GRP_PCI_CARDHOLDER)` / `Data Sensitivity = Sensitive`.
4. **`WHEN LAST USED` (Thời điểm sử dụng gần nhất):** Lọc `Object Last Used > 90 days ago` (hoặc `Never Used` trong 90 ngày giám sát gần nhất).

### Giải thích bản chất kỹ thuật
Các công cụ quét quyền truyền thống chỉ đọc bảng catalog tĩnh của DBMS (`DBA_TAB_PRIVS`, `sys.database_permissions`) nên chỉ trả lời được 2 câu hỏi đầu — DBA thường từ chối thu hồi vì sợ *"cắt nhầm tài khoản đang dùng cho báo cáo nào đó"*. Sức mạnh hợp nhất (*Unified View*) của Imperva nằm ở việc ghép thêm **nhãn nhạy cảm từ Classification** và **lịch sử sử dụng thật từ DAM Real-time Monitoring**, biến nghi ngờ thành bằng chứng xác thực 100% để trình ký thu hồi quyền (`REVOKE`) cho các **Dormant Accounts / Unused Rights**.

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:20%;">Mảnh dữ liệu URM</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Nguồn cung cấp trên MX</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:34%;">Điều kiện lọc báo cáo Kiểm toán</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Ý nghĩa đầu ra</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. WHO?</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">URM + Active Directory</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>User NOT IN (GRP_DBA)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Loại trừ DBA chính thức.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. WHAT RIGHTS?</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">URM Privilege Scan</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Privilege CONTAINS SELECT</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Khoanh đúng người có quyền đọc.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>3. IS SENSITIVE?</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Data Classification</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Object IN (CCCD, Credit Card)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tập trung đúng bảng rủi ro cao.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>4. WHEN LAST USED?</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DAM Real-time Activity</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Last Used &gt; 90 days / Never</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chứng minh quyền dư thừa để <code>REVOKE</code>.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Xuất báo cáo "90 ngày không dùng" khi DAM mới vận hành được 10 ngày:** Nếu DAM chưa thu thập đủ lịch sử tối thiểu 90 ngày (hoặc chưa ánh xạ đúng tên `DB Service` giữa URM và DAM), cột `Object Last Used` sẽ trống hàng loạt — dễ thu hồi nhầm tài khoản chạy báo cáo định kỳ hàng tháng/quý!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — Noise Reduction: Tối ưu 18,000 SQL/s của Mobile Banking giảm >85% log)</strong></summary>

### Đáp án chốt
Áp dụng đồng bộ **3 kỹ thuật tối ưu hóa cốt lõi** trên MX Audit Policy để cắt bỏ ngay **80% lưu lượng rác/vô hại** và nén mạnh phần **20% còn lại**, giúp giảm **>85%–95% dung lượng đĩa & EPS** mà vẫn tuân thủ **100% PCI-DSS / ISO 27001 / Thông tư NHNN**:
1. **Exclusion / Ignore Filter cho Healthcheck (cắt ngay 10% = 1,800 SQL/s):** Loại trừ chính xác câu lệnh ping kiểm tra kết nối `SELECT 1 FROM DUAL` phát ra từ Load Balancer / Connection Pool.
2. **Phân tầng Audit theo Sensitive Data Groups — Bỏ `SELECT` bảng danh mục công khai của App (cắt ngay 70% = 12,600 SQL/s):** Không bật `Audit All`! Chỉ ghi `SELECT` của `app_mb` vào các bảng thuộc **`Sensitive Data Groups` (PII/PAN/CCCD/Số dư)**; bỏ qua `SELECT` bảng tỷ giá/danh mục công khai không nhạy cảm. Đồng thời giữ nguyên **100% Audit** cho *Privileged Users (DBA)*, *DDL/DCL*, *Failed Logins*, và *DML trọng yếu*.
3. **Bật Audit Data Aggregation (cửa sổ 1–5 phút) & Tắt `Log Bind Variables` có chọn lọc cho App Pool (giảm thêm 80%–95% của 20% còn lại):** Gom hàng nghìn câu lệnh lặp cùng mẫu chuẩn hóa (*Parsed Query + User + Source IP + App*) thành **1 dòng log duy nhất kèm `Hits/Count`**; chỉ giữ **TẮT Aggregation + BẬT Bind Variables** cho DBA và sự kiện DDL/DCL!

### Giải thích bản chất kỹ thuật & Bảng tính toán Định lượng

![Luồng 6 bước xử lý SQL và đánh giá Policy trong Imperva Gateway (Noise Reduction → Profiling → Audit/Security → Action Set)](./assets/bai08-ans-policy-evaluation-flow.svg)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:26%;">Phân loại 18,000 SQL/s</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:14%;">Lưu lượng gốc</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:34%;">Kỹ thuật cấu hình trên Imperva MX</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Lưu lượng sau tối ưu</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>1. Healthcheck LB</strong> (<code>SELECT 1 FROM DUAL</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">10%<br>(1,800/s)</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Exclusion / Ignore Filter</strong> khớp đúng <code>Parsed Query = "SELECT 1 FROM DUAL"</code> + IP LB/App Pool.</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">0 bản ghi/s</span> (giảm 100%)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>2. App đọc danh mục công khai</strong> (Tỷ giá, chi nhánh...)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">70%<br>(12,600/s)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Giới hạn Policy <code>AUD-DATA-ACCESS</code> chỉ áp lên <strong><code>Sensitive Data Groups</code></strong> (bảng công khai không cần audit <code>SELECT</code> của App).</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">0 bản ghi/s</span> (vẫn giữ 100% tuân thủ!)</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>3. Giao dịch nhạy cảm &amp; DML của <code>app_mb</code></strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">~19.5%<br>(~3,510/s)</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Bật Audit Aggregation (1–5 phút)</strong> theo <code>Parsed Query + User + Src IP</code> + tắt <code>Bind Variables</code> cho App Pool.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Còn <strong>~150–400 bản ghi/s</strong> (nén giảm 85–95%!)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>4. DBA, DDL/DCL, Failed Login, Human User</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">~0.5%<br>(~90/s)</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>TẮT Aggregation</strong> (trừ Failed Login có thể agg 1 phút) + <strong>BẬT <code>Bind Variables</code></strong> — ghi 100% Full Audit Trail!</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>~90 bản ghi/s</strong> — Tổng giảm <strong>&gt;95%</strong> so với 18,000/s!</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Viết Exclusion quá rộng kiểu *"Ignore toàn bộ user `app_mb`"*:** Tuyệt đối cấm! Nếu kẻ tấn công chiếm quyền App Server và dùng tài khoản `app_mb` chạy `DROP TABLE` hoặc `SELECT` bảng khách hàng thì sẽ lọt lưới hoàn toàn. Luôn khóa chặt điều kiện loại trừ bằng cả **`User` + `Source IP` + `Parsed Query` / `Table` cụ thể**!

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Senior — Go-Live Blocking: Thuyết phục Sếp dự án dùng Lộ trình 3 Pha thay vì bật Block ngay)</strong></summary>

### Đáp án chốt
Là Kỹ sư Triển khai chính, bạn **kiên quyết không bật `Blocking (TCP RST)` đồng loạt ngay ngày đầu Go-Live**, giải thích rõ **3 rủi ro kỹ thuật có thể làm sập Core Banking (Severity 1)** và đề xuất **Lộ trình 3 Pha có mốc kiểm soát (*Exit Gate*) rõ ràng** để trình CISO & Sếp dự án phê duyệt.

### Giải thích bản chất kỹ thuật (3 Rủi ro Chí mạng khi bật Block mù ngay ngày đầu)
1. **Hiệu ứng sập dây chuyền trên Connection Pooling:** Ứng dụng Core Banking dùng **Connection Pool** (1 kết nối TCP chạy chung cho hàng trăm giao dịch khách hàng). Nếu một câu SQL hợp lệ bị báo giả (False Positive) khiến Gateway bắn `TCP RST`, kết nối dùng chung đó bị cắt đứt ngang làm **hàng loạt giao dịch của khách hàng khác bị lỗi dây chuyền**!
2. **Dynamic Profile chưa học qua chu kỳ cuối ngày/cuối tháng (EOD/EOM):** Các job chốt sổ cuối tháng, tính lãi, xuất báo cáo quý chỉ chạy vào ngày 30/31 hàng tháng. Bật Block ngay ngày đầu sẽ **chặn đứng job chốt sổ toàn Ngân hàng** vì MX coi đó là câu SQL lạ chưa từng thấy trong Profile!
3. **Rủi ro đổ vỡ dự án:** Chỉ cần 1 lần chặn nhầm làm gián đoạn Core Banking vài phút, Ban Giám đốc và DBA sẽ mất hoàn toàn niềm tin và ra lệnh **tắt/gỡ bỏ toàn bộ hệ thống Imperva DAM**!

### Lộ trình 3 Pha Thuyết phục Khách hàng (Kèm Exit Gate nghiệm thu)

![Luồng đánh giá Policy và lộ trình Action Set 3 pha từ Alert-Only sang Selective Blocking (TCP RST)](./assets/bai08-ans-policy-evaluation-flow.svg)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:14%;">Giai đoạn</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Chế độ &amp; Thời lượng</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:64%;">Mục tiêu &amp; Điều kiện qua cửa (Exit Gate)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">Pha 1</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Alert-Only</strong><br>(2–4 tuần, phủ qua ít nhất 1 kỳ EOM)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bật 100% Audit, Security Policy, Virtual Patching ở chế độ <strong>chỉ cảnh báo (không cắt kết nối)</strong>; giữ Dynamic Profile ở <em>Learning Mode</em> để học trọn vẹn hành vi EOD/EOM và thu thập toàn bộ False Positive.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">Pha 2</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tuning &amp; UAT Sign-off</strong><br>(1–2 tuần)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Họp 3 bên (DBA + App Owner + SOC) rà soát &amp; Whitelist các ngoại lệ hợp lệ, nhấn <code>Lock</code> Dynamic Profile. <strong>Exit Gate bắt buộc:</strong> Đạt tối thiểu <strong>7 ngày liên tiếp = 0 False Positive</strong> trên các rule dự kiến bật Block.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">Pha 3</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Selective Blocking</strong><br>(Cuốn chiếu có chọn lọc)</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Bật chặn trước các rule độ chính xác ~100%:</strong> (1) Chặn tài khoản Service Account đăng nhập từ IP/Tool lạ (<code>TOAD/DBeaver</code>); (2) Chặn SQLi xác thực đa lớp bởi <strong>CAV</strong>; (3) Chặn <code>DROP/TRUNCATE</code> của user không phải DBA. <em>Riêng Connection Pool Core Banking, chỉ bật Block khi có văn bản chấp nhận rủi ro của CISO!</em></td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Nể nang bật Block đại trà theo lệnh miệng rồi không có văn bản duyệt rủi ro:** Khi sự cố gián đoạn giao dịch xảy ra, kỹ sư triển khai là người đầu tiên chịu trách nhiệm. Luôn trình bày bằng rủi ro định lượng + lộ trình 3 pha có biên bản ký duyệt!

</details>

<details>
<summary><strong>Xem đáp án Bài tập Mini Phần B (Thiết kế Sites Tree & Policy cho Hệ thống Phát hành Thẻ — MS SQL Server 2019)</strong></summary>

### Đáp án chốt & Thiết kế Trọn gói Chuẩn PCI-DSS

![Sơ đồ Cây Sites Tree 4 cấp và luồng 3 Policy cho Hệ thống Phát hành Thẻ MS SQL 2019](./assets/bai08-ans-mini-mssql-card-sites-tree.svg)

#### 1. Cây `Sites Tree` 4 cấp
```text
SITE-DC-HCM-PROD
└── SG-CARD-PCIDSS                            <-- Gắn các Policy tuân thủ chuẩn PCI-DSS
    └── SVC-MSSQL-CMS-1433                    <-- MS SQL Server 2019 (Port 1433, Protected IP của DB CMS)
        ├── APP-CMS-CORE                      <-- Lưu lượng từ 2 App Server (.31, .32) qua svc_card_app
        └── APP-CMS-ADMIN                     <-- Lưu lượng quản trị của 3 DBA từ Jump Host (10.99.5.10)
```

*(Tạo sẵn 3 Global Objects dùng chung cho các Policy bên dưới: `GRP_CMS_APP_IPS = {10.10.20.31, 10.10.20.32}`, `GRP_CMS_DBA_USERS = {sa, dba_card_*}`, `GRP_PCI_CARDHOLDER = {dbo.CARD_HOLDER_PAN}`.)*

#### 2. Bảng Thiết kế 2 Audit Policies Tối quan trọng & 1 Security Policy Bật Blocking Sớm nhất

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:21%;">Tên Policy</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:39%;">Match Criteria (Điều kiện khớp)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Aggregation &amp; Bind Vars</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:18%;">Action / Mức độ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>AUD-CARD-01-PRIV-DDL</code></strong><br><em>(Audit Policy 1)</em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>DB User IN (sa, dba_card_*)</code> <strong>OR</strong> <code>Operation IN (CREATE, ALTER, DROP, GRANT, REVOKE, DENY, TRUNCATE)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>TẮT Aggregation</strong> + <strong>BẬT <code>Bind Variables</code></strong> (ghi 100% chi tiết từng lệnh DBA &amp; thay đổi cấu trúc!).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Full Audit + SIEM</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>AUD-CARD-02-PAN-ACCESS</code></strong><br><em>(Audit Policy 2)</em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Table = dbo.CARD_HOLDER_PAN</code> <strong>AND</strong> <code>Operation IN (SELECT, INSERT, UPDATE, DELETE)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>BẬT Aggregation (1–5 phút)</strong> riêng cho <code>svc_card_app</code> từ <code>.31, .32</code> để giữ gọn đĩa/EPS; <strong>TẮT Aggregation</strong> cho mọi user cá nhân/DBA khác!</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 6px; border-radius:4px; font-weight:700;">Audit + Report PCI</span></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>SEC-CARD-01-SVC-ABUSE</code></strong><br><em>(Security Policy Block sớm!)</em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>DB User = svc_card_app</code> <strong>AND</strong> (<code>Source IP NOT IN (10.10.20.31, 10.10.20.32)</code> <strong>OR</strong> <code>Source App IN (SSMS, SQLCMD, DBeaver, TOAD, DataGrip)</code>)</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Không loại trừ!</strong> Độ chính xác ~100%, <strong>0% nguy cơ chạm App thật</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Critical + Block (TCP RST) + SIEM</span></td>
    </tr>
  </tbody>
</table>

### Giải thích tại sao `SEC-CARD-01-SVC-ABUSE` có 0% nguy cơ ảnh hưởng App thật
- Ứng dụng Phát hành Thẻ thật chỉ kết nối bằng tài khoản `svc_card_app` từ đúng 2 IP cố định (`10.10.20.31`, `10.10.20.32`) thông qua driver ứng dụng (`.NET / JDBC`).
- Nếu có ai đó lấy mật khẩu `svc_card_app` đăng nhập từ máy trạm nhân viên/Jump Host/IP lạ, hoặc mở công cụ quản trị thủ công (`SSMS`, `DBeaver`, `TOAD`), đó **chắc chắn 100% là hành vi lạm dụng hoặc tấn công đánh cắp dữ liệu thẻ** — kích hoạt `TCP RST` cắt phiên ngay lập tức sẽ **không bao giờ đụng vào Connection Pool hợp lệ của 2 App Server**!
- *(Gợi ý cộng điểm Senior: Có thể tạo thêm 1 Security Policy tương tự cho nhóm DBA: nếu `DB User IN (sa, dba_card_*)` mà `Source IP != 10.99.5.10 (Jump Host)` → **Critical + Block (TCP RST)**!)*

### Bẫy hay nhầm
- **Bật Aggregation cho cả `sa` và `dba_card_*`:** Sẽ làm gộp mất chi tiết từng câu truy vấn của DBA khi Kiểm toán PCI-DSS (mục 10.2.2) yêu cầu truy vết 100% hành động của tài khoản đặc quyền.
- **Viết sai logic `AND / OR` (quên ngoặc nhóm) trong `SEC-CARD-01-SVC-ABUSE`:** Phải đảm bảo điều kiện là `User = svc_card_app AND (IP lạ OR Tool lạ)` — nếu viết nhầm thành `(User = svc_card_app AND IP lạ) OR Tool lạ` sẽ vô tình chặn nhầm cả 3 DBA đang mở SSMS hợp lệ từ Jump Host!

</details>
