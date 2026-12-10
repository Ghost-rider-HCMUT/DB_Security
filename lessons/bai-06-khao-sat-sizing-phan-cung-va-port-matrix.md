# BÀI 6 (A–Z DEEP DIVE): Khảo sát Hạ tầng (Site Survey), Sizing Phần cứng/VM & Lập BOM / Port Matrix

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 2: Chuyên sâu Lõi Imperva DAM / DSF
- **Mức độ:** Từ số 0 → Chuyên sâu Tư vấn Thiết kế & Triển khai Ngân hàng (Imperva Hardware DSF Appliances 2024)
- **Tài liệu liên quan trong máy:** [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md) | [bai-02-networking-a-to-z.md](file:///d:/Engify/docs/security_db/lessons/bai-02-networking-a-to-z.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SI</strong> <em>(System Integrator)</em>: Đơn vị tích hợp hệ thống tư vấn, thiết kế và triển khai dự án cho khách hàng.</li>
    <li><strong>HLD / LLD</strong> <em>(High-Level / Low-Level Design)</em>: Tài liệu thiết kế tổng thể và thiết kế chi tiết triển khai từng cấu hình.</li>
    <li><strong>BOM / RFP</strong> <em>(Bill of Materials / Request for Proposal)</em>: Bảng kê mã thiết bị/License/Support phục vụ chào thầu theo hồ sơ mời thầu.</li>
    <li><strong>UAT</strong> <em>(User Acceptance Testing)</em>: Giai đoạn kiểm thử nghiệm thu vận hành cùng khách hàng.</li>
    <li><strong>TPS / VA</strong> <em>(Transactions Per Second / Vulnerability Assessment)</em>: Công suất xử lý câu lệnh SQL/giây và giới hạn số DB quét lỗ hổng.</li>
    <li><strong>GbE / Fiber SR</strong> <em>(Gigabit Ethernet / Short Range Fiber)</em>: Chuẩn tốc độ cổng mạng (1G/10G) và cổng quang đa mốt cự ly ngắn trong DC.</li>
    <li><strong>2U / RAID 1 / PSU / BTU</strong>: Kích cỡ khung máy 2U, đĩa gương dự phòng, bộ nguồn và đơn vị nhiệt lượng tỏa ra.</li>
    <li><strong>HSM / FC HBA</strong> <em>(Hardware Security Module / Fibre Channel Host Bus Adapter)</em>: Mô-đun bảo mật khóa phần cứng và card quang nối thẳng SAN.</li>
    <li><strong>NAS / SAN / VM</strong> <em>(Network/Storage Area Network / Virtual Machine)</em>: Hạ tầng lưu trữ mạng/quang và máy chủ ảo hóa.</li>
  </ul>
</div>

Trong thế giới dự án tích hợp hệ thống (SI), có một câu nói xương máu: **"Sizing sai một dòng, đền hợp đồng cả năm!"**
- Nếu bạn **Sizing thiếu (Under-sizing):** Lúc triển khai thực tế, Gateway chạy chạm `95% CPU`, bắt đầu drop gói Audit, không ký được biên bản nghiệm thu **UAT** — công ty phải bỏ tiền túi mua bù thêm phần cứng.
- Nếu bạn **Khảo sát thiếu loại cổng mạng / nguồn điện / Support Plan:** Hàng nhập từ nước ngoài về tới Data Center Ngân hàng mới phát hiện Switch khách hàng toàn cổng quang **10GbE Fiber SR** còn Gateway bạn đặt lại là **8×1GbE Đồng (Copper)** mặc định; hoặc khi thiết bị lỗi phần cứng ở gói **Enhanced** phải gửi máy hỏng sang hãng chờ 10 ngày mới nhận máy thay thế thay vì **1 ngày làm việc (Advanced Hardware Replacement)** của gói **Premium**!
- Nếu bạn **Quên tính dung lượng lưu trữ Audit 1–5 năm** hoặc viết thiếu 1 dòng **Port Matrix cho MX HA / DRA / DSF**: dự án tắc 2–4 tuần chỉ để xin mua bổ sung dung lượng NAS và mở lại Firewall.

**Học xong Bài 6, bạn sẽ tự tin làm trọn gói công việc của một Kỹ sư Thiết kế & Triển khai (Pre-sales / Implementation Engineer):**
1. Làm chủ **Bảng câu hỏi Khảo sát Hạ tầng 15 hạng mục bắt buộc** gửi cho khách hàng Ngân hàng trước khi thiết kế.
2. Nắm thuộc lòng từng thông số kỹ thuật, giới hạn TPS / Agent / VA và thông số vật lý (2U, RAM, RAID 1, PSU, Watt, BTU, kg) của dòng **Imperva Hardware DSF Appliances 2024** (`X2530`, `X4530`, `X6530`, `M180`).
3. Tự tay giải trọn vẹn **Bài toán Sizing thực tế từ A–Z**: tính số lượng Gateway Cluster `N+1` (theo cả 3 giới hạn TPS, Agent và VA), tính dung lượng NAS lưu trữ Audit Log `1–5 năm`, chọn card mạng (`1GbE Copper` vs `10GbE Fiber SR` vs `Bypass NIC`), tùy chọn `HSM / FC HBA`, và chọn gói Support (**Enhanced vs Premium**) chuẩn theo **Support Guide 2024**.
4. Lập hoàn chỉnh **Bảng BOM (Bill of Materials)** + **Bảng hạ tầng DC (Rack/Điện/Nhiệt)** + **Firewall Port Matrix đầy đủ** cho kiến trúc có **MX HA + GW Cluster + DRA + DSF Hub**.

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DDR4 / RAID 1</strong> <em>(Double Data Rate 4 / Disk Mirroring)</em>: Chuẩn RAM <code>128GB</code> và cặp ổ đĩa chạy gương <code>2×4TB</code> chống mất dữ liệu.</li>
    <li><strong>PSU / BTU / 2U</strong> <em>(Power Supply Unit / British Thermal Unit / 2 Rack Units)</em>: Bộ nguồn đôi dự phòng, nhiệt lượng tỏa ra và chiều cao 2U trên tủ Rack.</li>
    <li><strong>GbE / Fiber SR / SFP+ / LC</strong>: Cổng mạng đồng/quang 1G–10G, module quang thu phát <code>SFP+</code> và đầu nối quang <code>LC</code>.</li>
    <li><strong>IPMI / OOB</strong> <em>(Intelligent Platform Management Interface / Out-of-Band)</em>: Cổng quản trị phần cứng độc lập (bật/tắt nguồn, console từ xa).</li>
    <li><strong>HSM / FC HBA</strong> <em>(Hardware Security Module / Fibre Channel HBA)</em>: Tùy chọn bảo mật khóa phần cứng và card quang nối thẳng SAN.</li>
  </ul>
</div>

- Cả 4 model (`X2530`, `X4530`, `X6530`, `M180`) đều dùng **chung 1 nền tảng chassis 2U siêu bền** (hot-swap PSU đôi + RAID 1 ổ cứng đôi) — cực kỳ thuận lợi cho đội Data Center khi đi dây nguồn, gắn rail tủ Rack và dự phòng không gian.
- **Kích thước chiều sâu `81 cm`:** Khi khảo sát tủ Rack Ngân hàng, luôn kiểm tra độ sâu tủ (phải dùng tủ sâu `1000 mm` hoặc `1200 mm`, không thể lắp vừa tủ mạng sâu `600 mm` hoặc `800 mm` vì còn dư chỗ cắm dây nguồn + dây quang phía sau!).

<div style="clear:both;"></div>

---

### 2.3. Công thức Sizing Thực tế & Bài toán Ví dụ Chi tiết tại Ngân hàng

#### Quy tắc "3 Chặn" khi Sizing Gateway (`MAX` của 3 giới hạn)
Đừng bao giờ chỉ chia theo TPS rồi quên mất giới hạn **số lượng Agent** hoặc **số lượng VA Scan**! Với một model Gateway chọn trước, số node tối thiểu $N_{\text{min}}$ (chưa tính HA) phải thỏa mãn đồng thời cả 3 điều kiện:

$$N_{\text{min}} = \max\left(\left\lceil \frac{\text{TPS}_{\text{design}}}{\text{TPS}_{\text{model}} \times 0.80} \right\rceil,\ \left\lceil \frac{\text{Agents}_{\text{design}}}{\text{Agents}_{\text{model}}} \right\rceil,\ \left\lceil \frac{\text{VA}_{\text{design}}}{\text{VA}_{\text{model}}} \right\rceil\right)$$

- **Tại sao nhân `0.80` (80% ngưỡng an toàn)?** Luôn giữ `20% headroom` cho các đợt giao dịch đột biến bất ngờ (flash sale, tất toán cuối năm) mà không làm Gateway chạm 100% CPU.
- **Cộng dự phòng HA `N+1`:** Tổng số Gateway cần mua là $N_{\text{total}} = N_{\text{min}} + 1$. Khi 1 node chết hoặc bảo trì nâng cấp, $N_{\text{min}}$ node còn lại vẫn gánh trọn 100% $\text{TPS}_{\text{design}}$ mà không quá tải!

#### Bài toán Thực chiến (Ngân hàng TMCP cỡ vừa — Dự án 3 năm)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>AWR</strong> <em>(Automatic Workload Repository)</em>: Báo cáo thống kê hiệu năng gốc của Oracle DB dùng đo Peak TPS.</li>
    <li><strong>DMV</strong> <em>(Dynamic Management Views)</em>: Các view hệ thống trên MS SQL Server đo lưu lượng <code>Batch Requests/sec</code>.</li>
    <li><strong>RAC</strong> <em>(Real Application Clusters)</em>: Cụm DB Active–Active nhiều node của Oracle (mỗi node OS phải tính 1 Agent).</li>
    <li><strong>LLD</strong> <em>(Low-Level Design)</em>: Tài liệu thiết kế kỹ thuật chi tiết chốt toàn bộ phép tính Sizing &amp; cấu hình.</li>
    <li><strong>NAS / SAN</strong> <em>(Network Attached Storage / Storage Area Network)</em>: Hạ tầng lưu trữ mở rộng cho Audit Log 1–5 năm.</li>
    <li><strong>PDU</strong> <em>(Power Distribution Unit)</em>: Thanh phân phối điện nguồn A/B độc lập bên trong tủ Rack Data Center.</li>
  </ul>
</div>

**Đầu bài khảo sát thu được:**
- **Phạm vi On-Premises:** `42` máy chủ DB vật lý/VM (tổng cộng `110` DB Instances gồm Oracle RAC, MSSQL AlwaysOn, PostgreSQL), bật **TLS 1.3** và yêu cầu bắt Local DBA → chọn **Agent Global Mode**.
- **Tải đo hiện tại (Peak):** `32,000 TPS` (tính từ AWR Oracle + DMV MSSQL).
- **Dự phóng tăng trưởng 3 năm:** `+30%` tải giao dịch và `+20%` số máy chủ DB.
- **Yêu cầu lưu trữ Audit:** Lưu Online `3 tháng`, tổng thời gian lưu trữ Archive `3 năm` (`1,095 ngày`). Tỷ lệ log trung bình sau khi lọc các lệnh nhiễu và nén chuẩn Imperva: giả sử trung bình ngày (Average TPS = `30%` Peak) và mỗi bản ghi Audit sau nén chiếm ~`150 Bytes` *(tùy chính sách Audit ghi full bind variables hay chỉ câu lệnh, thực tế dao động 100–300 Bytes/event sau nén)*.
- **Yêu cầu hạ tầng:** MX HA Active–Standby, Gateway Cluster `N+1`, Switch Core dùng cáp quang **10GbE Fiber SR**, yêu cầu hỗ trợ 24×7 và đổi phần cứng trong **1 ngày làm việc**.

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SLA</strong> <em>(Service Level Agreement)</em>: Cam kết thời gian phản hồi kỹ thuật (L1 <code>&lt; 1h</code>, L2 <code>2h</code>...) và đổi phần cứng.</li>
    <li><strong>RMA</strong> <em>(Return Merchandise Authorization)</em>: Quy trình bảo hành đổi trả phần cứng lỗi (Standard 10 ngày vs Advanced 1 ngày LV).</li>
    <li><strong>FRU / non-FRU</strong> <em>(Field / Non-Field Replaceable Unit)</em>: Linh kiện thay nóng tại chỗ (HDD, PSU, quạt) vs linh kiện phải đổi nguyên máy (Mainboard).</li>
    <li><strong>EOS / EOL</strong> <em>(End of Support / End of Life)</em>: Mốc hãng ngừng hỗ trợ kỹ thuật hoặc kết thúc vòng đời sản phẩm/OS.</li>
  </ul>
</div>

> **Cảnh báo tài chính quan trọng (Support Guide 2024 — Mục 02):** Nếu khách hàng để hết hạn gói Support rồi mới mua lại (*reinstate*), sẽ bị truy thu toàn bộ phí giai đoạn gián đoạn + phí kỳ mới + **phạt `20%` phí khôi phục (*reinstatement fee*)**! Ngoài ra, khi nhận máy RMA thay thế, bắt buộc phải gửi trả thiết bị lỗi trong vòng **10 ngày lịch** (chi phí vận chuyển 2 chiều do Imperva trả), nếu không sẽ bị xuất hóa đơn mua đứt thiết bị đó.

<div style="clear:both;"></div>

---

### 2.5. Bản chất Toán học & Vật lý Đằng sau Các Con số Sizing (First Principles)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>M/M/1</strong>: Mô hình toán học cơ bản trong Lý thuyết Hàng đợi (đến ngẫu nhiên Markov / phục vụ Markov / 1 máy chủ).</li>
    <li><strong>CRAC / UPS</strong> <em>(Computer Room Air Conditioner / Uninterruptible Power Supply)</em>: Điều hòa chính xác phòng Server và bộ lưu điện dự phòng.</li>
    <li><strong>MMF / SMF</strong> <em>(Multimode Fiber / Single-mode Fiber)</em>: Cáp quang đa mốt cự ly ngắn (<code>OM3/OM4</code>) và đơn mốt cự ly xa (<code>OS2</code>).</li>
    <li><strong>SFP+ / LC</strong> <em>(Enhanced Small Form-factor Pluggable / Lucent Connector)</em>: Module thu phát quang 10GbE và đầu cắm quang đôi nhỏ gọn.</li>
    <li><strong>SR / LR</strong> <em>(Short Range / Long Range)</em>: Chuẩn quang cự ly ngắn (<code>850nm</code>, 300–400m) và cự ly xa (<code>1310nm</code>, 10km).</li>
    <li><strong>EMI</strong> <em>(Electromagnetic Interference)</em>: Nhiễu điện từ ảnh hưởng tới cáp đồng RJ45 nhưng cáp quang miễn nhiễm 100%.</li>
  </ul>
</div>

Tại sao công thức Sizing ở Mục 2.3 bắt buộc phải nhân với hệ số an toàn **`0.70–0.80`** thay vì khai thác `100%`? Tại sao `2 × 4TB RAID 1` lại chỉ dùng được `4TB` và không thay thế được Backup? Tại sao máy ăn `210W` mà lắp tận `2 × 550W PSU`? Hiểu tận gốc bản chất **Toán học & Vật lý** dưới đây sẽ giúp bạn bảo vệ bản thiết kế LLD sắc bén trước mọi câu hỏi hóc búa của hội đồng thẩm định Ngân hàng!

#### A. Lý thuyết Hàng đợi (Queueing Theory — Công thức `M/M/1`) & Tại sao Ngưỡng Vàng Luôn là `70%–80%`?

Hãy tưởng tượng Gateway `X6530` như một **trạm thu phí tự động** có năng lực xử lý tối đa $\mu = 25,000$ câu SQL/giây, còn lưu lượng SQL từ các ứng dụng Ngân hàng đổ đến **ngẫu nhiên theo từng đợt sóng (bursty traffic)** với tốc độ trung bình $\lambda$ câu/giây. Gọi mức độ tải (Utilization) là:
$$\rho = \frac{\lambda}{\mu} \quad (0 \le \rho < 1)$$

Người mới thường lầm tưởng sai lầm theo kiểu *tuyến tính*: *"Chạy 95% tải thì chỉ chậm hơn 50% tải có gần gấp đôi thôi chứ mấy!"*. **Sai hoàn toàn về mặt toán học!** Theo **Lý thuyết Hàng đợi `M/M/1`**, khi các yêu cầu đến ngẫu nhiên, thời gian xếp hàng chờ trung bình ($W_q$) và độ dài hàng đợi trong bộ đệm RAM ($L_q$) tỷ lệ thuận với hệ số phi tuyến $\frac{\rho}{1 - \rho}$:

$$W_q = \frac{1}{\mu} \cdot \frac{\rho}{1 - \rho} \qquad \text{và} \qquad L_q = \frac{\rho^2}{1 - \rho}$$

Hãy tự thay từng mức tải $\rho$ vào công thức $\frac{\rho}{1 - \rho}$ để chứng kiến **cú dựng đứng "vách đá" sau mốc 80%**:

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:14%;">Mức tải (ρ)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:18%;">Tải trên <code>X6530</code> (25K)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:20%;">Hệ số trễ ρ / (1 − ρ)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:48%;">Trạng thái vận hành thực tế trong lõi Gateway</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>50%</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">12,500 TPS</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">1.0×</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cực kỳ thong thả; bộ đệm gần như trống; hấp thụ dễ dàng mọi xung giao dịch đột biến.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>70%</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">17,500 TPS</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">2.33×</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Ngưỡng bảo thủ chuẩn Core Banking:</strong> tối ưu hiệu suất, dư 30% headroom cho ngày lương/cuối tháng.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>80%</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">20,000 TPS</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">4.0×</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>"Khuỷu tay đường cong" (Knee of the Curve):</strong> ranh giới thiết kế tối đa cho phép trước khi độ trễ tăng mất kiểm soát.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>90%</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">22,500 TPS</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">9.0×</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Vùng cảnh báo đỏ: chỉ cần 1 đợt Micro-burst kéo dài 3 giây là hàng đợi phình to, CPU báo động.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>95%</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">23,750 TPS</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 8px; border-radius:4px; font-weight:700;">19.0×</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Độ trễ vọt gấp <strong>19 lần</strong>! Hàng đợi bộ nhớ đầy liên tục, Alert gửi chậm hàng chục giây.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>100%</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">≥ 25,000 TPS</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#7f1d1d; color:#fecaca; padding:2px 8px; border-radius:4px; font-weight:700;">∞ (Vỡ trận)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tràn bộ đệm (Buffer Overflow) → Drop Audit Packets!</strong> Mất bằng chứng kiểm toán (vi phạm PCI-DSS/NHNN); nếu chạy Inline sẽ gây chậm/đứt giao dịch DB!</td>
    </tr>
  </tbody>
</table>

#### B. Bản chất Phần cứng Data Center: RAID 1, Điện–Nhiệt (`210W` / `550W PSU` / `570 BTU`) & Cáp quang `10GbE SR`

1. **RAID 1 (Disk Mirroring — `2 × 4TB` trên `M180 / X-Series`):**
   - **Cơ chế vật lý:** Mỗi khi hệ điều hành ghi 1 block dữ liệu xuống đĩa, bộ điều khiển RAID ghi **đồng thời 2 bản sao y hệt nhau (100% Mirror)** lên cả Ổ 0 và Ổ 1. Vì vậy, tổng dung lượng khả dụng (*Usable Capacity*) **chỉ là `4TB`**, tuyệt đối **không phải `8TB`**!
   - **Lợi ích chịu lỗi:** Nếu 1 ổ đĩa bị hỏng cơ học (bad sector / chết motor), hệ thống vẫn vận hành bình thường 100% trên ổ còn lại; kỹ sư chỉ cần rút nóng (*hot-swap*) ổ hỏng ra và cắm ổ mới cùng dung lượng vào, RAID Controller tự động sao chép lại dữ liệu (*Rebuild*) trong nền.
   - **Cảnh báo bản chất — RAID 1 KHÔNG PHẢI LÀ BACKUP:** Nếu bạn vô tình xóa nhầm 1 Policy quan trọng, bị lỗi hỏng cơ sở dữ liệu cấu hình MX, hoặc bị mã độc mã hóa file, RAID 1 sẽ **lập tức nhân bản hành động xóa/hỏng đó sang CẢ 2 Ổ CỨNG trong cùng 1 mili-giây**! RAID 1 chỉ chống *chết phần cứng vật lý (Availability)*, còn để cứu dữ liệu khỏi lỗi con người/phần mềm bắt buộc phải có **Backup định kỳ ra NAS/SFTP độc lập**.

2. **Điện năng & Nhiệt học (`210W Full Load` vs `2 × 550W PSU` vs `570 BTU`):**
   - **Tại sao máy ăn tối đa `210W` mà lắp tới 2 bộ nguồn `550W PSU`?**
     - *Dự phòng nguồn đôi (`1+1 Redundant Power`):* Hai bộ nguồn được cắm vào **2 thanh PDU độc lập** (PDU A lấy điện từ đường lưới + UPS nhánh A; PDU B lấy điện từ nhánh B độc lập). Bình thường 2 PSU chia tải nhau (mỗi con gánh ~`105W`, nằm gọn trong dải hiệu suất chuyển đổi điện tốt nhất). Nếu mất điện toàn nhánh A hoặc hỏng 1 PSU, **PSU `550W` còn lại lập tức gánh trọn `210W`** mà máy không sập!
     - *Chịu dòng khởi động đỉnh (Inrush Current) & tải mở rộng:* Lúc vừa bật nguồn, động cơ 2 ổ HDD, toàn bộ quạt làm mát tốc độ cao và tụ nguồn kéo dòng khởi động tức thời cao gấp 2–3 lần lúc chạy ổn định; đồng thời dư công suất cho các tùy chọn mở rộng như **HSM**, **FC HBA** và card quang **10GbE**.
   - **Bản chất quy đổi Điện năng sang Nhiệt năng (`BTU/h`):** Theo định luật bảo toàn năng lượng, gần như **100% công suất điện (`Watt`)** đi vào máy chủ (CPU, RAM, chipset, ổ đĩa) cuối cùng đều **biến thành nhiệt lượng** thải ra không gian tủ Rack! Công thức quy đổi vật lý chuẩn:
     $$1\text{ Watt} \approx 3.412\text{ BTU/h}$$
     *(BTU — British Thermal Unit: nhiệt lượng cần để tăng 1 pound nước lên 1°F).* Với công suất tỏa nhiệt điển hình của dòng Appliance 2024 (~`167W` thực tế → **`570 BTU/h`** trên Datasheet; và ở mức tải đỉnh `210W` → `210 × 3.412 ≈ 716 BTU/h`). Kỹ sư hạ tầng Data Center cộng tổng `BTU/h` toàn phòng rồi chia cho `12,000 BTU/h` (`= 1 Ton` làm lạnh) để tính công suất hệ thống điều hòa chính xác **CRAC**, đảm bảo nhiệt độ khí vào mặt trước máy luôn nằm trong vùng an toàn `5°–40°C` (khuyến nghị `18°–27°C`).

3. **Bản chất Vật lý Cáp quang `10GbE Fiber SR` vs `10GbE Fiber LR` vs `Copper RJ45`:**

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:18%;">Thông số vật lý</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">10GbE Fiber SR (Short Range) ★</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:27%;">10GbE Fiber LR (Long Range)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:27%;">1GbE / 10GbE Copper (RJ45)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tín hiệu &amp; Bước sóng</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Xung ánh sáng Laser VCSEL bước sóng <strong><code>850 nm</code></strong>.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Xung ánh sáng Laser bước sóng <strong><code>1310 nm</code></strong>.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Xung điện áp truyền trên 4 cặp dây đồng xoắn đôi.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Loại cáp &amp; Màu vỏ</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Quang đa mốt <strong>Multimode <code>OM3 / OM4</code></strong> (lõi <code>50 µm</code>, vỏ thường màu <strong>xanh ngọc Aqua / tím</strong>).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Quang đơn mốt <strong>Single-mode <code>OS2</code></strong> (lõi siêu mảnh <code>9 µm</code>, vỏ màu <strong>vàng</strong>).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cáp mạng đồng <strong>Cat6 / Cat6A</strong> (dễ bấm dây, phổ biến cho cổng Management/IPMI).</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Module &amp; Đầu cắm</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Module thu phát <strong><code>SFP+ 10GBASE-SR</code></strong> + đầu cắm quang đôi <strong><code>LC Duplex</code></strong> (1 sợi Tx phát, 1 sợi Rx thu).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Module <strong><code>SFP+ 10GBASE-LR</code></strong> + đầu cắm <strong><code>LC Duplex</code></strong> (chi phí đắt hơn SR).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cắm thẳng đầu <strong><code>RJ45</code></strong> (không cần module quang rời).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Cự ly tối đa &amp; Ứng dụng DC</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">~300m (OM3) / 400m (OM4)</span> — chuẩn vàng nối Gateway tới Core Switch 10G trong cùng Data Center; miễn nhiễm EMI.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Lên tới <strong><code>10 km</code></strong> — dùng nối giữa các tòa nhà / phòng máy cách xa nhau.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tối đa <strong><code>100m</code></strong> — lý tưởng cho <code>1GbE Mgmt/IPMI</code>; ở tốc độ 10G tốn điện, tỏa nhiệt cao và dễ nhiễu EMI hơn quang.</td>
    </tr>
  </tbody>
</table>

> **Bẫy cắm dây thực địa cần tránh:** Tuyệt đối **không bao giờ cắm chéo** dây quang Single-mode màu vàng (`9 µm`) vào module `10GbE SR` (`50 µm`), hoặc cắm sai chiều `Tx–Rx` (nếu cắm vào Switch không sáng đèn Link LED, hãy kiểm tra bằng cách đảo chéo 2 sợi `Tx/Rx` trên đầu nối LC và xác nhận hai đầu Switch – Gateway cùng chuẩn `SR`!).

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>AWR</strong> <em>(Automatic Workload Repository)</em>: Báo cáo tải Oracle — luôn nhìn <code>Executions Per Sec</code> thay vì <code>User Transactions</code>.</li>
    <li><strong>EOD / EOM</strong> <em>(End of Day / End of Month)</em>: Khung giờ chốt sổ cuối ngày / cuối tháng khi lưu lượng CSDL đạt đỉnh cao nhất (Peak).</li>
    <li><strong>TPS / QPS</strong> <em>(Transactions / Queries Per Second)</em>: Số giao dịch hoặc câu lệnh SQL thực thi mỗi giây.</li>
    <li><strong>TLS / SSL</strong> <em>(Transport Layer / Secure Sockets Layer)</em>: Chuẩn mã hóa mạng cổng DB cần kiểm tra bằng <code>tcpdump</code>.</li>
  </ul>
</div>

- Nhiều DBA đưa cho bạn chỉ số **`User Transaction Per Sec`** (ví dụ `800 TPS`) — **CẨN THẬN BẪY!** Một giao dịch nghiệp vụ (*User Transaction* có 1 lệnh `COMMIT`) có thể chứa tới **10–25 câu lệnh SQL (`SELECT/INSERT/UPDATE`)**!
- Imperva Gateway phải phân tích **từng câu lệnh SQL** → khi Sizing Imperva, con số cần nhìn là **`Executions Per Sec` / `User Calls Per Sec`** (chứ không chỉ `User Transaction Per Sec`)!

<div style="clear:both;"></div>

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DC / DR</strong> <em>(Data Center / Disaster Recovery)</em>: Trung tâm dữ liệu chính và trung tâm dự phòng thảm họa (phải tính Agent đủ cả 2 site).</li>
    <li><strong>WAN</strong> <em>(Wide Area Network)</em>: Đường truyền liên kết giữa DC và DR — không đẩy raw SQL từ Agent xuyên WAN.</li>
    <li><strong>LC / SFP+</strong> <em>(Lucent Connector / Small Form-factor Pluggable Plus)</em>: Chuẩn đầu nối cáp quang đa mốt và module quang tốc độ <code>10GbE</code>.</li>
    <li><strong>IPMI / OOB</strong> <em>(Intelligent Platform Management Interface / Out-of-Band)</em>: Cổng quản trị phần cứng độc lập (đều là cổng đồng RJ45).</li>
    <li><strong>BOM</strong> <em>(Bill of Materials)</em>: Bảng kê phần cứng, card mạng, License và gói Support chốt cho hợp đồng.</li>
    <li><strong>RMA</strong> <em>(Return Merchandise Authorization)</em>: Cơ chế đổi trả phần cứng lỗi theo gói Support (Enhanced vs Premium).</li>
  </ul>
</div>

1. **[Cơ bản — Đọc đúng thông số AWR]:** Khi khảo sát Oracle DB, DBA gửi cho bạn 2 con số từ báo cáo AWR: `User Transactions Per Sec = 1,200` và `Executions Per Sec = 16,500`. Bạn sẽ chọn con số nào để làm đầu vào Sizing Gateway? Tại sao?
2. **[Cơ bản — Tính số lượng Agent trên Cluster]:** Ngân hàng có 3 hệ thống: (a) Core Banking chạy **Oracle RAC 4 node** ở DC + **2 node Standby** ở DR; (b) Internet Banking chạy **MSSQL AlwaysOn 2 node** ở DC + **1 node** ở DR; (c) 10 DB PostgreSQL đơn lẻ. Hỏi tổng số **Database Agent** cần cấp phép là bao nhiêu?
3. **[Trung cấp — Ràng buộc Agent vs TPS]:** Một Ngân hàng nhỏ chỉ có tổng tải đỉnh thiết kế là **`9,000 TPS`** (dùng **DAM thuần**, không DSF Hub), nhưng lại có tới **`45` máy chủ DB nhỏ lẻ** cần cài Agent và **`120` DB** cần quét VA. Nếu bạn chỉ nhìn TPS và chọn `X2530` (2 con `1+1`), bạn sẽ gặp **2 vấn đề gì** về giới hạn phần cứng? Nên đổi sang cấu hình nào?
4. **[Nâng cao — Chọn Support Plan & RMA]:** Ngân hàng muốn cắt giảm ngân sách bằng cách mua gói **Standard Support** cho cụm `X6530` Production và hỏi rằng: *"Nếu không được Standard thì lấy Enhanced có được hãng ship máy thay thế trong 1 ngày làm việc khi chết mainboard không?"* Hãy trả lời chính xác theo **Imperva Customer Support Guide 2024**.
5. **[Nâng cao — Khảo sát Tủ Rack & Card mạng]:** Phòng DC của khách hàng báo chỉ còn trống 1 tủ mạng sâu `800 mm` với Switch toàn cổng quang `10GbE LC Multimode`. Hãy chỉ ra **2 hạng mục bắt buộc phải xử lý/bổ sung** trước khi chốt BOM `2 × M180` + `3 × X4530`!

<div style="clear:both;"></div>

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

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

> **Hướng dẫn tự học:** Hãy tự bấm máy tính giải trọn vẹn 5 câu hỏi và bài tập Sizing ở Mục 7 trước khi mở các mục đáp án dưới đây. Mọi con số đều đối chiếu chuẩn xác 100% theo **Imperva Hardware DSF Appliances Datasheet 2024** và **Imperva Customer Support Guide 2024**.

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — Đọc đúng thông số AWR khi Sizing Gateway)</strong></summary>

