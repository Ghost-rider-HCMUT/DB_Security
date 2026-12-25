# CHƯƠNG 3 (CCNA VOL 1 · PART IV): IPv4 Addressing, Chia Subnet CIDR & VLSM Thực chiến

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 1* — Part IV (Chapters 11–14)
- **Mục tiêu:** Chia subnet IPv4 nhẩm trong 15 giây không cần máy tính, thành thạo VLSM tối ưu không gian IP và nắm vững Private IP (RFC 1918) + Route Summarization.

---

## 1. Cấu trúc IPv4 32-Bit & Các Dải Địa chỉ Đặc biệt (RFC 1918)

Một địa chỉ IPv4 gồm **32 bit** chia thành **4 Octet** (mỗi Octet 8 bit = `0` đến `255`):
- **Network Portion (Phần mạng):** Các bit tương ứng với bit `1` trong Subnet Mask.
- **Host Portion (Phần máy chủ):** Các bit tương ứng với bit `0` trong Subnet Mask.

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155;">Lớp / Dải Private (RFC 1918)</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Dải địa chỉ</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Prefix chuẩn</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Ứng dụng thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Class A Private</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>10.0.0.0 – 10.255.255.255</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>10.0.0.0/8</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Mạng lõi Ngân hàng, Tập đoàn lớn, Data Center</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Class B Private</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>172.16.0.0 – 172.31.255.255</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>172.16.0.0/12</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Doanh nghiệp vừa, Docker/Kubernetes internal</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Class C Private</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>192.168.0.0 – 192.168.255.255</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>192.168.0.0/16</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Văn phòng nhỏ, Home Lab VMware/VirtualBox</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Loopback &amp; APIPA</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>127.0.0.0/8</code> &amp; <code>169.254.0.0/16</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đặc biệt</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tự kiểm tra TCP/IP (<code>127.0.0.1</code>) &amp; lỗi không xin được DHCP</td>
    </tr>
  </tbody>
</table>

---

## 2. Phương pháp "Magic Number" Chia Subnet Nhẩm trong 15 Giây

Công thức số lượng IP gán được cho máy chủ (Usable Hosts) với $h = 32 - \text{prefix}$ là số bit host:

$$\text{Usable Hosts} = 2^{h} - 2 \qquad (\text{trừ 1 Network ID và 1 Broadcast ID})$$

### Bảng Tra Nhanh Subnet Mask `/24` đến `/30` (Cần thuộc như bảng cửu chương):

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center;">CIDR</th>
      <th style="padding:9px 10px; border:1px solid #334155;">Subnet Mask</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center;">Magic Number (Bước nhảy)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center;">Tổng IP</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center;">Usable Hosts</th>
      <th style="padding:9px 10px; border:1px solid #334155;">Mục đích điển hình</th>
    </tr>
  </thead>
  <tbody>
    <tr><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>/24</code></td><td style="padding:7px 10px; border:1px solid #334155;">255.255.255.0</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">256</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">256</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>254</strong></td><td style="padding:7px 10px; border:1px solid #334155;">1 VLAN văn phòng / Server Farm</td></tr>
    <tr style="background-color:rgba(148,163,184,0.07);"><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>/25</code></td><td style="padding:7px 10px; border:1px solid #334155;">255.255.255.128</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">128</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">128</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>126</strong></td><td style="padding:7px 10px; border:1px solid #334155;">Phân vùng ~100 máy chủ</td></tr>
    <tr><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>/26</code></td><td style="padding:7px 10px; border:1px solid #334155;">255.255.255.192</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">64</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">64</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>62</strong></td><td style="padding:7px 10px; border:1px solid #334155;">Chi nhánh nhỏ (~50 máy)</td></tr>
    <tr style="background-color:rgba(148,163,184,0.07);"><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>/27</code></td><td style="padding:7px 10px; border:1px solid #334155;">255.255.255.224</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">32</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">32</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>30</strong></td><td style="padding:7px 10px; border:1px solid #334155;">Security Zone (MX + GW + DRA)</td></tr>
    <tr><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>/28</code></td><td style="padding:7px 10px; border:1px solid #334155;">255.255.255.240</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">16</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">16</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>14</strong></td><td style="padding:7px 10px; border:1px solid #334155;">Cụm Core DB nhỏ / DMZ hẹp</td></tr>
    <tr style="background-color:rgba(148,163,184,0.07);"><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>/29</code></td><td style="padding:7px 10px; border:1px solid #334155;">255.255.255.248</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">8</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">8</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>6</strong></td><td style="padding:7px 10px; border:1px solid #334155;">Đường truyền Firewall HA + VIP</td></tr>
    <tr><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><code>/30</code></td><td style="padding:7px 10px; border:1px solid #334155;">255.255.255.252</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">4</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;">4</td><td style="padding:7px 10px; border:1px solid #334155; text-align:center;"><strong>2</strong></td><td style="padding:7px 10px; border:1px solid #334155;">Đường Point-to-Point Router ↔ Router</td></tr>
  </tbody>
