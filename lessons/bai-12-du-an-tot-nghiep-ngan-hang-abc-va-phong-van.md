# BÀI 12 (CAPSTONE PROJECT & INTERVIEW PREP): Dự án Tốt nghiệp "Ngân hàng ABC" (LLD + BOM + UAT + Runbook) & 15 Câu hỏi Phỏng vấn Thực chiến

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 4: Dự án Tốt nghiệp & Phỏng vấn
- **Mức độ:** Tổng hợp 100% kiến thức Toàn khóa → Đủ trình độ tự viết **LLD, BOM, UAT/ATP, Runbook** và chinh phục phỏng vấn **Kỹ sư Triển khai & Tích hợp DB Security (Junior → Senior)**
- **Tài liệu chuẩn đối chiếu trong máy:** [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md)

---

## 1. Mục tiêu Bài học & Đề bài Thực tế: Dự án "Ngân hàng ABC"

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>LLD / HLD</strong> <em>(Low-Level / High-Level Design)</em>: Tài liệu thiết kế kỹ thuật chi tiết (IP, Port, đấu nối) và thiết kế tổng thể kiến trúc.</li>
    <li><strong>BOM</strong> <em>(Bill of Materials)</em>: Bảng bóc tách danh mục thiết bị, card mạng, bản quyền &amp; gói hỗ trợ dự án.</li>
    <li><strong>RFP</strong> <em>(Request for Proposal)</em>: Hồ sơ mời thầu nêu yêu cầu kỹ thuật bắt buộc của Ngân hàng.</li>
    <li><strong>UAT / ATP</strong> <em>(User Acceptance Testing / Acceptance Test Procedure)</em>: Bộ kịch bản &amp; quy trình kiểm thử nghiệm thu thanh toán dự án.</li>
    <li><strong>DC / SPOF</strong> <em>(Data Center / Single Point of Failure)</em>: Trung tâm dữ liệu chính &amp; điểm lỗi đơn cần triệt tiêu bằng HA.</li>
    <li><strong>RAC / AlwaysOn</strong> <em>(Oracle Real Application Clusters / MS SQL AlwaysOn)</em>: Cụm CSDL sẵn sàng cao (HA) chạy đa node của Oracle &amp; Microsoft.</li>
  </ul>
</div>

Một Kỹ sư Triển khai & Tích hợp DB Security giỏi không chỉ biết bấm nút trên giao diện MX, mà phải đủ năng lực bàn giao trọn bộ **3 hồ sơ "ăn tiền" nhất của một dự án Ngân hàng**:
1. **Hồ sơ 1 — Tài liệu Thiết kế Chi tiết (LLD — Low-Level Design) & Bảng Bóc tách Vật tư (BOM — Bill of Materials)** + **Quy hoạch IP** + **Firewall Port Matrix**.
2. **Hồ sơ 2 — Bộ Kịch bản Kiểm thử Nghiệm thu (UAT / ATP — User Acceptance Test)** để khách hàng ký biên bản nghiệm thu thanh toán dự án.
3. **Hồ sơ 3 — Sổ tay Vận hành & Xử lý Sự cố Khẩn cấp (Troubleshooting Runbook)** + Quy trình phối hợp Hãng (Support / RMA / Escalation).

<div style="clear:both;"></div>

### Đề bài Thực tế (RFP — Request for Proposal của Ngân hàng ABC)

Ngân hàng Thương mại Cổ phần **ABC** phát hành gói thầu triển khai hệ thống **Imperva Database Activity Monitoring (DAM)** cho Trung tâm Dữ liệu chính (DC) với các yêu cầu kỹ thuật bắt buộc sau:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Hạng mục khảo sát</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:74%;">Thông số thực tế tại Ngân hàng ABC</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Quy mô CSDL Production</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tổng cộng <strong>35 máy chủ CSDL Production</strong>: <strong>20 Oracle RAC</strong> (Core Banking, Thẻ, Tín dụng), <strong>10 MS SQL AlwaysOn</strong> (Digital Banking, CRM), <strong>5 PostgreSQL HA</strong> (Open API, Ví điện tử).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Lưu lượng &amp; Mã hóa</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tổng lưu lượng đỉnh giờ cao điểm (Peak): <strong>22,000 TPS</strong>. Toàn bộ kết nối App ↔ DB bắt buộc bật <strong>TLS 1.3</strong>. DBA vẫn thường SSH vào DB Server chạy <code>sqlplus / as sysdba</code> cục bộ.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Yêu cầu Tuân thủ &amp; Lưu trữ</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đáp ứng <strong>Thông tư 09/2020 &amp; Thông tư 50/2024 NHNN</strong> + <strong>PCI-DSS v4.0</strong>: tách biệt trách nhiệm (<strong>SoD</strong>), ghi nhận 100% hoạt động DBA, lưu trữ log Audit <strong>tối thiểu 3 năm</strong> (thiết kế dư lên 5 năm trên NAS NFS).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Tính sẵn sàng (HA) &amp; Tác động DB</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Không có điểm lỗi đơn (<strong>Zero SPOF</strong>): Gateway chịu lỗi <strong>Cluster <code>N+1</code></strong>, MX chạy <strong>Active–Standby</strong>, nguồn đôi PDU A/B, mạng quang <strong>10GbE Fiber SR</strong>. Tải CPU trên DB Server phải <strong>&lt; 7%</strong> và có cơ chế tự nhả (Auto-bypass) nếu DB quá tải.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Hệ sinh thái Tích hợp sẵn có</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>IBM QRadar SIEM</strong> (yêu cầu Syslog mã hóa TLS), <strong>Active Directory (LDAPS)</strong>, <strong>NAS Enterprise (NFSv4)</strong>, <strong>ServiceNow ITSM</strong> (đối soát Change Ticket), <strong>Zabbix</strong> (SNMPv3), <strong>NTP nội bộ</strong>, và mạng quản trị ngoài băng <strong>OOB / IPMI</strong> riêng biệt.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Yêu cầu Bảo hành Hãng</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Hỗ trợ <strong>24×7×365</strong>, đổi trước phần cứng lỗi trong <strong>1 ngày làm việc</strong> để tránh mất giám sát kéo dài.</td>
    </tr>
  </tbody>
</table>

---

## 2. Hồ sơ 1 — Tài liệu Thiết kế Chi tiết (LLD & Sizing BOM Hoàn chỉnh)

### 2.1. Quyết định Kiến trúc: Tại sao BẮT BUỘC chọn Mô hình `Imperva Agent (Global Mode)`?

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SPAN / TAP</strong> <em>(Switched Port Analyzer / Test Access Point)</em>: Cơ chế sao chép thụ động lưu lượng mạng từ Switch/cáp quang (không thấy TLS 1.3 &amp; Local DBA).</li>
    <li><strong>TLS 1.3 / PFS / ECDHE</strong> <em>(Transport Layer Security / Perfect Forward Secrecy / Ephemeral Elliptic Curve Diffie-Hellman)</em>: Mã hóa đường truyền sinh khóa phiên tạm thời khiến SPAN mù 100%.</li>
    <li><strong>IPC</strong> <em>(Inter-Process Communication)</em>: Giao tiếp cục bộ trong bộ nhớ máy chủ DB (vd <code>sqlplus / as sysdba</code> qua giao thức Bequeath).</li>
    <li><strong>TCP RST</strong> <em>(TCP Reset Packet)</em>: Gói tin ngắt phiên kết nối tức thì dùng để chặn thao tác vi phạm.</li>
  </ul>
</div>

1. **Loại bỏ SPAN / Network TAP:** Vì toàn bộ 35 DB đều bật **TLS 1.3 (bắt buộc PFS / ECDHE)**, Gateway cắm cổng SPAN không thể giải mã được kể cả khi nạp Private Key; đồng thời SPAN hoàn toàn "mù" với các phiên `sqlplus / as sysdba` (IPC/Bequeath) cục bộ của DBA trên 20 máy chủ Oracle RAC.
2. **Loại bỏ Inline Bridge:** Việc cắt cáp cắm Inline cho 35 máy chủ DB phân tán trên nhiều cụm RAC/AlwaysOn cực kỳ rủi ro về độ trễ, Asymmetric Routing và downtime bảo trì, đồng thời vẫn không bắt được local login của DBA nếu không cài thêm Agent.
3. **Chọn `Imperva Agent (Global Mode)` + Gateway Collector Cluster `N+1`:**
   - Bắt trọn **100% traffic** (cả TLS 1.3 sau khi giải mã trong bộ nhớ DB lẫn Local IPC của DBA).
   - Có khả năng **chặn / ngắt phiên vi phạm (Terminate / TCP RST)** theo chính sách bảo mật (vd chặn DBA dùng Toad/SQL Developer trái phép).
   - Tiêu tốn chỉ **~3%–7% CPU** vì mọi phân tích SQL nặng được đẩy về cụm Gateway phần cứng `X-series`, có ngưỡng bảo vệ **CPU Threshold Fail-safe** (tự động bypass nếu DB Server quá tải đột ngột).

<div style="clear:both;"></div>

---

### 2.2. Bài toán Sizing Phần cứng Gateway (`3 × X4530` vs `2 × X6530`) & Management (`2 × M180`)

Đối chiếu chính xác 100% số liệu từ [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md):
- **Tải đỉnh yêu cầu:** `22,000 TPS` (Standard DAM TPS) trên **35 DB Agents**.
- **Nguyên tắc HA `N+1`:** Khi **1 thiết bị Gateway bị hỏng hoàn toàn**, các thiết bị còn lại **VẪN PHẢI gánh trọn `>= 22,000 TPS`** mà không rớt gói!

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Tiêu chí so sánh</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:38%;">Phương án 1 (ĐỀ XUẤT): <code>3 × X4530</code> (Cluster N+1)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:38%;">Phương án 2 (Thay thế): <code>2 × X6530</code> (Cluster N+1)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Công suất 1 máy (Standard TPS)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>12,500 TPS</code> / máy</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>25,000 TPS</code> / máy</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Tổng công suất bình thường</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>37,500 TPS</code> (dư tải ~70% cho tăng trưởng 3 năm)</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>50,000 TPS</code> (dư tải rất lớn ~127%)</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Công suất khi HỎNG 1 máy (N+1)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">25,000 TPS &gt; 22,000 TPS (ĐẠT!)</span></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">25,000 TPS &gt; 22,000 TPS (ĐẠT!)</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Số Agent &amp; VA đi kèm</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>50 × 3 = 150 Agents</code> (&gt; 35 DB) • <code>600 VA</code></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>100 × 2 = 200 Agents</code> (&gt; 35 DB) • <code>800 VA</code></td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Mở rộng với DSF Hub tương lai</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>30,000 × 3 = 90,000 TPS</code> (N+1: 60,000 TPS)</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>60,000 × 2 = 120,000 TPS</code> (N+1: 60,000 TPS)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Không gian Rack / Điện / Nhiệt</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>6U</code> • <code>630W</code> • <code>1,710 BTU</code> • <code>73.5 kg</code></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>4U</code> • <code>420W</code> • <code>1,140 BTU</code> • <code>49.0 kg</code></td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Phân tích Chọn lựa</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Tối ưu tính chịu lỗi phân tán &amp; ngân sách:</strong> Khi rớt 1 máy vẫn còn 2 máy chạy chia tải song song (không dồn 100% tải vào 1 điểm đơn).</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Chọn nếu DC chật chỗ Rack (tiết kiệm 2U) hoặc kế hoạch 2 năm tới tăng vọt lên &gt; 40,000 TPS.</td>
    </tr>
  </tbody>
</table>

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>TPS / HA (N+1)</strong> <em>(Transactions Per Second / High Availability)</em>: Lưu lượng giao dịch SQL/giây &amp; thiết kế dự phòng hỏng 1 máy vẫn gánh đủ 100% tải.</li>
    <li><strong>VA</strong> <em>(Vulnerability Assessment)</em>: Chức năng quét lỗ hổng cấu hình &amp; bản vá CSDL đi kèm theo Gateway.</li>
    <li><strong>2U / BTU</strong> <em>(2 Rack Units / British Thermal Unit)</em>: Chiều cao chiếm chỗ tủ Rack (~8.9 cm) và lượng nhiệt tỏa ra để tính điều hòa DC.</li>
    <li><strong>PSU / PDU</strong> <em>(Power Supply Unit / Power Distribution Unit)</em>: Bộ nguồn hot-swap trên máy chủ cắm vào 2 thanh nguồn độc lập A/B của tủ Rack.</li>
    <li><strong>Fiber SR</strong> <em>(Short Range Multi-Mode Fiber)</em>: Cổng quang đa mode 10GbE cự ly ngắn chuẩn trong Data Center.</li>
    <li><strong>FRU / RMA</strong> <em>(Field Replaceable Unit / Return Merchandise Authorization)</em>: Linh kiện thay nóng &amp; quy trình đổi trả phần cứng lỗi (Premium = 1 ngày LV).</li>
  </ul>