### Đáp án chốt
- Chọn **`Executions Per Sec = 16,500`** làm đầu vào Sizing Gateway (tuyệt đối **KHÔNG** chọn `User Transactions Per Sec = 1,200`).

### Giải thích bản chất kỹ thuật
1. **Khác biệt bản chất giữa 2 chỉ số Oracle AWR:**
   - **`User Transactions Per Sec (1,200)`:** Chỉ đếm số lượng giao dịch nghiệp vụ logic kết thúc bằng lệnh `COMMIT` hoặc `ROLLBACK`. Tuy nhiên, **1 giao dịch chuyển khoản** thường bao gồm từ **10 đến 25 câu lệnh SQL riêng lẻ** (`SELECT` số dư, `SELECT` hạn mức, `UPDATE` tài khoản nguồn, `UPDATE` tài khoản đích, `INSERT` sổ cái, `COMMIT`).
   - **`Executions Per Sec (16,500)`** *(đối chiếu cùng `User Calls Per Sec`)*: Phản ánh số lượng **câu lệnh SQL thực tế** mà DBMS thực thi mỗi giây.
2. **Tại sao Imperva phải tính theo `Executions Per Sec`?** Vì Imperva Gateway chạy bộ phân tích tầng 7 (`TNS Parser`) và áp Audit/Security Policy trên **từng câu lệnh SQL riêng lẻ**, không phải chỉ trên lệnh `COMMIT`.
3. **Hậu quả nếu chọn nhầm:** Tỷ lệ chênh lệch ở đây lên tới $16,500 / 1,200 = \mathbf{13.75\times}$! Nếu lấy `1,200` để Sizing, bạn sẽ mua nhầm dòng nhỏ nhất `X2530` (`6,900 TPS` DAM thuần) và hệ thống sẽ quá tải 100% CPU, rớt gói Audit ngay phút đầu tiên chạy thật!
4. **Checklist bước tiếp theo của Senior:** Xác nhận con số `16,500` là **Peak (đỉnh cao điểm / EOD cuối tháng)** chứ không phải Avg; sau đó mới nhân hệ số tăng trưởng 3 năm (`+25%–30%`) và chia ngưỡng tải an toàn `80%`.