</table>

### Ví dụ giải nhanh: Tìm Subnet của `10.10.50.77/26`
1. Octet bị cắt là Octet thứ 4 (`/26` → `255.255.255.192`).
2. **Magic Number** = `256 - 192 = 64`. Các mốc mạng bội số của 64 là: `0, 64, 128, 192`.
3. Số `77` nằm giữa `64` và `128` → **Network ID:** `10.10.50.64/26`.
4. **Broadcast ID:** `128 - 1 = 127` → `10.10.50.127`.
5. **Dải Host gán được:** `10.10.50.65` → `10.10.50.126` (62 IP).

---

## 3. VLSM (Variable Length Subnet Mask) — Chia Mạng Từ Lớn Đến Nhỏ

Nguyên tắc vàng khi thiết kế VLSM: **Luôn cấp phát cho phân vùng cần NHIỀU IP NHẤT trước, sau đó chia nhỏ dần xuống phân vùng ít IP nhất** để không bao giờ bị trùng lắp (*Overlapping Subnets*)!

**Ví dụ chia dải `192.168.10.0/24` cho 3 phòng:**
- **Phòng Giao dịch (100 máy):** Cần `/25` (126 hosts) → `192.168.10.0/25` (`.0` → `.127`).
- **Phòng Server DB (25 máy):** Cần `/27` (30 hosts) → `192.168.10.128/27` (`.128` → `.159`).
- **Đường nối Router–Firewall (2 IP):** Cần `/30` (2 hosts) → `192.168.10.160/30` (`.160` → `.163`).

---

## 4. Bài tập Ôn thi CCNA 200-301

<details>
<summary><strong>Câu 1: Hai địa chỉ <code>172.16.40.94/27</code> và <code>172.16.40.97/27</code> có nằm cùng một Subnet không?</strong></summary>

- **Đáp án đúng:** **KHÔNG!**
- **Giải thích:** Mask `/27` = `.224` → Magic Number = `256 - 224 = 32`. Các mốc mạng là `0, 32, 64, 96, 128`.
  - `.94` thuộc mạng **`172.16.40.64/27`** (Broadcast `.95`).
  - `.97` thuộc mạng **`172.16.40.96/27`** (Host đầu tiên).
  - Do khác Subnet nên 2 máy bắt buộc phải đi qua Default Gateway (Router/L3 Switch) mới nói chuyện được!

</details>

<details>
<summary><strong>Câu 2: Cần 1 Subnet chứa tối thiểu 500 máy chủ trên 1 VLAN, chọn Prefix nhỏ nhất nào?</strong></summary>

- **Đáp án đúng:** **`/23`** (Mask `255.255.254.0`).
- **Giải thích:** Với `/24` chỉ có $2^8 - 2 = 254$ host (thiếu). Với `/23` có $h = 32 - 23 = 9$ bit host → $2^9 - 2 = 510$ Usable Hosts (đủ 500 máy!).

</details>

---

## 5. Checklist Tự đánh giá Chương 3
- [ ] Thuộc lòng 3 dải Private IP (RFC 1918), Loopback và APIPA.
- [ ] Tìm được Network ID, First Host, Last Host, Broadcast của bất kỳ địa chỉ `/24`–`/30` nào trong 15 giây.
- [ ] Chia được VLSM nhiều kích thước khác nhau từ 1 block `/24` không bị trùng IP.
