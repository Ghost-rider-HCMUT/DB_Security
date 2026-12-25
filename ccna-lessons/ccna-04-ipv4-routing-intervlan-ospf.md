# CHƯƠNG 4 (CCNA VOL 1 · PART V–VI): IPv4 Routing, Inter-VLAN Routing & OSPF

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 1* — Part V & Part VI (Chapters 15–21)
- **Mục tiêu:** Hiểu quy tắc tra bảng định tuyến (Longest Prefix Match & AD), triển khai định tuyến giữa các VLAN (Router-on-a-Stick vs Layer 3 Switch SVI) và làm chủ giao thức định tuyến động OSPFv2.

---

## 1. Bảng Định tuyến & 2 Quy tắc Vàng Chọn Đường

Khi Router nhận 1 gói IPv4, nó quyết định đường đi theo **2 bước khác biệt** (rất hay bẫy trong đề thi CCNA!):
1. **Khi chọn route đưa VÀO bảng định tuyến (nếu 2 giao thức cùng biết 1 mạng giống hệt nhau):** Chọn giao thức có **Administrative Distance (AD) NHỎ HƠN**:
   - `Connected (C)` = **0** | `Static (S)` = **1** | `eBGP` = **20** | `EIGRP` = **90** | **`OSPF (O)` = 110** | `RIP` = **120**
2. **Khi chuyển tiếp gói tin thực tế (Forwarding):** Luôn chọn dòng khớp với **Prefix dài nhất (Longest Prefix Match — `/28` thắng `/24`, `/24` thắng `/16`, cuối cùng mới rơi vào Default Route `0.0.0.0/0`)**, bất kể AD là bao nhiêu!

---

## 2. Inter-VLAN Routing: Router-on-a-Stick vs Layer 3 Switch (SVI)

- **Router-on-a-Stick (ROAS):** Nối 1 dây Trunk từ Switch lên Router rồi tạo các Sub-interface (`Gi0/0.20`, `Gi0/0.50`) gắn `encapsulation dot1Q`. Rẻ nhưng cổ chai băng thông (dùng cho chi nhánh nhỏ).
- **Layer 3 Switch với SVI (Chuẩn Data Center / Ngân hàng):** Bật `ip routing` trên Core Switch L3, tạo giao diện ảo `interface vlan 20`, `interface vlan 50` làm Default Gateway → định tuyến tốc độ dây (wire-speed ASIC 10G–100G)!

```ios
! Cau hinh Inter-VLAN Routing bang Core Switch L3 (SVI)
CORE-SW(config)# ip routing
CORE-SW(config)# interface vlan 20
CORE-SW(config-if)# ip address 10.10.20.1 255.255.255.0
CORE-SW(config-if)# no shutdown
CORE-SW(config)# interface vlan 50
CORE-SW(config-if)# ip address 10.10.50.1 255.255.255.0
CORE-SW(config-if)# no shutdown

! Floating Static Route (AD = 120 > OSPF 110 -> chi chay khi OSPF dut!)
CORE-SW(config)# ip route 0.0.0.0 0.0.0.0 10.10.255.2 120
```

---

## 3. OSPF Single-Area (OSPFv2) — Giao thức Định tuyến Động Trọng tâm CCNA

**OSPF (Open Shortest Path First)** là giao thức **Link-State** dùng thuật toán **Dijkstra SPF**, gửi gói Hello định kỳ qua Multicast **`224.0.0.5`** (AllSPFRouters) và **`224.0.0.6`** (AllDRouters).

### Các thông số cốt lõi cần nhớ:
- **Router ID (32-bit):** Ưu tiên chọn theo thứ tự: **(1) Lệnh tay `router-id` → (2) IP cao nhất trên cổng `Loopback` → (3) IP cao nhất trên cổng vật lý đang `up/up`**.
- **Metric (Cost):** $\text{Cost} = \frac{\text{Reference Bandwidth (mặc định } 100\text{ Mbps)}}{\text{Interface Bandwidth}}$. Vì mặc định `100 Mbps` khiến FastEthernet (`100M`), Gigabit (`1G`) và `10G` đều có Cost = `1` → luôn tăng bằng lệnh **`auto-cost reference-bandwidth 10000`**!
- **Bầu DR / BDR (trên mạng Broadcast Ethernet):** Ưu tiên **OSPF Priority cao nhất** (mặc định `1`; đặt `0` = không tham gia bầu) → hòa thì chọn **Router ID cao nhất**. *(Lưu ý: Không chiếm quyền — Non-preemptive!)*
- **Điều kiện để 2 Router kết bạn Neighbor (`FULL` state):** Phải khớp nhau: **Cùng Area ID, cùng Subnet/Mask, cùng Hello/Dead Timer (10s/40s), cùng Authentication, cùng Stub flag**, và **khác Router ID**.

```ios
! Cau hinh OSPFv2 Single-Area (Area 0)
R1(config)# router ospf 1
R1(config-router)# router-id 1.1.1.1
R1(config-router)# auto-cost reference-bandwidth 10000
R1(config-router)# passive-interface gigabitEthernet 0/1
R1(config-router)# network 10.10.0.0 0.0.255.255 area 0
R1(config-router)# default-information originate

! Lenh kiem tra OSPF
R1# show ip ospf neighbor
R1# show ip route ospf
R1# show ip ospf interface brief
```

---

## 4. Bài tập Ôn thi CCNA 200-301

<details>
<summary><strong>Câu 1: Bảng định tuyến có 2 dòng: Static <code>10.10.0.0/16</code> (AD 1) và OSPF <code>10.10.50.0/24</code> (AD 110). Gói tin đi tới <code>10.10.50.10</code> chọn đường nào?</strong></summary>

- **Đáp án đúng:** Chọn đường **OSPF `10.10.50.0/24`**!
- **Giải thích:** **Longest Prefix Match luôn được ưu tiên tuyệt đối** khi chuyển tiếp gói tin (`/24` cụ thể hơn `/16`). Administrative Distance chỉ dùng khi 2 giao thức quảng bá **cùng 1 prefix giống hệt nhau**.

</details>

<details>
<summary><strong>Câu 2: Lệnh <code>passive-interface gi0/1</code> trong OSPF có tác dụng gì?</strong></summary>

- **Đáp án đúng:** Vẫn **quảng bá mạng của cổng `gi0/1`** cho các Router OSPF khác, nhưng **chặn không gửi gói Hello** ra cổng nối xuống LAN/User (vừa tiết kiệm băng thông, vừa chống hacker cắm Router giả vào LAN để tiêm route độc hại!).

</details>

---

## 5. Checklist Tự đánh giá Chương 4
- [ ] Phân biệt chính xác khi nào dùng **Longest Prefix Match** vs **Administrative Distance**.
- [ ] Cấu hình được Inter-VLAN Routing bằng Core Switch L3 SVI (`ip routing`) và Floating Static Route.
- [ ] Nắm vững quy tắc chọn Router ID, tính OSPF Cost, bầu DR/BDR và 5 điều kiện khớp OSPF Neighbor.