### Bẫy hay nhầm
- **Dịch word-by-word chữ "TPS":** Thấy Datasheet Imperva ghi "TPS" rồi lấy đúng dòng `User Transactions Per Sec` trên báo cáo AWR của Oracle (trong khi trên MSSQL chỉ số đúng cũng phải là `Batch Requests/sec`, không phải `Transactions/sec`).

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — Tính tổng số License Database Agent trên Cluster & DR)</strong></summary>

### Đáp án chốt
- Tổng số **Database Agent** cần cấp phép hiện tại là **`19 Agents`** *(chưa cộng dự phòng tăng trưởng; nếu cộng thêm 20% dự phòng 3 năm là $\lceil 19 \times 1.20 \rceil = \mathbf{23\text{ Agents}}$)*.

### Bước tính toán chi tiết

![Sơ đồ đếm 19 Agent trên Cluster DC/DR và mô phỏng Failover 1 Node X2530 vs X4530](./assets/bai06-ans-cluster-agent-sizing-flow.svg)

Nguyên tắc vàng khi đếm License Imperva Database Agent: **Đếm theo tổng số OS Host / Node cài Agent** (bao gồm **100% các Node Primary, Secondary/Active Cluster lẫn Node Standby tại DR**), tuyệt đối không đếm theo "số hệ thống nghiệp vụ"!

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:34%;">Hệ thống CSDL</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:18%;">Node tại DC</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:18%;">Node tại DR</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:15%;">Tổng Agents</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:15%;">Ghi chú</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>(a) Core Banking — Oracle RAC + Data Guard</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">4</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">2</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cả 4 node RAC + 2 node DR</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>(b) Internet Banking — MSSQL AlwaysOn</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">2</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">1</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cả Primary, Secondary &amp; DR</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>(c) PostgreSQL đơn lẻ</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">10</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">0</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>10</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">1 Agent / OS Server</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TỔNG CỘNG</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>16</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">19 Agents</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>6 + 3 + 10</code></td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Quên tính 3 Node DR (chỉ đếm `16 Agents`):** Khi Ngân hàng diễn tập chuyển đổi DR (DR Drill) hoặc gặp sự cố DC thật, toàn bộ giao dịch chuyển sang DR sẽ **mất trắng giám sát DAM**, bị kiểm toán đánh rớt!
- **Đếm nhầm cụm RAC/AlwaysOn thành 1 Agent:** Oracle RAC chạy Active–Active trên cả 4 Node — cài thiếu 1 Node là mất 25% log; MS SQL AlwaysOn khi Failover sang Secondary chưa cài Agent là mất 100% log!

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — Ràng buộc "3 Chặn" Agent/VA vs TPS trên X2530)</strong></summary>

