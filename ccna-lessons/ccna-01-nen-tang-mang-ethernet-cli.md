# CHƯƠNG 1 (CCNA VOL 1 · PART I–II): Nền tảng Mạng TCP/IP, OSI, Ethernet LAN & Cisco IOS CLI

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 1* — Part I & Part II (Chapters 1–7)
- **Mục tiêu:** Hiểu tận gốc cơ chế đóng gói TCP/IP & OSI, hoạt động Switch học địa chỉ MAC (Learning/Flooding/Forwarding), phân biệt cáp đồng/quang và thành thạo bộ lệnh Cisco IOS CLI cơ bản.

---

## 1. Mô hình TCP/IP (5 Tầng) vs OSI (7 Tầng) & Encapsulation

Khi một ứng dụng gửi dữ liệu qua mạng, dữ liệu trải qua quá trình **Đóng gói (Encapsulation)** từ tầng cao xuống tầng thấp, mỗi tầng gắn thêm **Header** (riêng Data Link gắn cả Header và Trailer FCS):

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:18%;">Tầng OSI</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:20%;">Tầng TCP/IP</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:16%;">Tên PDU</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Giao thức tiêu biểu</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Thiết bị hoạt động</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>L7–L5</strong> App / Pres / Sess</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Application</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Data</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">HTTP/S, SSH, DNS, DHCP, SQL</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Host, WAF, Imperva DAM</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>L4</strong> Transport</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Transport</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Segment</code> (TCP)<br/><code>Datagram</code> (UDP)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">TCP (tin cậy, 3-way), UDP (nhanh)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Firewall L4, Load Balancer</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>L3</strong> Network</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Network (Internet)</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Packet</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">IPv4, IPv6, ICMP, OSPF</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Router, Core Switch L3</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>L2</strong> Data Link</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Data Link</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Frame</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ethernet (802.3), 802.1Q, ARP</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Switch L2, NIC, Bridge</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>L1</strong> Physical</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Physical</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Bits (0/1)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">1000BASE-T, 10GBASE-SR/LR</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cáp đồng/quang, SFP+, TAP</td>
    </tr>
  </tbody>
</table>

### Nguyên tắc vàng cần nhớ khi thi CCNA:
- **Same-Layer Interaction:** Tầng 4 trên máy gửi nói chuyện logic với Tầng 4 trên máy nhận (TCP Seq/Ack).
- **Adjacent-Layer Interaction:** Trên cùng 1 máy, tầng trên nhờ tầng ngay dưới cung cấp dịch vụ (L3 đưa Packet xuống L2 bọc MAC).
- **Khi gói tin đi qua Router:** **IP nguồn/đích giữ nguyên** (trừ khi có NAT), nhưng **MAC nguồn/đích đổi mới ở mỗi chặng hop!**

---

## 2. Ethernet LAN, Cáp Đồng/Quang & Hoạt động Switch Layer 2

### Cáp UTP & Cáp Quang (Fiber)
- **UTP Copper (RJ45):** Tối đa **100 mét** (`10BASE-T`, `100BASE-TX`, `1000BASE-T`, `10GBASE-T`). Dùng **Straight-through** nối thiết bị khác loại (PC ↔ Switch, Switch ↔ Router) và **Crossover** nối cùng loại (Switch ↔ Switch — ngày nay hầu hết hỗ trợ **Auto-MDIX**).
- **Multi-mode Fiber (MMF — `10GBASE-SR`):** Đèn LED/VCSEL, lõi rộng (50/62.5 µm), khoảng cách ngắn **300–400m**, giá rẻ → chuẩn phổ biến trong Data Center.
- **Single-mode Fiber (SMF — `10GBASE-LR`):** Tia Laser, lõi siêu nhỏ (~9 µm), đi xa **10 km+**, dùng nối liên tòa nhà / DC–DR.

### 3 hành động cốt lõi của Switch Layer 2 (MAC Address Table)
1. **Learning (Học):** Khi nhận Frame vào cổng `Gi0/1`, Switch luôn đọc **Source MAC** để ghi vào bảng MAC (`MAC ↔ Port ↔ VLAN`, mặc định giữ **300 giây**).
2. **Forwarding (Chuyển đích danh):** Tra **Destination MAC** trong bảng; nếu có → đẩy duy nhất ra cổng đích (Unicast).
3. **Flooding (Quảng bá ra mọi cổng khác):** Nếu Destination MAC là **Unknown Unicast** (chưa có trong bảng) hoặc **Broadcast (`FFFF.FFFF.FFFF`)** → Switch nhân bản đẩy ra **tất cả các cổng khác cùng VLAN** (trừ cổng nhận vào).

---

