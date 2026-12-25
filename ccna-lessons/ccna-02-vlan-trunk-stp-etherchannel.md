# CHƯƠNG 2 (CCNA VOL 1 · PART III): VLAN 802.1Q, Trunking, STP/RSTP & EtherChannel

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 1* — Part III (Chapters 8–10)
- **Mục tiêu:** Thành thạo phân tách mạng bằng VLAN, truyền đa VLAN qua cổng Trunk 802.1Q, hiểu cơ chế chống vòng lặp STP/RSTP và gộp băng thông EtherChannel (LACP).

---

## 1. VLAN & 802.1Q Trunking (Xương sống Phân vùng Mạng Ngân hàng)

**VLAN (Virtual LAN)** chia 1 Switch vật lý thành nhiều **Broadcast Domain độc lập** ở Tầng 2. Thiết bị thuộc VLAN 20 (App) **không thể** nói chuyện trực tiếp với VLAN 50 (DB) nếu không đi qua thiết bị Layer 3 (Router / Core Switch L3 / Firewall).

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155;">Loại cổng Switch</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Dùng để nối với</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Thẻ 802.1Q (4 Bytes)</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Lệnh Cisco IOS</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Access Port</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">PC, Server, DB, Imperva MGMT</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Không gắn thẻ (chỉ 1 Data VLAN + 1 Voice VLAN)</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>switchport mode access</code><br/><code>switchport access vlan 50</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Trunk Port (802.1Q)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Switch ↔ Switch, Switch ↔ Router, Switch ↔ ESXi</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Gắn thẻ 12-bit VLAN ID</strong> cho mọi VLAN <em>trừ Native VLAN</em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>switchport mode trunk</code><br/><code>switchport trunk allowed vlan 20,50,99</code></td>
    </tr>
  </tbody>
</table>

> **Cạm bẫy Native VLAN Mismatch:** Mặc định **Native VLAN = VLAN 1** (không gắn thẻ 802.1Q khi đi qua Trunk). Nếu 2 đầu dây Trunk cấu hình khác Native VLAN (đầu A = VLAN 10, đầu B = VLAN 20), lưu lượng 2 VLAN sẽ bị **nhảy chéo sang nhau** gây lỗ hổng bảo mật nghiêm trọng (*VLAN Hopping*)! Best practice: đổi Native VLAN sang một VLAN bỏ trống (vd VLAN 999) và khớp giống nhau ở 2 đầu.

---

## 2. Spanning Tree Protocol (STP 802.1D) & Rapid STP (RSTP 802.1w)

Khi nối dự phòng giữa các Switch thành hình vòng tròn, **Broadcast Storm** xảy ra ngay lập tức (Frame xoay vòng vô hạn làm sập mạng trong vài giây). **STP/RSTP** tự động khóa (Block) các đường thừa để tạo cấu trúc hình cây không vòng lặp, và mở lại tức thì nếu dây chính đứt.

### 3 Bước bầu chọn của STP (Học thuộc lòng để đi thi!):
1. **Bầu 1 Root Bridge duy nhất:** Switch có **Bridge ID (BID) NHỎ NHẤT** thắng (`BID = Priority [mặc định 32768] + Extended System ID [VLAN] + Base MAC`). Muốn ép Core Switch làm Root → hạ Priority xuống `4096` hoặc gõ `spanning-tree vlan 10 root primary`.
2. **Mỗi Non-Root Switch chọn ĐÚNG 1 Root Port (RP):** Cổng có đường về Root Bridge ngắn nhất theo thứ tự ưu tiên: **(1) Lowest Root Path Cost → (2) Lowest Neighbor BID → (3) Lowest Neighbor Port ID**.
3. **Trên mỗi đoạn dây (Segment), chọn 1 Designated Port (DP):** Đầu nào có Root Cost nhỏ hơn thắng (trên Root Bridge, **tất cả các cổng đều là DP**). Mọi cổng còn lại không phải RP hay DP đều chuyển sang **Blocking / Discarding**!

