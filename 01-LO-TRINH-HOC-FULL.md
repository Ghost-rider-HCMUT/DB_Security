# Lộ trình Học Full (A–Z): Từ Người Mới → Kỹ sư Triển khai & Tích hợp DB Security (Imperva DAM/DSF)

> **Tất cả 12 bài học chuyên sâu A–Z, 15 sơ đồ vector SVG sắc nét và Từ điển 111 khái niệm cốt lõi đã được biên soạn sẵn hoàn chỉnh!**
> Bạn chỉ cần mở từng bài theo thứ tự trong bảng bên dưới, học kỹ → làm phần **Bài tập Mục 7** (có thể gửi lại chat để chấm & giải thích sâu) → tự đánh dấu `[x]` khi đã thông thạo.

---

## Tài liệu Tra cứu Nền tảng & Bản dịch Gốc

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:14px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Tài liệu</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:64%;">Công dụng khi học</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong><a href="./02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md">02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md</a></strong> <span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">MỞ SONG SONG</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Từ điển 111 khái niệm thường gặp</strong> (7 nhóm: DB Security, Imperva/DSF, Mạng, Linux, Database, Tích hợp, Dự án SI &amp; Support) — gặp từ lạ mở tra ngay!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong><a href="./00-TONG-HOP-DOC-NHANH-IMPERVA.md">00-TONG-HOP-DOC-NHANH-IMPERVA.md</a></strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Bản đồ đọc nhanh 30 phút toàn bộ kho tài liệu hãng Imperva.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>4 Bản dịch Đầy đủ 100% Tài liệu Gốc</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">
        • <a href="./DBF-Overview-MTVNHCM-Aug2023-VI.md">DBF Overview 2023 (36/36 slide)</a><br>
        • <a href="./Imperva-Hardware-DSF-Appliances-Notes.md">Hardware DSF Appliances Datasheet 2024 (4/4 trang)</a><br>
        • <a href="./Imperva_Customer_Support_Guide_2024-Notes.md">Customer Support Guide 2024 (27/27 trang)</a><br>
        • <a href="./DS-SecureSphere-DSG0707LK-VI.md">SecureSphere DSG Datasheet (4/4 trang)</a>
      </td>
    </tr>
  </tbody>
</table>

---

## Bảng Theo dõi Tiến độ 12 Bài học Chuyên sâu A–Z

### PHẦN 1: Nền tảng Hạ tầng (Hiểu hệ thống Ngân hàng trước khi bảo vệ nó)
- [x] **Bài 1:** [Bức tranh toàn cảnh Hệ thống Ngân hàng & Vai trò Kỹ sư Triển khai DB Security](./lessons/bai-01-buc-tranh-toan-canh-ngan-hang-va-db-security.md) *(Bề mặt tấn công, TT 09 & TT 50 NHNN, PCI-DSS, SoD, Imperva vs Guardium vs AVDF, vòng đời dự án SI)*
- [ ] **Bài 2:** [Networking Thực chiến A–Z cho dân Triển khai](./lessons/bai-02-networking-a-to-z.md) *(OSI 7 tầng, CIDR, Routing/Asymmetric, VLAN 802.1Q, 6 Zones Bank, TCP RST, Port Matrix, SPAN/Inline/Agent, TLS 1.3 PFS, HA/IPMI — 4 SVG)*
- [ ] **Bài 3:** [Linux Thực chiến A–Z cho dân Triển khai](./lessons/bai-03-linux-thuc-chien-a-to-z.md) *(RHEL/Rocky/CentOS, `systemd`, `top/free/df/iostat/lsof`, `ss/nc/tcpdump/firewalld`, `uname -r` Compatibility Matrix, NTP/Chrony, NFS `/etc/fstab`, gom log gửi hãng)*
- [ ] **Bài 4:** [Database Căn bản & Các hình thức Tấn công CSDL](./lessons/bai-04-database-can-ban-va-tan-cong-csdl.md) *(Oracle RAC/MSSQL/DB2/Postgres, Listener & Ports, Local IPC/Bequeath vs TCP, DDL/DML/DCL/TCL, User/Role/Privilege, Native Audit, SQLi/Escalation/Exfiltration)*

