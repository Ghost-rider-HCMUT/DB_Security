# CHƯƠNG 5 (CCNA VOL 1 · PART VII–VIII): IPv6 Addressing/Routing & Wireless LAN (WLC/WPA3)

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 1* — Part VII & Part VIII (Chapters 22–29)
- **Mục tiêu:** Thành thạo rút gọn địa chỉ 128-bit IPv6, SLAAC/EUI-64, cấu hình định tuyến IPv6 và làm chủ kiến trúc Wi-Fi Doanh nghiệp (AP, WLC, CAPWAP, WPA2/WPA3).

---

## 1. Địa chỉ IPv6 (128-Bit) & 2 Quy tắc Rút gọn Bắt buộc

IPv6 dài **128 bit** viết thành **8 nhóm (Hextet)** hệ thập lục phân (Hex), phân cách bởi dấu `:`.
- **Quy tắc 1 (Bỏ số 0 ở đầu mỗi nhóm):** `0042` → `42`; `0000` → `0`.
- **Quy tắc 2 (Thay chuỗi nhóm `0` liên tiếp bằng `::` — CHỈ DÙNG TỐI ĐA 1 LẦN):**
  - `2001:0db8:0000:0000:0000:0000:0000:0001` → **`2001:db8::1`**

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155;">Loại địa chỉ IPv6</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Prefix nhận diện</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Tương đương IPv4 &amp; Vai trò</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Global Unicast (GUA)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>2000::/3</code> (bắt đầu 2 hoặc 3)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Public IPv4 — định tuyến toàn cầu Internet</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Unique Local (ULA)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>FC00::/7</code> (thường <code>FD00::/8</code>)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Private IPv4 (RFC 1918) — dùng nội bộ</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Link-Local (LLA)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>FE80::/10</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bắt buộc trên mọi cổng IPv6; dùng làm Next-Hop &amp; NDP (không vượt qua Router)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Multicast &amp; Loopback</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>FF00::/8</code> &amp; <code>::1/128</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>IPv6 KHÔNG CÓ Broadcast!</strong> Dùng <code>FF02::1</code> (All Nodes), <code>FF02::2</code> (All Routers)</td>
    </tr>
  </tbody>
</table>

### Cơ chế SLAAC, EUI-64 & NDP (Thay ARP của IPv4)
- **NDP (Neighbor Discovery Protocol — dùng ICMPv6):** Thay thế hoàn toàn ARP bằng cặp gói **NS (Neighbor Solicitation)** và **NA (Neighbor Advertisement)**, đồng thời gửi **RS/RA** để máy trạm tự động nhận Prefix `/64` và Default Gateway (**SLAAC**) mà không cần DHCP Server!
- **EUI-64 (Tạo 64-bit Interface ID từ 48-bit MAC):** Chèn `FFFE` vào chính giữa địa chỉ MAC, sau đó **đảo bit thứ 7 (U/L bit)** của byte đầu tiên.

```ios
R1(config)# ipv6 unicast-routing
R1(config)# interface gi0/0
R1(config-if)# ipv6 address 2001:db8:acad:1::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown
R1(config)# ipv6 route ::/0 2001:db8:acad:2::2
R1# show ipv6 interface brief
```

---

## 2. Wireless LAN (Wi-Fi Doanh nghiệp: Lightweight AP, WLC & CAPWAP)

- **Băng tần & Kênh không chồng lấn (Non-Overlapping):**
  - **2.4 GHz:** Chỉ có **3 kênh** không nhiễu lẫn nhau: **`1, 6, 11`** (tầm xa, xuyên tường tốt nhưng dễ nhiễu).
  - **5 GHz:** Hơn 20 kênh không chồng lấn, tốc độ cao (802.11ac/ax — Wi-Fi 5/6).
- **Kiến trúc Split-MAC (Lightweight AP + WLC):** Thay vì cấu hình lẻ hàng trăm cục Wi-Fi (Autonomous AP), doanh nghiệp quản trị tập trung trên **WLC (Wireless LAN Controller)** thông qua đường hầm **CAPWAP**:
  - **CAPWAP Control (`UDP 5246` — luôn mã hóa DTLS):** Cấu hình, quản lý kênh, bảo mật, Roaming.
  - **CAPWAP Data (`UDP 5247`):** Đóng gói lưu lượng người dùng từ AP đẩy về WLC.
  - **AP FlexConnect:** Cho phép AP chi nhánh chuyển lưu lượng trực tiếp ra mạng cục bộ nếu đứt WAN về WLC trung tâm.
- **Bảo mật Wi-Fi chuẩn thi CCNA:**
  - **WPA2-Personal / WPA3-Personal:** Dùng Pre-Shared Key (PSK) / SAE (chống brute-force offline).
  - **WPA2/WPA3-Enterprise (802.1X + RADIUS):** Mỗi nhân viên đăng nhập bằng tài khoản AD riêng biệt — bắt buộc ở Ngân hàng/Doanh nghiệp!

---

## 3. Bài tập Ôn thi CCNA 200-301

<details>
<summary><strong>Câu 1: Nếu quên gõ lệnh nào trên Cisco Router thì Router sẽ KHÔNG chuyển tiếp gói tin IPv6 giữa các cổng?</strong></summary>

- **Đáp án đúng:** **`ipv6 unicast-routing`** ở chế độ Global Configuration. Mặc định IPv6 routing bị tắt trên Cisco IOS!

</details>

<details>
<summary><strong>Câu 2: Trong kiến trúc Cisco WLC, 2 cổng UDP nào được đường hầm CAPWAP sử dụng?</strong></summary>

- **Đáp án đúng:** **`UDP 5246`** (CAPWAP Control — mã hóa DTLS) và **`UDP 5247`** (CAPWAP Data).

</details>

---

## 4. Checklist Tự đánh giá Chương 5
- [ ] Rút gọn và khôi phục chuẩn xác mọi địa chỉ IPv6 128-bit.
- [ ] Phân biệt được GUA (`2000::/3`), ULA (`FD00::/8`), Link-Local (`FE80::/10`) và Multicast (`FF00::/8`).
- [ ] Nắm vững vai trò WLC, Lightweight AP, đường hầm CAPWAP (`UDP 5246/5247`) và WPA3-Enterprise (802.1X).