## 3. Làm chủ Cisco IOS CLI & Bộ lệnh Cấu hình Switch Cơ bản

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155;">Chế độ CLI</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Dấu nhắc (Prompt)</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Lệnh vào / thoát</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Quyền hạn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>User EXEC</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>SW1&gt;</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Mặc định khi login</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chỉ xem thông tin cơ bản (<code>ping</code>, <code>show</code> hạn chế)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Privileged EXEC</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>SW1#</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>enable</code> / <code>disable</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Xem toàn bộ <code>show</code>, lưu cấu hình, <code>reload</code></td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Global Config</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>SW1(config)#</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>configure terminal</code> / <code>end</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Thay đổi cấu hình toàn thiết bị (hostname, VLAN, user)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Interface / Line Config</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>SW1(config-if)#</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>interface gi0/1</code> / <code>exit</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cấu hình riêng từng cổng (speed, duplex, VLAN, shutdown)</td>
    </tr>
  </tbody>
</table>

### Lab cấu hình Switch Cisco chuẩn (Copy-paste thực hành trên Packet Tracer / CML):

```ios
Switch> enable
Switch# configure terminal
Switch(config)# hostname SW-ACCESS-01
SW-ACCESS-01(config)# enable secret Bank@Secure2026
SW-ACCESS-01(config)# service password-encryption
SW-ACCESS-01(config)# banner motd # CAM TRUY CAP TRAI PHEP - HE THONG NGAN HANG #

! Dat IP quan tri tren VLAN 1 (hoac Management VLAN 99)
SW-ACCESS-01(config)# interface vlan 99
SW-ACCESS-01(config-if)# ip address 10.10.99.5 255.255.255.0
SW-ACCESS-01(config-if)# no shutdown
SW-ACCESS-01(config-if)# exit
SW-ACCESS-01(config)# ip default-gateway 10.10.99.1

! Kiem tra trang thai cong & bang MAC
SW-ACCESS-01# show ip interface brief
SW-ACCESS-01# show interfaces status
SW-ACCESS-01# show mac address-table dynamic
SW-ACCESS-01# copy running-config startup-config
```

### Đọc nhanh trạng thái cổng (`Line Status / Protocol Status`) khi đi Troubleshoot:
- **`administratively down / down`:** Cổng đang bị gõ lệnh `shutdown` → gõ `no shutdown`.
- **`down / down`:** Lỗi **Tầng 1** (chưa cắm dây, đứt cáp, hỏng module quang SFP+, đầu bên kia tắt nguồn).
- **`up / down`:** Tầng 1 OK nhưng lỗi **Tầng 2** (sai tốc độ/duplex, mismatch encapsulation).
- **`err-disabled`:** Bị khóa do **Port Security** hoặc **BPDU Guard** → sửa lỗi rồi gõ `shutdown` + `no shutdown`.

---

## 4. Bài tập Ôn thi CCNA 200-301 (Mở đáp án kiểm tra)

<details>
<summary><strong>Câu 1: Switch nhận Frame có Source MAC = AAAA và Dest MAC = BBBB trên cổng Gi0/1. Bảng MAC hiện chỉ có AAAA trên Gi0/1. Switch làm gì?</strong></summary>

- **Đáp án đúng:** Switch thực hiện **Flooding** — đẩy Frame ra **tất cả các cổng khác cùng VLAN** (ngoại trừ `Gi0/1`).
- **Giải thích:** Vì `BBBB` chưa tồn tại trong bảng MAC (**Unknown Unicast**), Switch không biết `BBBB` nằm ở cổng nào nên bắt buộc phải flood để tìm. Khi thiết bị `BBBB` trả lời lại, Switch sẽ đọc Source MAC = `BBBB` và học được cổng của nó.

</details>

<details>
<summary><strong>Câu 2: Gói tin đi từ PC1 → Router R1 → Router R2 → Server. Header nào thay đổi ở mỗi chặng Router?</strong></summary>

- **Đáp án đúng:** **Layer 2 Header (Source MAC & Destination MAC)** bị bỏ đi và tạo mới ở mỗi chặng Router; **Layer 3 Header (Source IP & Destination IP)** giữ nguyên suốt hành trình (nếu không chạy NAT).
- **Mẹo thi:** Router bóc vỏ Frame L2 cũ, tra bảng định tuyến theo Dest IP, rồi bọc Frame L2 mới với `Src MAC = cổng ra của Router` và `Dst MAC = cổng vào của Next-Hop`.

</details>

<details>
<summary><strong>Câu 3: Cấu hình Switch trong RAM lưu ở đâu và gõ lệnh gì để không bị mất khi cúp điện?</strong></summary>

- **Đáp án đúng:** Cấu hình đang chạy nằm ở **`running-config` (RAM)**; cần gõ **`copy running-config startup-config`** (hoặc `write memory`) để lưu vào **`startup-config` (NVRAM)**.

</details>

---

## 5. Checklist Tự đánh giá Chương 1
- [ ] Phân biệt được PDU từng tầng: `Data → Segment → Packet → Frame → Bits`.
- [ ] Giải thích được 3 bước Switch học MAC (`Learning`, `Forwarding`, `Flooding`).
- [ ] Phân biệt cáp đồng UTP (100m), cáp quang MMF SR (300–400m) và SMF LR (10km+).
- [ ] Cấu hình được Hostname, `enable secret`, SVI quản trị, `ip default-gateway` và lưu NVRAM.
- [ ] Đọc hiểu các trạng thái cổng `administratively down`, `down/down`, `err-disabled`.