### PHẦN 2: Làm chủ Sản phẩm Imperva DAM `v14.19` & DSF Hub
- [ ] **Bài 5:** [Kiến trúc Imperva DAM & Hệ sinh thái DSF Hub (Sonar)](./lessons/bai-05-kien-truc-imperva-dam-va-dsf-hub.md) *(MX, SOM, Gateway/Collector, DB Agent Global vs Local, DRA, DSF Hub & Agentless Cloud, ADC, vì sao DSF tăng TPS 2.4–2.6×)*
- [ ] **Bài 6:** [Khảo sát Hạ tầng (Site Survey), Sizing Phần cứng & Port Matrix](./lessons/bai-06-khao-sat-sizing-phan-cung-va-port-matrix.md) *(15 câu khảo sát, `X2530/X4530/X6530` & `M180`, bài toán tính Cluster N+1 & 3 năm NAS, 10GbE Fiber SR/HSM/FC, Support Enhanced vs Premium, BOM & Port Matrix)*
- [ ] **Bài 7:** [Cài đặt & Cấu hình Lõi (`v14.19 Admin Guide`)](./lessons/bai-07-cai-dat-cau-hinh-loi-mx-gateway-agent.md) *(Agent Compatibility Matrix, khởi tạo MX `ftl`, MX HA Active–Standby, Gateway Cluster N+1, cài Agent Linux/Windows, CPU Threshold/Fail-safe, Backup/Restore, ADC Online/Offline, cấm 3rd-party agent)*
- [ ] **Bài 8:** [Cấu hình Nghiệp vụ trên MX (`v14.19 User Guide`)](./lessons/bai-08-cau-hinh-nghiep-vu-sites-tree-profiling-policy.md) *(Sites Tree, Discovery & Classification, VA >1,500 tests & URM, Dynamic Profiling, 5 nhóm Audit + Lọc nhiễu, Security Policy/Virtual Patching/CAV, lộ trình Alert → Blocking, Reporting)*

### PHẦN 3: Kỹ năng Tích hợp Hệ thống Doanh nghiệp (System Integration)
- [ ] **Bài 9:** [Tích hợp Hệ thống: SIEM, AD/LDAP, NFS/NAS, SNMP/SMTP & REST API](./lessons/bai-09-tich-hop-he-thong-siem-ldap-nfs-snmp-api.md) *(Syslog UDP/TCP/TLS, giải phẫu CEF/LEEF & EPS, LDAPS RBAC, Archiving/Purging 1–5 năm, SNMPv3, MX REST API `curl`/Python)*
- [ ] **Bài 10:** [Các Bài toán Thực chiến Khó nhất ở Bank & Quy trình Hãng](./lessons/bai-10-bai-toan-thuc-chien-bank-uut-pam-waf-support.md) *(Connection Pooling & UUT, kiểm soát DBA qua PAM + ITSM Ticket Reconciliation, DRA AI/ML 8 bất thường, WAF+DAM, Support Guide 2024 / SLA / RMA / Escalation)*

### PHẦN 4: Thực hành Mini-Lab & Dự án Tốt nghiệp
- [ ] **Bài 11:** [Mini-Lab Thực chiến 3 VM: PostgreSQL + `pgaudit` + TLS 1.3 + Wireshark + SIEM/NFS](./lessons/bai-11-mini-lab-thuc-chien-postgresql-audit-siem.md) *(5 bài lab từng lệnh copy-paste tự dựng miễn phí trên VMware/VirtualBox + lộ trình tiếp cận OVA Lab Imperva)*
- [ ] **Bài 12:** [Dự án Tốt nghiệp Giả lập "Ngân hàng ABC" & 15 Câu Phỏng vấn Thực chiến](./lessons/bai-12-du-an-tot-nghiep-ngan-hang-abc-va-phong-van.md) *(Trọn bộ 3 hồ sơ thật: LLD + BOM + Port Matrix, 15 Test Cases UAT/ATP, Runbook 6 sự cố khẩn cấp & 15 câu phỏng vấn Junior→Senior)*

---

## Cách Học Hiệu Quả Nhất với Bộ Tài liệu Này

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:14px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:14%;">Bước</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:86%;">Thao tác học cho mỗi bài (1.5 – 2 tiếng/bài)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>1. Mở Preview</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Mở bài học ở chế độ <strong>Markdown Preview</strong> (<code>Ctrl+Shift+V</code>) để xem trọn vẹn sơ đồ vector SVG sắc nét và bảng HTML kẻ màu.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>2. Tra Từ điển</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Mở song song <a href="./02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md">02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md</a> để tra nhanh bất kỳ thuật ngữ viết tắt nào bằng <code>Ctrl+F</code>.</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>3. Làm Mục 7</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đọc xong bài, tự làm <strong>5 câu tình huống + 1 bài tập mini</strong> ở Mục 7 rồi nhắn đáp án lên chat để mình chấm, sửa lỗi tư duy và cập nhật dấu <code>[x]</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>4. Chạm tay Lab</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đến Bài 11–12, bắt buộc dựng <strong>Mini-Lab 3 VM</strong> và tự trình bày lại hồ sơ dự án <strong>Ngân hàng ABC</strong> để biến kiến thức thành phản xạ đi làm thật.</td>
    </tr>
  </tbody>
</table>
