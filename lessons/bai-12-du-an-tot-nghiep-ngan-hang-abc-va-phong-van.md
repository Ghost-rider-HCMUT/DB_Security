# BÀI 12 (CAPSTONE PROJECT & INTERVIEW PREP): Dự án Tốt nghiệp "Ngân hàng ABC" (LLD + BOM + UAT + Runbook) & 15 Câu hỏi Phỏng vấn Thực chiến

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 4: Dự án Tốt nghiệp & Phỏng vấn
- **Mức độ:** Tổng hợp 100% kiến thức Toàn khóa → Đủ trình độ tự viết **LLD, BOM, UAT/ATP, Runbook** và chinh phục phỏng vấn **Kỹ sư Triển khai & Tích hợp DB Security (Junior → Senior)**
- **Tài liệu chuẩn đối chiếu trong máy:** [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md)

---

## 1. Mục tiêu Bài học & Đề bài Thực tế: Dự án "Ngân hàng ABC"

Một Kỹ sư Triển khai & Tích hợp DB Security giỏi không chỉ biết bấm nút trên giao diện MX, mà phải đủ năng lực bàn giao trọn bộ **3 hồ sơ "ăn tiền" nhất của một dự án Ngân hàng**:
1. **Hồ sơ 1 — Tài liệu Thiết kế Chi tiết (LLD — Low-Level Design) & Bảng Bóc tách Vật tư (BOM — Bill of Materials)** + **Quy hoạch IP** + **Firewall Port Matrix**.
2. **Hồ sơ 2 — Bộ Kịch bản Kiểm thử Nghiệm thu (UAT / ATP — User Acceptance Test)** để khách hàng ký biên bản nghiệm thu thanh toán dự án.
3. **Hồ sơ 3 — Sổ tay Vận hành & Xử lý Sự cố Khẩn cấp (Troubleshooting Runbook)** + Quy trình phối hợp Hãng (Support / RMA / Escalation).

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

1. **Loại bỏ SPAN / Network TAP:** Vì toàn bộ 35 DB đều bật **TLS 1.3 (bắt buộc PFS / ECDHE)**, Gateway cắm cổng SPAN không thể giải mã được kể cả khi nạp Private Key; đồng thời SPAN hoàn toàn "mù" với các phiên `sqlplus / as sysdba` (IPC/Bequeath) cục bộ của DBA trên 20 máy chủ Oracle RAC.
2. **Loại bỏ Inline Bridge:** Việc cắt cáp cắm Inline cho 35 máy chủ DB phân tán trên nhiều cụm RAC/AlwaysOn cực kỳ rủi ro về độ trễ, Asymmetric Routing và downtime bảo trì, đồng thời vẫn không bắt được local login của DBA nếu không cài thêm Agent.
3. **Chọn `Imperva Agent (Global Mode)` + Gateway Collector Cluster `N+1`:**
   - Bắt trọn **100% traffic** (cả TLS 1.3 sau khi giải mã trong bộ nhớ DB lẫn Local IPC của DBA).
   - Có khả năng **chặn / ngắt phiên vi phạm (Terminate / TCP RST)** theo chính sách bảo mật (vd chặn DBA dùng Toad/SQL Developer trái phép).
   - Tiêu tốn chỉ **~3%–7% CPU** vì mọi phân tích SQL nặng được đẩy về cụm Gateway phần cứng `X-series`, có ngưỡng bảo vệ **CPU Threshold Fail-safe** (tự động bypass nếu DB Server quá tải đột ngột).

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

> **Lựa chọn chốt cho Ngân hàng ABC:** Chọn **Phương án 1 (`3 × X4530`)** + **`2 × M180` (MX HA Active–Standby)** + **1 máy chủ `DRA`** (VM/Appliance) + **Card quang tùy chọn Slot 1: `2× 10GbE Fiber SR`** cho mỗi `X4530` + **Gói `Premium Support` 24×7×365**!
>
> **Tại sao BẮT BUỘC chọn `Premium Support` chứ không phải `Enhanced`?**
> Theo Bảng 4 (*Appliances – hardware replacement*) của [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md):
> - Gói `Standard` **chỉ áp dụng cho thiết bị Phi sản xuất (Non-production)** và chỉ hỗ trợ giờ hành chính (8AM–6PM).
> - Gói `Enhanced` có hỗ trợ 24×7×365, **NHƯNG** khi hỏng toàn bộ thiết bị hoặc linh kiện non-FRU/FRU khác (trừ HDD), chỉ được **Standard Hardware Replacement** (phải gửi máy hỏng sang Imperva trước rồi chờ tối đa **10 ngày làm việc** mới nhận máy sửa!).
> - Chỉ có gói **`Premium Support`** mới có **Advanced Hardware Replacement** cho **toàn bộ thiết bị, non-FRU và mọi FRU**: Imperva gửi máy thay thế **trước** bằng đường hàng không ưu tiên trong vòng **1 ngày làm việc** sau khi cấp mã RMA, kèm **Không giới hạn Người liên hệ Ủy quyền**!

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