### Đáp án chốt
- Nếu chọn **`2 × X2530`** (`1+1`, DAM thuần) cho tải thiết kế **`9,000 TPS`**, **`45 Agents`**, **`120 VA`**, cấu hình này **KHÔNG ĐẠT chuẩn HA `1+1`** vì khi 1 node gặp sự cố, 1 con `X2530` còn lại bị **vỡ đồng thời cả 2 nhóm giới hạn cứng**:
  1. **Vỡ trần TPS khi Failover:** 1 con `X2530` (DAM thuần) chỉ có trần tuyệt đối **`6,900 TPS`** (ngưỡng an toàn 80% = **`5,520 TPS`**). Nếu chết 1 máy, con còn lại phải gánh `9,000 TPS` (`130%` trần cứng!) → lập tức treo CPU và rớt gói Audit.
  2. **Vỡ trần số lượng Agent & VA Scan khi Failover:** 1 con `X2530` chỉ đi kèm tối đa **`25 Agents`** (`< 45 Agents` cần cài — thiếu 20 Agents!) và **`100 VA Scans`** (`< 120 DBs` cần quét — thiếu 20 DBs!).
- **Cấu hình nên đổi sang (Tối ưu nhất):** Đổi sang **`2 × X4530`** (chạy Cluster `1+1`).

