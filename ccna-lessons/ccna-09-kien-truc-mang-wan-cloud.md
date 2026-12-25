# CHƯƠNG 9 (CCNA VOL 2 · PART IV): Kiến trúc Mạng Doanh nghiệp — 2-Tier/3-Tier, Spine-Leaf, WAN & Cloud

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 2* — Part IV (Chapters 14–16)
- **Mục tiêu:** Hiểu các mô hình thiết kế mạng campus & Data Center chuẩn Cisco (2-Tier, 3-Tier, Spine-Leaf), kết nối WAN/VPN doanh nghiệp và hạ tầng mạng Cloud.

---

## 1. Kiến trúc Campus LAN (3-Tier vs 2-Tier) & Data Center (Spine-Leaf)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155;">Kiến trúc</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Các tầng thiết bị</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Đặc điểm &amp; Khi nào sử dụng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3-Tier Campus</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Access → Distribution → Core</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Hội sở Ngân hàng / Campus cực lớn nhiều tòa nhà. <strong>Core</strong> chỉ chuyển gói siêu tốc (không đặt ACL/Policy nặng); <strong>Distribution</strong> làm ranh giới L3, ACL, HSRP; <strong>Access</strong> cắm user/PoE/Port Security.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>2-Tier (Collapsed Core)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Access → Collapsed Core/Dist</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Gộp Core và Distribution thành 1 cặp Switch L3 dự phòng. Tiết kiệm chi phí cho doanh nghiệp vừa &amp; chi nhánh.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Spine–Leaf (Data Center)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Leaf (Top-of-Rack) ↔ Full-mesh ↔ Spine</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chuẩn Data Center hiện đại tối ưu <strong>East–West Traffic</strong> (App ↔ DB ↔ Storage). Mọi Leaf nối thẳng tới mọi Spine (không nối Leaf–Leaf, không nối Spine–Spine) → độ trễ đồng đều đúng <strong>2 hop</strong>, dùng L3 ECMP (không bị STP khóa dây!).</td>
    </tr>
  </tbody>
</table>

---

## 2. Kết nối WAN, VPN & PoE (Power over Ethernet)

- **PoE (802.3af: 15.4W), PoE+ (802.3at: 30W), UPOE (60W):** Cấp nguồn điện trực tiếp qua dây cáp mạng đồng Cat6 cho điện thoại IP, Camera và Wi-Fi AP.
- **MPLS VPN (Leased Line / WAN doanh nghiệp):** Đường truyền riêng của nhà mạng có cam kết SLA độ trễ thấp, thường dùng nối Trụ sở chính ↔ Chi nhánh ↔ DR Site.
- **Site-to-Site IPsec VPN:** Tạo đường hầm mã hóa chạy trên Internet công cộng (chi phí rẻ hơn MPLS, làm đường dự phòng WAN hoặc nối lên Cloud).
- **Remote Access VPN (TLS/DTLS — vd Cisco AnyConnect):** Cho nhân viên / kỹ sư SI làm việc từ xa truy cập an toàn vào mạng nội bộ.

---

## 3. Cloud Computing & Ảo hóa (Virtualization)

- **IaaS (Infrastructure as a Service — vd AWS EC2, Azure VM):** Nhà cung cấp lo phần cứng/Hypervisor; bạn quản trị OS, DB, Imperva Agent và Firewall Security Group.
- **PaaS (Platform as a Service — vd AWS RDS, Azure SQL):** Nhà cung cấp lo luôn cả OS & bản vá DBMS → bạn **không cài được Imperva Agent lên OS** mà phải dùng **DSF Hub Agentless** (liên hệ thẳng Bài 5 Imperva!).
- **SaaS (Software as a Service — vd Microsoft 365, Salesforce):** Dùng trực tiếp phần mềm qua trình duyệt.
- **Ảo hóa mạng (Virtual Switch / vSwitch):** Bên trong máy chủ VMware ESXi, các VM nối với nhau qua `vSwitch` nội bộ → lưu lượng giữa 2 VM trên cùng 1 host ESXi **không hề đi ra Switch vật lý** (lý do SPAN vật lý bị mù East–West traffic!).

---

## 4. Bài tập Ôn thi CCNA 200-301

<details>
<summary><strong>Câu 1: Trong kiến trúc Spine–Leaf Data Center, 2 Switch Leaf có nối trực tiếp với nhau không?</strong></summary>

- **Đáp án đúng:** **KHÔNG!** Mọi Leaf chỉ nối thẳng lên tất cả các Spine (và các Spine cũng không nối với nhau). Nhờ vậy mọi đường đi từ Server này sang Server khác đều có đúng 1 độ trễ cố định (Leaf → Spine → Leaf) và tận dụng cân bằng tải L3 ECMP.

</details>

<details>
<summary><strong>Câu 2: Trong mô hình 3-Tier Campus, tầng nào đảm nhiệm cắm người dùng cuối, cấp nguồn PoE và bật Port Security?</strong></summary>

- **Đáp án đúng:** **Access Layer** (Tầng Truy cập).

</details>

---

## 5. Checklist Tự đánh giá Chương 9
- [ ] Phân biệt vai trò từng tầng trong 3-Tier Campus, Collapsed Core và Spine–Leaf Data Center.
- [ ] Hiểu ưu/nhược điểm giữa MPLS, Site-to-Site IPsec VPN và Remote Access VPN.
- [ ] Phân biệt rạch ròi trách nhiệm bảo mật trong 3 mô hình Cloud: `IaaS`, `PaaS` và `SaaS`.