</div>

> **Lựa chọn chốt cho Ngân hàng ABC:** Chọn **Phương án 1 (`3 × X4530`)** + **`2 × M180` (MX HA Active–Standby)** + **1 máy chủ `DRA`** (VM/Appliance) + **Card quang tùy chọn Slot 1: `2× 10GbE Fiber SR`** cho mỗi `X4530` + **Gói `Premium Support` 24×7×365**!
>
> **Tại sao BẮT BUỘC chọn `Premium Support` chứ không phải `Enhanced`?**
> Theo Bảng 4 (*Appliances – hardware replacement*) của [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md):
> - Gói `Standard` **chỉ áp dụng cho thiết bị Phi sản xuất (Non-production)** và chỉ hỗ trợ giờ hành chính (8AM–6PM).
> - Gói `Enhanced` có hỗ trợ 24×7×365, **NHƯNG** khi hỏng toàn bộ thiết bị hoặc linh kiện non-FRU/FRU khác (trừ HDD), chỉ được **Standard Hardware Replacement** (phải gửi máy hỏng sang Imperva trước rồi chờ tối đa **10 ngày làm việc** mới nhận máy sửa!).
> - Chỉ có gói **`Premium Support`** mới có **Advanced Hardware Replacement** cho **toàn bộ thiết bị, non-FRU và mọi FRU**: Imperva gửi máy thay thế **trước** bằng đường hàng không ưu tiên trong vòng **1 ngày làm việc** sau khi cấp mã RMA, kèm **Không giới hạn Người liên hệ Ủy quyền**!

<div style="clear:both;"></div>

---

### 2.3. Bảng Bóc tách Vật tư & Bản quyền Hoàn chỉnh (BOM — Bill of Materials)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:28%;">Hạng mục / Model Thiết bị</th>
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:7%;">SL</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:60%;">Cấu hình chi tiết &amp; Vai trò (Theo Datasheet 2024)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva Gateway <code>X4530</code></strong></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>03</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">12,500 TPS/máy (Cluster N+1 = 25K TPS khi rớt 1 máy), 128GB DDR4 RAM, 2×4TB RAID 1 hot-swap, 2×550W PSU hot-swap, 2U, 24.5kg. Đã kèm 50 Agents &amp; 200 VA/máy (tổng 150 Agents).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Optional NIC: <code>2× 10GbE Fiber SR</code></strong></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>03</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lắp vào Interface Module Slot 1 (thay cho mặc định 8×GbE Copper) để đấu nối 10G quang trực tiếp vào 2 Core Switch Bank (Bonding LACP).</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva Management <code>M180</code></strong></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>02</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <strong>MX Manager HA Active–Standby</strong> (VIP <code>.99.10</code>). 128GB DDR4 RAM, 2×4TB RAID 1, 2×GbE Mgmt + 1×GbE IPMI + Serial RJ45, 2×550W PSU, 2U, 24.5kg.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva DRA (Data Risk Analytics)</strong></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>01</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Triển khai trên VMware ESXi (OVA) phân tích hành vi Machine Learning (8 bất thường kinh điển) giúp lọc Noise trước khi đẩy sự cố ưu tiên sang QRadar.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Gói Hỗ trợ <code>Premium Support</code> (3 năm)</strong></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>01 gói</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">24×7×365, Unlimited Authorized Contacts, <strong>Advanced Hardware Replacement (1 ngày làm việc)</strong> cho toàn bộ 5 thiết bị phần cứng (<code>3×X4530 + 2×M180</code>), bao gồm cập nhật ADC &amp; bản vá.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Hạ tầng Rack DC yêu cầu Bank chuẩn bị</strong></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>10U</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tổng 5 thiết bị × 2U = <strong>10U</strong> tủ Rack; Tổng công suất toàn tải = <strong>1,050W</strong> (5×210W); Nhiệt tỏa = <strong>2,850 BTU</strong> (5×570 BTU); Tổng nặng = <strong>122.5 kg</strong>; 10 ổ cắm chia đều PDU A &amp; PDU B.</td>
    </tr>
  </tbody>
</table>

---

### 2.4. Sơ đồ Kiến trúc Chi tiết (LLD Architecture Diagram)

![Kiến trúc LLD Dự án Imperva DAM Ngân hàng ABC](./assets/bai12-bank-abc-lld-architecture.svg)

---

### 2.5. Bảng Quy hoạch IP & Firewall Port Matrix Hoàn chỉnh (Ngân hàng ABC)