### Bước tính toán kiểm chứng theo Công thức "3 Chặn" (Datasheet 2024 — DAM Thuần)

![Sơ đồ đếm 19 Agent trên Cluster DC/DR và mô phỏng Failover 1 Node X2530 vs X4530](./assets/bai06-ans-cluster-agent-sizing-flow.svg)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Giới hạn kiểm tra</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:24%;"><code>2 × X2530</code> (1+1)<br/><em>(1 node sống chịu tải)</em></th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:24%;"><code>3 × X2530</code> (2+1)<br/><em>(2 node sống chịu tải)</em></th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:28%;"><code>2 × X4530</code> (1+1) ★<br/><em>(1 node sống chịu tải)</em></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chặn 1: TPS (80% an toàn)</strong><br/><em>Cần <code>9,000 TPS</code></em></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">LỖI</span><br/>5,520 TPS (trần 6,900)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Đạt<br/>11,040 TPS (trần 13,800)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">ĐẠT CHUẨN</span><br/>10,000 TPS (trần 12,500)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chặn 2: Agents đi kèm</strong><br/><em>Cần <code>45 Agents</code></em></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">LỖI</span><br/>Chỉ 25 Agents</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Đạt<br/>50 Agents (2 × 25)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">ĐẠT CHUẨN</span><br/>50 Agents / node</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chặn 3: VA Scans đi kèm</strong><br/><em>Cần <code>120 DBs</code></em></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">LỖI</span><br/>Chỉ 100 VA</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Đạt<br/>200 VA (2 × 100)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">ĐẠT CHUẨN</span><br/>200 VA / node</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tổng đánh giá</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Không dùng được!</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Dùng được nhưng tốn 6U, 3 máy, 630W</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Tối ưu nhất!</strong> (4U, 2 máy, 420W, dư headroom)</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Cộng gộp công suất của cả 2 con `X2530` lại (`2 × 6,900 = 13,800 TPS`, `2 × 25 = 50 Agents`, `2 × 100 = 200 VA`) rồi kết luận "dư sức chạy HA `1+1`":** Đây là lỗi kinh điển nhất khi mới làm Pre-sales! Trong HA `N+1`, toàn bộ tải thiết kế phải nằm gọn trong **$N$ node còn sống** (tức là **1 node** khi mất 1 trong 2 máy), tuyệt đối không được tính tổng trên cả $N+1$ node!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — Chọn Support Plan & Cơ chế RMA theo Support Guide 2024)</strong></summary>