### So sánh STP (802.1D) vs RSTP (802.1w) & Các tính năng bảo vệ
- **STP 802.1D:** Hội tụ chậm (**30–50 giây**: Blocking → Listening 15s → Learning 15s → Forwarding).
- **RSTP 802.1w (Chuẩn hiện đại):** Hội tụ siêu nhanh (**1–2 giây**), chỉ còn 3 trạng thái: `Discarding`, `Learning`, `Forwarding`.
- **PortFast:** Bật trên **Access Port nối máy chủ/PC** để cổng lên `Forwarding` ngay lập tức (0 giây) mà không phải chờ STP.
- **BPDU Guard:** Luôn đi kèm PortFast — nếu ai đó lén cắm thêm 1 Switch lạ vào cổng Access (gửi gói BPDU), Switch lập tức khóa cổng (`err-disabled`) chống phá hoại cấu trúc STP!

---

## 3. EtherChannel (Gộp nhiều dây thành 1 đường Logic)

Gộp 2–8 dây vật lý song song thành **1 cổng Logic (`Port-Channel`)** → vừa **tăng gấp đôi/gấp 4 băng thông**, vừa **dự phòng HA** mà **STP coi như 1 dây duy nhất** (không bị Block dây thứ 2!).

- **LACP (IEEE 802.3ad — Chuẩn mở, khuyên dùng):** Chế độ `active` (chủ động) & `passive` (bị động). Lưu ý: `passive` + `passive` sẽ **không lên**!
- **PAgP (Độc quyền Cisco):** `desirable` & `auto`.
- **Static (`on`):** Ép cứng, không đàm phán (dễ gây loop nếu đầu kia cấu hình sai).
- **Điều kiện bắt buộc khớp 2 đầu:** Speed, Duplex, Access/Trunk mode, Allowed VLANs và Native VLAN phải giống nhau 100%.

```ios
! 1. Tao VLAN va gan Access Port
SW1(config)# vlan 20
SW1(config-vlan)# name APP_ZONE
SW1(config)# vlan 50
SW1(config-vlan)# name DB_ZONE
SW1(config)# interface range gi0/1 - 10
SW1(config-if-range)# switchport mode access
SW1(config-if-range)# switchport access vlan 50
SW1(config-if-range)# spanning-tree portfast
SW1(config-if-range)# spanning-tree bpduguard enable

! 2. Cau hinh LACP EtherChannel + Trunk 802.1Q
SW1(config)# interface range gi0/23 - 24
SW1(config-if-range)# channel-group 1 mode active
SW1(config-if-range)# exit
SW1(config)# interface port-channel 1
SW1(config-if)# switchport trunk encapsulation dot1q
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk native vlan 999
SW1(config-if)# switchport trunk allowed vlan 20,50,99

! 3. Kiem tra
SW1# show vlan brief
SW1# show interfaces trunk
SW1# show spanning-tree vlan 50
SW1# show etherchannel summary
```

---

## 4. Bài tập Ôn thi CCNA 200-301

<details>
<summary><strong>Câu 1: Hai Switch nối nhau bằng 2 dây Gi0/23–24, SW1 đặt mode passive và SW2 đặt mode passive. EtherChannel có lên không?</strong></summary>

- **Đáp án đúng:** **KHÔNG lên!**
- **Giải thích:** Trong LACP, ít nhất **1 đầu phải là `active`** (`active–active` hoặc `active–passive`). Cả hai cùng `passive` đều đứng chờ đối phương gửi gói LACP trước nên kênh không bao giờ hình thành.

</details>

<details>
<summary><strong>Câu 2: Trên 1 Root Bridge của STP, các cổng đang hoạt động có vai trò (Port Role) là gì?</strong></summary>

- **Đáp án đúng:** Tất cả các cổng trên Root Bridge đều là **Designated Port (DP)** và ở trạng thái **Forwarding** (Root Bridge không có Root Port hay Blocking Port).

</details>

---

## 5. Checklist Tự đánh giá Chương 2
- [ ] Cấu hình được VLAN, Access Port, Trunk 802.1Q và đổi Native VLAN an toàn.
- [ ] Nhẩm được quy trình 3 bước bầu chọn Root Bridge, Root Port và Designated Port của STP.
- [ ] Hiểu lý do bật `PortFast + BPDU Guard` trên cổng máy chủ/PC.
- [ ] Biết cấu hình LACP EtherChannel (`channel-group X mode active`) và đọc lệnh `show etherchannel summary` (`SU` = Layer 2 Up, `P` = In Port-Channel).