Ghi nhớ đúng chuẩn từ [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md):
1. **Chỉ gửi qua Kênh Chính thức** (`https://support.imperva.com` hoặc Hotline Singapore **`+65-3158-4244`**) bởi **Authorized Customer Contact** — gửi email riêng cho kỹ sư quen sẽ **không được áp dụng SLA**!
2. **Chuẩn bị đủ 7 thông tin khi mở Case:** Customer-ID / Serial Number, Mã lỗi/cảnh báo, File log, Kịch bản tái hiện lỗi (*What tried → What happened → How occurred*), Phiên bản OS/Sản phẩm, Mức Severity (1–4), và **Business Justification** (bắt buộc cho Sev 1 & Sev 2).
3. **Nghiêm cấm cài phần mềm/Agent bên thứ ba** (Antivirus, EDR, Monitoring agent lạ) trực tiếp lên OS của thiết bị phần cứng `M180`/`X4530` — **Imperva có quyền từ chối hỗ trợ ngay lập tức** (Phụ lục A, mục 2.3.4i)!
4. **Quy tắc RMA:** Khi nhận máy thay thế trước (Advanced RMA 1 ngày làm việc), **bắt buộc gửi trả thiết bị lỗi trong vòng 10 ngày lịch** kèm mã RMA dán rõ ngoài thùng (Imperva trả cước 2 chiều). Quá hạn không trả sẽ bị Imperva xuất hóa đơn tính tiền!
5. **Leo thang sự cố (Escalation):** Nếu Case Sev 1/2 xử lý chậm hoặc không thỏa đáng, vào Portal mở đúng Case đó → bấm **`"Escalate this case"`** để một **Resolution Manager (RM)** đứng ra điều phối trực tiếp (không gửi gộp nhiều case trong 1 lần leo thang).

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

1. **[Sizing & Ngân sách]:** Giám đốc Khối Tài chính của Ngân hàng ABC hỏi: *"Tại sao em thiết kế <code>3 × X4530</code> (tổng 150 Agents) trong khi Ngân hàng chỉ có 35 DB? Sao không mua <code>2 × X2530</code> (50 Agents) cho rẻ hơn?"* — Bạn sẽ dùng phép tính nào trong Datasheet để phản biện dứt điểm trong 30 giây?
2. **[Kỹ thuật Mạng]:** Đội Hạ tầng DC vừa báo: *"Tủ Rack của Security Zone chỉ còn cổng đồng 1GbE RJ45, hết cổng quang 10G rồi, hay cứ đặt cấu hình mặc định 8×GbE Copper của X4530 cũng được nhỉ?"* — Hãy kiểm tra xem 22,000 TPS (hoặc lúc Failover) chạy qua Bonding đồng 1GbE hay quang 10GbE có những điểm gì cần lưu ý trong hồ sơ Site Survey & BOM?
3. **[Vận hành UAT]:** Khi chạy `TC-09` (tắt `MX-01 Primary` kiểm tra HA Failover), nếu cả `MX-01` lẫn `MX-02` bỗng cùng nhận mình là `ACTIVE` và tranh nhau giữ VIP `10.20.99.10` thì đó là hiện tượng gì? Nguyên nhân thường do đâu?
4. **[Tuân thủ & Quản trị]:** Kiểm toán viên nội bộ hỏi: *"Nếu một nhân viên SOC có tài khoản xem báo cáo trên MX nhưng lại lén tắt một Policy giám sát thì sao?"* — Bạn trả lời dựa trên cơ chế phân quyền nào (`TC-12`) và dấu vết gì còn lưu lại trên MX?
5. **[Hỗ trợ Hãng]:** Sau 1 năm vận hành, Ngân hàng ABC quên gia hạn hợp đồng hỗ trợ 2 tháng rồi mới xin gia hạn lại. Theo *Customer Support Guide 2024*, ngoài phí năm mới họ sẽ phải chịu thêm những khoản nào?

### B. Bài tập Mini Thiết kế Mở rộng (Giai đoạn 2 — Năm 2027)
Sang năm 2027, Ngân hàng ABC mở thêm mảng **Digital Banking trên AWS (Amazon RDS PostgreSQL + Aurora) và Azure SQL** đồng thời tải On-premises tăng từ `22,000 TPS` lên `48,000 TPS`.
👉 Hãy đề xuất **1 kiến trúc nâng cấp tối ưu chi phí nhất** dựa trên **DSF Hub (Sonar) + Agentless Gateways** sao cho **KHÔNG CẦN vứt bỏ 3 con `X4530` đã mua ở Giai đoạn 1**! *(Gợi ý: tra lại thông số `DAM TPS with DSF Hub` của `X4530`!)*

---

## 8. Checklist Tốt nghiệp Toàn khóa (Ready for Bank Production!)

- [ ] Tự tin bóc tách **Sizing & BOM** cho bất kỳ đề bài Ngân hàng nào dựa trên TPS đỉnh, số lượng DB, HA `N+1`, Card mạng quang/đồng và gói hỗ trợ `Premium`.
- [ ] Tự tay vẽ được kiến trúc **LLD**, lập **IP Allocation Plan** và **Firewall Port Matrix** đầy đủ, không thiếu port và luôn để Source Port = `ANY`.
- [ ] Xây dựng và dẫn dắt được trọn vẹn **15 Test Cases nghiệm thu (UAT / ATP)** với khách hàng.
- [ ] Bình tĩnh xử lý **6 tình huống sự cố khẩn cấp** trong Runbook và nắm chắc luật làm việc với Hãng Imperva (SLA, RMA 1 ngày vs 10 ngày, hạn trả 10 ngày lịch, cấm third-party agents, Escalation).
- [ ] Trả lời lưu loát toàn bộ **15 câu hỏi phỏng vấn** từ Junior đến Senior — sẵn sàng chinh phục vị trí **Kỹ sư Triển khai & Tích hợp DB Security**!
- [ ] Biết dùng từ điển tra cứu nhanh tại [02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md](file:///d:/Engify/docs/security_db/02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md) mỗi khi gặp thuật ngữ lạ trong tài liệu dự án thật.