### Đáp án chốt
**Cả 2 phương án khách hàng đề xuất đều KHÔNG đáp ứng được** theo **Imperva Customer Support Guide 2024**:
1. **Gói `Standard Support`:** **KHÔNG ĐỦ ĐIỀU KIỆN** mua cho cụm `X6530` Production (Standard **chỉ áp dụng cho thiết bị Non-Production**, hỗ trợ giờ hành chính `8:00–18:00` ngày làm việc, giới hạn tối đa 4 người liên hệ).
2. **Gói `Enhanced Support`:** Dùng được cho Production (`24×7×365`, không giới hạn người liên hệ), **NHƯNG KHÔNG ĐƯỢC đổi máy thay thế trong 1 ngày làm việc khi chết mainboard!** Vì mainboard là lỗi **non-FRU / toàn bộ thiết bị** — trên gói Enhanced chỉ áp dụng **Standard Hardware Replacement** (khách hàng phải gửi máy hỏng về hãng trước, chờ tới **10 ngày làm việc** mới nhận máy thay thế; chỉ riêng **ổ cứng HDD** mới được Advanced 1 ngày làm việc).
3. **Phương án đúng duy nhất cho Production Ngân hàng:** Chọn gói **`Premium Support`** — cung cấp **Advanced Hardware Replacement** (hãng ship máy mới thay thế trước qua **đường hàng không ưu tiên trong vòng `1 ngày làm việc`** cho toàn bộ máy, non-FRU và các FRU khác).

