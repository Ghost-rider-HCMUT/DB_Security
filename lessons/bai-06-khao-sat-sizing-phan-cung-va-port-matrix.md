# BÀI 6 (A–Z DEEP DIVE): Khảo sát Hạ tầng (Site Survey), Sizing Phần cứng/VM & Lập BOM / Port Matrix

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 2: Chuyên sâu Lõi Imperva DAM / DSF
- **Mức độ:** Từ số 0 → Chuyên sâu Tư vấn Thiết kế & Triển khai Ngân hàng (Imperva Hardware DSF Appliances 2024)
- **Tài liệu liên quan trong máy:** [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md) | [bai-02-networking-a-to-z.md](file:///d:/Engify/docs/security_db/lessons/bai-02-networking-a-to-z.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

Trong thế giới dự án tích hợp hệ thống (SI), có một câu nói xương máu: **"Sizing sai một dòng, đền hợp đồng cả năm!"**
- Nếu bạn **Sizing thiếu (Under-sizing):** Lúc triển khai thực tế, Gateway chạy chạm `95% CPU`, bắt đầu drop gói Audit, không ký được biên bản nghiệm thu **UAT** — công ty phải bỏ tiền túi mua bù thêm phần cứng.
- Nếu bạn **Khảo sát thiếu loại cổng mạng / nguồn điện / Support Plan:** Hàng nhập từ nước ngoài về tới Data Center Ngân hàng mới phát hiện Switch khách hàng toàn cổng quang **10GbE Fiber SR** còn Gateway bạn đặt lại là **8×1GbE Đồng (Copper)** mặc định; hoặc khi thiết bị lỗi phần cứng ở gói **Enhanced** phải gửi máy hỏng sang hãng chờ 10 ngày mới nhận máy thay thế thay vì **1 ngày làm việc (Advanced Hardware Replacement)** của gói **Premium**!
- Nếu bạn **Quên tính dung lượng lưu trữ Audit 1–5 năm** hoặc viết thiếu 1 dòng **Port Matrix cho MX HA / DRA / DSF**: dự án tắc 2–4 tuần chỉ để xin mua bổ sung dung lượng NAS và mở lại Firewall.

**Học xong Bài 6, bạn sẽ tự tin làm trọn gói công việc của một Kỹ sư Thiết kế & Triển khai (Pre-sales / Implementation Engineer):**
1. Làm chủ **Bảng câu hỏi Khảo sát Hạ tầng 15 hạng mục bắt buộc** gửi cho khách hàng Ngân hàng trước khi thiết kế.
2. Nắm thuộc lòng từng thông số kỹ thuật, giới hạn TPS / Agent / VA và thông số vật lý (2U, RAM, RAID 1, PSU, Watt, BTU, kg) của dòng **Imperva Hardware DSF Appliances 2024** (`X2530`, `X4530`, `X6530`, `M180`).
3. Tự tay giải trọn vẹn **Bài toán Sizing thực tế từ A–Z**: tính số lượng Gateway Cluster `N+1` (theo cả 3 giới hạn TPS, Agent và VA), tính dung lượng NAS lưu trữ Audit Log `1–5 năm`, chọn card mạng (`1GbE Copper` vs `10GbE Fiber SR` vs `Bypass NIC`), tùy chọn `HSM / FC HBA`, và chọn gói Support (**Enhanced vs Premium**) chuẩn theo **Support Guide 2024**.
4. Lập hoàn chỉnh **Bảng BOM (Bill of Materials)** + **Bảng hạ tầng DC (Rack/Điện/Nhiệt)** + **Firewall Port Matrix đầy đủ** cho kiến trúc có **MX HA + GW Cluster + DRA + DSF Hub**.

---

## 2. Giải phẫu Quy trình Khảo sát & Sizing từ A–Z (Deep Dive)

![Quy trình 5 bước Khảo sát hạ tầng, Sizing và lập BOM Port Matrix](./assets/bai06-sizing-workflow-and-bom.svg)

### 2.1. Bảng Câu hỏi Khảo sát Hạ tầng 15 Hạng mục Bắt buộc (Site Survey Questionnaire)

Trước khi ngồi tính một con số Sizing nào, Kỹ sư Triển khai bắt buộc phải gửi bảng khảo sát này cho khách hàng (gồm 4 đội cùng điền: **DBA + System/OS + Network/Security + InfoSec/Compliance**):

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">STT</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Hạng mục khảo sát</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:39%;">Thông tin chi tiết cần thu thập</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:32%;">Ảnh hưởng trực tiếp tới Thiết kế / BOM</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Danh mục CSDL &amp; Instance</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tổng số Server DB (vật lý/VM), số lượng Instance/Cluster (Oracle RAC mấy node, MSSQL AlwaysOn mấy node, DB2).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quyết định <strong>số License Agent</strong> (tính theo số OS node cài Agent) và số <strong>VA Scan</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Phiên bản OS, Kernel &amp; DBMS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chính xác OS (RHEL 8.8, AIX 7.2, Win Server 2019), phiên bản <strong>Kernel Linux (<code>uname -r</code>)</strong>, phiên bản DBMS (Oracle 19c RU20...).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đối chiếu <strong>Agent Compatibility Matrix</strong>! Nếu OS/DB đã EOL → không cài được Agent, phải chuyển SPAN/Inline.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tải giao dịch (TPS Peak &amp; Avg)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Số câu lệnh SQL/giây (<strong>TPS / QPS</strong>) trung bình ngày thường và <strong>đỉnh cao điểm (Peak)</strong> (cuối tháng, trả lương, chạy EOD/Batch) lấy từ AWR / DMV.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thông số quan trọng #1 để chọn dòng <code>X2530/X4530/X6530</code> và số lượng Gateway.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tốc độ tăng trưởng 3–5 năm</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Dự kiến tăng thêm bao nhiêu % giao dịch và bao nhiêu DB mới trong 3 năm tới (thường Bank lấy <code>+25%–30%/năm</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tính hệ số dự phòng (Headroom) để phần cứng không bị lỗi thời chỉ sau 1 năm vận hành.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Mã hóa đường truyền (TLS/SSL)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">DB có bật TLS 1.2 (RSA hay ECDHE), TLS 1.3 hay Oracle Native Network Encryption (NNE) không?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nếu có <strong>TLS 1.3 / ECDHE (PFS)</strong> hoặc NNE → loại bỏ SPAN, bắt buộc dùng <strong>Agent Global Mode</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Truy cập Cục bộ (Local DBA)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">DBA có SSH/RDP thẳng vào máy chủ DB để gõ <code>sqlplus / as sysdba</code>, <code>psql</code> không? Có dùng PAM (CyberArk/BeyondTrust) không?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nếu cần kiểm toán Local DBA → bắt buộc phải có <strong>Imperva Agent</strong> (Global hoặc Local).</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>7</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Yêu cầu Chặn (Blocking) vs Giám sát</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ cần Audit/Alert hay bắt buộc <strong>Block SQLi / Terminate phiên vi phạm</strong>?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quyết định dùng <strong>Agent Blocking</strong> hay <strong>Inline Bridge + Bypass NIC</strong> (Hardware Fail-Open).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>8</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hạ tầng Cloud / DBaaS &amp; File</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Có AWS RDS, Azure SQL, GCP BigQuery, Snowflake, MongoDB Atlas hay File Server SMB/NFS cần giám sát chung không?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Nếu có → đề xuất ngay kiến trúc <strong>DSF Hub (Sonar) + Agentless Gateways</strong>.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>9</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Yêu cầu Lưu trữ (Retention)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lưu Online bao nhiêu tháng (vd 3–6 tháng) và lưu Archive tổng cộng bao nhiêu năm (1, 3, hay 5 năm theo NHNN/PCI-DSS)?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tính chính xác dung lượng <strong>NAS / SAN (NFS/SMB)</strong> hoặc dung lượng <strong>DSF Hub Storage</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>10</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Phân vùng Mạng, VLAN &amp; Băng thông</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Sơ đồ Zone/VLAN, IP subnet, có mấy DC (DC chính + DR?), băng thông giữa DC–DR, có bị Asymmetric Routing không?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thiết kế vị trí đặt MX/GW tại DC &amp; DR, tránh đẩy raw SQL xuyên WAN gây nghẽn đường truyền.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>11</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chuẩn Cổng Switch Vật lý</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Switch nơi cắm Appliance dùng cổng <strong>1GbE Copper (RJ45)</strong> hay quang <strong>10GbE Fiber SR (LC Multimode)</strong>? Có cổng OOB/IPMI riêng không?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chọn đúng <strong>Interface Module Slot 1 / Slot 2</strong> trên <code>X-series</code> (tránh đặt nhầm mặc định 8×1GbE đồng!).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>12</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Yêu cầu Dự phòng (HA) &amp; DR</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Có yêu cầu MX Active–Standby không? GW Cluster <code>N+1</code> không? Site DR có cần chạy độc lập khi DC mất điện không?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chốt số lượng <code>M180</code> (1 hay 2 con), cộng thêm <code>+1</code> node Gateway và node DR.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>13</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hạ tầng Tủ Rack, Điện &amp; Làm mát</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tủ Rack còn đủ <code>U</code> trống (2U/thiết bị) và sâu <code>&gt; 85 cm</code> không? Có 2 thanh PDU độc lập (A/B) và nguồn 100–240VAC không?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tính tổng số U, công suất điện (<code>210W/máy</code>), nhiệt lượng (<code>570 BTU/máy</code>) và tải trọng sàn (<code>24.5kg/máy</code>).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>14</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hệ thống Tích hợp &amp; Cập nhật ADC</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Dùng SIEM nào (Splunk/QRadar)? AD/LDAP hay LDAPS? NTP/DNS/SMTP nội bộ? Có Proxy Internet tải ADC hay Air-gapped?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đưa đủ vào <strong>Firewall Port Matrix</strong> và lên kịch bản cập nhật ADC Online/Offline.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>15</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Yêu cầu SLA Hỗ trợ &amp; RMA</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Ngân hàng yêu cầu hỗ trợ 24×7 và thời gian đổi phần cứng lỗi trong bao lâu (10 ngày hay 1 ngày làm việc ưu tiên)?</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quyết định chọn gói <strong>Enhanced Support</strong> hay <strong>Premium Support</strong> trong BOM (xem mục 2.4).</td>
    </tr>
  </tbody>
</table>

---

### 2.2. Phân tích Sâu Thông số Dòng Phần cứng Imperva DSF Appliances 2024

Toàn bộ các con số dưới đây được trích chuẩn xác 100% từ Datasheet chính hãng 2024 ([Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md)):

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Thông số kỹ thuật</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:19%;">X2530 (GW)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:19%;">X4530 (GW)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:19%;">X6530 (GW)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:19%;">M180 (Mgmt)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Vai trò hỗ trợ</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">DAM / DB Firewall</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">DAM / DB Firewall</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">DAM / DB Firewall</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 6px; border-radius:4px; font-weight:700;">MX / SOM</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DAM Standard TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>6,900 TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>12,500 TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>25,000 TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">N/A</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DAM TPS với DSF Hub</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">18,000 TPS</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">30,000 TPS</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">60,000 TPS</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">N/A</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DB Agents đi kèm</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>25</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>50</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>100</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">N/A</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>VA Scans đi kèm</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>100</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>200</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>400</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">N/A</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Card mạng Slot 1 (Mặc định)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">8× GbE Copper</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">8× GbE Copper</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">8× GbE Copper</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">2× 100/1000 Copper</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Card Slot 1 &amp; Slot 2 (Tùy chọn)</strong></td>
      <td colspan="3" style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>4× GbE Fiber SR</code> • <code>2× 10GbE Fiber SR</code> • <code>4× 10GbE Fiber SR</code> *(Slot 2 có thêm tùy chọn <code>8× GbE Copper</code>)*</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Fibre Channel (Opt)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tùy chọn Add-ons</strong></td>
      <td colspan="3" style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Fiber Channel HBA</strong> (kết nối SAN lưu trực tiếp) • <strong>Hardware Security Module (HSM)</strong> (bảo mật khóa mã hóa phần cứng)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Fibre Channel HBA</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Giao diện Quản trị (Chung)</strong></td>
      <td colspan="4" style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>2 × GbE Copper</code> (Management Bonding) • <code>1 × GbE Copper (IPMI OOB)</code> • <code>1 × Serial Console RJ45</code> • <code>2 × USB 3.0</code> • <code>Màn hình &amp; nút LCD</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Nền tảng Vật lý (Chung)</strong></td>
      <td colspan="4" style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>RAM:</strong> <code>128GB DDR4</code> • <strong>HDD:</strong> <code>2 × 4TB (RAID 1, hot-swap)</code> • <strong>PSU:</strong> <code>2 × 550W (hot-swap, 100–240VAC)</code> • <strong>Full Load:</strong> <code>210 W / 570 BTU</code> • <strong>Kích cỡ:</strong> <code>2U</code> (<code>81 × 59.5 × 27.5 cm</code>) • <strong>Khối lượng:</strong> <code>24.5 kg</code> • <strong>Vận hành:</strong> <code>5°–40°C</code>, độ ẩm <code>20–90%</code></td>
    </tr>
  </tbody>
</table>

**Lưu ý thực chiến cực hay về phần cứng 2024:**
- Cả 4 model (`X2530`, `X4530`, `X6530`, `M180`) đều dùng **chung 1 nền tảng chassis 2U siêu bền** (hot-swap PSU đôi + RAID 1 ổ cứng đôi) — cực kỳ thuận lợi cho đội Data Center khi đi dây nguồn, gắn rail tủ Rack và dự phòng không gian.
- **Kích thước chiều sâu `81 cm`:** Khi khảo sát tủ Rack Ngân hàng, luôn kiểm tra độ sâu tủ (phải dùng tủ sâu `1000 mm` hoặc `1200 mm`, không thể lắp vừa tủ mạng sâu `600 mm` hoặc `800 mm` vì còn dư chỗ cắm dây nguồn + dây quang phía sau!).

---

### 2.3. Công thức Sizing Thực tế & Bài toán Ví dụ Chi tiết tại Ngân hàng

#### Quy tắc "3 Chặn" khi Sizing Gateway (`MAX` của 3 giới hạn)
Đừng bao giờ chỉ chia theo TPS rồi quên mất giới hạn **số lượng Agent** hoặc **số lượng VA Scan**! Với một model Gateway chọn trước, số node tối thiểu $N_{\text{min}}$ (chưa tính HA) phải thỏa mãn đồng thời cả 3 điều kiện:

$$N_{\text{min}} = \max\left(\left\lceil \frac{\text{TPS}_{\text{design}}}{\text{TPS}_{\text{model}} \times 0.80} \right\rceil,\ \left\lceil \frac{\text{Agents}_{\text{design}}}{\text{Agents}_{\text{model}}} \right\rceil,\ \left\lceil \frac{\text{VA}_{\text{design}}}{\text{VA}_{\text{model}}} \right\rceil\right)$$

- **Tại sao nhân `0.80` (80% ngưỡng an toàn)?** Luôn giữ `20% headroom` cho các đợt giao dịch đột biến bất ngờ (flash sale, tất toán cuối năm) mà không làm Gateway chạm 100% CPU.
- **Cộng dự phòng HA `N+1`:** Tổng số Gateway cần mua là $N_{\text{total}} = N_{\text{min}} + 1$. Khi 1 node chết hoặc bảo trì nâng cấp, $N_{\text{min}}$ node còn lại vẫn gánh trọn 100% $\text{TPS}_{\text{design}}$ mà không quá tải!

#### Bài toán Thực chiến (Ngân hàng TMCP cỡ vừa — Dự án 3 năm)
**Đầu bài khảo sát thu được:**
- **Phạm vi On-Premises:** `42` máy chủ DB vật lý/VM (tổng cộng `110` DB Instances gồm Oracle RAC, MSSQL AlwaysOn, PostgreSQL), bật **TLS 1.3** và yêu cầu bắt Local DBA → chọn **Agent Global Mode**.
- **Tải đo hiện tại (Peak):** `32,000 TPS` (tính từ AWR Oracle + DMV MSSQL).
- **Dự phóng tăng trưởng 3 năm:** `+30%` tải giao dịch và `+20%` số máy chủ DB.
- **Yêu cầu lưu trữ Audit:** Lưu Online `3 tháng`, tổng thời gian lưu trữ Archive `3 năm` (`1,095 ngày`). Tỷ lệ log trung bình sau khi lọc các lệnh nhiễu và nén chuẩn Imperva: giả sử trung bình ngày (Average TPS = `30%` Peak) và mỗi bản ghi Audit sau nén chiếm ~`150 Bytes` *(tùy chính sách Audit ghi full bind variables hay chỉ câu lệnh, thực tế dao động 100–300 Bytes/event sau nén)*.
- **Yêu cầu hạ tầng:** MX HA Active–Standby, Gateway Cluster `N+1`, Switch Core dùng cáp quang **10GbE Fiber SR**, yêu cầu hỗ trợ 24×7 và đổi phần cứng trong **1 ngày làm việc**.

**Lời giải từng bước (Kỹ sư Senior trình bày trong LLD):**

1. **Bước 1 — Tính thông số Thiết kế (Design Metrics cho 3 năm):**
   - $\text{TPS}_{\text{design}} = 32,000 \times 1.30 = 41,600\text{ TPS}$
   - $\text{Agents}_{\text{design}} = \lceil 42 \times 1.20 \rceil = 51\text{ Agents}$
   - $\text{VA}_{\text{design}} = \lceil 110 \times 1.20 \rceil = 132\text{ DB Instances}$

2. **Bước 2 — So sánh Phương án A (DAM Thuần) vs Phương án B (DAM + DSF Hub):**
   - **Phương án A — DAM Thuần (dùng `X6530`, trần `25,000 TPS`, 80% an toàn = `20,000 TPS`, `100 Agents`, `400 VA`):**
     - Theo TPS: $\lceil 41,600 / 20,000 \rceil = 3$ node.
     - Theo Agent: $\lceil 51 / 100 \rceil = 1$ node.
     - Theo VA: $\lceil 132 / 400 \rceil = 1$ node.
     - $N_{\text{min}} = 3$ node → Cộng HA `N+1` = **`4 × X6530`**.
   - **Phương án B — DAM + DSF Hub (dùng `X6530`, trần `60,000 TPS`, 80% an toàn = `48,000 TPS`, `100 Agents`, `400 VA`):**
     - Theo TPS: $\lceil 41,600 / 48,000 \rceil = 1$ node (rất sát ngưỡng, thực tế nếu chọn `X4530` có trần `30,000 TPS`, 80% = `24,000 TPS` → $\lceil 41,600 / 24,000 \rceil = 2$ node; Agent: $\lceil 51 / 50 \rceil = 2$ node → Cộng HA `N+1` = **`3 × X4530`**; hoặc dùng **`2 × X6530`** chạy Active–Active `1+1` chịu lỗi mất 1 con vẫn dư sức gánh `41,600 / 60,000 = 69%`!).
     - 👉 **Thấy ngay giá trị tối ưu chi phí:** Với Phương án B (`2 × X6530` + DSF Hub), giảm từ **4 xuống còn 2 con `X6530`** — tiết kiệm 50% phần cứng Gateway và sẵn sàng mở rộng lên Cloud!

3. **Bước 3 — Tính dung lượng Lưu trữ Audit Log (3 năm):**
   - Tải trung bình ngày: $\text{TPS}_{\text{avg}} = 30\% \times 41,600 \approx 12,500\text{ TPS}$.
   - Giả sử chính sách Audit (sau khi loại bỏ bảng temp/heartbeat vô ích) ghi lại `40%` tổng lưu lượng = `5,000 events/giây`.
   - Số sự kiện mỗi ngày: $5,000 \times 86,400 = 432,000,000\text{ events/ngày}$.
   - Dung lượng mỗi ngày (sau nén ~`150 Bytes/event`):
     $$432,000,000 \times 150\text{ Bytes} \approx 64.8\text{ GB/ngày}$$
   - Dung lượng 1 năm (`365 ngày`): $64.8 \times 365 \approx 23.65\text{ TB/năm}$.
   - Dung lượng 3 năm (`1,095 ngày`) + `20%` dự phòng cấu hình/backup MX:
     $$23.65 \times 3 \times 1.20 \approx 85.1\text{ TB usable}$$
   - 👉 **Đề xuất cấp phát NAS/SAN:** Tối thiểu **`90 TB – 100 TB Usable`** (gắn qua NFS/SMB hoặc Fiber Channel HBA) — nếu không tính bước này trước, ổ cứng `4TB RAID 1` trên MX/GW sẽ đầy cứng chỉ sau chưa đầy 2 tháng!

4. **Bước 4 — Tính Thông số Tủ Rack, Điện năng & Làm mát (cho Phương án A: `2 × M180` + `4 × X6530` = 6 thiết bị):**
   - **Không gian Rack:** $6 \times 2\text{U} = \mathbf{12\text{U}}$ (tủ sâu $\ge 1000\text{ mm}$ vì máy sâu `81 cm`).
   - **Nguồn điện (Full load):** $6 \times 210\text{ W} = \mathbf{1,260\text{ W}}$ (cần **12 ổ cắm nguồn** chia đều 6 ổ PDU A + 6 ổ PDU B vì mỗi máy có `2 × 550W PSU`).
   - **Nhiệt lượng tỏa ra (Cooling):** $6 \times 570\text{ BTU} = \mathbf{3,420\text{ BTU/h}}$.
   - **Tổng khối lượng trên tủ Rack:** $6 \times 24.5\text{ kg} = \mathbf{147\text{ kg}}$.

---

### 2.4. Chọn Gói Hỗ trợ (Support Plan) Chuẩn theo Imperva Support Guide 2024

Nhiều kỹ sư bỏ qua phần Support Plan khi lên BOM, đến lúc thiết bị chết mainboard mới "tá hỏa". Đối chiếu trực tiếp từ [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md):

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Hạng mục Hỗ trợ</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:22%;">Standard</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:25%;">Enhanced</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:29%;">Premium ★ (Khuyến nghị Bank)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Giờ phục vụ</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">8:00–18:00 ngày làm việc</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>24×7×365</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>24×7×365</strong></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Thiết bị đủ điều kiện</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Chỉ Non-Production!</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Tất cả Thiết bị (Prod &amp; Non-Prod)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Tất cả Thiết bị (Prod &amp; Non-Prod)</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Người liên hệ Ủy quyền</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Tối đa 4 người</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Không giới hạn</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Không giới hạn</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>RMA — Toàn bộ máy / non-FRU / FRU khác</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Standard (gửi máy hỏng trước, chờ <strong>10 ngày làm việc</strong>)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Standard Replacement</span><br>(gửi máy hỏng trước → 10 ngày)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Advanced Replacement</span><br>(hãng gửi máy mới trước trong <strong>1 ngày làm việc</strong> đường hàng không ưu tiên!)</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>RMA — Ổ cứng (HDD)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Advanced (1 ngày làm việc)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Advanced (1 ngày làm việc)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Advanced (1 ngày làm việc)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Phản hồi Case (Software/Appliance)</strong></td>
      <td colspan="3" style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Level 1 Critical:</strong> <code>&lt; 1 giờ</code> • <strong>Level 2 High:</strong> <code>2 giờ</code> *(gồm lỗi cài đặt)* • <strong>Level 3 Medium:</strong> <code>4 giờ</code> • <strong>Level 4 Low:</strong> <code>1 ngày làm việc</code> *(lưu ý: môi trường Non-Prod tự động bị hạ 1 cấp!)*</td>
    </tr>
  </tbody>
</table>

> **Cảnh báo tài chính quan trọng (Support Guide 2024 — Mục 02):** Nếu khách hàng để hết hạn gói Support rồi mới mua lại (*reinstate*), sẽ bị truy thu toàn bộ phí giai đoạn gián đoạn + phí kỳ mới + **phạt `20%` phí khôi phục (*reinstatement fee*)**! Ngoài ra, khi nhận máy RMA thay thế, bắt buộc phải gửi trả thiết bị lỗi trong vòng **10 ngày lịch** (chi phí vận chuyển 2 chiều do Imperva trả), nếu không sẽ bị xuất hóa đơn mua đứt thiết bị đó.

---

## 3. Ánh xạ Trực tiếp: Bảng BOM Mẫu & Port Matrix Mở rộng (HA + DRA + DSF Hub)

### 3.1. Bảng BOM Chuẩn (Bill of Materials) cho Bài toán Ngân hàng ở Mục 2.3 (Phương án DSF Hub)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:6%;">STT</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:28%;">Hạng mục thiết bị / License</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:10%;">SL</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:56%;">Cấu hình chi tiết &amp; Lý do đưa vào BOM</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva M180 Appliance (MX HA)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>02</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy cặp <strong>MX Active–Standby</strong> (2U, 128GB RAM, 2×4TB RAID 1, 2×550W PSU, 2×1GbE Mgmt + 1×IPMI).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva X6530 Gateway</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>02</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy Cluster <code>1+1</code> (mỗi con 60K TPS khi ghép DSF Hub, gồm sẵn 100 Agents &amp; 400 VA). Chết 1 con vẫn dư sức gánh 41.6K TPS!</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Option Card Slot 1: <code>4× 10GbE Fiber SR</code></strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>02</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thay thế card mặc định <code>8×1GbE Copper</code> để cắm trực tiếp vào Switch quang 10G của Data Center Ngân hàng.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva DSF Hub (Sonar) Software/VM</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>01 cụm HA</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Offload Audit/Analytics tăng TPS Gateway 2.4×, cung cấp UEBA, Multi-year Online Audit và sẵn sàng Agentless Cloud.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Add-on: Fiber Channel HBA / HSM</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><em>Tùy chọn</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thêm FC HBA nếu Bank bắt buộc kết nối SAN quang trực tiếp; thêm HSM nếu có yêu cầu bảo mật khóa chuẩn FIPS cấp phần cứng.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Gói Hỗ trợ Premium Support (3 năm)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Trọn gói</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đảm bảo <strong>24×7×365</strong>, <strong>Advanced Hardware Replacement (1 ngày làm việc)</strong> cho toàn bộ <code>M180</code> và <code>X6530</code>, không giới hạn người liên hệ.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>7</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hạ tầng Ngân hàng chuẩn bị (Customer-provided)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>—</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>8U</code> tủ Rack sâu <code>≥1000mm</code> (4 máy × 2U), <code>840W</code> điện (8 ổ cắm PDU A/B), <code>2,280 BTU</code>, <strong>90–100 TB NAS/SAN</strong>, hạ tầng VM cho DSF Hub, Jump Host &amp; Firewall Rules.</td>
    </tr>
  </tbody>
</table>

### 3.2. Firewall Port Matrix Hoàn chỉnh (Bổ sung các luồng HA, DRA & DSF Hub)

Kế thừa 15 dòng nền tảng từ [Bài 2](file:///d:/Engify/docs/security_db/lessons/bai-02-networking-a-to-z.md), khi thiết kế dự án đầy đủ có **MX HA + GW Cluster + DRA + DSF Hub**, kỹ sư phải bổ sung các dòng luồng cốt lõi sau (Source Port luôn là `ANY`):

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:22%;">Source (Khởi tạo)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:22%;">Destination (Đích)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:20%;">Dest Port / Protocol</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:31%;">Mục đích giao tiếp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">MX Primary ↔ MX Secondary</td>
      <td style="padding:8px 10px; border:1px solid #334155;">MX Secondary ↔ MX Primary</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 8083, 22, HA Sync*</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đồng bộ DB cấu hình MX, trạng thái HA &amp; Heartbeat hai chiều (tốt nhất đặt chung 1 VLAN).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">SOM Server (nếu có)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Các MX VIP (DC / DR)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 8083</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đồng bộ Global Policy, phân bổ License &amp; giám sát đa MX.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva Gateways (<code>X-series</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">DRA Analytics / Admin Server</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 8443 / 443*</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đẩy luồng sự kiện Audit từ GW Cluster sang DRA để học máy UEBA.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva Gateways / Agentless GW</td>
      <td style="padding:8px 10px; border:1px solid #334155;">DSF Hub (Sonar)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 8443, 27117, 22*</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đẩy Audit Stream lên Sonar Data Lake, quản trị &amp; đồng bộ Agentless Gateway.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Agentless Gateway</td>
      <td style="padding:8px 10px; border:1px solid #334155;">AWS / Azure / GCP / Snowflake API</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 443 (HTTPS)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kéo log Audit nguyên bản từ CloudWatch / EventHub / PubSub / Snowflake API.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">DSF Hub / DRA</td>
      <td style="padding:8px 10px; border:1px solid #334155;">SIEM &amp; ServiceNow CMDB</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 6514 / 443</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đẩy sự cố ưu tiên sang SIEM (Syslog TLS) và gọi REST API đồng bộ tài sản từ CMDB.</td>
    </tr>
  </tbody>
</table>

*\*Lưu ý chuẩn dự án: Luôn đối chiếu lại bảng **Required Ports** của đúng phiên bản `v14.19` và `DSF Hub 4.x` trên Thales Docs Portal trước khi trình ký tài liệu LLD chính thức.*

---

## 4. Bộ Lệnh Khảo sát Thực chiến trên Máy chủ DB (Đo TPS, OS, Kernel & TLS)

Đừng bao giờ hỏi miệng DBA *"DB anh chạy khoảng bao nhiêu TPS?"* — họ thường đoán sai 5–10 lần! Hãy gửi cho DBA **4 đoạn lệnh chuẩn chỉ đọc (read-only)** dưới đây để trích xuất con số chính xác 100%:

```sql
-- =========================================================================
-- 1. ĐO TPS PEAK & AVG TRÊN ORACLE DB (CHẠY TỪ AWR / V$SYSMETRIC)
-- =========================================================================
-- Lấy số lượng câu lệnh thực thi/giây (Executions Per Sec) đỉnh & trung bình 7 ngày qua:
SELECT
    metric_name,
    ROUND(AVG(average), 2)  AS avg_tps,
    ROUND(MAX(maxval), 2)   AS peak_tps
FROM dba_hist_sysmetric_summary
WHERE metric_name IN ('Executions Per Sec', 'User Calls Per Sec', 'User Transaction Per Sec')
  AND begin_time >= SYSDATE - 7
GROUP BY metric_name;

-- =========================================================================
-- 2. ĐO TPS TRÊN MICROSOFT SQL SERVER (BATCH REQUESTS / SEC)
-- =========================================================================
-- Lấy tổng số Batch Requests (chụp 2 thời điểm cách nhau 60 giây giờ cao điểm rồi chia 60):
SELECT counter_name, cntr_value
FROM sys.dm_os_performance_counters
WHERE counter_name IN ('Batch Requests/sec', 'SQL Compilations/sec', 'User Connections');
```

```bash
# =========================================================================
# 3. KIỂM TRA CHÍNH XÁC OS, KERNEL & KIẾN TRÚC CPU (ĐỐI CHIẾU COMPATIBILITY MATRIX)
# =========================================================================
cat /etc/os-release | grep -E "^(NAME|VERSION)="
uname -r -m                 # Ví dụ: 4.18.0-477.27.1.el8_8.x86_64 x86_64
lscpu | grep -E "Model name|CPU\(s\):"
free -h                     # Xem tổng RAM và RAM khả dụng

# =========================================================================
# 4. KIỂM TRA BĂNG THÔNG CỔNG DB & PHÁT HIỆN TLS/SSL TRÊN MÁY CHỦ DB
# =========================================================================
# Xem card mạng đang kết nối tốc độ 1GbE hay 10GbE, cổng đồng hay quang
ethtool eth0 | grep -E "Speed|Duplex|Port|Link detected"

# Bắt thử 30 gói tin trên cổng DB (vd 1521/1433/5432) để xác nhận lưu lượng có mã hóa TLS không
sudo tcpdump -i any port 1521 -nn -A -c 30
```

**Mẹo đọc kết quả `Oracle AWR` cực chuẩn của dân Senior:**
- Nhiều DBA đưa cho bạn chỉ số **`User Transaction Per Sec`** (ví dụ `800 TPS`) — **CẨN THẬN BẪY!** Một giao dịch nghiệp vụ (*User Transaction* có 1 lệnh `COMMIT`) có thể chứa tới **10–25 câu lệnh SQL (`SELECT/INSERT/UPDATE`)**!
- Imperva Gateway phải phân tích **từng câu lệnh SQL** → khi Sizing Imperva, con số cần nhìn là **`Executions Per Sec` / `User Calls Per Sec`** (chứ không chỉ `User Transaction Per Sec`)!

---

## 5. 5 "Cạm bẫy" Sizing & Khảo sát Thực tế (Real-World Pitfalls)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:25%;">Triệu chứng / Sai lầm</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:35%;">Nguyên nhân gốc rễ (Root Cause)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:35%;">Cách phòng tránh &amp; Khắc phục</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lấy <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">TPS trung bình (Avg)</span> hoặc <code>User Transactions/sec</code> để tính Gateway → vừa chạy EOD cuối tháng là Gateway quá tải 100%.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Peak EOD cao gấp 3–5 lần Avg, và 1 Transaction chứa nhiều câu SQL (<code>Executions/sec</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Luôn lấy <strong>Peak <code>Executions Per Sec</code></strong> (trừ các job batch nội bộ không cần giám sát nếu đã thỏa thuận) + dự phòng tăng trưởng 25–30% + trần tải 80%.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mua đủ TPS nhưng thiếu <strong>License Agent</strong> khi triển khai thực tế trên Oracle RAC / MSSQL AlwaysOn.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khảo sát chỉ đếm "1 hệ thống Core Banking = 1 DB" mà quên rằng Oracle RAC có <strong>4 Node OS</strong> (phải cài 4 Agent) + <strong>2 Node DR Data Guard</strong> (= tổng 6 Agent!).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Trong Site Survey luôn tách rõ cột <strong>Số Logical DB</strong> và cột <strong>Tổng số OS Host (Node) phải cài Agent</strong> (tính cả Primary, Standby, RAC, DR).</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Appliance <code>X4530</code> nhập về đến DC nhưng không cắm được vào Switch Core, hoặc lắp không vừa tủ Rack.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quên đặt Option card <code>10GbE Fiber SR</code> (mặc định là <code>8×1GbE Copper</code>); hoặc tủ Rack Bank chỉ sâu <code>800 mm</code> trong khi máy sâu <code>81 cm</code> chưa tính dây.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra loại cổng Switch + độ sâu tủ Rack (`≥1000 mm`) + nguồn PDU đôi A/B ngay từ bước Site Survey.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chết bo mạch chủ trên <code>M180</code> (MX), khách hàng yêu cầu hãng gửi máy thay trong 24h nhưng hãng từ chối, bắt gửi máy hỏng về trước.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">BOM chỉ báo gói <strong>Enhanced Support</strong> (chỉ có <em>Standard Hardware Replacement</em> — chờ 10 ngày sau khi hãng nhận máy lỗi, trừ ổ HDD).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Với mọi thiết bị Production của Ngân hàng, luôn tư vấn gói <strong>Premium Support</strong> (có <em>Advanced Hardware Replacement</em> — gửi máy mới trước trong 1 ngày làm việc).</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đẩy toàn bộ Agent ở Site DR (đặt cách DC chính 300 km) về Gateway đặt tại DC chính → nghẽn đường truyền WAN leased-line.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lưu lượng SQL raw từ Agent gửi về Gateway rất lớn; đẩy xuyên WAN vừa tốn băng thông vừa tăng độ trễ (latency) khiến Agent ngắt kết nối.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đặt <strong>Gateway cục bộ ngay tại Site DR</strong> để xử lý SQL tại chỗ, chỉ gửi Alert/Metadata nhẹ về MX ở DC chính (hoặc dựng cặp MX DR).</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Sizing Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ / Thông số</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Ý nghĩa &amp; Con số cần ghi nhớ ngay</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>BOM (Bill of Materials)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bảng liệt kê đầy đủ mã thiết bị, card mở rộng, License Agent/DSF và gói Support để mua sắm &amp; đấu thầu.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>HLD / LLD</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>HLD:</strong> Thiết kế tổng thể (mô hình, Sizing, BOM). <strong>LLD:</strong> Thiết kế chi tiết (IP, VLAN, Port Matrix, Policy, cấu hình từng máy).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>X2530 / X4530 / X6530</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">DAM TPS: <code>6.9K / 12.5K / 25K</code> • DSF Hub TPS: <code>18K / 30K / 60K</code> • Agents: <code>25 / 50 / 100</code> • VA: <code>100 / 200 / 400</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>M180 Appliance</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Phần cứng chuyên dụng cho <code>MX Manager</code> và <code>SOM</code>; 2U, 128GB DDR4, 2×4TB RAID 1, 2×1GbE Mgmt + IPMI.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Chỉ số Vật lý chung 2024</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>2U</code> (<code>81×59.5×27.5 cm</code>), nặng <code>24.5 kg</code>, nguồn <code>2×550W</code>, toàn tải <code>210W / 570 BTU</code>, vận hành <code>5–40°C</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Fiber SR vs Copper</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Mặc định Slot 1 là <code>8×1GbE Copper</code>; kết nối Switch quang 10G cần đặt tùy chọn <code>2×</code> hoặc <code>4× 10GbE Fiber SR</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>HSM &amp; FC HBA (Add-ons)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>HSM:</strong> lưu khóa mật mã an toàn cấp phần cứng. <strong>FC HBA:</strong> kết nối trực tiếp mạng lưu trữ quang SAN.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Advanced vs Standard RMA</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Advanced (Premium):</strong> hãng gửi máy mới trước trong <strong>1 ngày làm việc</strong>. <strong>Standard (Enhanced):</strong> gửi máy hỏng trước, chờ 10 ngày (riêng HDD luôn Advanced).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>FRU (Field Replaceable Unit)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Linh kiện có thể tự thay nóng tại chỗ (ổ cứng HDD, nguồn PSU, quạt) mà không cần gửi nguyên thùng máy đi bảo hành.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Reinstatement Fee</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Phí phạt <strong><code>20%</code></strong> (cộng truy thu kỳ gián đoạn) nếu để gói Support hết hạn rồi mới xin gia hạn lại.</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Cơ bản → Chuyên sâu)

1. **[Cơ bản — Đọc đúng thông số AWR]:** Khi khảo sát Oracle DB, DBA gửi cho bạn 2 con số từ báo cáo AWR: `User Transactions Per Sec = 1,200` và `Executions Per Sec = 16,500`. Bạn sẽ chọn con số nào để làm đầu vào Sizing Gateway? Tại sao?
2. **[Cơ bản — Tính số lượng Agent trên Cluster]:** Ngân hàng có 3 hệ thống: (a) Core Banking chạy **Oracle RAC 4 node** ở DC + **2 node Standby** ở DR; (b) Internet Banking chạy **MSSQL AlwaysOn 2 node** ở DC + **1 node** ở DR; (c) 10 DB PostgreSQL đơn lẻ. Hỏi tổng số **Database Agent** cần cấp phép là bao nhiêu?
3. **[Trung cấp — Ràng buộc Agent vs TPS]:** Một Ngân hàng nhỏ chỉ có tổng tải đỉnh thiết kế là **`9,000 TPS`** (dùng **DAM thuần**, không DSF Hub), nhưng lại có tới **`45` máy chủ DB nhỏ lẻ** cần cài Agent và **`120` DB** cần quét VA. Nếu bạn chỉ nhìn TPS và chọn `X2530` (2 con `1+1`), bạn sẽ gặp **2 vấn đề gì** về giới hạn phần cứng? Nên đổi sang cấu hình nào?
4. **[Nâng cao — Chọn Support Plan & RMA]:** Ngân hàng muốn cắt giảm ngân sách bằng cách mua gói **Standard Support** cho cụm `X6530` Production và hỏi rằng: *"Nếu không được Standard thì lấy Enhanced có được hãng ship máy thay thế trong 1 ngày làm việc khi chết mainboard không?"* Hãy trả lời chính xác theo **Imperva Customer Support Guide 2024**.
5. **[Nâng cao — Khảo sát Tủ Rack & Card mạng]:** Phòng DC của khách hàng báo chỉ còn trống 1 tủ mạng sâu `800 mm` với Switch toàn cổng quang `10GbE LC Multimode`. Hãy chỉ ra **2 hạng mục bắt buộc phải xử lý/bổ sung** trước khi chốt BOM `2 × M180` + `3 × X4530`!

### B. Bài tập Mini Thực hành (Tính Sizing & BOM Trọn gói)
Một công ty tài chính triển khai **Imperva DAM + DSF Hub** với dữ liệu khảo sát (đã tính tăng trưởng 3 năm):
- Tổng tải thiết kế Peak: **`48,000 TPS`** (On-Premises, bật TLS 1.3).
- Tổng số máy chủ cài Agent: **`65` DB Servers** (`180` DB Instances cần VA Scan).
- Yêu cầu: **MX HA Active–Standby**, **Gateway Cluster `N+1`** (ngưỡng an toàn `80%` TPS mỗi node), lưu trữ **NAS 2 năm** (biết trung bình ghi `3,000 events/giây`, `150 Bytes/event` sau nén).

👉 Hãy tính nhanh và chốt:
1. Nên chọn model Gateway nào (`X4530` hay `X6530`), số lượng bao nhiêu con (gồm cả `N+1`)?
2. Số lượng `M180`, tổng số `U` tủ Rack, tổng công suất điện (W) và tổng nhiệt lượng (BTU) cho toàn bộ Appliance vật lý?
3. Dung lượng NAS tối thiểu cần cấp phát cho 2 năm lưu trữ (kèm 20% dự phòng)?

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 7 (Cài đặt & Cấu hình Lõi)

- [ ] Thuộc và vận dụng được 15 hạng mục bắt buộc trong **Bảng khảo sát Hạ tầng (Site Survey)**.
- [ ] Nhớ chính xác thông số TPS (DAM chuẩn vs DSF Hub), Agent, VA, và thông số vật lý (2U, 128GB, 2×4TB RAID 1, 210W, 570 BTU, 24.5kg, sâu 81cm) của `X2530`, `X4530`, `X6530`, `M180`.
- [ ] Áp dụng thành thạo công thức **"3 Chặn" (`MAX` của TPS 80%, Agent, VA) + HA `N+1`** để tránh Under-sizing.
- [ ] Tự tính được dung lượng lưu trữ Audit Log (TB) cho 1–5 năm và tổng Rack/Power/BTU của tủ thiết bị.
- [ ] Phân biệt rành mạch điều kiện hưởng quyền & cơ chế RMA của 3 gói **Standard / Enhanced / Premium** theo Support Guide 2024.
- [ ] Tự lập được bảng **BOM** hoàn chỉnh và **Firewall Port Matrix** cho kiến trúc có MX HA, GW Cluster, DRA và DSF Hub.
