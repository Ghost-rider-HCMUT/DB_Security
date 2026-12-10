# TỪ ĐIỂN TOÀN TẬP CÁC KHÁI NIỆM THƯỜNG GẶP TRONG DB SECURITY & TRIỂN KHAI IMPERVA (A–Z MASTER GLOSSARY)

- **Mục đích:** Sổ tay tra cứu nhanh **123 khái niệm cốt lõi nhất** chia làm **8 nhóm chủ đề** (bắt đầu từ **Nhóm 0 — Các thiết bị cơ bản như Switch, Router, Firewall, Proxy, VM...** cho người mới từ số 0) dành cho Kỹ sư Triển khai & Tích hợp Bảo mật CSDL (**Imperva DAM `v14.19` / DSF Hub**). Gặp thuật ngữ lạ trong RFP, LLD, Datasheet hay cuộc họp với Ngân hàng — mở file này bấm `Ctrl + F` là hiểu bản chất trong 10 giây!
- **Tài liệu liên kết:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md) | [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md)

### Mục lục Nhảy nhanh 8 Nhóm Chủ đề
0. [Nhóm 0: Các Thiết bị Mạng & Hạ tầng Cơ bản — Cho Người Mới từ Số 0 (12 thiết bị)](#nhóm-0-các-thiết-bị-mạng--hạ-tầng-cơ-bản--cho-người-mới-từ-số-0)
1. [Nhóm 1: Khái niệm Lõi về DB Security & Tuân thủ (20 thuật ngữ)](#nhóm-1-khái-niệm-lõi-về-db-security--tuân-thủ)
2. [Nhóm 2: Kiến trúc & Sản phẩm Imperva / Thales (15 thuật ngữ)](#nhóm-2-kiến-trúc--sản-phẩm-imperva--thales)
3. [Nhóm 3: Mạng & Kiến trúc Triển khai (22 thuật ngữ)](#nhóm-3-mạng--kiến-trúc-triển-khai)
4. [Nhóm 4: Hệ điều hành Linux & Hạ tầng Data Center (12 thuật ngữ)](#nhóm-4-hệ-điều-hành-linux--hạ-tầng-data-center)
5. [Nhóm 5: Cơ sở dữ liệu — Database Internals (11 thuật ngữ)](#nhóm-5-cơ-sở-dữ-liệu--database-internals)
6. [Nhóm 6: Tích hợp Hệ thống Doanh nghiệp (15 thuật ngữ)](#nhóm-6-tích-hợp-hệ-thống-doanh-nghiệp)
7. [Nhóm 7: Dự án SI & Vận hành Hãng Imperva (16 thuật ngữ)](#nhóm-7-dự-án-si--vận-hành-hãng-imperva)

---

## Nhóm 0: Các Thiết bị Mạng & Hạ tầng Cơ bản — Cho Người Mới từ Số 0

> *Dành riêng cho người mới chưa từng vào phòng máy (Data Center): nhớ "mặt mũi & ví dụ đời thường" của 12 thiết bị nền tảng này trước khi đọc các thuật ngữ chuyên sâu bên dưới!*

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#2e1065; color:#f8fafc;">
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:17%;">Thiết bị / Khái niệm</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:21%;">Ví dụ đời thường</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:34%;">Giải thích dễ hiểu bằng tiếng Việt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:28%;">Vai trò thực tế trong dự án Imperva</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">Switch (L2)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ổ cắm chia mạng thông minh trong cùng 1 phòng</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hộp có 24–48 cổng mạng nối các máy tính/server <strong>cùng 1 mạng LAN/VLAN</strong> bằng <strong>địa chỉ MAC (Tầng 2)</strong>. Không biết định tuyến sang mạng khác.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cắm dây mạng DB Server, MX, GW; cấu hình chia VLAN và tạo cổng <strong>SPAN</strong> copy gói tin.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Router (L3)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bưu điện liên tỉnh chỉ đường</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thiết bị nối <strong>nhiều mạng (Subnet/VLAN) khác nhau</strong> lại với nhau, đọc <strong>địa chỉ IP (Tầng 3)</strong> và tra bảng định tuyến để dẫn gói tin tới đúng đích.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chuyển luồng từ DB Zone (<code>.50.x</code>) sang Security Zone (<code>.99.x</code>) nơi đặt Imperva MX/GW.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Core Switch L3</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ngã tư siêu xa lộ trung tâm phòng máy</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Switch "lai" Router chạy bằng chip phần cứng siêu tốc (10G–100G), vừa gom dây các tủ Rack vừa định tuyến giữa các VLAN.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bank luôn có cặp Core Switch A/B dự phòng — nguồn gốc dễ gây <strong>Asymmetric Routing</strong> nếu cắm Inline.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Default Gateway</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cánh cửa duy nhất để ra khỏi phòng</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Địa chỉ IP của cổng Router/Firewall ở cửa mạng nhà bạn</strong> (vd <code>.1</code>). Muốn đi ra mạng khác, máy tính phải gửi gói qua cửa này. <strong>Khác hoàn toàn với Imperva Gateway!</strong></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thông số bắt buộc nhập khi cấu hình IP tĩnh cho MX, Gateway và các máy ảo Lab.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Firewall (NGFW)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bảo vệ gác cổng cầm sổ duyệt</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tường lửa mạng (Palo Alto, Fortinet...) đứng giữa các Zone, mặc định chặn hết (<em>Default Deny</em>) và chỉ cho qua đúng IP + Port đã duyệt.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nơi bạn phải gửi <strong>Firewall Port Matrix</strong> xin mở port cho Agent, MX, SIEM, AD, NTP, NAS.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">NIC</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cái miệng &amp; đôi tai của máy tính</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><em>Network Interface Card</em> — card mạng gắn trên máy chủ để cắm dây đồng RJ45 hoặc cáp quang SFP+; mang 1 địa chỉ MAC duy nhất.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Imperva <code>X-series</code> có card <code>8×1GbE Copper</code> mặc định, tùy chọn <code>10GbE Fiber SR</code> hoặc <code>Bypass NIC</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Load Balancer</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nhân viên điều phối chia khách vào nhiều quầy</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thiết bị (F5 BIG-IP, HAProxy, NGINX) nhận lưu lượng lớn rồi chia đều cho nhiều máy chủ App/Web giống nhau để chống quá tải &amp; tăng HA.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lưu ý tắt SNAT hoặc bật <code>X-Forwarded-For</code> để không che mất IP nguồn thật của người dùng.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Proxy / Reverse Proxy</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Người trung gian đi hộ / Lễ tân đứng đại diện</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Forward Proxy:</strong> đứng giữa giúp máy nội bộ đi ra Internet an toàn. <strong>Reverse Proxy:</strong> đứng chắn trước Server nhận yêu cầu từ khách rồi mới gọi vào Server thật.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">MX dùng Forward Proxy (<code>TCP 443</code>) để tải bản cập nhật chữ ký <strong>ADC</strong> khi DC không có Internet trực tiếp.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">Server / Appliance</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tòa nhà thật / Hộp chuyên dụng</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Server:</strong> máy chủ vật lý công nghiệp chạy 24/7. <strong>Appliance:</strong> máy chủ chuyên dụng được hãng cài sẵn phần cứng + OS gia cố riêng cho 1 nhiệm vụ (vd Imperva <code>M180</code>, <code>X4530</code>).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lắp vừa tủ Rack <code>2U</code> sâu <code>≥1000mm</code>, có nguồn đôi hot-swap &amp; ổ cứng đôi RAID 1.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">VM &amp; Hypervisor</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nhiều căn hộ ảo trong cùng 1 tòa nhà</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Hypervisor</strong> (VMware ESXi, KVM, VirtualBox) là lớp phần mềm chia 1 Server vật lý mạnh thành nhiều <strong>Máy ảo (VM)</strong> chạy hệ điều hành độc lập.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dùng để dựng Imperva Virtual Appliance (file <code>.OVA</code>), DSF Hub VM và Mini-Lab 3 VM học thực hành.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Tủ Rack &amp; PDU</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kệ sắt chuẩn hóa &amp; Ổ điện công nghiệp</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Tủ Rack (42U):</strong> tủ tiêu chuẩn rộng 19 inch xếp chồng thiết bị (<code>1U ≈ 4.45 cm</code>). <strong>PDU:</strong> thanh chia nguồn điện công nghiệp trong tủ Rack (luôn có 2 nhánh độc lập A và B).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khảo sát Site Survey luôn kiểm tra số <code>U</code> trống, độ sâu tủ (<code>≥1000mm</code>) và số ổ cắm PDU A/B.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">NAS &amp; SAN</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kho lưu trữ hồ sơ tập trung khổng lồ</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>NAS:</strong> thiết bị gắn nhiều ổ đĩa chia sẻ thư mục qua mạng Ethernet (<code>NFS/SMB</code>). <strong>SAN:</strong> mạng lưu trữ chuyên dụng cáp quang <code>Fibre Channel</code> siêu tốc độ cho CSDL lớn.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Imperva MX/GW đẩy Audit Log sang <strong>NAS/SAN</strong> để lưu trữ dài hạn 1–5 năm theo luật NHNN &amp; PCI-DSS.</td>
    </tr>
  </tbody>
</table>

---

## Nhóm 1: Khái niệm Lõi về DB Security & Tuân thủ

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:17%;">Thuật ngữ / Viết tắt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:21%;">Tên đầy đủ / Phân loại</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:34%;">Giải thích dễ hiểu bằng tiếng Việt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:28%;">Ý nghĩa thực tế khi đi dự án Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">DAM</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Database Activity Monitoring</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hệ thống giám sát, ghi vết và phân tích mọi truy vấn vào CSDL theo thời gian thực một cách độc lập với DBMS.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giải pháp lõi bắt buộc phải mua để đáp ứng kiểm toán NHNN &amp; PCI-DSS.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">DBF</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Database Firewall</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tường lửa chuyên sâu Tầng 7 SQL, không chỉ giám sát mà còn chủ động chặn/cắt phiên truy vấn độc hại hoặc vi phạm chính sách.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dùng để chặn SQLi, chặn tool trái phép (Toad/SQLDev) vào Core Banking.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">SoD</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Separation of Duties (Phân tách trách nhiệm)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Người vận hành CSDL (DBA) không được quyền quản trị, tắt hay xóa nhật ký giám sát hành vi của chính mình.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lý do số 1 khiến Native Audit không đủ và Bank phải dùng Imperva do đội ATTT quản trị.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">PCI-DSS</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Payment Card Industry Data Security Standard</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tiêu chuẩn an ninh dữ liệu thẻ thanh toán quốc tế (Visa/Mastercard), yêu cầu mã hóa đường truyền và ghi log truy cập dữ liệu thẻ.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bắt buộc cho các DB hệ thống thẻ; Imperva có sẵn bộ mẫu Audit Policy &amp; báo cáo PCI-DSS.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">TT 09 / TT 50 NHNN</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thông tư 09/2020 &amp; 50/2024 Ngân hàng Nhà nước</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Quy định pháp lý của NHNN Việt Nam về an toàn hệ thống thông tin ngân hàng: giám sát tài khoản đặc quyền, lưu log tối thiểu nhiều năm.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cơ sở pháp lý quyết định quy mô lưu trữ NAS NFS (3–5 năm) và giám sát 100% DBA.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Virtual Patching</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Vá ảo lỗ hổng (Bảo mật chủ động)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tạo luật chặn khai thác lỗ hổng CVE ngay tại Imperva Gateway mà chưa cần tắt CSDL để cài bản vá thật của hãng DBMS.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cứu cánh cho Core Banking vốn rất khó xin lịch downtime để vá bản vá DB ngay lập tức.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Insider Threat</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mối đe dọa nội bộ</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nguy cơ từ chính nhân sự bên trong (DBA, Dev, vận hành) lạm dụng quyền hợp pháp để đánh cắp hoặc phá hoại dữ liệu.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nhóm rủi ro nguy hiểm nhất ở Bank vì họ có sẵn tài khoản hợp lệ; phải bắt bằng DAM + DRA.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Data Exfiltration</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đánh cắp / Trích xuất dữ liệu trái phép</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hành vi kéo/xuất số lượng lớn bản ghi nhạy cảm (danh sách khách hàng, số dư, số thẻ) ra khỏi CSDL.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phát hiện qua ngưỡng số dòng trả về (Response Rows) và cảnh báo DRA <em>Excessive Record Access</em>.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">PII / PAN</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Personally Identifiable Info / Primary Account Number</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dữ liệu định danh cá nhân (Họ tên, CCCD, SĐT, email) và số thẻ thanh toán 16 số (PAN).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đối tượng mục tiêu để chạy <em>Classification</em> và ưu tiên đặt Audit/Security Policy chặt nhất.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Discovery &amp; Classification</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khám phá &amp; Phân loại dữ liệu nhạy cảm</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Quét mạng tìm mọi DB (kể cả DB "lậu" — Rogue DB) rồi dùng Từ điển &amp; Regex đánh dấu bảng/cột chứa PII, PAN.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bước 1 trong khung bảo vệ Imperva giúp tập trung giám sát đúng chỗ thay vì ghi tràn lan gây Noise.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">VA</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Vulnerability Assessment (Đánh giá lỗ hổng CSDL)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Quét hơn 1,500 bài kiểm tra trên DB theo chuẩn CIS, DISA STIG, PCI-DSS, CVE để tìm bản vá thiếu, mật khẩu yếu, cấu hình sai.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chạy định kỳ từ MX (cần mở port DB 1521/1433/5432 từ MX → DB); chấm điểm rủi ro theo CVSS.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">URM</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">User Rights Management (Quản trị quyền người dùng)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tổng hợp 4 chiều trong 1 bảng: Ai (User) – Quyền gì (Rights) – Dữ liệu nhạy cảm không – Lần cuối dùng khi nào.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giúp Bank rà soát định kỳ thu hồi quyền dư thừa trước mỗi đợt kiểm toán.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Dormant Account</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tài khoản ngủ đông</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tài khoản DB không đăng nhập trong thời gian dài (vd 90 ngày) nhưng vẫn đang mở hoạt động, thường của nhân sự đã nghỉ việc.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mục tiêu ưa thích của hacker vì ít bị chú ý; URM phát hiện để khóa hoặc xóa ngay.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Excessive Privileges</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phân quyền quá mức</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tài khoản được cấp nhiều quyền hơn mức cần thiết cho công việc (vd nhân viên báo cáo nhưng lại có quyền <code>DBA</code> hoặc <code>DROP</code>).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Vi phạm nguyên tắc Đặc quyền tối thiểu (Least Privilege) — hay bị kiểm toán phạt nặng.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Dynamic Profiling</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Học hành vi tự động (Whitelist động)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Imperva tự quan sát thói quen bình thường của App/User (bảng hay đọc, giờ làm việc, tool dùng) để lập hồ sơ chuẩn, hễ lệch chuẩn là báo ngay.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giúp phát hiện tấn công Zero-day chưa có chữ ký và giảm công viết hàng nghìn luật thủ công.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">CAV</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Correlated Attack Validation</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Công nghệ tương quan nhiều tín hiệu vi phạm từ nhiều lớp (lệch Profile + khớp Signature SQLi + bất thường giao thức) trước khi kết luận tấn công.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giảm tối đa cảnh báo giả (False Positive) để SOC tin tưởng bật chế độ chặn tự động.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">UUT</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Universal User Tracking</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khả năng ánh xạ ngược từ câu SQL chạy bằng tài khoản ứng dụng chung về đúng tên người dùng thật ở tầng Web/App.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giải quyết bài toán kinh điển của <em>Connection Pooling</em> trong ứng dụng Core/Internet Banking.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Connection Pooling</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bể kết nối dùng chung (App ↔ DB)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kỹ thuật tối ưu hiệu năng: App Server mở sẵn 100 kết nối DB dùng chung 1 user kỹ thuật (vd <code>app_svc</code>) cho hàng nghìn nhân viên.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Làm mất danh tính người dùng cuối dưới DB → cần cấu hình <strong>UUT</strong> hoặc Application Context để truy vết.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">SQLi</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">SQL Injection (Tiêm mã SQL)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kỹ thuật chèn cú pháp SQL độc hại vào ô nhập liệu (vd <code>' OR 1=1 --</code>) để lừa DB xả toàn bộ dữ liệu hoặc chiếm quyền.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kịch bản test bắt buộc trong mọi bảng UAT của WAF và DBF.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">Forensic</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Điều tra số / Truy vết sự cố</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Quá trình phân tích nhật ký toàn vẹn (đã ký số, đồng bộ NTP) để tái dựng chính xác 5W1H sau khi xảy ra sự cố lộ lọt dữ liệu.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đòi hỏi Audit Log của Imperva phải được mã hóa, ký toàn vẹn và lưu đủ 3–5 năm trên NAS.</td>
    </tr>
  </tbody>
</table>

---

## Nhóm 2: Kiến trúc & Sản phẩm Imperva / Thales

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:17%;">Thuật ngữ / Viết tắt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:21%;">Tên đầy đủ / Phân loại</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:34%;">Giải thích dễ hiểu bằng tiếng Việt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:28%;">Ý nghĩa thực tế khi đi dự án Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">MX</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Management Server (SecureSphere MX)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">"Bộ não" quản trị tập trung (Web GUI cổng <code>8083</code>): quản lý Gateway, Agent, Policy, Báo cáo, VA Scan và đẩy log ra SIEM/NAS.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ở Bank luôn triển khai cặp <code>2 × M180</code> chạy HA Active–Standby dùng chung VIP.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">SOM</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Security Operations Manager</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cấp quản trị cao hơn MX, dùng để điều phối và đồng bộ chính sách tập trung cho nhiều máy chủ MX nằm ở nhiều Data Center khác nhau.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chỉ dùng ở tập đoàn/Ngân hàng siêu lớn có nhiều cụm MX độc lập (DC chính + DR + chi nhánh nước ngoài).</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Gateway / Collector</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Imperva SecureSphere Gateway</td>
      <td style="padding:8px 9px; border:1px solid #334155;">"Cơ bắp" xử lý dữ liệu: nhận luồng SQL từ Agent/SPAN/Inline, bóc tách giao thức L7, so khớp Policy để cảnh báo/chặn và đệm Audit Log.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chạy trên thiết bị cứng <code>X2530/X4530/X6530</code> (hoặc VM), bắt buộc Sizing theo TPS đỉnh &amp; HA Cluster <code>N+1</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Imperva Agent</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Database Agent (Global vs Local Mode)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phần mềm nhẹ cài trên OS máy chủ DB (~3–7% CPU). <strong>Global Mode</strong> bắt 100% (mạng TLS + local); <strong>Local Mode</strong> chỉ bắt DBA đăng nhập tại chỗ.</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Global Mode</strong> là chuẩn số 1 tại Bank vì giải quyết trọn vẹn TLS 1.3 và local <code>sqlplus</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">DRA</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Data Risk Analytics</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Máy chủ phân tích hành vi bằng Machine Learning tại giao điểm <em>USER × DATA</em>, tự phát hiện 8 bất thường kinh điển và gom thành Incident.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cứu đội SOC khỏi ngập lụt hàng triệu dòng log thô, diễn giải sự cố bằng ngôn ngữ tự nhiên.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">DSF Hub (Sonar)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Data Security Fabric Hub</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nền tảng bảo mật dữ liệu thế hệ mới của Imperva/Thales hợp nhất On-premises + Multi-Cloud + File Security trên 1 kho phân tích lớn.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giúp tăng công suất TPS của Gateway lên <strong>2.4×–2.6×</strong> và mở rộng sang AWS/Azure/GCP.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Agentless Gateway</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Gateway thu thập không cần Agent (Cloud)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thành phần trong hệ sinh thái DSF Hub lấy log DB Cloud (AWS RDS, Azure SQL, Snowflake, MongoDB Atlas) qua API/CloudWatch/EventHub.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bắt buộc dùng cho DBaaS trên Cloud vì nhà cung cấp Cloud không cho quyền SSH cài Agent lên OS!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">ADC</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Application Defense Center</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đội ngũ nghiên cứu bảo mật toàn cầu của Imperva, liên tục phát hành chữ ký tấn công SQL mới, luật VA Scan và mẫu báo cáo tuân thủ.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cần mở kết nối Proxy HTTPS <code>443</code> (hoặc tải offline) để MX cập nhật ADC định kỳ.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Sites Tree</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cây phân cấp tài sản trên MX</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cấu trúc 3 tầng trong MX GUI: <code>Site</code> (DC) → <code>Server Group</code> (nhóm DB Core) → <code>Service</code> (từng loại DB/Instance) để áp Policy thừa kế.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thiết kế Sites Tree khoa học ngay từ đầu giúp quản trị 35–200 DB cực kỳ gọn gàng.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Action Sets</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bộ hành động phản ứng trên MX</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tập hợp các hành động tự động thực thi khi Policy khớp (gửi Syslog CEF/LEEF sang SIEM, gửi email SMTP, bắn SNMP Trap, gọi Webhook).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cầu nối cấu hình tích hợp chính giữa Imperva MX và toàn bộ hệ sinh thái SOC/ITSM của Bank.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">TPS</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Transactions Per Second (Giao dịch/giây)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đơn vị đo công suất chịu tải của Imperva Gateway (số câu lệnh/giao dịch SQL phân tích được mỗi giây).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thông số quan trọng nhất khi Sizing BOM — luôn tính theo <strong>TPS đỉnh (Peak)</strong> chứ không tính trung bình!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Standard vs DSF TPS</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Công suất Gateway chuẩn vs khi gắn DSF Hub</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khi chạy với MX truyền thống dùng <em>Standard TPS</em>; khi đẩy xử lý sang DSF Hub dùng <em>DSF TPS</em> (tăng 2.4–2.6×: vd <code>X4530</code> từ 12.5K lên 30K TPS).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tránh nhầm lẫn hai cột này khi báo giá! Không mua DSF Hub thì tuyệt đối không lấy cột DSF TPS để tính!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">X-series &amp; M180</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thiết bị Phần cứng Imperva (2024)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dòng Gateway <code>X2530 / X4530 / X6530</code> và dòng Quản trị <code>M180</code> — cùng khung 2U, 128GB RAM, 2×4TB RAID 1, 2×550W PSU, 1 cổng IPMI.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chuẩn phần cứng gia cố (Hardened Appliance) đang được chào thầu tại các Ngân hàng hiện nay.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">SecureSphere WAF</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Web Application Firewall</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tường lửa ứng dụng Web bảo vệ lớp HTTP/HTTPS/API trước các cuộc tấn công OWASP Top 10, có thể tương quan trực tiếp với DBF.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kết hợp <em>WAF + DBF Correlation</em> giúp theo vết 1 kẻ tấn công đi từ Web xuống tận CSDL.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">RASP</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Runtime Application Self-Protection</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Công nghệ bảo vệ nhúng trực tiếp vào môi trường chạy (JVM/.NET) của ứng dụng để tự phát hiện và vô hiệu hóa tấn công từ bên trong.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mảnh ghép AppSec nằm giữa WAF và DAM trong bức tranh <em>Protecting All Paths to Data</em>.</td>
    </tr>
  </tbody>
</table>

---

## Nhóm 3: Mạng & Kiến trúc Triển khai

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#172554; color:#f8fafc;">
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:17%;">Thuật ngữ / Viết tắt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:21%;">Tên đầy đủ / Phân loại</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:34%;">Giải thích dễ hiểu bằng tiếng Việt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:28%;">Ý nghĩa thực tế khi đi dự án Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">OSI L2–L7</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Open Systems Interconnection Model</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mô hình 7 tầng mạng: L2 (MAC/VLAN), L3 (IP), L4 (TCP/UDP Port), L6 (TLS), L7 (Ứng dụng SQL/HTTP).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giúp phân biệt rành mạch: Switch (L2), Network FW (L3–L4), Imperva DBF (L7).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">CIDR / Subnet</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Classless Inter-Domain Routing</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cách viết gọn Subnet Mask (<code>/24</code> = 254 IP; <code>/28</code> = 14 IP; <code>/32</code> = đích danh 1 IP duy nhất).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bắt buộc dùng chính xác khi quy hoạch IP và điền đơn mở Firewall Rule (ưu tiên <code>/32</code>).</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">VLAN 802.1Q</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Virtual LAN (Chuẩn gắn thẻ 802.1Q)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chia 1 Switch vật lý thành nhiều mạng ảo cô lập nhau (VLAN DB, VLAN App, VLAN Security, VLAN OOB) bằng thẻ VLAN ID (1–4094).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mọi gói tin đi sang VLAN khác đều phải qua Firewall kiểm duyệt.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">Access vs Trunk</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hai kiểu cấu hình cổng Switch</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Access Port</strong> chỉ thuộc 1 VLAN (cắm máy chủ); <strong>Trunk Port</strong> chở nhiều VLAN có thẻ Tag (nối Switch, ESXi, cổng SPAN gom nhiều VLAN).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cắm sai cổng Trunk/Access là nguyên nhân phổ biến làm thiết bị Imperva mất mạng lúc mới lắp rack.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Stateful Firewall</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tường lửa có trạng thái phiên</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tường lửa tự ghi nhớ bảng trạng thái kết nối TCP; chỉ cần mở chiều khởi tạo (Initiator → Responder), chiều gói tin trả về tự động được cho qua.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giúp bảng Port Matrix ngắn gọn, an toàn và không phải xin mở ngược chiều vô lý.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Port Matrix</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ma trận Cổng kết nối (Firewall Matrix)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bảng liệt kê đầy đủ Source IP, Source Port (<code>ANY</code>), Dest IP, Dest Port, Protocol và mục đích cho mọi luồng giao tiếp của dự án.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phải chốt &amp; gửi mở trước ngày triển khai ít nhất 1–2 tuần vì quy trình duyệt Firewall Bank rất chặt.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Ephemeral Port</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cổng nguồn tạm thời / ngẫu nhiên</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Số cổng cao (32768–65535 Linux / 49152–65535 Windows) do máy Client tự bốc ngẫu nhiên cho mỗi phiên kết nối đi ra.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lý do <strong>Source Port</strong> trong Firewall Rule luôn bắt buộc ghi là <code>ANY</code>!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 3-Way Handshake</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bắt tay 3 bước TCP (<code>SYN → SYN-ACK → ACK</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cơ chế thiết lập kết nối tin cậy trước khi truyền dữ liệu SQL giữa Client và Server.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Soi <code>tcpdump</code> thấy <code>SYN</code> mà không có <code>SYN-ACK</code> là biết ngay bị Firewall DROP hoặc sai Route.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">TCP RST</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">TCP Reset Packet (Cắt ngang phiên)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Gói tin TCP mang cờ Reset buộc hai đầu kết nối lập tức hủy phiên mà không cần đóng lịch sự bằng <code>FIN</code>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cơ chế Imperva dùng để đá văng (<em>Terminate</em>) phiên SQL vi phạm chính sách ngay lập tức.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">SPAN / RSPAN / ERSPAN</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Switched Port Analyzer (Port Mirroring)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tính năng Switch sao chép lưu lượng từ cổng DB ra cổng phụ cho Gateway nghe ngoại tuyến (RSPAN qua VLAN, ERSPAN qua GRE L3).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Rẻ, không chạm DB nhưng dễ drop gói khi Switch tải cao, mù với TLS 1.3 và không thấy Local DBA.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Network TAP</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Test Access Point (Bộ tách quang thụ động)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thiết bị phần cứng cắm xen vào sợi cáp tách 100% tín hiệu gửi về Gateway mà không làm mất gói như SPAN.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Độ tin cậy cao hơn SPAN nhưng tốn chi phí mua TAP/đi dây và vẫn bó tay với TLS 1.3 + Local DBA.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Inline Bridge</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cầu nối mạng L2 trong suốt (Blocking Mode)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Imperva ghép 2 cổng mạng thành cặp Bridge đặt chặn trực tiếp trên đường dây đi vào DB để DROP gói tấn công trước khi chạm DB.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ít dùng cho Core Banking vì rủi ro điểm nghẽn mạng; bắt buộc có card <strong>Bypass Hardware Fail-Open</strong>.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Fail-Open vs Fail-Close</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cơ chế xử lý khi thiết bị Inline lỗi</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Hardware/Software Fail-Open:</strong> tự nối tắt cho traffic đi qua khi máy treo/mất điện; <strong>Fail-Close:</strong> cắt đứt mạng luôn.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ngân hàng gần như 100% bắt buộc <strong>Hardware Fail-Open</strong> để không bao giờ làm sập giao dịch!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Asymmetric Routing</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Định tuyến bất đối xứng</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chiều đi (App → DB) qua Switch/GW A nhưng chiều về (DB → App) lại rẽ sang Switch/GW B.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">"Sát thủ" làm rớt kết nối Inline và mất Response khi SPAN; khắc phục triệt để bằng dùng Agent.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">MTU</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Maximum Transmission Unit</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kích thước tối đa của một khung gói tin đi trên mạng (chuẩn Ethernet là <code>1500 bytes</code>, Jumbo Frame là <code>9000 bytes</code>).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lệch MTU giữa Switch và Gateway (đặc biệt qua ERSPAN/VLAN tag) gây phân mảnh hoặc rớt gói SQL lớn.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">TLS 1.3 / PFS (ECDHE)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Transport Layer Security &amp; Perfect Forward Secrecy</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chuẩn mã hóa đường truyền hiện đại sinh khóa phiên tạm thời riêng biệt bằng ECDHE; có Private Key vẫn không giải mã được gói tin bắt trên mạng.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bằng chứng kỹ thuật mạnh nhất để thuyết phục Bank dùng <strong>Imperva Agent</strong> thay cho SPAN.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">VIP / VRRP</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Virtual IP / Virtual Router Redundancy Protocol</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Địa chỉ IP ảo dùng chung giữa 2 máy chủ HA (vd MX Primary &amp; Standby); máy chính chết thì IP ảo tự nhảy sang máy phụ.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Toàn bộ Gateway và Admin chỉ cần trỏ về 1 VIP duy nhất, không phải đổi IP khi failover.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Active–Standby</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kiến trúc Dự phòng Chính – Phụ</td>
      <td style="padding:8px 9px; border:1px solid #334155;">1 máy chủ chạy chính xử lý toàn bộ, 1 máy dự phòng liên tục đồng bộ dữ liệu và chờ tiếp quản ngay khi máy chính sập.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kiến trúc HA chuẩn cho cặp máy chủ quản trị <strong>Imperva MX (`2 × M180`)</strong>.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Cluster N+1</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cụm Chia tải Dự phòng Dự dư +1 nút</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cần <code>N</code> máy để gánh đủ tải đỉnh thì mua <code>N+1</code> máy chạy song song; khi hỏng 1 máy bất kỳ, <code>N</code> máy còn lại vẫn gánh 100% tải đỉnh.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nguyên tắc Sizing bắt buộc cho cụm Gateway (vd 22K TPS → mua <code>3 × X4530</code> thay vì <code>2 × X4530</code>).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Split-Brain</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hiện tượng "Chia đôi não" trong cụm HA</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đứt kết nối Heartbeat giữa MX Primary và Standby khiến cả 2 con đều tưởng con kia chết và cùng lên Active tranh giữ VIP gây xung đột dữ liệu.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phòng tránh bằng đường Heartbeat dự phòng ổn định và test kỹ kịch bản HA trước khi Go-Live.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Bonding / LACP</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">NIC Teaming / IEEE 802.3ad</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Gộp 2 cổng mạng vật lý (cắm vào 2 Switch khác nhau) thành 1 cổng logic duy nhất để dự phòng đứt cáp/chết Switch và tăng băng thông.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Luôn cấu hình trên 2 cổng Management và 2 cổng quang 10G của <code>M180</code> / <code>X-series</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">OOB / IPMI</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Out-of-Band / Intelligent Platform Mgmt Interface</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mạng và cổng quản trị phần cứng độc lập với OS (chạy chip riêng chỉ cần có điện) để xem BIOS, reboot cứng, cài lại OS từ xa.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phải cắm riêng cổng <code>IPMI</code> của MX/GW vào VLAN OOB cô lập (<code>VLAN 199</code>), cứu thiết bị lúc 2 giờ sáng.</td>
    </tr>
  </tbody>
</table>

---

## Nhóm 4: Hệ điều hành Linux & Hạ tầng Data Center

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#451a03; color:#f8fafc;">
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:17%;">Thuật ngữ / Viết tắt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:21%;">Tên đầy đủ / Phân loại</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:34%;">Giải thích dễ hiểu bằng tiếng Việt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:28%;">Ý nghĩa thực tế khi đi dự án Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Kernel Version</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phiên bản nhân Linux (<code>uname -r</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lõi trung tâm của hệ điều hành giao tiếp trực tiếp với phần cứng, bộ nhớ và mạng; Imperva Agent bám rất chặt vào phiên bản Kernel.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lỗi kinh điển nhất sau triển khai: DBA vá OS nâng Kernel mà không kiểm tra Agent → Agent lỗi không chạy!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Compatibility Matrix</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ma trận Tương thích (OS / Kernel / DBMS)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tài liệu chính thức của Imperva liệt kê chính xác phiên bản Agent nào hỗ trợ OS, Kernel và phiên bản Oracle/MSSQL/Postgres nào.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bắt buộc tra cứu trước mỗi đợt cài Agent mới hoặc nâng cấp OS/DBMS để đảm bảo nằm trong <em>Supported Configuration</em>.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">systemd</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Trình quản lý dịch vụ Linux (<code>systemctl</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hệ thống khởi động và kiểm soát trạng thái dịch vụ nền trên Linux hiện đại (RHEL/Rocky/Ubuntu) kèm log tập trung <code>journalctl</code>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dùng hằng ngày để start/stop/check trạng thái <code>rsyslog</code>, <code>firewalld</code>, <code>postgresql</code>, <code>chronyd</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Listening Port</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cổng dịch vụ đang lắng nghe (<code>ss -tulpn</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cặp IP:Port mà một tiến trình phần mềm đang mở sẵn chờ kết nối đến (phân biệt nghe <code>127.0.0.1</code> cục bộ vs <code>0.0.0.0</code> toàn mạng).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lệnh đầu tiên cần gõ khi thấy lỗi <code>Connection refused</code> để biết dịch vụ đã chạy và nghe đúng IP chưa.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">tcpdump</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Công cụ bắt gói tin dòng lệnh Linux</td>
      <td style="padding:8px 9px; border:1px solid #334155;">"Kính hiển vi mạng" trên CLI giúp chụp chính xác các gói tin đi/đến card mạng thành file <code>.pcap</code> để phân tích sâu trên Wireshark.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Vũ khí tối thượng khi chứng minh Firewall DROP, Asymmetric Routing, SPAN thiếu chiều, hay TLS 1.3.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">CPU Threshold / Fail-safe</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ngưỡng bảo vệ CPU tự động Bypass (Agent)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cơ chế an toàn trên Imperva Agent: nếu tổng CPU máy chủ DB vượt ngưỡng thiết lập (vd 85%), Agent tự tạm ngưng giám sát (Auto-Bypass) nhả tài nguyên cho DB.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Điểm thuyết phục lớn nhất để Đội DBA yên tâm ký duyệt cài Agent lên Core Banking.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">RAID 1</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Redundant Array of Independent Disks (Mirroring)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ghi song song dữ liệu giống hệt nhau lên 2 ổ cứng (trên <code>M180</code> &amp; <code>X-series</code> là <code>2 × 4TB RAID 1</code>); hỏng 1 ổ hệ thống vẫn chạy và còn nguyên 4TB dữ liệu.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đảm bảo không mất cấu hình MX hay Audit log đang đệm khi hỏng 1 ổ đĩa vật lý.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Hot-Swappable</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Linh kiện thay thế nóng không cần tắt máy</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khả năng rút ổ cứng hoặc bộ nguồn PSU bị hỏng và cắm cái mới vào ngay khi thiết bị vẫn đang chạy điện (0 downtime).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mọi thiết bị <code>X2530/X4530/X6530</code> &amp; <code>M180</code> đều có Dual hot-swap PSU và Dual hot-swap HDD.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">PDU A / PDU B</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Power Distribution Unit (2 thanh nguồn độc lập)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hai thanh ổ cắm điện cấp từ 2 hệ thống UPS/máy phát độc lập trong tủ Rack Data Center.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khi lắp Rack, luôn cắm PSU 1 vào PDU A và PSU 2 vào PDU B (tuyệt đối không cắm chung 1 thanh!).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">2U / BTU</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Rack Unit (Độ cao tủ Rack) &amp; British Thermal Unit</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><code>1U = 4.445 cm</code> độ cao khe tủ Rack; <code>BTU</code> đo lượng nhiệt tỏa ra để đội DC tính tải điều hòa làm mát.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mỗi máy <code>X-series/M180</code> chiếm <strong>2U</strong>, nặng 24.5kg, tiêu thụ <strong>210W</strong> và tỏa <strong>570 BTU</strong> — bắt buộc điền trong Site Survey!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">NTP / Chrony</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Network Time Protocol (<code>UDP 123</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giao thức đồng bộ đồng hồ chính xác đến từng mili-giây giữa toàn bộ máy chủ trong Data Center (<code>chronyd</code> là dịch vụ chuẩn trên RHEL 9).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Sai giờ giữa DB, MX và SIEM sẽ phá hỏng hoàn toàn bằng chứng điều tra pháp lý và tương quan log!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">NFS / CIFS / NAS / SAN</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giao thức &amp; Hệ thống lưu trữ mạng</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>NAS</strong> chia sẻ mức thư mục qua mạng IP (dùng <strong>NFS</strong> <code>TCP 2049</code> cho Linux hoặc <strong>SMB/CIFS</strong> <code>TCP 445</code> cho Windows); <strong>SAN</strong> chia sẻ mức khối đĩa tốc độ cao qua cáp quang Fibre Channel.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Imperva dùng <strong>NFSv4 / SMB</strong> trên NAS làm kho Archive Audit Log 3–5 năm (có thể mua thêm card FC HBA nếu nối SAN).</td>
    </tr>
  </tbody>
</table>

---

## Nhóm 5: Cơ sở dữ liệu — Database Internals

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#2e1065; color:#f8fafc;">
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:17%;">Thuật ngữ / Viết tắt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:21%;">Tên đầy đủ / Phân loại</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:34%;">Giải thích dễ hiểu bằng tiếng Việt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:28%;">Ý nghĩa thực tế khi đi dự án Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">RDBMS</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Relational Database Management System</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hệ quản trị CSDL quan hệ lưu dữ liệu dạng bảng (hàng/cột) và giao tiếp bằng ngôn ngữ SQL: Oracle, MS SQL Server, PostgreSQL, IBM DB2, MySQL.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chiếm >90% phạm vi triển khai Imperva DAM tại các Ngân hàng Việt Nam.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Oracle RAC</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Oracle Real Application Clusters</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kiến trúc cụm nhiều máy chủ Oracle cùng truy cập 1 kho dữ liệu chung chạy Active–Active song song (dùng SCAN IP để cân bằng tải).</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Lưu ý đếm License:</strong> 1 cụm Oracle RAC 2 Node vật lý cần cài <strong>2 Imperva Agents</strong> trên cả 2 Node!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">MSSQL AlwaysOn</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">MS SQL Server Always On Availability Groups</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giải pháp HA/DR của MS SQL Server gồm Primary Replica (đọc/ghi) và các Secondary Replica (đồng bộ sẵn sàng chuyển đổi qua Listener IP).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phải cài Agent trên <strong>tất cả các Node</strong> (cả Primary &amp; Secondary) để khi failover không bị mất giám sát!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Listener</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tiến trình lắng nghe kết nối DB</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dịch vụ đón các yêu cầu kết nối mạng tới DB (vd Oracle TNS Listener nghe cổng <code>1521</code>, MSSQL nghe <code>1433</code>, PostgreSQL nghe <code>5432</code>).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cần khảo sát đúng <em>Non-standard Port</em> nếu Bank đã đổi cổng mặc định (vd Oracle đổi sang <code>1526</code>) để khai báo đúng trên MX.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">IPC / Bequeath</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Inter-Process Communication (Kết nối cục bộ)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kênh giao tiếp nội bộ thẳng qua RAM/Unix Socket khi DBA SSH vào máy chủ DB rồi gõ <code>sqlplus / as sysdba</code> — hoàn toàn KHÔNG đi ra dây mạng!</td>
      <td style="padding:8px 9px; border:1px solid #334155;">SPAN/Inline mù 100% với kênh này → bắt buộc phải có <strong>Imperva Agent</strong> mới tóm được!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">DDL / DML / DCL / TCL</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">4 Nhóm câu lệnh SQL chuẩn</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>DDL</strong> (cấu trúc: <code>CREATE/ALTER/DROP</code>), <strong>DML</strong> (dữ liệu: <code>SELECT/INSERT/UPDATE/DELETE</code>), <strong>DCL</strong> (quyền: <code>GRANT/REVOKE</code>), <strong>TCL</strong> (giao dịch: <code>COMMIT/ROLLBACK</code>).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nền tảng phân loại Audit Policy: DDL và DCL luôn bắt 100% và đối soát Ticket ITSM.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Schema</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Không gian tên logic chứa các đối tượng DB</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nhóm các bảng, view, thủ tục thuộc một phân hệ hoặc 1 chủ sở hữu (vd <code>CORE_BANK.ACCOUNTS</code>, <code>CARD_OWNER.CARDS</code>).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giúp khoanh vùng đặt chính sách giám sát hẹp vào đúng Schema chứa dữ liệu khách hàng thay vì bảng hệ thống.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">SYSDBA / sa</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tài khoản Siêu quản trị CSDL (Superuser)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Quyền tối cao nhất trên Oracle (<code>SYS/SYSDBA</code>), MSSQL (<code>sa/sysadmin</code>), PostgreSQL (<code>postgres</code>) — làm được mọi thứ kể cả tắt DB.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bắt buộc giám sát 100% thao tác (Privileged User Activity) và quản lý mật khẩu qua PAM.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Native Audit</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tính năng ghi vết tích hợp sẵn của DBMS</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cơ chế Audit có sẵn trong Oracle (Unified Audit), MSSQL Audit… ghi log vào bảng nội bộ hoặc file trên chính DB Server.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tốn tải DB nếu bật rộng, khác định dạng giữa các hãng, và vi phạm SoD vì DBA tự tắt/xóa được.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">pgaudit</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">PostgreSQL Audit Extension</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tiện ích mở rộng chuẩn doanh nghiệp cho PostgreSQL giúp ghi vết có cấu trúc sâu theo đối tượng bảng cho <code>READ, WRITE, DDL, ROLE</code>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dùng rất tốt cho Mini-Lab tự học (Bài 11) hoặc kết hợp thu thập Agentless cho AWS RDS PostgreSQL.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Stored Procedure</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thủ tục lưu trữ sẵn trong CSDL</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đoạn code SQL/PL-SQL đóng gói lưu sẵn trong DB; App chỉ gọi tên thủ tục kèm tham số thay vì gửi từng câu SQL rời.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cần bật ghi tham số (Bind Variables) trên Imperva để thấy rõ ai truyền số tài khoản nào vào thủ tục.</td>
    </tr>
  </tbody>
</table>

---

## Nhóm 6: Tích hợp Hệ thống Doanh nghiệp

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:17%;">Thuật ngữ / Viết tắt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:21%;">Tên đầy đủ / Phân loại</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:34%;">Giải thích dễ hiểu bằng tiếng Việt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:28%;">Ý nghĩa thực tế khi đi dự án Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">SIEM</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Security Information &amp; Event Management</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Trung tâm gom log, tương quan sự kiện và bắn cảnh báo tập trung cho đội SOC (IBM QRadar, Splunk, Microsoft Sentinel, Elastic).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đích tích hợp quan trọng nhất của Imperva MX/DRA — chỉ đẩy Alert &amp; Incident đã lọc chống Noise!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">EPS</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Events Per Second (Sự kiện/giây)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đơn vị tính tải và bản quyền của SIEM (đặc biệt IBM QRadar tính tiền trực tiếp theo gói EPS).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đẩy thô toàn bộ Audit SQL vào QRadar sẽ làm "cháy" license EPS ngay ngày đầu — phải tách ra NAS!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Syslog UDP/TCP/TLS</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giao thức đẩy Log chuẩn RFC 5424</td>
      <td style="padding:8px 9px; border:1px solid #334155;">UDP <code>514</code> (nhanh, dễ mất gói), TCP <code>514</code> (tin cậy không mất gói), TLS <code>6514</code> (vừa tin cậy vừa mã hóa bảo mật trên đường truyền).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Ngân hàng hiện đại ưu tiên <strong>Syslog over TLS <code>6514</code></strong> để bảo vệ dữ liệu SQL nhạy cảm trong log.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">CEF</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Common Event Format</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Định dạng chuỗi log chuẩn hóa (khởi nguồn từ ArcSight, dùng rộng rãi trên Splunk/Sentinel) chia trường bằng dấu <code>|</code> và cặp <code>key=value</code>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Chọn mẫu CEF trong Imperva Action Set để SIEM tự động parse trường User, IP, Query không cần viết regex tay.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">LEEF</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Log Event Extended Format</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Định dạng log chuẩn hóa riêng tối ưu cho <strong>IBM QRadar SIEM</strong> (tự khớp với DSM Parser có sẵn của QRadar cho Imperva).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khi gặp khách hàng dùng IBM QRadar (rất phổ biến tại Bank VN), luôn ưu tiên cấu hình xuất chuẩn <strong>LEEF</strong>!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">AD / LDAP / LDAPS</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Active Directory &amp; Lightweight Directory Access Protocol</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hệ thống danh bạ tài khoản nhân sự tập trung của doanh nghiệp; giao tiếp qua LDAP <code>389</code> (chữ trần) hoặc <strong>LDAPS <code>636</code></strong> (mã hóa TLS).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dùng để đăng nhập MX bằng tài khoản nhân viên Bank (không dùng chung user <code>admin</code> cục bộ) và tra cứu phòng ban người vi phạm.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Bind DN / Base DN</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Distinguished Name (Tham số cấu hình LDAP)</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Bind DN</strong> là tài khoản dịch vụ để MX đăng nhập vào AD đọc danh bạ; <strong>Base DN</strong> là nhánh thư mục gốc bắt đầu tìm kiếm user (vd <code>DC=abc,DC=vn</code>).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hai thông số bắt buộc phải xin đội System/AD trước ngày tích hợp đăng nhập MX.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">RBAC</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Role-Based Access Control (Phân quyền theo vai trò)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Gán quyền trên MX theo từng nhóm vai trò (System Admin, SOC Analyst, Auditor Read-Only) thay vì gán lẻ từng người.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đảm bảo Kiểm toán viên chỉ xem/xuất báo cáo chứ không thể chỉnh sửa Policy hay xóa dữ liệu.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">SSO (SAML 2.0)</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Single Sign-On (Đăng nhập một lần)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cho phép nhân sự đăng nhập vào Imperva MX/DSF qua cổng xác thực tập trung (ADFS, Okta, Azure AD/Entra ID) kèm xác thực đa yếu tố MFA.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Đáp ứng yêu cầu xác thực MFA bắt buộc cho các giao diện quản trị bảo mật trọng yếu.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">PAM</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Privileged Access Management (CyberArk / BeyondTrust)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hệ thống két sắt quản lý mật khẩu tài khoản đặc quyền và ghi hình phiên làm việc của DBA trước khi vào DB.</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>PAM + DAM là cặp bài trùng:</strong> PAM kiểm soát "cửa vào" (quay video màn hình), DAM ghi chính xác từng câu SQL &amp; kết quả dữ liệu!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">ITSM / Change Reconcile</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">IT Service Management (ServiceNow / Jira / Remedy)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tự động đối chiếu câu lệnh thay đổi DB (DDL/DCL của DBA) với phiếu yêu cầu thay đổi (Change Ticket) đã được sếp phê duyệt trên ITSM.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nếu DBA chạy <code>ALTER TABLE</code> mà <strong>không có Ticket hợp lệ</strong> → Imperva bắn cảnh báo đỏ ngay cho SOC!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">SNMP Polling / Trap</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Simple Network Management Protocol (<code>UDP 161/162</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Polling (161):</strong> Zabbix/PRTG chủ động hỏi CPU/RAM/Disk của MX/GW định kỳ; <strong>Trap (162):</strong> MX/GW tự chủ động bắn báo động khi rớt nguồn PSU, lỗi ổ cứng.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Luôn ưu tiên cấu hình <strong>SNMPv3</strong> (có xác thực + mã hóa) thay cho SNMPv2c ở Ngân hàng.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">SMTP</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Simple Mail Transfer Protocol (<code>TCP 25/587</code>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giao thức gửi email tự động từ máy chủ MX qua Mail Relay nội bộ của Ngân hàng.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dùng để gửi báo cáo tuân thủ tuần/tháng tự động cho lãnh đạo và email cảnh báo khẩn.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">REST API</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Application Programming Interface (HTTPS JSON)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giao diện lập trình qua HTTPS cho phép viết script Python/Ansible tự động hóa thêm DB, cập nhật IP whitelist, hoặc lấy báo cáo từ MX/DSF.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kỹ năng giúp Kỹ sư triển khai tiết kiệm hàng chục giờ thao tác tay khi onboarding 50–200 DB!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">SOAR</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Security Orchestration, Automation &amp; Response</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Nền tảng tự động hóa kịch bản ứng phó sự cố (Playbook) kết nối giữa SIEM, Imperva, Firewall và AD.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Vd: DRA phát hiện Machine Takeover → SOAR tự gọi API khóa tài khoản AD và mở ticket điều tra trong 10 giây.</td>
    </tr>
  </tbody>
</table>

---

## Nhóm 7: Dự án SI & Vận hành Hãng Imperva

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:17%;">Thuật ngữ / Viết tắt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:21%;">Tên đầy đủ / Phân loại</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:34%;">Giải thích dễ hiểu bằng tiếng Việt</th>
      <th style="padding:10px 9px; border:1px solid #334155; text-align:left; width:28%;">Ý nghĩa thực tế khi đi dự án Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Site Survey</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khảo sát hiện trạng hạ tầng</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bước đầu tiên sau trúng thầu: thu thập danh sách DB, OS/Kernel, TPS đỉnh, TLS, chỗ trống Rack (U), nguồn điện PDU, loại cổng quang/đồng.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khảo sát kỹ tránh thảm họa "mua card đồng nhưng Switch Bank chỉ có cổng quang 10G"!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">HLD</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">High-Level Design (Thiết kế Tổng thể)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tài liệu kiến trúc mức khái quát trình bày cho lãnh đạo: mô hình tổng thể, luồng kết nối giữa các vùng mạng, nguyên lý HA và phạm vi tích hợp.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Dùng để thống nhất kiến trúc với Giám đốc CNTT/ATTT trước khi đi sâu vào chi tiết từng IP.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">LLD</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Low-Level Design (Thiết kế Chi tiết)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bản vẽ kỹ thuật chi tiết đến từng IP, VLAN, Hostname, Port Matrix, tên cáp cắm cổng nào trên Switch, chính sách Audit/Security cụ thể.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">"Kinh thánh" của Kỹ sư triển khai — khách hàng ký duyệt LLD xong mới bắt đầu đi dây và cài đặt!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">BOM</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bill of Materials (Bảng Bóc tách Vật tư)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Danh sách mã sản phẩm (SKU), số lượng thiết bị phần cứng, card quang tùy chọn, license Agent/DRA và gói bảo hành hỗ trợ.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bóc thiếu card 10GbE SR hoặc chọn nhầm gói Enhanced thay vì Premium sẽ làm đội chi phí phát sinh rất lớn!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">UAT / ATP</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">User Acceptance Test / Acceptance Test Procedure</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bộ kịch bản kiểm thử nghiệm thu chính thức (chức năng, HA failover, hiệu năng, tích hợp) có chữ ký xác nhận Đạt (PASS) của hai bên.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Điều kiện bắt buộc để nghiệm thu bàn giao hệ thống và giải ngân thanh toán dự án.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Runbook</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Sổ tay Vận hành &amp; Xử lý Sự cố</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Tài liệu hướng dẫn từng bước (Step-by-step) cho đội vận hành 24×7 xử lý các sự cố thường gặp, kiểm tra sức khỏe hằng ngày và backup/restore.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hồ sơ bàn giao bắt buộc giúp đội ngũ Ngân hàng tự chủ vận hành sau khi đội SI rút quân.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">SLA</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Service Level Agreement (Cam kết Mức dịch vụ)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cam kết về thời gian phản hồi ban đầu (Initial Response Time), tần suất cập nhật và thời gian thay thế phần cứng của hãng/nhà thầu.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lưu ý theo Imperva Support Guide 2024: thời gian phản hồi là <em>mục tiêu (targets)</em> và chỉ có hiệu lực khi mở qua Kênh Chính thức!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Severity 1 – 4</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">4 Mức độ Nghiêm trọng Sự cố</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Sev 1 Critical</strong> (&lt;1h, sập Prod không có Workaround), <strong>Sev 2 High</strong> (2h, gồm cả lỗi cài đặt), <strong>Sev 3 Medium</strong> (4h), <strong>Sev 4 Low</strong> (1 ngày LV).</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hệ thống <strong>Non-production (UAT/Test)</strong> tự động bị hạ 1 cấp Severity; Sev 1 &amp; 2 bắt buộc kèm <em>Business Justification</em>.</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">Workaround vs Resolution</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Giải pháp tạm thời vs Giải pháp dứt điểm</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Workaround:</strong> cách xử lý tạm để tránh lỗi giúp hệ thống chạy tiếp (nhờ đó hạ cấp Severity); <strong>Resolution:</strong> sửa triệt để tận gốc hoặc xác định lỗi do bên thứ ba.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khi xử lý khủng hoảng ở Bank, ưu tiên tìm Workaround trong 5 phút để cứu dịch vụ trước, rồi mới tìm Resolution!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">RMA</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Return Material Authorization (Đổi trả bảo hành)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Quy trình và mã ủy quyền của Imperva để đổi/sửa thiết bị phần cứng bị lỗi; Imperva chi trả phí vận chuyển cả 2 chiều.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Bắt buộc ghi mã RMA ngoài thùng và gửi trả máy lỗi trong vòng <strong>10 ngày lịch</strong>, nếu không sẽ bị xuất hóa đơn phạt!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Advanced vs Standard RMA</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Thay thế Phần cứng Nâng cao vs Tiêu chuẩn</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>Advanced (Premium):</strong> Imperva gửi máy thay thế <strong>trước</strong> trong <strong>1 ngày làm việc</strong>; <strong>Standard:</strong> gửi máy hỏng sang trước rồi chờ <strong>10 ngày làm việc</strong>.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Lý do sống còn khiến mọi dự án Ngân hàng Production đều bắt buộc mua gói <strong>Premium Support</strong>!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">FRU / non-FRU</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Field Replaceable Unit (Linh kiện thay tại chỗ)</td>
      <td style="padding:8px 9px; border:1px solid #334155;"><strong>FRU:</strong> linh kiện kỹ sư tự rút thay tại tủ Rack (ổ cứng HDD, nguồn PSU, quạt); <strong>non-FRU:</strong> hỏng mainboard/khung máy phải đổi nguyên con thiết bị.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Với gói Enhanced, chỉ riêng HDD được Advanced RMA; còn PSU/FRU khác và nguyên máy phải mua gói Premium mới được đổi trước 1 ngày!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">EOS / EOL</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">End of Support / End of Life</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Mốc thời gian hãng ngừng hỗ trợ kỹ thuật, vá lỗi cho một phiên bản phần mềm, phần cứng (vd dòng <code>X-20</code>) hoặc OS/DBMS bên thứ ba.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Sau mốc EOS của 1 bản Oracle/Linux cũ, Imperva ngừng ra bản vá Agent cho nó → phải lên kế hoạch nâng cấp sớm.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">Reinstatement Fee</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Phí khôi phục dịch vụ Hỗ trợ (<strong>20%</strong>)</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Khoản phí phạt bằng <strong>20% phí hỗ trợ hằng năm</strong> (cộng thêm phí truy thu thời gian gián đoạn + phí kỳ mới) nếu để hết hạn gói hỗ trợ rồi mới mua lại.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Kỹ sư tư vấn/vận hành luôn phải nhắc khách hàng gia hạn gói Support trước hạn ít nhất 60 ngày!</td>
    </tr>
    <tr>
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Supported Configuration</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Cấu hình được Hãng Hỗ trợ</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Hệ thống được cài đặt đúng tài liệu Sizing/phân vùng, đúng OS/DB trong Compatibility Matrix và <strong>không cài third-party agents</strong> lên thiết bị Imperva.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Vi phạm điều kiện này (vd tự cài EDR lên M180) khiến Imperva có quyền từ chối hỗ trợ khi gặp sự cố!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 9px; border:1px solid #334155;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">Escalation / RM</span></td>
      <td style="padding:8px 9px; border:1px solid #334155;">Leo thang Sự cố &amp; Resolution Manager</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Quy trình kéo quản lý cấp cao (RM) của Imperva vào điều phối riêng cho 1 Case đang mở bị chậm tiến độ bằng cách bấm <code>"Escalate this case"</code> trên Portal.</td>
      <td style="padding:8px 9px; border:1px solid #334155;">Vũ khí xử lý khi gặp Case Sev 1/2 kéo dài sát hạn Go-Live; lưu ý chỉ leo thang từng Case riêng lẻ.</td>
    </tr>
  </tbody>
</table>