### Bảng đối chiếu nhanh Support Guide 2024

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Tiêu chí (Support Guide 2024)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:22%;">Standard</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:25%;">Enhanced</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:25%;">Premium ★</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Áp dụng cho Production?</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">KHÔNG (Chỉ Non-Prod)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Có (Prod &amp; Non-Prod)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Có (Prod &amp; Non-Prod)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>RMA chết Mainboard / Whole Unit</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Standard (gửi trước → 10 ngày)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Standard (gửi trước → 10 ngày)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Advanced (ship trước 1 ngày LV)</span></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>RMA ổ cứng HDD</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Advanced (1 ngày LV)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Advanced (1 ngày LV)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Advanced (1 ngày LV)</td>
    </tr>
  </tbody>
</table>

- **2 ràng buộc tài chính cần nhắc khách hàng ngay trong HLD/BOM:**
  1. Khi nhận máy RMA Advanced từ Imperva, khách hàng phải gửi trả thiết bị lỗi trong vòng **`10 ngày lịch`** (Imperva chịu phí ship 2 chiều), nếu quá hạn sẽ bị xuất hóa đơn mua đứt thiết bị!
  2. Tuyệt đối không để gói Support hết hạn gián đoạn — khi xin khôi phục (*reinstate*) sẽ bị truy thu toàn bộ giai đoạn gián đoạn + **phạt `20%` Reinstatement Fee**.

### Bẫy hay nhầm
- **Đọc lướt thấy chữ "Advanced Replacement (1 business day)" ở gói Enhanced rồi cam kết nhầm với khách hàng:** Trên gói Enhanced, đặc quyền 1 ngày làm việc **chỉ dành riêng cho ổ cứng (HDD)**; còn hỏng mainboard, card mạng hay nguyên máy vẫn phải chịu **Standard Replacement (10 ngày làm việc sau khi hãng nhận máy lỗi)**!

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Nâng cao — Khảo sát Tủ Rack 800 mm & Switch quang 10GbE)</strong></summary>

### Đáp án chốt
Trước khi chốt BOM `2 × M180` + `3 × X4530` (tổng `5` máy vật lý = `10U`), bắt buộc phải xử lý **2 hạng mục sống còn** sau:

1. **Hạng mục 1 — Đổi tủ Rack sâu `800 mm` sang tủ Server Rack sâu `≥ 1000 mm` (khuyến nghị `1200 mm`):**
   - Theo Datasheet 2024, cả `M180` và `X4530` đều dùng chung chassis `2U` có **chiều sâu thân máy đã là `81 cm` (`810 mm`)** (`81 × 59.5 × 27.5 cm`).
   - Cộng thêm không gian cắm **dây nguồn đôi `2 × 550W`**, **dây nhảy quang LC Multimode** (bắt buộc giữ bán kính uốn cong tối thiểu, không được gập gãy cáp quang!) và đóng cửa lưới sau tủ → tủ mạng sâu `800 mm` **chắc chắn không lắp vừa**!
   - Yêu cầu tủ thay thế: sâu **`≥ 1000 mm`**, trống ít nhất **`10U`** (`5 × 2U`), chịu tải **`122.5 kg`** (`5 × 24.5 kg`), có 2 thanh PDU độc lập A/B với **`10` ổ cắm nguồn** (`1,050 W` / `2,850 BTU/h`).

2. **Hạng mục 2 — Bổ sung Option Card mạng quang `10GbE Fiber SR` cho `3 × X4530` VÀ phương án đấu nối cổng đồng `1GbE` cho `M180` + Mgmt/IPMI:**
   - **Cho dữ liệu trên `3 × X4530`:** Mặc định Slot 1 xuất xưởng là **`8× GbE Copper (RJ45)`**, không cắm được vào Switch quang `10GbE LC Multimode`! Bắt buộc đặt thêm Option Card **`2× 10GbE Fiber SR`** hoặc **`4× 10GbE Fiber SR`** (đi kèm module quang SFP+ SR LC Multimode) cho cả **`3` máy `X4530`**.
   - **Điểm cộng Senior — Xử lý cổng Management & `M180`:** Toàn bộ `2 × M180` (`2× 100/1000 Copper`) và **3 cổng quản trị trên mỗi máy** (`2× GbE Copper Management Bonding` + `1× GbE Copper IPMI OOB`) của cả 5 thiết bị (= tổng **`15` cổng RJ45**) đều là **cổng đồng `1GbE`**! Nếu Switch khách hàng *100% chỉ có cổng quang* → phải bố trí thêm **1 Switch Management cổng đồng `1GbE` (tối thiểu 16–24 port)** hoặc **module chuyển đổi SFP `1000BASE-T`** (nếu Switch quang hỗ trợ tốc độ 1G) để cắm Management & IPMI!

### Bẫy hay nhầm
- **Chỉ nhớ đặt card quang `10GbE Fiber SR` cho 3 con `X4530` mà quên mất 15 cổng đồng RJ45 Management/IPMI và `2 × M180`:** Đến ngày triển khai Rack & Stack mới phát hiện không có cổng đồng nào để cắm `M180` và cổng quản trị/IPMI, làm đứng dự án ngay tại Data Center!

</details>

<details>
<summary><strong>Xem đáp án Phần B — Bài tập Mini Thực hành (Tính Sizing & BOM Trọn gói — DAM + DSF Hub)</strong></summary>

### Đầu bài tóm tắt
- Kiến trúc: **Imperva DAM + DSF Hub** (đã tính tăng trưởng 3 năm), On-Premises bật **TLS 1.3** → dùng **Agent Global Mode**.
- $\text{TPS}_{\text{design}} = 48,000\text{ TPS}$ | $\text{Agents}_{\text{design}} = 65$ | $\text{VA}_{\text{design}} = 180$.
- Yêu cầu: **MX HA Active–Standby**, **GW Cluster `N+1`** (ngưỡng an toàn `80%` TPS/node), **NAS lưu trữ 2 năm** (`730 ngày`), trung bình ghi `3,000 events/giây`, `150 Bytes/event` sau nén, `+20%` dự phòng.