#### A. Bảng Quy hoạch IP (IP Allocation Plan)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#2e1065; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Thiết bị / Hệ thống</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:16%;">VLAN / Zone</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:22%;">IP Chính (Data/Mgmt)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:18%;">IP IPMI (VLAN 199)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:20%;">Ghi chú HA</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva MX VIP (Floating)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">VLAN 99</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.20.99.10/24</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">—</td>
      <td style="padding:8px 10px; border:1px solid #334155;">IP ảo dùng chung MX HA</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>MX-01 Primary (<code>M180</code>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">VLAN 99</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.20.99.11/24</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.20.199.11/24</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Active • Bonding 2×1GbE</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>MX-02 Standby (<code>M180</code>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">VLAN 99</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.20.99.12/24</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.20.199.12/24</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Standby • Auto-failover</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>GW-01 / GW-02 / GW-03 (<code>X4530</code>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">VLAN 99</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.20.99.21 – .23</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.20.199.21 – .23</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cluster N+1 • 2×10G SR</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Imperva DRA Server</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">VLAN 99</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.20.99.30/24</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">vCenter ESXi</td>
      <td style="padding:8px 10px; border:1px solid #334155;">VMware HA Cluster</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>35 Production DB Servers</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">VLAN 50</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.10.50.11 – .45</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Theo DC Bank</td>
      <td style="padding:8px 10px; border:1px solid #334155;">RAC / AlwaysOn / PG HA</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Dịch vụ Tích hợp (SIEM/AD/NAS/ITSM/NTP/Zabbix)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">VLAN 80</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>10.20.80.10 – .80</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Theo DC Bank</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Enterprise Core Services</td>
    </tr>
  </tbody>
</table>

#### B. Bảng Mở Port Firewall Hoàn chỉnh (Source Port luôn để `ANY`)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 7px; border:1px solid #334155; text-align:center; width:4%;">#</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:left; width:24%;">Source IP (Initiator)</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:left; width:24%;">Destination IP (Responder)</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:center; width:18%;">Dest Port / Proto</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:left; width:30%;">Mục đích giao tiếp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">35 DB Servers (<code>10.10.50.11–.45</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">GW-01/02/03 (<code>10.20.99.21–.23</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 443 / 9443*</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Agent Global Mode gửi luồng SQL &amp; Failover sang GW Cluster</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX-01/02 &amp; VIP (<code>10.20.99.10–.12</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">35 DB Servers (<code>10.10.50.11–.45</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 1521/1433/5432</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX chạy Discovery, Classification, VA Scan &amp; URM</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX VIP/01/02 &amp; DRA (<code>.99.10–.30</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">IBM QRadar SIEM (<code>10.20.80.50</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 6514 (TLS)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đẩy Alert &amp; Sự cố DRA chuẩn LEEF/CEF mã hóa TLS</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX-01/02 (<code>10.20.99.11–.12</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Active Directory (<code>10.20.80.20</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 636 (LDAPS)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Xác thực tài khoản quản trị SOC/Audit &amp; RBAC</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX-01/02 &amp; GW-01..03</td>
      <td style="padding:8px 9px; border:1px solid #334155;">NAS Enterprise (<code>10.20.80.60</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 2049 (NFSv4)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Archiving Audit Log dài hạn 3–5 năm &amp; Config Backup</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX-01/02 (<code>10.20.99.11–.12</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">ServiceNow ITSM (<code>10.20.80.70</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 443 (HTTPS)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">REST API đối soát Change Ticket cho thao tác DDL/DBA</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>7</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Toàn bộ VLAN 99 (<code>.99.11–.30</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">NTP Nội bộ (<code>10.20.80.10</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">UDP 123 (NTP)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đồng bộ thời gian chuẩn toàn hệ thống (bắt buộc cho điều tra)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>8</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Zabbix (<code>10.20.80.80</code>) ↔ VLAN 99</td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX-01/02 &amp; GW-01..03 ↔ Zabbix</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">UDP 161 / 162</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">SNMPv3 Polling (161) &amp; SNMP Hardware Trap (162)</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>9</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">SOC/Admin Jump Host</td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX VIP &amp; Appliances (<code>.99.10–.30</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 8083, 22</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Truy cập HTTPS GUI quản trị MX &amp; SSH CLI</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>10</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">OOB Jump Host (<code>10.20.199.5</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">IPMI MX &amp; GW (<code>10.20.199.11–.23</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 6px; border-radius:4px; font-weight:700;">TCP 443 / 623</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Quản trị phần cứng ngoài băng (IPMI / KVM Console)</td>
    </tr>
  </tbody>
</table>

*(Ghi chú: Luôn đối chiếu lại bảng Required Ports của đúng bản `v14.19` trong Administration Guide trước khi chốt Ticket mở Firewall cho Bank!)*

---

### 2.6. Tư duy Bản chất của Kiến trúc sư Giải pháp — 4 Trục Đánh đổi (Architecture Trade-offs) khi Bảo vệ Dự án trước Hội đồng Ngân hàng

Khi bạn mang bản LLD & BOM Ngân hàng ABC lên bảo vệ trước **Hội đồng Công nghệ & Mua sắm** (gồm CISO, Giám đốc Hạ tầng, Trưởng phòng DBA và Tài chính/Mua sắm), họ sẽ không hỏi *"cổng nào mở bao nhiêu?"* — họ sẽ chất vấn bạn **TẠI SAO lại chọn phương án này thay vì phương án kia?** Trong kỹ thuật hệ thống lớn không có giải pháp "hoàn hảo miễn phí", mà luôn là nghệ thuật kiểm soát **4 trục đánh đổi (Trade-offs)** kinh điển dưới đây.

#### Trục 1 — Tính Sẵn sàng (`Availability`) vs Bảo mật Tuyệt đối (`Security`)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>CAPEX / OPEX</strong> <em>(Capital / Operational Expenditure)</em>: Chi phí đầu tư tài sản ban đầu (mua phần cứng) vs chi phí vận hành định kỳ (điện, tủ Rack, license EPS/năm).</li>
    <li><strong>Blast Radius</strong>: Bán kính ảnh hưởng — tỷ lệ phần trăm hệ thống bị tác động khi 1 thành phần phần cứng gặp sự cố.</li>
    <li><strong>Fail-Open / Fail-Close</strong>: Trạng thái thiết bị khi mất điện/treo: tự nối thẳng cho lưu lượng đi qua (ưu tiên sống còn) vs cắt đứt hoàn toàn (ưu tiên chặn tuyệt đối).</li>
    <li><strong>WORM</strong> <em>(Write-Once-Read-Many)</em>: Lưu trữ bất biến chống xóa/sửa log kể cả với quyền Admin hay Ransomware.</li>
  </ul>
</div>

Trong ngành Ngân hàng, **1 phút gián đoạn Core Banking** đồng nghĩa hàng chục nghìn giao dịch chuyển khoản thất bại, khủng hoảng truyền thông và báo cáo sự cố nghiêm trọng lên Ngân hàng Nhà nước. Vì vậy nguyên tắc tối thượng của Kiến trúc sư DAM là **"First, Do No Harm" (Trước hết, tuyệt đối không làm sập hệ thống nghiệp vụ)**:

1. **Tại sao bắt buộc bật `Agent Auto-Bypass` (CPU/RAM Fail-Safe) trên DB Server?**
   - Khi hệ thống đóng sổ cuối tháng (EOM) làm CPU máy chủ Oracle vọt lên `85–90%`, Imperva Agent được lập trình chủ động **tự nhả sang trạng thái Bypass** để trả lại 100% tài nguyên CPU cho Oracle xử lý giao dịch khách hàng (đồng thời bắn ngay Alert Critical & SNMP Trap về SOC).
   - *Đánh đổi có kiểm soát:* Chấp nhận rủi ro thiếu giám sát cục bộ vài phút trong đỉnh tải bất thường để **đảm bảo 100% Core Banking không bao giờ bị treo do phần mềm bảo mật** — đây cũng là điều kiện tiên quyết để Trưởng phòng DBA ký duyệt cho cài Agent lên PROD!
2. **Tại sao luôn triển khai `Alert-Only` trước khi bật `Blocking` (Phased Rollout)?**
   - Bật `Block` ngay ngày đầu Go-Live sẽ gây ra thảm họa *False Positive* (chặn nhầm một tiến trình batch kế toán hợp lệ lúc 00:00 đêm).
   - Chuẩn kỹ sư Senior: Chạy chế độ **Learning + Alert-Only 2–4 tuần** để tinh chỉnh hết ngoại lệ hợp pháp (*Tuning*), sau đó **chỉ bật `Terminate / Block` cho các luật chắc chắn 100% không có False Positive** (ví dụ: chặn tài khoản dịch vụ `svc_app` đăng nhập từ `Toad/DBeaver`), còn luồng Web SQLi thì chặn chính xác ở lớp WAF thay vì cắt Connection Pool.
3. **Tại sao Ngân hàng chọn `Hardware Fail-Open` thay vì `Fail-Close` (khi triển khai Inline)?**
   - Nếu một thiết bị Inline mất nguồn đột ngột, card mạng **Fail-Open (Bypass NIC)** đóng rơ-le cơ học/quang học nối thẳng 2 đầu cáp vào nhau để giao dịch thanh toán tiếp tục thông suốt — trái ngược với **Fail-Close** (cắt đứt toàn bộ mạng, chỉ phù hợp mạng tuyệt mật quân sự chấp nhận ngưng hoạt động để chống lộ tin).

<div style="clear:both;"></div>

---

#### Trục 2 — HA `N+1` (`3 × X4530`) vs HA `2N` (`2 × X6530`): Bản chất CAPEX, Blast Radius & Không gian DC

Cả hai phương án đều đạt chuẩn `>= 22,000 TPS` khi hỏng 1 máy (`25,000 TPS > 22,000 TPS`), nhưng đứng ở góc độ Kiến trúc sư Giải pháp, sự khác biệt nằm ở **4 chỉ số vận hành cốt lõi**:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Chiều Đánh đổi</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:39%;">Cụm <code>N+1</code>: <code>3 × X4530</code> (Đề xuất cho Bank ABC)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:39%;">Cụm <code>2N</code>: <code>2 × X6530</code> (Phương án thay thế)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chi phí đầu tư (CAPEX)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tối ưu ngân sách sát đúng tải <code>22K TPS</code> (tổng <code>37.5K TPS</code> — không lãng phí quá nhiều công suất nhàn rỗi năm đầu).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">CAPEX ban đầu cao hơn do mua tổng <code>50K TPS</code> (dư tới 127% công suất) ngay từ ngày đầu.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Bán kính ảnh hưởng (Blast Radius)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">Chỉ 33% (~12 Agents)</span> phải Failover khi 1 máy chết; <strong>vẫn còn 2 máy chạy song song</strong> trong thời gian chờ RMA!</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Tới 50% (~18 Agents)</span> phải Failover; 100% tải dồn vào <strong>duy nhất 1 máy còn lại (SPOF tạm thời!)</strong> trong lúc chờ RMA.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Không gian Rack / Điện / Nhiệt</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chiếm nhiều chỗ hơn: <code>6U</code> • <code>630W</code> • <code>1,710 BTU</code> (cần 6 sợi quang 10G &amp; 6 ổ PDU).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Gọn nhẹ vượt trội:</strong> chỉ <code>4U</code> • <code>420W</code> • <code>1,140 BTU</code> — tiết kiệm 33% diện tích tủ Rack &amp; tiền điện làm mát DC!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>An toàn khi Vá lỗi (Rolling Upgrade)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khởi động lại từng Gateway để nâng cấp bản vá vẫn còn <strong>2 máy chia tải</strong> — cực kỳ yên tâm.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mỗi khi reboot 1 máy để nâng cấp là toàn hệ thống chạy trên 1 máy đơn lẻ — áp lực tâm lý lớn hơn.</td>
    </tr>
  </tbody>
</table>

---

#### Trục 3 — Lưu trữ Nóng (SIEM EPS / MX Online) vs Lưu trữ Lạnh (NAS WORM / Object Storage S3 Glacier)

Một hệ thống `22,000 TPS` trung bình có thể phát sinh hàng trăm triệu đến hơn **1 tỷ sự kiện SQL mỗi ngày**. Nếu thiết kế ngây thơ đổ hết vào một chỗ duy nhất sẽ dẫn đến **vỡ ngân sách OPEX** hoặc **chết ổ cứng MX**. Kiến trúc sư phải phân tách rõ **3 tầng lưu trữ theo giá trị nghiệp vụ**:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Tầng Lưu trữ</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Dữ liệu giữ tại tầng này</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:18%;">Chi phí / GB &amp; Tốc độ</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:32%;">Lý do Đánh đổi chuẩn Ngân hàng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tầng Siêu Nóng</strong><br>(IBM QRadar SIEM)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">100% Security Alerts, DRA Incidents, DBA Privileged / DDL / Failed Logins (<strong>không đẩy SELECT của App Pool!</strong>).</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Rất đắt</strong> (License EPS)<br>Truy vấn <code>&lt; 1 giây</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Giữ EPS cực thấp (vài chục–vài trăm EPS) để SOC tương quan tức thì 24/7 mà <strong>tiết kiệm hàng tỷ đồng license SIEM</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tầng Nóng (Online)</strong><br>(Ổ đĩa nội bộ <code>M180</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Toàn bộ Audit Log đã <strong>Aggregation</strong> trong <strong>30 – 90 ngày gần nhất</strong> (có lập chỉ mục sẵn).</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Trung bình</strong><br>Truy vấn <code>vài giây</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thỏa mãn yêu cầu <strong>PCI-DSS 10.5.1</strong> (ít nhất 3 tháng sẵn sàng tra cứu tức thì khi điều tra sự cố mới).</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tầng Lạnh (Archive)</strong><br>(NAS NFSv4 WORM / S3 Glacier)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Các gói nén Audit đã đóng gói mã hóa, lưu giữ cố định <strong>3 – 5 năm</strong> theo chế độ bất biến <strong>WORM</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Rẻ gấp 10–30 lần!</strong><br>Restore <code>15–60 phút</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Log SQL dạng văn bản nén đạt tỉ lệ <strong>8:1 – 15:1</strong>; đánh đổi độ trễ khôi phục vài chục phút (hoàn toàn chấp nhận được cho kiểm toán lịch sử 2–3 năm trước) để tối ưu OPEX!</td>
    </tr>
  </tbody>
</table>

---

#### Trục 4 — Bảo toàn Đầu tư (`Investment Protection`) khi Tiến hóa từ On-Premise lên Hybrid / Multi-Cloud

Một câu hỏi cực kỳ sắc sảo mà Giám đốc Tài chính hoặc CISO thường đặt ra khi duyệt mua dàn phần cứng `3 × X4530 + 2 × M180`: *"Nếu 2–3 năm nữa Ngân hàng dịch chuyển 50% ứng dụng lên AWS RDS / Azure SQL hoặc tải tăng gấp đôi lên 55,000 TPS, liệu toàn bộ phần cứng Imperva mua hôm nay có trở thành phế liệu không?"*

**Câu trả lời mang tầm Kiến trúc sư (Dựa trên bản chất tách tầng của Imperva DSF Hub):**
- **Ở kiến trúc DAM truyền thống (Giai đoạn 1):** Mỗi con Gateway `X4530` vừa phải làm tầng **Thu thập & Giải mã (`Data Collection`)**, vừa phải gánh tầng **Xử lý, Tổng hợp & Chuyển tiếp về MX**, nên giới hạn đạt **`12,500 TPS / máy`** (tổng 3 máy = `37,500 TPS`, N+1 = `25,000 TPS`).
- **Khi tiến hóa lên kiến trúc tách tầng với Imperva DSF Hub (Giai đoạn 2 — Hybrid Cloud):**
  - Toàn bộ tầng **Lưu trữ dữ liệu lớn, Phân tích hành vi AI/ML và Báo cáo tuân thủ hợp nhất** được tách hẳn ra đẩy về **DSF Hub (Sonar)** — nơi tiếp nhận đồng thời cả log từ Cloud DB (AWS RDS, Azure SQL, Snowflake, BigQuery qua cơ chế Agentless không cần cài Agent) lẫn log từ hệ thống On-Premise.
  - Lúc này, dàn **`3 × X4530` cũ được tái sử dụng 100%** chỉ để chuyên trách vai trò **Data Collector** cho 35 DB On-Premise. Vì trút bỏ được gánh nặng tổng hợp/phân tích nặng nề về DSF Hub, **công suất mỗi chiếc `X4530` tăng vọt gấp 2.4 lần — từ `12,500 TPS` lên tới `30,000 TPS`!** (Cụm 3 máy nhảy lên **`90,000 TPS`**, N+1 đạt **`60,000 TPS`** mà **KHÔNG CẦN mua thêm một con phần cứng Gateway mới nào!**).
- 👉 **Giá trị chốt hạ trước Hội đồng:** Thiết kế `3 × X4530` không chỉ giải quyết gọn bài toán hôm nay (`22,000 TPS`), mà còn tạo sẵn **đường băng mở rộng gần gấp 3 lần công suất** và tích hợp mượt vào chiến lược Cloud 5 năm của Ngân hàng — **bảo toàn 100% đồng vốn CAPEX đã bỏ ra!**

---

## 3. Hồ sơ 2 — Bộ Kịch bản Nghiệm thu Chuẩn Bank (UAT / ATP Checklist — 15 Test Cases)

Đây là bộ **15 Test Cases thực tế** bạn sẽ chạy cùng Đội ATTT, Đội DBA và Đội Hạ tầng Ngân hàng ABC để ký biên bản Nghiệm thu (ATP):

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 7px; border:1px solid #334155; text-align:center; width:7%;">Mã TC</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:left; width:21%;">Hạng mục kiểm thử</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:left; width:38%;">Thao tác thực hiện (Test Steps)</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:left; width:34%;">Tiêu chí Đạt (Expected Result / PASS)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-01</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Trạng thái Cụm &amp; Đồng bộ NTP</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đăng nhập MX VIP <code>https://10.20.99.10:8083</code>, kiểm tra trạng thái 2 MX, 3 GW, 35 Agents và chạy <code>chronyc sources</code> trên toàn cụm.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Toàn bộ 3 GW &amp; 35 Agents trạng thái <span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Running / Green</span>; sai lệch thời gian &lt; 100ms so với NTP Bank.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-02</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Bắt SQL qua đường truyền TLS 1.3</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Từ App Test kết nối vào Oracle/MSSQL/PostgreSQL qua <strong>TLS 1.3</strong>, chạy <code>SELECT * FROM customers_cards</code>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX hiển thị đầy đủ câu SQL dạng chữ rõ, tên User, IP App, thời gian và số dòng trả về (Response Rows).</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-03</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Bắt DBA Local (<code>sqlplus / as sysdba</code>)</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">DBA SSH thẳng vào máy chủ Oracle RAC và chạy <code>sqlplus / as sysdba</code> → <code>ALTER SYSTEM ...</code> hoặc <code>SELECT</code> bảng nhạy cảm.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX ghi nhận đủ cả <strong>OS User</strong>, <strong>DB User (SYS)</strong>, giao thức <code>Bequeath/IPC</code> và toàn bộ câu lệnh đã gõ (không cần đi qua mạng).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-04</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Chặn công cụ trái phép (Terminate)</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dùng tài khoản Service Account của App mở <strong>Toad / SQL Developer</strong> từ máy trạm ngoài whitelist kết nối vào DB.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Policy kích hoạt, bắn cảnh báo Critical và thực hiện <strong>Terminate / TCP RST</strong> đá văng phiên kết nối ngay lập tức.</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-05</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Chặn / Cảnh báo SQLi &amp; DDL trái phép</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chạy câu lệnh mô phỏng <code>' OR 1=1 --</code> hoặc <code>DROP TABLE test_uat</code> trên DB Pilot.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phát hiện chính xác loại tấn công / vi phạm DDL, ghi đủ 5W1H và kích hoạt Action Set chặn/cảnh báo đúng cấu hình.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-06</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Discovery, Classification &amp; VA Scan</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chạy Job Classification quét bảng thẻ/CCCD và Job VA Scan theo chuẩn CIS/PCI-DSS trên 1 DB mẫu.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tự động gắn nhãn bảng nhạy cảm (Credit Card/PII) và xuất báo cáo VA kèm điểm CVSS + khuyến nghị khắc phục.</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-07</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Phát hiện bất thường DRA (ML)</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giả lập hành vi kéo số lượng bản ghi lớn bất thường hoặc đăng nhập sai liên tục từ 1 App Server.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">DRA gom thành 1 Incident có điểm rủi ro High/Critical kèm diễn giải ngôn ngữ tự nhiên rõ ràng.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-08</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Failover Gateway Cluster <code>N+1</code></strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tắt nóng (Shutdown/rút cáp) <strong><code>GW-01</code></strong> trong lúc các Agent đang bắn query liên tục.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Toàn bộ Agent của <code>GW-01</code> tự động chuyển sang <strong><code>GW-02/GW-03</code></strong> trong vài giây; 0 câu SQL bị rớt sau failover; App không bị ảnh hưởng.</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-09</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Failover MX HA Active–Standby</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tắt <strong><code>MX-01 Primary</code></strong>, theo dõi quá trình tiếp quản <strong>VIP <code>10.20.99.10</code></strong> sang <code>MX-02</code>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><code>MX-02</code> tự động lên Active giữ VIP <code>.99.10</code>; Admin đăng nhập lại GUI bình thường; toàn bộ Policy &amp; Audit data còn nguyên vẹn.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-10</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Dự phòng Phần cứng PSU &amp; NIC Bonding</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Rút 1 trong 2 dây nguồn 550W (PDU A) và rút 1 trong 2 cáp mạng trên <code>GW-02</code>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thiết bị vẫn chạy liên tục (0 downtime); màn hình LCD &amp; Zabbix SNMP Trap lập tức bắn cảnh báo mất 1 nguồn / 1 link.</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-11</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Tích hợp IBM QRadar SIEM (TLS 6514)</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kích hoạt 1 vi phạm DDL trên DB và kiểm tra màn hình <em>Log Activity</em> trên QRadar.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Log chuẩn <strong>LEEF/CEF</strong> xuất hiện trên QRadar trong &lt; 5 giây, parse đúng các trường Username, Source IP, DB Name, SQL Query.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-12</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Xác thực AD/LDAPS &amp; Phân quyền RBAC</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đăng nhập MX bằng tài khoản AD thuộc nhóm <em>Auditor (Read-Only)</em> và thử bấm xóa 1 Audit Policy.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đăng nhập thành công qua <strong>LDAPS 636</strong>; tài khoản Auditor chỉ xem/xuất báo cáo, <strong>không thể sửa/xóa Policy hay log</strong> (đạt SoD).</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-13</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Archiving NFS &amp; Đối soát ServiceNow</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chạy Job Archive Audit sang NAS NFS và test khôi phục 1 gói archive; kiểm tra liên kết Change Ticket ServiceNow.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">File nén mã hóa lưu đúng trên NAS NFSv4 và restore xem lại được; thao tác DDL có Ticket hợp lệ được tự động gắn nhãn <em>Approved</em>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-14</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Đo Hiệu năng CPU/RAM Agent trên DB</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đo tải DB Server trước và sau khi bật Agent Global Mode trong khung giờ chạy tải đỉnh (stress test).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">CPU tiến trình Imperva Agent tiêu thụ trung bình <strong>3% – 6.5% (&lt; 7%)</strong>, độ trễ giao dịch App không đổi đáng kể.</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>TC-15</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Kiểm thử Auto-Bypass (Fail-safe)</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đặt thử ngưỡng CPU Threshold tạm (vd 70%) trên DB UAT, tạo tải giả lập vượt ngưỡng.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Agent tự động kích hoạt chế độ <strong>Bypass</strong> nhả toàn bộ CPU cho DB vận hành bình thường, bắn Alert cảnh báo về MX, và tự bật lại khi CPU hạ xuống.</td>
    </tr>
  </tbody>
</table>

---

## 4. Hồ sơ 3 — Sổ tay Xử lý Sự cố Khẩn cấp (Troubleshooting Runbook — 6 Tình huống)

### 4.1. Bảng 6 Tình huống Khẩn cấp & Quy trình Phản ứng Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:9px 7px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:left; width:24%;">Tình huống Khẩn cấp</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:left; width:35%;">Bước Chẩn đoán nhanh (Verification)</th>
      <th style="padding:9px 9px; border:1px solid #334155; text-align:left; width:36%;">Hành động Khắc phục (Remediation)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>DBA vừa nâng cấp Linux Kernel tối qua → sáng ra Agent không khởi động được!</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chạy <code>uname -r</code> trên DB Server, đối chiếu với <strong>Agent Compatibility Matrix</strong> của phiên bản Agent đang cài và xem log <code>/opt/imperva/ragent/log/</code>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nếu Kernel mới chưa hỗ trợ: nâng cấp bản Agent mới hỗ trợ Kernel đó (tải từ Portal) hoặc phối hợp DBA rollback Kernel cũ. <em>Nhắc DBA tuân thủ quy trình Change trước khi vá OS!</em></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>DB Core Banking bỗng tăng vọt 95% CPU, nghi ngờ do Imperva Agent!</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chạy <code>top -Hp &lt;pid&gt;</code> kiểm tra tiến trình nào ăn CPU thật (Oracle hay Agent); xem trạng thái Agent đã vào chế độ <em>Auto-Bypass</em> chưa.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ưu tiên số 1 bảo vệ Core Banking: tạm thời chuyển Agent sang <strong>Bypass / Stop Agent</strong> ngay trên MX hoặc CLI nếu xác định do Agent; thu thập gói log chẩn đoán rồi mở Case <strong>Severity 1/2</strong> với Imperva.</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Hỏng phần cứng <code>GW-01 (X4530)</code> — không ping được, đèn báo lỗi đỏ!</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kiểm tra trên MX xem các Agent đã failover sang <code>GW-02/GW-03</code> chưa; đăng nhập cổng <strong>IPMI (<code>10.20.199.21</code>)</strong> xem lỗi phần cứng (PSU/Mainboard/RAID).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mở Case trên <code>support.imperva.com</code> kèm Serial Number kích hoạt <strong>RMA Advanced Hardware Replacement</strong> (gói Premium → giao thiết bị thay thế trong <strong>1 ngày làm việc</strong>). Gửi trả máy lỗi trong <strong>10 ngày lịch</strong>!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>SOC báo QRadar không nhận được log từ Imperva 2 tiếng nay!</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Từ MX chạy <code>nc -zv 10.20.80.50 6514</code> và <code>openssl s_client -connect 10.20.80.50:6514</code> kiểm tra Firewall &amp; hạn chứng chỉ TLS của QRadar.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nếu cert QRadar hết hạn → cập nhật cert mới vào Action Set trên MX; nếu Firewall bị đổi rule → báo đội Network mở lại <code>TCP 6514</code>; kiểm tra trạng thái hàng đợi trên MX.</td>
    </tr>
    <tr>
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Ổ đĩa phân vùng <code>/var</code> trên <code>MX-01</code> đầy 98%, Web GUI chậm đứng!</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">SSH vào MX chạy <code>df -h</code> và kiểm tra trạng thái kết nối mount NAS NFS (<code>df -hT</code>) + lịch chạy Job Purging/Archiving.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khắc phục kết nối tới NAS NFS để Job Archive đẩy log cũ ra ngoài; kiểm tra lại Audit Policy có bị bật rộng quá (bắt cả câu <code>SELECT 1</code> health-check vô nghĩa gây phình log không) để tuning lọc bỏ!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 7px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Chặn nhầm (False Positive) luồng giao dịch App mới triển khai!</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Vào mục <em>Alerts</em> trên MX lọc theo IP App Server và thời điểm lỗi, xem chính xác tên Security Policy / Signature nào vừa bắn <code>Block / Terminate</code>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chuyển ngay Policy đó từ <code>Block</code> sang <code>Alert Only</code> (Workaround khẩn cấp khôi phục giao dịch trong 1 phút), sau đó phối hợp Dev/App xác minh và cập nhật Exception / Dynamic Profile chuẩn rồi mới bật lại Block!</td>
    </tr>
  </tbody>
</table>

### 4.2. Quy trình Làm việc Chuẩn với Hãng Imperva (Support, RMA & Escalation)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SLA</strong> <em>(Service Level Agreement)</em>: Cam kết mục tiêu thời gian phản hồi ban đầu của hãng theo mức độ sự cố (Sev 1–4).</li>
    <li><strong>RM</strong> <em>(Resolution Manager)</em>: Quản lý điều phối trực tiếp khi bấm <code>Escalate this case</code> trên Support Portal.</li>
    <li><strong>EDR</strong> <em>(Endpoint Detection and Response)</em>: Phần mềm bảo mật đầu cuối — <strong>cấm cài</strong> lên Appliance <code>M180/X4530</code> kẻo mất bảo hành!</li>
    <li><strong>OOB / IPMI</strong> <em>(Out-of-Band / Intelligent Platform Management Interface)</em>: Mạng quản trị phần cứng độc lập giúp soi lỗi nguồn/RAID/console kể cả khi OS treo.</li>
    <li><strong>SNMPv3</strong> <em>(Simple Network Management Protocol v3)</em>: Giao thức giám sát sức khỏe thiết bị có mã hóa &amp; xác thực về Zabbix.</li>
    <li><strong>CLI</strong> <em>(Command-Line Interface)</em>: Giao diện dòng lệnh SSH trên MX/GW/DB Server dùng khi xử lý sự cố khẩn cấp.</li>
  </ul>
</div>

Ghi nhớ đúng chuẩn từ [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md):
1. **Chỉ gửi qua Kênh Chính thức** (`https://support.imperva.com` hoặc Hotline Singapore **`+65-3158-4244`**) bởi **Authorized Customer Contact** — gửi email riêng cho kỹ sư quen sẽ **không được áp dụng SLA**!
2. **Chuẩn bị đủ 7 thông tin khi mở Case:** Customer-ID / Serial Number, Mã lỗi/cảnh báo, File log, Kịch bản tái hiện lỗi (*What tried → What happened → How occurred*), Phiên bản OS/Sản phẩm, Mức Severity (1–4), và **Business Justification** (bắt buộc cho Sev 1 & Sev 2).
3. **Nghiêm cấm cài phần mềm/Agent bên thứ ba** (Antivirus, EDR, Monitoring agent lạ) trực tiếp lên OS của thiết bị phần cứng `M180`/`X4530` — **Imperva có quyền từ chối hỗ trợ ngay lập tức** (Phụ lục A, mục 2.3.4i)!
4. **Quy tắc RMA:** Khi nhận máy thay thế trước (Advanced RMA 1 ngày làm việc), **bắt buộc gửi trả thiết bị lỗi trong vòng 10 ngày lịch** kèm mã RMA dán rõ ngoài thùng (Imperva trả cước 2 chiều). Quá hạn không trả sẽ bị Imperva xuất hóa đơn tính tiền!
5. **Leo thang sự cố (Escalation):** Nếu Case Sev 1/2 xử lý chậm hoặc không thỏa đáng, vào Portal mở đúng Case đó → bấm **`"Escalate this case"`** để một **Resolution Manager (RM)** đứng ra điều phối trực tiếp (không gửi gộp nhiều case trong 1 lần leo thang).

<div style="clear:both;"></div>

---

## 5. Bộ 15 Câu hỏi Phỏng vấn Thực chiến Vị trí Kỹ sư Triển khai & Tích hợp DB Security

Hãy luyện trả lời trôi chảy 15 câu hỏi kinh điển dưới đây — đây là những câu mà các Technical Lead / Manager ở các công ty SI hàng đầu và Ngân hàng hỏi đi hỏi lại nhiều nhất!

### Nhóm A: 5 Câu hỏi Nền tảng & Tư duy (Junior → Mid)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:6%;">Câu</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:34%;">Câu hỏi Phỏng vấn</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:60%;">Gợi ý Trả lời Ăn điểm Tuyệt đối</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>01</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Ngân hàng đã có Firewall mạng xịn và Oracle/MSSQL đã có sẵn Native Audit, tại sao còn tốn tiền mua Imperva DAM?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Nêu 3 ý sắt thép: (1) <strong>Firewall mạng (L3–L4) mù ở Tầng 7 SQL</strong>, không biết câu lệnh đang <code>SELECT</code> hay <code>DROP</code> bảng nào; (2) <strong>Native Audit</strong> tốn hiệu năng nặng trên DB, định dạng phân mảnh mỗi hãng một kiểu; (3) Quan trọng nhất là <strong>Separation of Duties (SoD)</strong>: DBA có thể tự tắt/xóa Native Audit của chính mình — vi phạm chuẩn NHNN/PCI-DSS!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>02</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Giải thích kiến trúc 3 lớp của Imperva DAM (Agent, Gateway, MX) và vai trò của DRA / DSF Hub?</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Agent</strong> cài trên DB thu thập nhẹ (~3–7% CPU), không phân tích nặng; <strong>Gateway (<code>X-series</code>)</strong> là bộ máy phân tích SQL, áp policy cảnh báo/chặn, chạy Cluster N+1; <strong>MX (<code>M180</code>)</strong> quản trị tập trung, báo cáo, đẩy SIEM/NAS; <strong>DRA</strong> dùng ML phát hiện 8 bất thường hành vi giảm noise cho SOC; <strong>DSF Hub (Sonar)</strong> hợp nhất On-prem + Cloud Agentless và tăng TPS Gateway lên 2.4–2.6×.</td>
    </tr>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>03</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Phân biệt <strong>Agent Global Mode</strong>, <strong>SPAN + Agent Local Mode</strong>, và <strong>Inline Bridge</strong>. Khi nào chọn cái nào?</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Global Mode:</strong> Agent bắt 100% (cả TLS 1.3 + local DBA) → chuẩn số 1 cho Bank hiện đại. <strong>SPAN + Local Mode:</strong> Gateway bắt mạng qua Switch, Agent chỉ bắt local DBA để giảm tải CPU DB cực lớn (nhưng chỉ dùng được khi mạng không bật TLS 1.3/PFS). <strong>Inline:</strong> chặn tức thời ở tầng mạng không cần Agent, bắt buộc có <strong>Hardware Fail-Open</strong> nhưng phức tạp và không thấy local DBA.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>04</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Vì sao cắm cổng SPAN và nạp cả Private Key của DB Server vẫn KHÔNG giải mã được <strong>TLS 1.3</strong>?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Vì TLS 1.3 (và TLS 1.2 ECDHE) bắt buộc cơ chế <strong>Perfect Forward Secrecy (PFS)</strong>: hai bên dùng Diffie-Hellman tạo Session Key tạm thời riêng cho từng phiên. Private Key chỉ dùng để ký xác thực danh tính lúc bắt tay chứ <strong>không tham gia giải mã Session Key</strong>. Muốn thấy SQL bắt buộc dùng <strong>Imperva Agent</strong> đọc trong bộ nhớ DB sau khi giải mã.</td>
    </tr>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>05</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Trong Firewall Port Matrix, Source Port điền gì? Khi test <code>nc -zv</code> thấy <code>Connection timed out</code> khác gì <code>Connection refused</code>?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Source Port luôn để <strong><code>ANY</code></strong> (vì là Ephemeral Port ngẫu nhiên 32768–65535), chỉ cố định Destination Port và mở 1 chiều khởi tạo vì Stateful Firewall tự mở chiều về. <code>Timed out</code> = Firewall đang <strong>DROP</strong> hoặc sai Routing (gọi đội Network); <code>Refused</code> = Firewall đã thông, gói tin đã tới máy đích nhưng <strong>dịch vụ chưa bật / sai port</strong> (tự check <code>ss -tulpn</code> trên máy đích!).</td>
    </tr>
  </tbody>
</table>

### Nhóm B: 5 Câu hỏi Triển khai & Tích hợp Thực tế (Mid → Senior)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:6%;">Câu</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:34%;">Câu hỏi Phỏng vấn</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:60%;">Gợi ý Trả lời Ăn điểm Tuyệt đối</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>06</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Trước khi cài Imperva Agent lên 1 máy chủ Oracle Production của Ngân hàng, bạn phải kiểm tra những gì (Pre-check)?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">5 bước vàng: (1) Chạy <code>uname -a</code>, <code>cat /etc/os-release</code> đối chiếu <strong>Compatibility Matrix</strong> (đặc biệt phiên bản Linux Kernel!); (2) Kiểm tra RAM/CPU/Disk trống (<code>df -h</code>, <code>free -m</code>); (3) Test thông cổng <code>nc -zv</code> từ DB Server tới cả Primary &amp; Secondary Gateway; (4) Xin lịch Change Window + xác nhận bản backup/rollback với DBA; (5) Cài trên UAT/Staging trước rồi mới lên Production!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>07</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Bài toán <strong>Connection Pooling</strong> là gì? Imperva giải quyết bằng công nghệ nào?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">App Server mở sẵn một bể kết nối dùng chung 1 tài khoản kỹ thuật (vd <code>core_app_user</code>) cho hàng nghìn nhân viên giao dịch → dưới DB không biết nhân viên thật nào vừa xem số dư VIP! Imperva dùng <strong>Universal User Tracking (UUT)</strong> kết hợp đọc <em>Application User Context</em> (hoặc tương quan WAF + DBF) để ánh xạ ngược về đúng tên người dùng thật trên tầng ứng dụng.</td>
    </tr>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>08</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Khách hàng kêu đẩy log từ Imperva sang SIEM bị quá tải EPS (hội chứng Noise) và tốn tiền license SIEM. Bạn xử lý sao?</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Tuyệt đối không đẩy 100% raw Audit SQL vào SIEM!</strong> Tách rõ 2 luồng: (1) Toàn bộ Raw Audit lưu trữ dài hạn 3–5 năm ra kho <strong>NAS/NFS</strong> (chi phí rất rẻ) để phục vụ kiểm toán/forensic; (2) Chỉ đẩy sang SIEM các <strong>Security Alerts đã tinh chỉnh</strong>, sự kiện đặc quyền (DBA/DDL/DCL), và các <strong>Incidents ưu tiên đã qua DRA Machine Learning</strong> (giảm 99% nhiễu!).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>09</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Làm sao thuyết phục Đội DBA đang rất "sợ" và phản đối việc cài Imperva Agent lên máy chủ Core Banking?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Nói bằng số liệu &amp; cơ chế an toàn: (1) Agent không phân tích SQL nặng nên chỉ ăn <strong>~3%–7% CPU</strong> (nhẹ hơn nhiều so với bật Native Audit full!); (2) Có cơ chế <strong>CPU Threshold Fail-safe (Auto-Bypass)</strong> tự nhả nếu DB chạm ngưỡng tải cao; (3) Triển khai trước ở chế độ <em>Alert Only (Passive)</em> trên UAT để DBA tự đo hiệu năng ký xác nhận trước khi lên Prod; (4) Luôn tuân thủ Compatibility Matrix trước khi vá OS.</td>
    </tr>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>10</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Khi tích hợp với AD/LDAP, NTP, NAS NFS và Zabbix, các lỗi thường gặp nhất là gì?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">(1) <strong>LDAPS 636:</strong> quên import Root CA của Bank vào MX hoặc sai <em>Base DN / Bind DN</em>; (2) <strong>NTP 123:</strong> lệch giờ giữa DB/MX/SIEM làm sai mốc điều tra; (3) <strong>NFS 2049:</strong> lỗi phân quyền <code>root_squash</code> hoặc quên cờ <code>_netdev</code> trong <code>fstab</code>; (4) <strong>SNMP:</strong> dùng SNMPv2c chuỗi community mặc định thay vì <strong>SNMPv3</strong> có mã hóa theo chuẩn Bank.</td>
    </tr>
  </tbody>
</table>

### Nhóm C: 5 Câu hỏi Sizing, Thiết kế HA & Xử lý Khủng hoảng (Senior)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#2e1065; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:6%;">Câu</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:34%;">Câu hỏi Phỏng vấn</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:60%;">Gợi ý Trả lời Ăn điểm Tuyệt đối</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>11</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Khách hàng có 22,000 TPS đỉnh và cần HA N+1. Mua <code>2 × X4530</code> (tổng 25,000 TPS) có đủ không?</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>KHÔNG ĐỦ!</strong> Vì <code>2 × X4530</code> chỉ gánh 25,000 TPS khi cả 2 máy cùng sống. Nếu 1 máy chết, máy còn lại chỉ chịu được <strong>12,500 TPS &lt; 22,000 TPS</strong> → quá tải rớt log! Để đạt chuẩn HA <code>N+1</code>, bắt buộc phải chọn <strong><code>3 × X4530</code></strong> (chết 1 còn 25,000 TPS) hoặc <strong><code>2 × X6530</code></strong> (chết 1 còn 25,000 TPS).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>12</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Sự khác biệt lớn nhất về phần cứng giữa gói <code>Enhanced Support</code> và <code>Premium Support</code> của Imperva?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Cả hai đều hỗ trợ 24×7×365 và Unlimited Contacts, nhưng về bảo hành thiết bị: <code>Enhanced</code> chỉ là <strong>Standard Hardware Replacement</strong> (gửi máy hỏng đi trước rồi đợi tối đa 10 ngày làm việc, trừ HDD), còn <code>Premium</code> có <strong>Advanced Hardware Replacement</strong> — Imperva gửi trước thiết bị thay thế bằng đường hàng không ưu tiên trong vòng <strong>1 ngày làm việc</strong> cho toàn bộ máy, non-FRU và FRU!</td>
    </tr>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>13</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Nếu cắm Inline mà mạng Bank có 2 Core Switch gây <strong>Asymmetric Routing</strong> thì chuyện gì xảy ra?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Chiều đi <code>SYN</code> qua GW1, chiều về <code>SYN-ACK</code> rẽ sang Switch B không qua GW1 → GW1 thấy phiên TCP không hợp lệ nên <strong>DROP gói tin làm sập kết nối ứng dụng Core Banking!</strong> Cách xử lý: bắt buộc định tuyến đối xứng hoặc chuyển sang mô hình <strong>Agent Global Mode</strong> (miễn nhiễm hoàn toàn với Asymmetric Routing).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>14</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Khách hàng đòi cài thêm Agent EDR / Antivirus của hãng X lên máy chủ cứng Imperva <code>M180</code> để tuân thủ chính sách nội bộ. Bạn xử lý thế nào?</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>Từ chối khéo bằng dẫn chứng văn bản chính thức của hãng!</strong> Trích Phụ lục A mục 2.3.4i trong <em>Imperva Customer Support Guide 2024</em>: Imperva <strong>nghiêm cấm cài third-party agents</strong> lên Appliance (gây mất ổn định và làm mất quyền được hãng hỗ trợ). Giải pháp thay thế chuẩn: thiết bị Imperva vốn là OS gia cố cứng (Hardened Appliance) và giám sát từ bên ngoài qua <strong>SNMPv3 + Syslog SIEM</strong>.</td>
    </tr>
    <tr>
      <td style="padding:9px 8px; border:1px solid #334155; text-align:center;"><strong>15</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Bạn mở Case Severity 1 trên hệ thống UAT lúc 2 giờ sáng, tại sao Imperva không phản hồi trong vòng &lt; 1 giờ?</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Theo <em>Customer Support Guide 2024</em>, mục <em>Exceptions to severity levels</em>: mức Severity 1 chỉ áp dụng cho môi trường <strong>Production</strong>! Mọi sự cố trên hệ thống <strong>Phi sản xuất (UAT/Test/Dev)</strong> tự động bị <strong>hạ 1 cấp nghiêm trọng</strong> (Sev 1 → Sev 2, phản hồi 2 giờ). Ngoài ra, nếu khách hàng mua gói Standard Support thì ngoài giờ hành chính sẽ được dời sang 8:00 sáng ngày làm việc kế tiếp!</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Cheat Sheet Các Con Số "Vàng" Cần Thuộc Lòng Trước Giờ Phỏng Vấn

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:30%;">Hạng mục</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:70%;">Con số chính xác 100% theo tài liệu Imperva 2024</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Gateway <code>X2530 / X4530 / X6530</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Standard TPS: <strong>6,900 / 12,500 / 25,000</strong> | Với DSF Hub: <strong>18,000 / 30,000 / 60,000</strong> (tăng 2.4–2.6×) | Agents đi kèm: <strong>25 / 50 / 100</strong> | VA đi kèm: <strong>100 / 200 / 400</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Thông số vật lý (<code>X-series</code> &amp; <code>M180</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>2U</strong> • <strong>128GB DDR4</strong> • <strong>2×4TB RAID 1</strong> hot-swap • <strong>2×550W PSU</strong> hot-swap • <strong>210W</strong> • <strong>570 BTU</strong> • <strong>24.5 kg</strong> • Quản trị: 2×GbE + <strong>1×IPMI</strong> + Serial RJ45.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Hiệu năng Imperva Agent</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tiêu thụ trung bình <strong>~3% – 7% CPU</strong> trên DB Server; hỗ trợ ngưỡng <em>CPU Threshold Auto-Bypass</em>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SLA Phản hồi (Software &amp; Appliances)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Sev 1 Critical: <strong>&lt; 1 giờ</strong> (24×7) | Sev 2 High: <strong>2 giờ</strong> (24×7, gồm cả lỗi cài đặt!) | Sev 3 Medium: <strong>4 giờ</strong> | Sev 4 Low: <strong>1 ngày LV</strong>.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>RMA &amp; Phí Khôi phục Hỗ trợ</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Advanced RMA (Premium): <strong>1 ngày làm việc</strong> | Standard RMA: <strong>10 ngày làm việc</strong> | Hạn trả hàng lỗi: <strong>10 ngày lịch</strong> | Auto-close case: <strong>7 ngày</strong> không phản hồi | Reinstatement Fee: <strong>20%</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Các Cổng Mạng Cốt lõi</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">MX GUI: <code>8083</code> | SSH: <code>22</code> | Oracle/MSSQL/PG: <code>1521/1433/5432</code> | Syslog: <code>514/6514</code> | LDAPS: <code>636</code> | NFSv4: <code>2049</code> | NTP: <code>123</code> | SNMP: <code>161/162</code> | IPMI: <code>443/623</code>.</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra Tốt nghiệp (Active Recall & Thiết kế Mở rộng)

### A. 5 Tình huống Phản biện Thực tế (Bảo vệ Đồ án trước Hội đồng Ngân hàng ABC)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>CFO</strong> <em>(Chief Financial Officer)</em>: Giám đốc Khối Tài chính — người chất vấn tính tối ưu chi phí của bảng BOM.</li>
    <li><strong>LACP / vPC / MLAG</strong> <em>(Link Aggregation Control Protocol / Virtual PortChannel / Multi-Chassis Link Aggregation)</em>: Gom nhiều cổng mạng chạy song song và đấu chéo lên 2 Switch chống lỗi đơn.</li>
    <li><strong>VIP / VRRP / ARP</strong> <em>(Virtual IP / Virtual Router Redundancy Protocol / Address Resolution Protocol)</em>: IP ảo nổi của cụm MX HA, giao thức dự phòng chuyển IP và phân giải IP–MAC (bị xung đột khi Split-Brain).</li>
    <li><strong>VLAN</strong> <em>(Virtual Local Area Network)</em>: Mạng cục bộ ảo cô lập vùng DB, vùng quản trị DAM và vùng OOB/IPMI.</li>
    <li><strong>RBAC / SoD</strong> <em>(Role-Based Access Control / Separation of Duties)</em>: Phân quyền theo vai trò &amp; tách biệt trách nhiệm (SOC xem báo cáo không được tắt Policy).</li>
    <li><strong>AWS RDS</strong> <em>(Amazon Web Services Relational Database Service)</em>: Dịch vụ CSDL quản trị sẵn trên đám mây AWS (không cài được Agent).</li>
  </ul>
</div>

1. **[Sizing & Ngân sách]:** Giám đốc Khối Tài chính của Ngân hàng ABC hỏi: *"Tại sao em thiết kế <code>3 × X4530</code> (tổng 150 Agents) trong khi Ngân hàng chỉ có 35 DB? Sao không mua <code>2 × X2530</code> (50 Agents) cho rẻ hơn?"* — Bạn sẽ dùng phép tính nào trong Datasheet để phản biện dứt điểm trong 30 giây?
2. **[Kỹ thuật Mạng]:** Đội Hạ tầng DC vừa báo: *"Tủ Rack của Security Zone chỉ còn cổng đồng 1GbE RJ45, hết cổng quang 10G rồi, hay cứ đặt cấu hình mặc định 8×GbE Copper của X4530 cũng được nhỉ?"* — Hãy kiểm tra xem 22,000 TPS (hoặc lúc Failover) chạy qua Bonding đồng 1GbE hay quang 10GbE có những điểm gì cần lưu ý trong hồ sơ Site Survey & BOM?
3. **[Vận hành UAT]:** Khi chạy `TC-09` (tắt `MX-01 Primary` kiểm tra HA Failover), nếu cả `MX-01` lẫn `MX-02` bỗng cùng nhận mình là `ACTIVE` và tranh nhau giữ VIP `10.20.99.10` thì đó là hiện tượng gì? Nguyên nhân thường do đâu?
4. **[Tuân thủ & Quản trị]:** Kiểm toán viên nội bộ hỏi: *"Nếu một nhân viên SOC có tài khoản xem báo cáo trên MX nhưng lại lén tắt một Policy giám sát thì sao?"* — Bạn trả lời dựa trên cơ chế phân quyền nào (`TC-12`) và dấu vết gì còn lưu lại trên MX?
5. **[Hỗ trợ Hãng]:** Sau 1 năm vận hành, Ngân hàng ABC quên gia hạn hợp đồng hỗ trợ 2 tháng rồi mới xin gia hạn lại. Theo *Customer Support Guide 2024*, ngoài phí năm mới họ sẽ phải chịu thêm những khoản nào?

<div style="clear:both;"></div>

### B. Bài tập Mini Thiết kế Mở rộng (Giai đoạn 2 — Năm 2027)
Sang năm 2027, Ngân hàng ABC mở thêm mảng **Digital Banking trên AWS (Amazon RDS PostgreSQL + Aurora) và Azure SQL** đồng thời tải On-premises tăng từ `22,000 TPS` lên `48,000 TPS`.
👉 Hãy đề xuất **1 kiến trúc nâng cấp tối ưu chi phí nhất** dựa trên **DSF Hub (Sonar) + Agentless Gateways** sao cho **KHÔNG CẦN vứt bỏ 3 con `X4530` đã mua ở Giai đoạn 1**! *(Gợi ý: tra lại thông số `DAM TPS with DSF Hub` của `X4530`!)*

---

## 8. Checklist Tốt nghiệp Toàn khóa (Ready for Bank Production!)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>FAT / UAT / ATP</strong> <em>(Factory / User Acceptance Testing / Acceptance Test Procedure)</em>: 3 mốc kiểm thử xuất xưởng, kiểm thử người dùng &amp; nghiệm thu bàn giao dự án.</li>
    <li><strong>AD / LDAPS</strong> <em>(Active Directory / LDAP over SSL/TLS)</em>: Hệ thống quản lý tài khoản doanh nghiệp xác thực mã hóa qua cổng TCP 636.</li>
    <li><strong>PAM / ITSM</strong> <em>(Privileged Access / IT Service Management)</em>: Két quản lý tài khoản đặc quyền &amp; hệ thống phiếu Change Ticket (ServiceNow).</li>
    <li><strong>NTP / NFSv4</strong> <em>(Network Time Protocol / Network File System v4)</em>: Đồng bộ giờ chuẩn toàn cụm (UDP 123) &amp; kho lưu trữ log dài hạn (TCP 2049).</li>
    <li><strong>ADC</strong> <em>(Application Defense Center)</em>: Trung tâm cập nhật chữ ký tấn công &amp; lỗ hổng bảo mật định kỳ của Imperva.</li>
  </ul>
</div>

- [ ] Tự tin bóc tách **Sizing & BOM** cho bất kỳ đề bài Ngân hàng nào dựa trên TPS đỉnh, số lượng DB, HA `N+1`, Card mạng quang/đồng và gói hỗ trợ `Premium`.
- [ ] Tự tay vẽ được kiến trúc **LLD**, lập **IP Allocation Plan** và **Firewall Port Matrix** đầy đủ, không thiếu port và luôn để Source Port = `ANY`.
- [ ] Xây dựng và dẫn dắt được trọn vẹn **15 Test Cases nghiệm thu (UAT / ATP)** với khách hàng.
- [ ] Bình tĩnh xử lý **6 tình huống sự cố khẩn cấp** trong Runbook và nắm chắc luật làm việc với Hãng Imperva (SLA, RMA 1 ngày vs 10 ngày, hạn trả 10 ngày lịch, cấm third-party agents, Escalation).
- [ ] Trả lời lưu loát toàn bộ **15 câu hỏi phỏng vấn** từ Junior đến Senior — sẵn sàng chinh phục vị trí **Kỹ sư Triển khai & Tích hợp DB Security**!
- [ ] Biết dùng từ điển tra cứu nhanh tại [02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md](file:///d:/Engify/docs/security_db/02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md) mỗi khi gặp thuật ngữ lạ trong tài liệu dự án thật.

<div style="clear:both;"></div>

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

> **Lưu ý:** Bộ **15 Câu hỏi Phỏng vấn ở Mục 5** đã đi kèm sẵn gợi ý trả lời chuẩn ngay trong bảng. Mục 9 dưới đây cung cấp đáp án hoàn chỉnh, số liệu Datasheet đối chiếu từng dòng và lời khuyên phản biện trước Hội đồng Ngân hàng cho toàn bộ **5 Tình huống Phản biện (Mục 7A)** và **Bài tập Thiết kế Mở rộng Giai đoạn 2 (Mục 7B)**.

### Phần A: Đáp án 5 Tình huống Phản biện trước Hội đồng Ngân hàng ABC

<details>
<summary><strong>Xem đáp án Câu 1 (Sizing &amp; Ngân sách — Phản biện CFO trong 30 giây: <code>3 × X4530</code> vs <code>2 × X2530</code>)</strong></summary>

#### 1. Đáp án chốt (Câu trả lời 30 giây cho Giám đốc Khối Tài chính)
> *"Thưa anh/chị, khi tính cấu hình phần cứng Gateway DAM, ta bắt buộc phải đáp ứng **ĐỒNG THỜI 2 thông số**: số lượng DB Agents (`35 DB`) **VÀ** lưu lượng đỉnh giờ cao điểm (`22,000 TPS`) trong kịch bản chịu lỗi **HA `N+1`** (hỏng 1 thiết bị vẫn phải gánh đủ 100% tải). Với Ngân hàng ABC, nút cổ chai quyết định là **`22,000 TPS`**, không phải 35 DB! Nếu mua `2 × X2530` (chỉ `6,900 TPS`/máy), tổng cả 2 máy khi còn sống mới đạt `13,800 TPS` — **thiếu ngay 8,200 TPS ngay ngày thường**, và khi hỏng 1 máy chỉ còn **`6,900 TPS`** (đáp ứng chưa tới **31% tải đỉnh**), chắc chắn gây quá tải rớt log Audit và mất tuân thủ NHNN/PCI-DSS! Để đạt chuẩn HA `N+1` cho `22,000 TPS`, phương án tối ưu nhất là **`3 × X4530`** (`12,500 TPS`/máy → hỏng 1 máy vẫn còn **`25,000 TPS > 22,000 TPS`**), đồng thời tặng sẵn `150 Agents` dư địa miễn phí cho 3–5 năm mở rộng tiếp theo!"*

#### 2. Bảng phép tính đối chiếu 100% theo Datasheet Imperva 2024

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:22%;">Phương án Gateway</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:center; width:16%;">TPS / 1 máy</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:center; width:16%;">Tổng TPS (Sống đủ)</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:center; width:20%;">TPS khi hỏng 1 máy (<code>N+1</code>)</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:26%;">Kết luận vs Yêu cầu <code>22,000 TPS</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>2 × X2530</code></strong> (50 Agents)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">6,900</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">13,800</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>6,900 TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">TRƯỢT NẶNG</span> (Thiếu tải ngay cả khi chưa hỏng!)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>2 × X4530</code></strong> (100 Agents)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">12,500</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">25,000</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>12,500 TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">TRƯỢT HA N+1</span> (Hỏng 1 máy là quá tải!)</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>3 × X4530</code></strong> (150 Agents)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">12,500</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">37,500</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>25,000 TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">ĐẠT TỐI ƯU</span> (Hỏng 1 vẫn còn 2 máy chia tải!)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>2 × X6530</code></strong> (200 Agents)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">25,000</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">50,000</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>25,000 TPS</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đạt HA N+1, nhưng hỏng 1 thì 100% tải dồn vào 1 máy duy nhất.</td>
    </tr>
  </tbody>
</table>

*(Ghi chú thêm: Nếu cố dùng `X2530` để đạt HA `N+1` cho `22,000 TPS` thì phải mua tới **`5 × X2530`** — `4 × 6,900 = 27,600 TPS` — tốn tới **10U tủ Rack**, điện/nhiệt/bảo trì cao hơn rất nhiều và đắt hơn hẳn `3 × X4530`!)*

#### 3. Bẫy hay nhầm
- Bẫy cổ điển của người mới làm Pre-sales/BOM là chỉ nhìn cột **Agents đi kèm (`25 / 50 / 100`)** thấy `2 × 25 = 50 > 35 DB` là chốt ngay `X2530`, quên mất **TPS ở chế độ chịu lỗi `N+1`** mới là giới hạn cứng về CPU/bộ nhớ xử lý của Gateway!

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Kỹ thuật Mạng — Chạy 22,000 TPS qua Bonding đồng 1GbE mặc định vs Quang 10GbE)</strong></summary>

#### 1. Đáp án chốt
- **Có thể tạm chạy được bằng cấu hình mặc định `Slot 1: 8×GbE Copper` (Bonding LACP nhiều cổng 1GbE)** nếu tủ Rack thực sự cạn cổng quang 10G ở thời điểm hiện tại — **NHƯNG bắt buộc phải tính kỹ điểm nghẽn lúc Failover/Burst, giới hạn của LACP trên 1 luồng TCP đơn, mật độ port đồng cần cấp, và giữ lộ trình nâng cấp card quang `Slot 2: 2×10GbE Fiber SR` trong BOM &amp; Site Survey!**

#### 2. Phân tích kỹ thuật sâu cho hồ sơ Site Survey &amp; BOM
1. **Ước tính băng thông thực tế ở `22,000 TPS` &amp; kịch bản Failover:**
   - Trong mô hình `Agent Global Mode`, lưu lượng truyền từ Agent về Gateway gồm câu SQL + metadata phiên + kết quả phản hồi (tùy độ lớn truy vấn, thường trung bình `~3–8 KB/TPS`, nhưng có thể vọt lên `>20 KB/TPS` ở các truy vấn `SELECT` báo cáo lớn hoặc batch cuối ngày).
   - Ở mức trung bình `~5 KB/TPS`: `22,000 TPS ≈ 110 MB/s ≈ 880 Mbps` toàn cụm. Chia đều cho 3 Gateway thì mỗi máy ~300 Mbps (nhẹ nhàng). **Tuy nhiên, khi 1 Gateway hỏng (Failover `N+1`)**, mỗi Gateway còn lại gánh `11,000 TPS` (`~440–900+ Mbps` khi có burst cuối tháng/giờ cao điểm) → **rất dễ chạm trần bão hòa `1 Gbps` nếu chỉ chạy 1 cổng đồng!**
2. **Bẫy kỹ thuật của Bonding LACP (802.3ad) trên cổng 1GbE:**
   - LACP **không cộng gộp băng thông cho một luồng TCP đơn lẻ**! Một Agent (1 cặp IP/Port nguồn–đích) chỉ đi trên **duy nhất 1 cổng vật lý `1GbE`** theo thuật toán băm (*hash*). Nếu 1 cụm Oracle RAC Core Banking bắn lưu lượng cực lớn trên số ít phiên Agent, luồng đó vẫn có thể bị nghẽn cổ chai ở mức 1 Gbps dù đã bond 4 cổng!
   - Để chia tải tối ưu nhất giữa 35 DB Server khác IP, bắt buộc cấu hình bonding với thuật toán băm **L3+L4 (`layer3+4`)** và đấu chéo lên **2 Switch khác nhau (vPC / MLAG)** để tránh điểm lỗi đơn ở tầng Switch.
3. **4 Điểm BẮT BUỘC ghi rõ trong biên bản Site Survey &amp; BOM nếu chốt dùng đồng 1GbE:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:28%;">Hạng mục Site Survey / BOM</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:36%;">Dùng mặc định <code>8×GbE Copper</code></th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:36%;">Dùng tùy chọn <code>2×10GbE Fiber SR</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Số cổng Switch DC phải cấp / 1 GW</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Rất nhiều!</strong> Tối thiểu <code>2–4×1GbE</code> (Data Bonding) + <code>2×1GbE</code> (Mgmt) + <code>1×1GbE</code> (IPMI) = <strong>5–7 port đồng/máy</strong> (15–21 port cho 3 GW!).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Gọn: <code>2×10G quang</code> (Data Bonding) + <code>2×1GbE</code> (Mgmt) + <code>1×1GbE</code> (IPMI).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Khả năng chịu Burst &amp; Mở rộng 2027</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hạn chế ở 1 Gbps/luồng; lên <code>48,000 TPS</code> (DSF Hub) sẽ <strong>nghẽn chắc chắn</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Thoải mái 10–20 Gbps</span>, sẵn sàng cho tăng trưởng 5 năm.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Xử lý linh hoạt theo Datasheet <code>X4530</code></strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;" colspan="2"><code>X4530</code> có <strong>2 khe cắm (Slot 1 &amp; Slot 2)</strong>! Nếu Bank chưa có cổng 10G ngay lúc này, giữ nguyên <code>Slot 1: 8×GbE Copper</code> (chạy Bonding 4×1GbE + Cat6A), đồng thời ghi biên bản <strong>điều chỉnh so với RFP</strong> (yêu cầu ban đầu là 10GbE SR) và khuyến nghị dự phòng mua bổ sung card <strong><code>Slot 2: 2×10GbE Fiber SR</code></strong> khi DC bổ sung Switch 10G!</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- Quên đếm **cổng Management (`2×GbE`) và IPMI (`1×GbE`)** khi khảo sát tủ Rack, hoặc quên làm **Biên bản xác nhận thay đổi so với RFP** (RFP ban đầu ghi rõ *mạng quang 10GbE Fiber SR* — nếu tự ý giao hàng thiếu card quang mà không có văn bản xác nhận của Bank, đến ngày nghiệm thu ATP sẽ bị **từ chối thanh toán** vì giao sai cấu hình hợp đồng!).

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Vận hành UAT — Hiện tượng cả <code>MX-01</code> &amp; <code>MX-02</code> cùng lên <code>ACTIVE</code> trong <code>TC-09</code>)</strong></summary>

#### 1. Đáp án chốt
- Đây là hiện tượng kinh điển và cực kỳ nguy hiểm trong cụm HA: **Split-Brain (Não đôi / Phân tách cụm HA)** — cả hai node `MX-01` và `MX-02` đều tự coi mình là `Primary/ACTIVE` và cùng tranh giành địa chỉ VIP `10.20.99.10`!
- **Hậu quả:** Gây **xung đột IP / ARP flapping** trên mạng VLAN 99 (GUI chập chờn lúc vào node này lúc văng sang node kia), và nghiêm trọng hơn cả là **phân kỳ / hỏng dữ liệu (Data Divergence &amp; Corruption)** do 2 cơ sở dữ liệu cấu hình/audit trên `MX-01` và `MX-02` bị ghi độc lập khác nhau!

![Sơ đồ sự cố Split-Brain cụm MX HA trong TC-09 và quy trình khôi phục 3 bước](./assets/bai12-ans-mx-splitbrain-and-rbac-flow.svg)

#### 2. 4 Nguyên nhân gốc rễ thường gặp nhất khi chạy UAT `TC-09`
1. **Đứt hoặc bị chặn đường Heartbeat / HA Sync giữa `MX-01` (`.99.11`) và `MX-02` (`.99.12`):** Ví dụ trong lúc test `TC-09`, kỹ thuật viên lại rút nhầm cáp kết nối HA giữa 2 máy thay vì tắt hẳn nguồn `MX-01`, hoặc Firewall/ACL/Switch chặn gói tin Heartbeat/VRRP. Khi `MX-02` không nghe thấy nhịp tim của `MX-01` quá thời gian timeout, nó tưởng `MX-01` đã chết nên tự lên `ACTIVE`, trong khi `MX-01` vẫn đang sống khỏe!
2. **Thiếu cơ chế trọng tài / kiểm tra kết nối mạng (*Quorum / Gateway Ping Monitor*):** Nếu không cấu hình kiểm tra khả năng ping tới Default Gateway VLAN 99 để tự hạ cấp khi mất kết nối mạng, node bị cô lập vẫn cứ giữ vai trò `ACTIVE`.
3. **Cấu hình Auto-Failback / Preemption không hợp lý:** Khi `MX-01` khởi động lại sau bài test tắt nguồn, trạng thái đồng bộ dữ liệu chưa hoàn tất nhưng cấu hình ép `MX-01` tự động giật lại VIP từ `MX-02`.
4. **Quá tải CPU/Disk I/O trên `MX-01`:** Hệ thống bị treo tạm thời làm gói Heartbeat gửi trễ vượt ngưỡng timeout khiến `MX-02` tưởng nhầm `MX-01` đã chết (*False-Dead Detection*).

#### 3. Quy trình xử lý ngay tại hiện trường UAT
- **Bước 1 (Cô lập tức thì):** Ngắt kết nối mạng (hoặc dừng dịch vụ HA) trên 1 node — giữ lại duy nhất node đang có dữ liệu mới nhất làm `ACTIVE` để chấm dứt ngay xung đột VIP `10.20.99.10`.
- **Bước 2 (Sửa nguyên nhân gốc):** Kiểm tra kết nối vật lý, Switch port, VLAN/ACL đường HA Heartbeat giữa `.99.11 ↔ .99.12` và kiểm tra log HA trên MX.
- **Bước 3 (Đồng bộ lại sạch sẽ):** Chạy quy trình **HA Re-sync** từ node Active chuẩn sang node Standby theo đúng *Imperva MX HA Administration Guide*, xác nhận trạng thái `Synchronized` xanh 100% rồi mới thực hiện lại `TC-09` (tắt hẳn nguồn `MX-01` qua IPMI hoặc lệnh `impctl` / `shutdown` đúng chuẩn)!

#### 4. Bẫy hay nhầm
- Khi thấy cả 2 node cùng `ACTIVE`, nhiều bạn vội vàng khởi động lại cả 2 máy cùng lúc mà không kiểm tra node nào đang chứa bản Policy/Audit mới hơn → dễ gây mất dữ liệu mới nhất hoặc làm lỗi đồng bộ cơ sở dữ liệu nội bộ của MX!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Tuân thủ &amp; Quản trị — Nhân viên SOC lén tắt Policy trên MX: RBAC &amp; Audit Trail)</strong></summary>

#### 1. Đáp án chốt
Hệ thống bảo vệ theo **2 lớp phòng vệ chặt chẽ (*Ngăn chặn từ gốc + Không thể chối bỏ*)**:
1. **Lớp Ngăn chặn (`TC-12` — RBAC + AD/LDAPS + SoD):** Nhân viên SOC thuộc nhóm xem báo cáo (*Auditor / SOC Read-Only*) **KHÔNG THỂ tắt hay sửa Policy được!** Nhờ cơ chế phân quyền theo vai trò (**RBAC**) gắn với nhóm **Active Directory qua LDAPS (`TCP 636`)**, toàn bộ quyền ghi/sửa/xóa Policy bị chặn hoàn toàn cả trên Web GUI lẫn API (`403 Forbidden`).
2. **Lớp Phát hiện &amp; Dấu vết bất biến (MX System Events / Admin Audit Trail → QRadar SIEM):** Kể cả khi một tài khoản có quyền cao nhất (như *DAM Policy Admin*) cố tình tắt Policy, mọi hành động quản trị đều bị ghi vết chi tiết vào **MX System Events (Admin Audit Log)** và **đẩy realtime sang IBM QRadar SIEM (`TCP 6514 TLS`)**, lập tức nổ cảnh báo **Critical** — người thao tác **không thể xóa dấu vết đã bay sang QRadar**!

![Sơ đồ phòng vệ 2 lớp RBAC qua AD/LDAPS 636 và dấu vết MX System Events đẩy realtime sang QRadar SIEM](./assets/bai12-ans-mx-splitbrain-and-rbac-flow.svg)

#### 2. Bảng Ma trận Phân quyền RBAC &amp; Dấu vết Kiểm toán trên MX (Đạt chuẩn SoD)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:24%;">Nhóm Vai trò AD (RBAC)</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:38%;">Phạm vi Quyền hạn được cấp trên MX</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:38%;">Kiểm soát SoD &amp; Dấu vết lưu lại</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Auditor / SOC Analyst</strong><br><em>(Read-Only)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ được xem Dashboard, Alerts, Audit Logs và xuất báo cáo định kỳ. <strong>Bị khóa cứng</strong> mọi thao tác tạo/sửa/tắt/xóa Policy hoặc Agent.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Không thể can thiệp chính sách giám sát; mọi lần đăng nhập/truy vấn báo cáo vẫn được ghi vết theo <strong>tên AD cá nhân</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DAM Policy Admin</strong><br><em>(Vận hành ATTT)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cấu hình Policy, Action Set, quản lý Gateway/Agent theo Ticket được duyệt.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mọi thay đổi (<em>ai sửa, từ IP nào, lúc mấy giờ, tên Policy nào bị đổi từ Enabled → Disabled</em>) ghi vào <strong>MX System Events</strong> và bắn realtime sang <strong>QRadar SIEM</strong> → Kiểm toán/Trưởng phòng ATTT nhận cảnh báo tức thì!</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tài khoản <code>admin</code> cục bộ</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ dùng khẩn cấp (<em>Break-glass</em>) khi AD sập; mật khẩu cất kín trong <strong>PAM Vault</strong> có phê duyệt 2 lớp.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cấm tuyệt đối dùng chung tài khoản <code>admin</code> cho vận hành hằng ngày (tránh mất trách nhiệm giải trình cá nhân!).</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- Nhiều dự án làm rất tốt việc đẩy *Database Audit Alerts* sang QRadar SIEM nhưng lại **quên bật đẩy `MX System Events` (nhật ký hoạt động của chính quản trị viên MX)** sang SIEM! Khi Kiểm toán hỏi *"Ai giám sát chính người quản trị Imperva?"*, chỉ khi đã đẩy `System Events` sang SIEM độc lập bạn mới trả lời được 10/10 điểm!

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Hỗ trợ Hãng — Quên gia hạn hợp đồng hỗ trợ 2 tháng phải trả thêm những khoản nào?)</strong></summary>

#### 1. Đáp án chốt
Theo *Imperva Customer Support Guide 2024* (quy định khôi phục hợp đồng bị gián đoạn — *Reinstatement / Lapse in Support*), ngoài **phí gia hạn cho kỳ hỗ trợ năm mới**, Ngân hàng ABC bắt buộc phải thanh toán thêm **2 khoản phạt &amp; truy thu rất nặng**:
1. **Toàn bộ phí hỗ trợ truy thu cho thời gian gián đoạn (*Back-Maintenance / Lapsed Period Fee*):** Phải trả bù đủ 100% chi phí cho **2 tháng đã để quá hạn** (thời hạn hợp đồng được tính nối liền từ ngày hết hạn cũ, không được bỏ qua 2 tháng đó).
2. **Phí phạt Khôi phục Hỗ trợ (*Reinstatement Fee*) = `20%` của Phí Hỗ trợ hằng năm (*Annual Support Fee*)!**

#### 2. Bảng tổng hợp 3 khoản phải trả &amp; Rủi ro kỹ thuật trong 2 tháng đứt bảo trì

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:28%;">Khoản chi phí / Hệ lụy</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:72%;">Chi tiết theo <em>Imperva Customer Support Guide 2024</em></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Khoản 1: Phí năm mới</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">100% phí gia hạn gói <code>Premium Support</code> cho chu kỳ tiếp theo.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Khoản 2: Truy thu thời gian gián đoạn</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Trả bù toàn bộ chi phí của <strong>2 tháng bị đứt quãng</strong> tính từ ngày hết hạn cũ.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Khoản 3: Phí phạt Reinstatement</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Phạt thêm 20% phí Hỗ trợ hằng năm</span> để khôi phục quyền lợi!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Rủi ro vận hành trong 2 tháng đứt</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Không được mở Case Sev 1/2, <strong>không được hưởng RMA</strong> nếu hỏng <code>X4530 / M180</code>, ngừng nhận cập nhật chữ ký ADC và không tải được bản vá Agent cho Linux Kernel / Oracle RU mới!</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- Nhiều đơn vị mua sắm Ngân hàng nghĩ *"hết hạn 2 tháng không dùng hỗ trợ thì khi nào ký lại sẽ tiết kiệm được 2 tháng tiền"* — thực tế hoàn toàn ngược lại: **vừa mất quyền bảo vệ trong 2 tháng, vừa vẫn phải đóng bù 2 tháng đó, lại ăn thêm án phạt `20%`!** Vì vậy kỹ sư SI / AM cần chủ động gửi cảnh báo gia hạn trước tối thiểu **90–120 ngày** (đủ thời gian cho quy trình đấu thầu gia hạn của Ngân hàng).

</details>

---

### Phần B: Đáp án Bài tập Mini Thiết kế Mở rộng (Giai đoạn 2 — Năm 2027)

<details>
<summary><strong>Xem đáp án Bài tập Mini B (Nâng cấp 2027: 48,000 TPS + AWS RDS/Aurora + Azure SQL bằng DSF Hub mà KHÔNG bỏ <code>3 × X4530</code>)</strong></summary>

#### 1. Đáp án chốt — Chiến lược Kiến trúc Tối ưu Chi phí nhất (Bảo toàn 100% đầu tư Giai đoạn 1!)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DSF Hub</strong> <em>(Data Security Fabric Hub — Sonar)</em>: Nền tảng hợp nhất bảo mật dữ liệu On-prem + Multi-Cloud, giúp tăng 2.4× TPS cho <code>X4530</code>.</li>
    <li><strong>DBaaS / PaaS</strong> <em>(Database / Platform as a Service)</em>: CSDL quản trị sẵn trên Cloud (RDS, Aurora, Azure SQL) không cấp quyền OS cài Agent.</li>
    <li><strong>EC2 / VPC / VNet</strong> <em>(Elastic Compute Cloud / Virtual Private Cloud / Virtual Network)</em>: Máy chủ ảo AWS và mạng đám mây riêng trên AWS &amp; Azure.</li>
    <li><strong>VPN</strong> <em>(Virtual Private Network)</em>: Đường hầm mạng riêng mã hóa nối an toàn giữa Cloud và trung tâm dữ liệu On-premises.</li>
    <li><strong>UEBA / EPS</strong> <em>(User &amp; Entity Behavior Analytics / Events Per Second)</em>: Phân tích hành vi bất thường bằng AI và đơn vị lưu lượng bản quyền SIEM QRadar.</li>
    <li><strong>WORM</strong> <em>(Write Once, Read Many)</em>: Lưu trữ bất biến (Immutable Blob / NAS WORM) ngăn xóa sửa log kiểm toán dài hạn.</li>
  </ul>
</div>

- **Bước đột phá #1 — Bổ sung `DSF Hub (Sonar)` để kích hoạt tăng tốc `2.4×` cho chính `3 × X4530` hiện hữu:**
  - Theo Datasheet 2024, khi tích hợp **`DSF Hub (Sonar)`**, công suất **`DAM TPS with DSF Hub`** của mỗi con `X4530` tăng vọt từ **`12,500 TPS` → `30,000 TPS`/máy** (tăng **2.4×** nhờ offload toàn bộ gánh nặng lưu trữ, đánh chỉ mục và phân tích Audit khổng lồ sang cụm DSF Hub!).
  - **Kiểm tra bài toán tải mới `48,000 TPS` + HA `N+1` trên chính `3 × X4530` cũ:**
    - Tổng công suất toàn cụm: **`3 × 30,000 = 90,000 TPS`** (dư tải gần gấp đôi!).
    - Công suất khi **hỏng 1 máy (HA `N+1`)**: **`2 × 30,000 = 60,000 TPS > 48,000 TPS`** → **ĐẠT CHUẨN HA `N+1` 100% mà KHÔNG CẦN mua thêm hay vứt bỏ bất kỳ con Gateway phần cứng nào!**
- **Bước đột phá #2 — Bảo vệ Multi-Cloud PaaS (AWS RDS PostgreSQL, Aurora &amp; Azure SQL) bằng `DSF Agentless Gateways`:**
  - Do dịch vụ DBaaS/PaaS trên Cloud (RDS, Aurora, Azure SQL) **không cấp quyền OS/root để cài Imperva DB Agent**, ta triển khai các **DSF Agentless Gateways** (dạng VM/EC2 HA ngay trên VPC AWS và VNet Azure) để hút Native Cloud Audit Logs qua cơ chế **không cài Agent**, chuẩn hóa định dạng và đẩy tập trung về **DSF Hub**.
- **Bước đột phá #3 — Hợp nhất 1 Mặt phẳng Quản trị, Báo cáo &amp; Phân tích UEBA trên `DSF Hub (Sonar)`:**
  - `DSF Hub` hợp nhất luồng dữ liệu từ cả **On-premises (`MX + 3×X4530`)** lẫn **Multi-Cloud (`Agentless Gateways`)** → dùng chung 1 bộ báo cáo tuân thủ NHNN/PCI-DSS, 1 động cơ phân tích bất thường UEBA và chỉ đẩy cảnh báo ưu tiên về **IBM QRadar SIEM** (tiết kiệm EPS!).

<div style="clear:both;"></div>

#### 2. Bảng So sánh Tiến hóa Kiến trúc: Giai đoạn 1 (2026) → Giai đoạn 2 (2027)

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:24%;">Hạng mục kiến trúc</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:36%;">Giai đoạn 1 — 2026 (On-Premises)</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:40%;">Giai đoạn 2 — 2027 (Hybrid Multi-Cloud với DSF Hub)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tải đỉnh On-Premises</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>22,000 TPS</code> (35 DB)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong><code>48,000 TPS</code></strong> (mở rộng thêm DB On-prem, vẫn nằm trong hạn mức 150 Agents có sẵn!)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Cụm Gateway <code>3 × X4530</code></strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Standard: <code>12,500 TPS/máy</code> → N+1 = <code>25,000 TPS</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Giữ nguyên 100%!</span> Với DSF Hub: <code>30,000 TPS/máy</code> → <strong>N+1 = <code>60,000 TPS &gt; 48,000 TPS</code>!</strong></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Giám sát AWS RDS / Aurora</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chưa có</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DSF Agentless Gateway (AWS EC2 HA)</strong> thu thập qua <em>AWS CloudWatch Logs / Kinesis / S3</em> (không cần cài Agent).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Giám sát Azure SQL</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chưa có</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>DSF Agentless Gateway (Azure VM HA)</strong> thu thập qua <em>Azure Event Hubs / Diagnostic Settings</em> (không cần cài Agent).</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Nền tảng Hợp nhất &amp; Lưu trữ</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>2 × M180</code> (MX HA) + DRA + NAS NFSv4</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bổ sung <strong>DSF Hub (Sonar) HA Cluster</strong> gom cả On-prem + AWS + Azure; đẩy Alerts/UEBA về <strong>QRadar SIEM</strong>; lưu lạnh dài hạn trên NAS / S3 Glacier / Azure Immutable Blob.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Yêu cầu Mạng khi lên <code>48,000 TPS</code></strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>2 × 10GbE Fiber SR</code> (đã chuẩn bị sẵn ở BOM GĐ1)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Bắt buộc chạy 10GbE Fiber SR</strong> trên <code>3 × X4530</code> (vì khi Failover 1 GW phải gánh tới <code>24,000 TPS</code>!) + kết nối Site-to-Site VPN / AWS Direct Connect / ExpressRoute mã hóa TLS về DSF Hub.</td>
    </tr>
  </tbody>
</table>

#### 3. Sơ đồ Luồng Kiến trúc Mở rộng Giai đoạn 2 (2027)

![Kiến trúc mở rộng Giai đoạn 2 năm 2027 với DSF Hub](./assets/bai12-ans-mini-phase2-2027-dsf-hub.svg)

#### 4. Bẫy hay nhầm
- **Bẫy 1 (Đập đi xây lại tốn tiền oan):** Nhiều kỹ sư không nhớ cột **`DAM TPS with DSF Hub`** trong Datasheet, thấy tải tăng lên `48,000 TPS` liền vội đề xuất vứt bỏ `3 × X4530` đi mua mới `3 × X6530` — lãng phí hàng tỷ đồng của khách hàng!
- **Bẫy 2 (Đòi cài Imperva Agent lên AWS RDS / Azure SQL):** DBaaS trên Cloud không cho quyền SSH/root vào máy chủ OS phía dưới nên **không bao giờ cài được DB Agent** — bắt buộc phải dùng **DSF Agentless Gateways**!

</details>