---

### 1. Chốt Model Gateway & Số lượng (Áp dụng Công thức "3 Chặn" với bảng TPS DSF Hub 2024)

![Kiến trúc Sizing và BOM tối ưu Imperva DAM + DSF Hub cho 48,000 TPS / 65 DBs](./assets/bai06-ans-mini-dsf-sizing-topology.svg)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:26%;">Hạng mục tính toán</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:37%;">Phương án 1: <code>X4530</code> (DSF Hub)<br/><em>(30K TPS • 80% = 24K • 50 Agents • 200 VA)</em></th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:37%;">Phương án 2: <code>X6530</code> (DSF Hub) ★<br/><em>(60K TPS • 80% = 48K • 100 Agents • 400 VA)</em></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chặn 1 — TPS (80%)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">⌈48,000 / 24,000⌉ = <strong>2</strong> node</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">⌈48,000 / 48,000⌉ = <strong>1</strong> node</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chặn 2 — Agents</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">⌈65 / 50⌉ = <strong>2</strong> node</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">⌈65 / 100⌉ = <strong>1</strong> node</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chặn 3 — VA Scans</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">⌈180 / 200⌉ = <strong>1</strong> node</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">⌈180 / 400⌉ = <strong>1</strong> node</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Số node tối thiểu (<em>N<sub>min</sub></em>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">max(2, 2, 1) = <strong>2</strong> node</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">max(1, 1, 1) = <strong>1</strong> node</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tổng số máy (gồm HA <code>N+1</code>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong><code>3 × X4530</code></strong> (Cluster <code>2+1</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;"><code>2 × X6530</code> (Cluster <code>1+1</code>)</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tải khi chết 1 node</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">80% TPS • 65% Agents • 45% VA (trên 2 máy)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>80% TPS (dư 12K TPS tới trần 60K) • 65% Agents • 45% VA</strong> (trên 1 máy)</td>
    </tr>
  </tbody>
</table>

- **Đáp án khuyến nghị tối ưu:** Chọn **`2 × X6530`** (Cluster `1+1`) vì giảm 1 thiết bị vật lý so với `3 × X4530` → tiết kiệm 2U tủ Rack, điện, làm mát, cáp quang, gọn kiến trúc HA và còn dư 35 Agents + 220 VA dự phòng! *(Phương án `3 × X4530` vẫn hợp lệ về mặt kỹ thuật nếu giá thương mại 3 con X4530 rẻ hơn đáng kể so với 2 con X6530).*

---

### 2. Số lượng `M180`, Không gian Rack (U), Điện năng (W), Nhiệt lượng (BTU) & Khối lượng
- **Số lượng `M180`:** Do yêu cầu **MX HA Active–Standby** → **`2 × M180`**.
- **Tổng số Appliance vật lý Imperva:**
  - **Với phương án tối ưu (`2 × M180` + `2 × X6530` = `4` thiết bị):**
    - **Tổng số `U` tủ Rack:** $4 \times 2\text{U} = \mathbf{8\text{U}}$ *(yêu cầu tủ sâu $\ge 1000\text{ mm}$ vì máy sâu `81 cm`)*.
    - **Tổng công suất điện (Full Load):** $4 \times 210\text{ W} = \mathbf{840\text{ W}}$ *(cần **`8` ổ cắm nguồn**: 4 ổ PDU A + 4 ổ PDU B cho `2 × 550W PSU`/máy)*.
    - **Tổng nhiệt lượng tỏa ra:** $4 \times 570\text{ BTU} = \mathbf{2,280\text{ BTU/h}}$.
    - **Tổng khối lượng:** $4 \times 24.5\text{ kg} = \mathbf{98\text{ kg}}$.
  - *(Tham chiếu nếu chọn phương án `2 × M180` + `3 × X4530` = `5` thiết bị: **`10U`**, **`1,050 W`** (10 ổ PDU A/B), **`2,850 BTU/h`**, **`122.5 kg`**.)*
  - *(Ghi chú BOM: Cụm **DSF Hub / Sonar** chạy dạng Software/VM trên hạ tầng ảo hóa do khách hàng cung cấp nên tách riêng ở mục Customer-provided VM).*

---

### 3. Tính Dung lượng NAS Lưu trữ Audit Log cho 2 năm (kèm 20% dự phòng)
Áp dụng đúng công thức chuẩn theo Mục 2.3:
1. **Số sự kiện mỗi ngày:**
   $$3,000\text{ events/giây} \times 86,400\text{ giây/ngày} = 259,200,000\text{ events/ngày}$$
2. **Dung lượng mỗi ngày (sau nén `150 Bytes/event`):**
   $$259,200,000 \times 150\text{ Bytes} = 38,880,000,000\text{ Bytes} \approx \mathbf{38.88\text{ GB/ngày}}$$
3. **Dung lượng 1 năm (`365 ngày`):**
   $$38.88\text{ GB} \times 365 = 14,191.2\text{ GB} \approx \mathbf{14.19\text{ TB/năm}}$$
4. **Dung lượng 2 năm (`730 ngày`):**
   $$14.1912\text{ TB} \times 2 = \mathbf{28.38\text{ TB}}$$
5. **Cộng `20%` dự phòng (backup cấu hình MX & đột biến lưu lượng):**
   $$28.3824\text{ TB} \times 1.20 = \mathbf{34.06\text{ TB usable}}$$
   *(Nếu quy đổi theo hệ nhị phân `1 TiB = 1024^4 Bytes` tương đương `~30.98 TiB usable`.)*
- 👉 **Chốt đề xuất cấp phát trên BOM/HLD:** Tối thiểu **`35 TB – 40 TB Usable`** trên NAS/SAN (NFS/SMB hoặc Fiber Channel HBA).

### Bẫy hay nhầm
- **Quên lấy cột TPS có DSF Hub (`30K / 60K`) mà lại lấy nhầm cột DAM thuần (`12.5K / 25K`):** Sẽ tính vọt lên thành `4 × X6530` (thừa hẳn 2 máy vật lý, đội chi phí đấu thầu lên rất cao và dễ rớt thầu!).
- **Nhầm `550W` (công suất đỉnh của 1 bộ nguồn PSU) với `210W` (công suất tiêu thụ thực tế Full Load):** Khi tính tổng điện năng tủ Rack và điều hòa làm mát DC phải dùng **`210 W / 570 BTU`** theo Datasheet 2024; còn `2 × 550W` chỉ dùng để biết thiết bị có 2 dây nguồn dự phòng cắm vào 2 thanh PDU A/B độc lập.

</details>
