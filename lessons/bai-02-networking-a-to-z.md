# BÀI 2 (A–Z DEEP DIVE): Networking Thực chiến cho Kỹ sư Triển khai & Tích hợp DB Security

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 1: Nền tảng Hạ tầng
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Dự án Ngân hàng (Imperva DAM `v14.19` / DSF)
- **Tài liệu liên quan trong máy:** [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md)

---

## 1. Mục tiêu bài học & Vì sao Kỹ sư Triển khai BẮT BUỘC phải nắm sâu bài này?

Trong các dự án triển khai **Imperva DAM / DSF** tại Ngân hàng hay doanh nghiệp lớn, **80% thời gian trễ tiến độ không phải do phần mềm Imperva lỗi**, mà do tắc ở **tầng Mạng**:
- Viết thiếu 1 dòng trong **Bảng mở Port (Firewall Port Matrix)** → chờ đội Network/Security của Bank duyệt ticket mở lại mất thêm 1 tuần.
- Không hiểu **TLS 1.3 / Perfect Forward Secrecy** → tư vấn sai mô hình cắm cổng SPAN, lúc nghiệm thu không giải mã được 1 câu SQL nào.
- Không hiểu **Asymmetric Routing** hay **Hardware Fail-Open** → cắm Inline làm rớt kết nối Core Banking, gây sự cố Severity 1 cho cả Ngân hàng.

**Học xong bài này, bạn sẽ nắm chắc từ gốc đến ngọn:**
1. Gói tin SQL đi qua **7 tầng OSI** như thế nào và Imperva "nhìn" ở tầng nào.
2. Cách đọc/tính **IPv4, Subnet Mask, CIDR, Routing** và lý do có **Asymmetric Routing**.
3. Cách Ngân hàng phân chia **VLAN (802.1Q)** và **6 vùng mạng (Zones)** trong Data Center.
4. Bản chất **TCP vs UDP**, **3-Way Handshake**, **TCP Reset (`RST`)**, **Port**, và tự lập được **Bảng Firewall Port Matrix** chuẩn dự án Imperva.
5. Cơ chế sâu của **SPAN / RSPAN / TAP**, **Inline Bridge + Hardware/Software Fail-Open**, và **Imperva Agent**.
6. Cơ chế **TLS 1.2 vs TLS 1.3 (Perfect Forward Secrecy)** — vì sao SPAN "bó tay" với TLS 1.3.
7. Kiến trúc **High Availability (HA)**: Bonding/LACP, VRRP/VIP, MX Active–Standby, Gateway Cluster `N+1`, và mạng quản trị ngoài băng **IPMI / OOB**.

---

## 2. Giải phẫu Kiến thức Mạng từ A–Z (Deep Dive)

### 2.1. Mô hình OSI 7 tầng — Gói tin SQL được "bọc" và đi qua mạng như thế nào?

Khi một App Server gửi câu lệnh `SELECT balance FROM accounts WHERE id = 10` tới Oracle DB Server, câu lệnh đó không chạy trần trụi trên dây cáp mà được **đóng gói qua từng tầng (Encapsulation)** giống như bỏ thư vào nhiều lớp phong bì:

![Mô hình OSI 7 tầng và vị trí phân tích SQL của Imperva](./assets/bai02-osi-7-layers.svg)

**Rút ra ngay 3 điều cực kỳ quan trọng cho dân DB Security:**
- **Switch (L2)** chỉ nhìn MAC và VLAN Tag — không biết IP, không biết SQL.
- **Router / Firewall truyền thống (L3–L4)** chỉ nhìn IP (`10.10.20.15 → 10.10.50.10`) và Port (`1521`) — hoàn toàn "mù" nội dung Tầng 7.
- **Imperva DB Firewall / DAM** phải bóc hết L2 → L3 → L4 → (giải mã L6 nếu có) → phân tích sâu **Tầng 7 (SQL Protocol Parser)** để biết chính xác: *Ai gửi, dùng lệnh gì (`SELECT`/`DROP`), tác động bảng nào, trả về bao nhiêu dòng*.

---

### 2.2. IPv4, Subnet Mask, CIDR & Định tuyến (Routing) từ số 0

#### A. Địa chỉ IPv4 & Dải IP Nội bộ (Private IP — RFC 1918)
Mỗi địa chỉ IPv4 gồm **32 bit**, chia thành 4 cụm 8 bit (*octet*), mỗi cụm có giá trị từ `0` đến `255` (ví dụ: `10.20.50.10`).

Trong Data Center Ngân hàng, **99% máy chủ nội bộ dùng dải Private IP** (không đi thẳng ra Internet):
- **Class A:** `10.0.0.0` – `10.255.255.255` (`10.0.0.0/8`) → *phổ biến nhất ở Bank vì siêu rộng (~16.7 triệu IP)*.
- **Class B:** `172.16.0.0` – `172.31.255.255` (`172.16.0.0/12`).
- **Class C:** `192.168.0.0` – `192.168.255.255` (`192.168.0.0/16`).

#### B. Subnet Mask & Ký hiệu CIDR (`/24`, `/25`, `/26`, `/32`)
Một địa chỉ IP luôn gồm **2 phần**: **Phần Mạng (Network ID — tên khu phố)** và **Phần Máy (Host ID — số nhà)**.
**Subnet Mask** (hay viết gọn kiểu **CIDR** là `/N`) cho biết **N bit đầu tiên** là tên khu phố, còn `32 - N` bit cuối là số nhà.

**Công thức tính nhanh số IP sử dụng được (Usable Hosts):** `2^(32 - N) - 2` *(trừ 2 IP đặc biệt: IP đầu tiên là **Network ID**, IP cuối cùng là **Broadcast IP**)*.

**Bảng CIDR dân Triển khai bắt buộc phải nhớ khi đọc thiết kế Bank:**

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:14px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center;">CIDR</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left;">Subnet Mask</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center;">Tổng IP</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center;">IP cấp cho máy (Usable)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left;">Hay dùng ở đâu trong Ngân hàng?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">/32</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>255.255.255.255</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">1</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>1</strong> (đích danh 1 máy)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Viết <strong>Firewall Rule</strong> chỉ định đúng 1 máy chủ (vd: <code>10.10.50.10/32</code>)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#1e293b; color:#cbd5e1; padding:2px 8px; border-radius:4px; font-weight:700;">/30</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>255.255.255.252</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">4</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Link điểm–điểm giữa 2 Router/Firewall hoặc link HA Heartbeat</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#c4b5fd; padding:2px 8px; border-radius:4px; font-weight:700;">/28</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>255.255.255.240</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">16</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>14</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Vùng mạng nhỏ (vd: vùng Management đặt MX, GW, IPMI)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">/26</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>255.255.255.192</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">64</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>62</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Một phân khu DB cỡ vừa</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">/25</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>255.255.255.128</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">128</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>126</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Một phân khu App / DB cỡ lớn</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 8px; border-radius:4px; font-weight:700;">/24</span></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>255.255.255.0</code></td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;">256</td>
      <td style="padding:9px 12px; border:1px solid #334155; text-align:center;"><strong>254</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Phổ biến nhất!</strong> Vd <code>10.10.50.0/24</code> (dùng từ <code>.1</code> đến <code>.254</code>)</td>
    </tr>
  </tbody>
</table>

**Ví dụ cụ thể:** Cho mạng `10.10.50.0/24`:
- **Network ID:** `10.10.50.0` *(không gán cho máy)*
- **Default Gateway** (Router/Firewall của mạng này): thường là `10.10.50.1` hoặc `10.10.50.254`
- **Dải gán cho DB Server:** `10.10.50.2` → `10.10.50.253`
- **Broadcast IP:** `10.10.50.255` *(không gán cho máy)*

#### C. Định tuyến (Routing) hoạt động như thế nào?
Khi máy `A` (`10.10.50.10/24`) muốn gửi gói tin tới máy `B`:
1. **Trường hợp 1 — Cùng Subnet** (vd `B = 10.10.50.20`): `A` thấy cùng mạng `10.10.50.0/24` → hỏi địa chỉ MAC của `B` qua giao thức **ARP** → gửi **thẳng qua Switch (Tầng 2)**, **KHÔNG đi qua Router/Firewall**.
2. **Trường hợp 2 — Khác Subnet** (vd `B = 10.20.99.5` ở Security Zone): `A` thấy khác mạng → gửi gói tin lên **Default Gateway** (`10.10.50.1`, thường là Core Switch L3 hoặc Internal Firewall) → thiết bị này tra **Bảng định tuyến (Routing Table)** và kiểm tra **Firewall Policy** rồi mới chuyển tiếp sang mạng `10.20.99.0/24`.

#### D. Định tuyến Bất đối xứng (*Asymmetric Routing*) — "Sát thủ thầm lặng" của Imperva!
- **Bình thường (Symmetric Routing):** Chiều đi `App → GW1 → DB` và chiều về `DB → GW1 → App` **cùng đi qua 1 con Imperva Gateway**. Gateway thấy đủ cả *câu hỏi (Query)* lẫn *câu trả lời (Response / số dòng dữ liệu trả về)*.
- **Bất đối xứng (Asymmetric Routing):** Chiều đi qua `Switch A / GW1`, nhưng chiều về lại rẽ sang `Switch B / GW2`!
  - **Hậu quả thảm khốc:**
    1. Nếu chạy **Inline/Stateful**: `GW1` chỉ thấy gói `SYN` mà không thấy `SYN-ACK` → tưởng gói lỗi → **DROP kết nối làm sập ứng dụng!**
    2. Nếu chạy **SPAN**: `GW1` thấy câu `SELECT` nhưng mất phần `Response` → không đếm được số bản ghi trả về, báo lỗi phân tích giao thức SQL sai lệch!
  - 👉 **Bài học cho SI:** Khi triển khai SPAN hoặc Inline trên mạng có 2 đường dự phòng (Core Switch A/B), bắt buộc phải hỏi đội Network xác nhận **không bị Asymmetric Routing** hoặc phải gộp mirror cả 2 chiều về cùng 1 Gateway / dùng **Agent**.

---

### 2.3. VLAN (802.1Q) & 6 Vùng mạng Chuẩn trong Data Center Ngân hàng

#### A. VLAN là gì? Access Port vs Trunk Port
Thay vì phải mua 5 cái Switch vật lý riêng cho 5 phòng ban, người ta dùng **1 Switch vật lý chia logic thành nhiều mạng ảo (VLAN)** theo chuẩn **IEEE 802.1Q** (gắn thêm 1 thẻ **VLAN ID** từ `1` đến `4094` vào Ethernet Header):
- **Access Port:** Cổng Switch cắm thẳng vào **1 máy chủ** (ví dụ DB Server hay cổng Management của MX). Chỉ thuộc **1 VLAN duy nhất** (gói tin ra khỏi cổng được tháo thẻ — *untagged*).
- **Trunk Port:** Cổng Switch nối giữa **Switch ↔ Switch**, **Switch ↔ Firewall**, hoặc **Switch ↔ Máy chủ ảo hóa VMware ESXi / Cổng SPAN gom nhiều VLAN**. Cho phép **nhiều VLAN đi chung 1 sợi cáp** (mỗi gói tin giữ nguyên thẻ VLAN ID — *tagged*).

#### B. Sơ đồ 6 Vùng mạng (Zones) kinh điển tại Ngân hàng

![Kiến trúc 6 vùng mạng chuẩn Data Center Ngân hàng](./assets/bai02-bank-6-zones.svg)

**Lưu ý khi khảo sát (Site Survey):**
- **Stateful Firewall nội bộ luôn chạy nguyên tắc `Default Deny`** (chặn tất cả, chỉ cho qua những gì được khai báo rõ trong Firewall Rule).
- **Mạng OOB / IPMI (`VLAN 199`)** phải tách biệt hoàn toàn với mạng dữ liệu (`VLAN 99`) — đó là lý do trên Datasheet `M180` và `X6530` có riêng **1 cổng `GbE Copper (IPMI)`** độc lập với **2 cổng Management `GbE Copper`**!

---

### 2.4. TCP vs UDP, Bắt tay 3 bước, `TCP RST` & Nghệ thuật viết Firewall Port Matrix

#### A. Cơ chế TCP 3-Way Handshake & `TCP RST` (Cơ chế chặn kết nối của Imperva!)
Mọi kết nối DB (Oracle, MSSQL, Postgres) và kết nối Imperva (`Agent → GW`, `GW → MX`) đều chạy trên **TCP**:

![TCP 3-Way Handshake và cơ chế cắt phiên TCP RST của Imperva](./assets/bai02-tcp-handshake-rst.svg)

- **Đóng lịch sự (`FIN`):** Hai bên chào nhau rồi đóng phiên.
- **Cắt thô bạo (`RST` — Reset):** Cắt đứt phiên TCP ngay lập tức không cần hỏi! Khi Imperva triển khai ở chế độ **Agent** hoặc **Sniffing + Blocking** mà thấy lệnh vi phạm (ví dụ: dùng SQL Developer trái phép chạy `DROP TABLE`), Imperva có thể thực hiện hành động **Terminate / TCP Reset** để đá văng phiên kết nối đó ngay lập tức.
- **Source Port (Ephemeral Port) vs Destination Port:**
  - Khi máy Client gọi tới Oracle Server, **Destination Port** luôn cố định là `1521`, nhưng **Source Port** do hệ điều hành Client tự bốc ngẫu nhiên (thường từ `32768` đến `65535` trên Linux, hoặc `49152–65535` trên Windows).
  - 👉 **Bẫy người mới hay mắc:** Khi xin mở Firewall Rule, **Source Port luôn để `ANY`**, chỉ cố định **Destination Port**! Nếu bạn ghi Source Port là `1521` thì kết nối sẽ chết 100%!
  - Vì Firewall Ngân hàng là **Stateful Firewall** (nhớ trạng thái phiên TCP), bạn chỉ cần xin mở **chiều khởi tạo kết nối** (`Initiator → Responder`); chiều gói tin trả về tự động được Firewall cho phép!

#### B. UDP (User Datagram Protocol)
- Không có bắt tay 3 bước, bắn xong là thôi (*fire-and-forget*).
- Dùng cho **Syslog UDP (`514`)**, **NTP (`123`)**, **SNMP (`161/162`)**, **DNS (`53`)**.
- **Lưu ý thực chiến:** Với **SIEM ở Ngân hàng**, ngày nay nhiều nơi chuyển từ **Syslog UDP `514`** sang **Syslog TCP `514`** hoặc **Syslog over TLS `6514`** để tránh mất gói log khi mạng nghẽn và mã hóa log nhạy cảm trên đường truyền!

---

### 2.5. Giải phẫu sâu 3 Cơ chế Thu thập & Chặn Lưu lượng của Imperva

![So sánh 3 mô hình triển khai Imperva: SPAN vs Inline vs Agent](./assets/bai02-span-inline-agent.svg)

#### A. Mô hình 1: Out-of-Band Sniffing (`SPAN` / `RSPAN` / `ERSPAN` / `Network TAP`)
1. **SPAN (Switched Port Analyzer):** Cấu hình ngay trên Switch: *"Mọi gói tin đi vào (`RX`) và đi ra (`TX`) cổng cắm DB Server (hoặc cả VLAN DB) hãy copy 1 bản bắn ra cổng `Gi1/0/48` nơi cắm Imperva Gateway"*.
   - **RSPAN (Remote SPAN):** DB ở Switch A, Gateway ở Switch B → Switch A đẩy bản copy qua 1 VLAN chuyên dụng sang Switch B.
   - **ERSPAN:** Đóng gói bản copy vào tunnel GRE chạy qua mạng L3 sang Gateway ở xa.
   - **Nhược điểm SPAN:** Khi Switch quá tải CPU/băng thông, Switch **ưu tiên lưu lượng thật và tự động VỨT BỎ (drop) gói tin SPAN** → mất dữ liệu Audit!
2. **Network TAP (Test Access Point):** Thiết bị phần cứng vật lý cắm xen vào sợi cáp quang/đồng, tách quang thụ động 100% tín hiệu gửi sang Gateway. **Không bao giờ drop packet**, không mất điện (quang thụ động), nhưng tốn thêm chi phí mua TAP và đi dây.
3. **Điểm yếu chí mạng của SPAN/TAP:**
   - **Không thấy Local Traffic** (DBA SSH vào DB Server rồi gõ `sqlplus / as sysdba` chạy qua IPC/Shared Memory nội bộ — gói tin không hề bước ra dây mạng!).
   - **Bị "mù" với TLS 1.3** (xem mục 2.6 bên dưới).
   - **Không chặn gói tin trước khi tới DB** (chỉ có thể bắn `TCP RST` cắt phiên *sau khi* phát hiện vi phạm).

#### B. Mô hình 2: Inline (Transparent Bridge L2 / Reverse Proxy L7) + Cơ chế **Fail-Open**
- **Transparent Inline Bridge (L2):** Imperva Gateway ghép 2 cổng mạng thành 1 cặp cầu nối (**Bridge Pair** — không cần đặt IP trên cặp cổng này, trong suốt hoàn toàn với App và DB!). Gói tin đi vào cổng 1 → Gateway giải mã/phân tích SQL (độ trễ `< 1 ms`) → sạch thì cho qua cổng 2 tới DB, độc hại (SQLi/vi phạm) thì **DROP ngay tại chỗ, không cho chạm tới DB!**
- **Phân biệt 3 chế độ khi Gateway gặp sự cố:**
  1. **Hardware Fail-Open (Bypass vật lý):** Card mạng chuyên dụng trên Imperva Appliance (`X2530/X4530/X6530`) có công tắc rơ-le vật lý. Khi thiết bị **mất điện hoàn toàn hoặc treo cứng phần cứng**, rơ-le tự đóng nối tắt cổng 1 thẳng sang cổng 2 → mạng Bank vẫn thông (chỉ mất giám sát tạm thời).
  2. **Software Fail-Open:** Phần cứng vẫn có điện nhưng tiến trình phân tích phần mềm bị treo hoặc CPU vượt ngưỡng → kernel đẩy thẳng gói tin đi qua không soi nữa.
  3. **Fail-Close:** Thiết bị lỗi là **cắt đứt mạng luôn** (ưu tiên bảo mật tuyệt đối hơn tính sẵn sàng — *hầu như KHÔNG BAO GIỜ bật ở Core Banking vì làm sập giao dịch toàn ngân hàng!*).
- **Lưu ý triển khai:** Muốn có **Hardware Fail-Open** thì card mạng của Appliance phải là loại **Bypass NIC** (đồng hoặc quang có module bypass), không phải card mạng thường!

#### C. Mô hình 3: Imperva Agent (Global Mode vs Local Mode) — *Vua triển khai ở Ngân hàng!*
- **Cài ở đâu?** Cài phần mềm **SecureSphere / Imperva Agent** trực tiếp lên Hệ điều hành (Linux/AIX/Solaris/Windows) của máy chủ DB.
- **Cách hoạt động:** Agent gắn móc (*hook*) ở tầng OS/Kernel/Thư viện DB để đọc lưu lượng SQL **ngay tại máy chủ DB** → nén và gửi qua kênh mã hóa riêng về **Imperva Gateway** để Gateway phân tích (Agent **không** tự chạy bộ máy phân tích nặng nên chỉ ăn ~**3%–7% CPU**).
- **2 chế độ bắt buộc phải phân biệt:**
  - **Global Mode:** Agent bắt **TẤT CẢ** (cả kết nối mạng TCP từ App/User, kể cả đã mã hóa TLS, **LẪN** kết nối cục bộ IPC/Bequeath của DBA). Gateway lúc này đóng vai trò **Collector/Analyzer** thuần túy (cắm 1 dây mạng bình thường, không cần SPAN, không cần Inline!).
  - **Local Mode:** Agent **CHỈ bắt kết nối cục bộ** của DBA (không bắt traffic mạng từ App) → kết hợp với **Gateway cắm cổng SPAN** bắt traffic mạng, nhằm giảm tải CPU tối đa cho máy chủ DB cực lớn (khi traffic mạng chưa bật TLS 1.3 hoặc có giải mã được).

---

### 2.6. Giải phẫu TLS / SSL (TLS 1.2 vs TLS 1.3) — Tại sao SPAN "bó tay" với TLS hiện đại?

Đây là kiến thức phân biệt rõ **Kỹ sư Junior** và **Kỹ sư Senior**:

#### A. TLS hoạt động thế nào? (3 mảnh ghép cơ bản)
1. **Mã hóa Bất đối xứng (Asymmetric — RSA / ECDHE):** Dùng cặp khóa **Public Key** (công khai) và **Private Key** (bí mật nằm trên DB Server). Chậm, chỉ dùng lúc **bắt tay ban đầu (TLS Handshake)** để 2 bên thỏa thuận an toàn một "chìa khóa chung".
2. **Mã hóa Đối xứng (Symmetric — AES-256-GCM):** Sau khi có "chìa khóa chung" (**Session Key**), toàn bộ câu lệnh SQL được mã hóa siêu nhanh bằng chìa khóa chung này.
3. **Chứng chỉ số (Digital Certificate — `.crt` / `.pem`) & CA:** Do tổ chức tin cậy (Internal CA của Bank) ký để App xác minh đúng đó là DB Server thật chứ không phải kẻ giả mạo (Man-in-the-Middle).

#### B. So sánh "chết người" giữa **TLS 1.2 (RSA)** và **TLS 1.2 (ECDHE) / TLS 1.3 (PFS)**

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:14px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Tiêu chí</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">TLS 1.2 dùng RSA Key Exchange (Kiểu cũ)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:40%;">TLS 1.2 (ECDHE) &amp; TLS 1.3 (Chuẩn Bank hiện nay)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Cách tạo Session Key</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">App tự tạo Session Key, mã hóa bằng Public Key của DB Server rồi gửi qua mạng. DB dùng <strong>Private Key</strong> giải mã ra Session Key.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">App và DB dùng <strong>Diffie-Hellman (ECDHE)</strong> tạo ra Session Key tạm thời riêng cho từng phiên. <strong>Private Key chỉ dùng để ký xác thực, KHÔNG giải mã được Session Key!</strong></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Tính chất bảo mật</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Không có PFS: lộ Private Key là giải mã được hết gói tin cũ.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Bắt buộc có <strong>Perfect Forward Secrecy (PFS)</strong>: dù có Private Key của DB Server vẫn <strong>KHÔNG GIẢI MÃ ĐƯỢC</strong> gói tin trên dây mạng!</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Gateway SPAN có đọc được SQL?</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">CÓ</span> nếu DBA copy Private Key của DB Server nạp lên Imperva Gateway.</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 8px; border-radius:4px; font-weight:700;">KHÔNG BAO GIỜ</span> đọc được bằng cách cắm SPAN nạp Private Key!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Giải pháp triển khai Imperva</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">SPAN + nạp Private Key (hoặc dùng Agent).</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Bắt buộc dùng Imperva Agent</strong> (đọc sau khi giải mã trên DB Server) hoặc Reverse Proxy (phức tạp).</td>
    </tr>
  </tbody>
</table>

👉 **Đúc kết 1 câu nhớ đời:** *Ngày nay Ngân hàng chuẩn bảo mật cao đều bật TLS 1.2 ECDHE hoặc TLS 1.3 (có PFS) → Nạp Private Key cho SPAN đã lỗi thời → **Agent Global Mode** là câu trả lời chuẩn chỉnh nhất!*

---

### 2.7. High Availability (HA) Tầng Mạng & Hệ thống cho Imperva

Trong môi trường Ngân hàng (yêu cầu Uptime `99.99%`), không bao giờ có "điểm lỗi đơn" (*Single Point of Failure — SPOF*):

1. **Dự phòng Dây mạng — NIC Bonding / Teaming (LACP 802.3ad hoặc Active–Backup):**
   - Mỗi thiết bị (`M180`, `X4530`) đều có **2 cổng Management** và **2 bộ nguồn 550W** → cắm 2 dây nguồn vào 2 thanh PDU khác nhau (Nguồn A / Nguồn B), cắm 2 dây mạng vào **2 Switch khác nhau** chạy Bonding → đứt 1 dây hoặc chết 1 Switch, thiết bị vẫn online bình thường.
2. **Dự phòng Management Server (`MX` trên `M180`) — Active / Standby + VIP:**
   - Gồm **MX Primary (Active)** và **MX Secondary (Standby)**.
   - Hai máy có IP riêng (vd `.11` và `.12`), nhưng chia sẻ chung 1 **IP ảo (VIP — Virtual IP, vd `.10`)** và thường xuyên gửi nhịp tim (**Heartbeat**) kiểm tra nhau.
   - Mọi Gateway và Admin đều trỏ về **VIP `.10`**. Khi Primary chết → Standby nhận ra mất Heartbeat → lập tức tiếp quản **VIP `.10`** và lên làm Active!
   - *(Lưu ý kỹ thuật: phải cấu hình link Heartbeat ổn định để tránh hiện tượng **Split-Brain** — cả 2 con đều tưởng con kia chết rồi cùng tranh làm Active gây xung đột dữ liệu!).*
3. **Dự phòng Gateway (`X2530/X4530/X6530`) — Cluster `N+1` & Agent Failover:**
   - Khi đăng ký Agent, mỗi Agent được gán 1 **Primary Gateway** và 1 (hoặc nhiều) **Secondary Gateway** trong cụm Cluster `N+1`.
   - Nếu `GW1` bảo trì hoặc chết phần cứng → các Agent đang gửi về `GW1` tự động chuyển luồng sang `GW2` chỉ trong vài giây, không mất dữ liệu giám sát.
4. **Mạng Quản trị Ngoài băng (*Out-of-Band — OOB / IPMI*):**
   - Nhớ lại Datasheet `M180` & `X6530`: có **1 cổng `GbE Copper (IPMI)`** + **1 cổng `Serial Console RJ45`**.
   - **Tác dụng:** Kể cả khi bạn cấu hình sai IP làm rớt mạng chính, hoặc hệ điều hành Linux của MX bị treo màn hình đen → bạn vẫn vào được cổng **IPMI** (chạy độc lập bằng chip riêng ngay cả khi OS tắt, chỉ cần có nguồn điện) để xem màn hình BIOS, reboot cứng hoặc cài lại OS từ xa mà không phải chạy xe vào Data Center!

---

## 3. Ánh xạ Trực tiếp: Bảng Firewall Port Matrix Mẫu cho 1 Dự án Imperva DAM Thực tế

Đây là **bản mẫu thật** mà Kỹ sư Triển khai Imperva phải viết trong tài liệu **LLD (Low-Level Design)** và gửi cho đội Network Ngân hàng mở trước ngày đi cài đặt:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:21%;">Nguồn (Source)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:22%;">Đích (Destination)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:19%;">Port / Protocol</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:33%;">Mục đích giao tiếp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Admin PC / Jump Host</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX (<code>M180</code> VIP)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 8083</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Truy cập giao diện Web quản trị MX (HTTPS GUI)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Admin PC / Jump Host</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX &amp; Gateways</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 22</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">SSH vào CLI thiết bị để cài đặt, troubleshoot</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva Gateways (<code>X-series</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX (<code>M180</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 8083</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đăng ký Gateway, nhận Policy, đẩy Alert/Metadata về MX</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX Primary</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX Secondary</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 8083, 22, HA*</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đồng bộ dữ liệu cấu hình &amp; Heartbeat HA Active–Standby</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">DB Servers (Imperva Agent)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva Gateways (<code>X-series</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 443 / 9443*</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Agent gửi dữ liệu giám sát SQL &amp; nhận lệnh Policy/Bypass từ GW</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX / Gateways</td>
      <td style="padding:8px 10px; border:1px solid #334155;">SIEM (Splunk / QRadar)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">UDP/TCP 514 • TLS 6514</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đẩy Alert / Audit log chuẩn Syslog / CEF / LEEF sang SIEM</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>7</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX (<code>M180</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Active Directory / LDAP</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 389 / 636</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Xác thực tài khoản quản trị MX (RBAC) &amp; lấy thông tin User</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>8</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX (<code>M180</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">DB Servers (Oracle/MSSQL/PG)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 1521 / 1433 / 5432</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">MX kết nối trực tiếp chạy <strong>Discovery, Classification, VA Scan, URM</strong></td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>9</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX &amp; Gateways</td>
      <td style="padding:8px 10px; border:1px solid #334155;">NAS / NFS / SMB Storage</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 2049 / 445</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lưu trữ dài hạn (Archiving) Audit Log &amp; Backup cấu hình</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>10</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX &amp; Gateways</td>
      <td style="padding:8px 10px; border:1px solid #334155;">NTP Server (Nội bộ Bank)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">UDP 123</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đồng bộ thời gian chuẩn toàn hệ thống</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>11</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX &amp; Gateways</td>
      <td style="padding:8px 10px; border:1px solid #334155;">DNS Server (Nội bộ Bank)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">UDP/TCP 53</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Phân giải tên miền (AD, Mail server, Proxy cập nhật ADC)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>12</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX (<code>M180</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">SMTP Mail Server</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 25 / 587</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Gửi email báo cáo định kỳ &amp; cảnh báo sự cố</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>13</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX &amp; Gateways</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Monitoring (Zabbix / PRTG)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">UDP 161 / 162</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Giám sát sức khỏe thiết bị (SNMP Polling &amp; Traps)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>14</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Imperva MX (<code>M180</code>)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Proxy Internet (Imperva ADC)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 443</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tải bản cập nhật chữ ký bảo mật <strong>ADC</strong> định kỳ (nếu online)</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>15</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">OOB Admin Jump Host</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cổng IPMI của MX &amp; Gateways</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#c4b5fd; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 443 / 623</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quản trị phần cứng ngoài băng (IPMI / OOB)</td>
    </tr>
  </tbody>
</table>

*\*Lưu ý thực chiến: Số port nội bộ chính xác giữa Agent↔Gateway và MX HA có thể thay đổi theo từng phiên bản `v14.x`. Trước khi gửi Port Matrix cho khách hàng, kỹ sư **luôn đối chiếu lại bảng “Required Ports” chính thức trong `v14.19 Administration Guide`**!*

---

## 4. Bộ Lệnh Kiểm tra Mạng Thực chiến (Dùng hằng ngày trên Linux)

Khi đi triển khai, khách hàng bảo *"Anh mở Firewall rồi em ơi!"* — **đừng bao giờ tin bằng lời**, hãy tự gõ 6 lệnh này để xác minh trong 30 giây:

```bash
# 1. Xem IP, Subnet Mask (CIDR) và trạng thái card mạng (UP hay DOWN)
ip a

# 2. Xem bảng định tuyến (Default Gateway là IP nào, có static route chưa)
ip route

# 3. Kiểm tra thông cổng TCP tới Gateway/MX/SIEM (QUAN TRỌNG NHẤT!)
#    Thành công: "succeeded!" / "Connected"
#    Bị Firewall chặn (DROP): treo mãi rồi báo "Connection timed out"
#    Thông mạng nhưng dịch vụ bên kia chưa bật (REJECT): báo ngay "Connection refused"
nc -zv -w 3 10.20.99.5 8083

# 4. Kiểm tra các cổng đang lắng nghe (LISTENING) trên chính máy hiện tại
ss -tulpn

# 5. Bắt gói tin thực tế trên card mạng để xem có bị rớt gói hay thấy TLS không
sudo tcpdump -i eth0 port 1521 -nn -c 20

# 6. Kiểm tra chứng chỉ TLS và phiên bản TLS (1.2 hay 1.3, có ECDHE/PFS không)
openssl s_client -connect 10.10.50.10:1521 -brief
```

### Bí kíp đọc kết quả lệnh `nc -zv` trong 3 giây:
- **`Connected / succeeded!`** → Mạng thông + Firewall đã mở + Dịch vụ đích đang chạy. (**100% OK!**)
- **`Connection refused` (trả về ngay lập tức)** → Firewall **ĐÃ MỞ**, gói tin đã chạm tới máy đích, nhưng **dịch vụ ở máy đích chưa khởi động** (hoặc nghe sai port). → *Kiểm tra dịch vụ trên máy đích, đừng đổ lỗi đội Network!*
- **`Connection timed out` (treo đứng vài giây rồi báo timeout)** → Gói tin bị **Firewall âm thầm vứt bỏ (`DROP`)** hoặc **sai Routing** không tìm thấy đường đi. → *Chụp màn hình gửi ngay cho đội Network/Firewall kiểm tra rule!*

---

## 5. 6 "Cạm bẫy" Mạng Thực tế & Cách Xử lý (Troubleshooting)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:27%;">Triệu chứng (Symptom)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:34%;">Nguyên nhân gốc rễ (Root Cause)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:34%;">Cách kiểm tra &amp; Khắc phục</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cài xong Agent nhưng MX báo <code>Disconnected</code>, test <code>nc -zv</code> bị <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Timeout</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Thiếu Firewall Rule giữa DB Zone ↔ Security Zone, hoặc mở nhầm chiều / điền sai Source Port thay vì <code>ANY</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>nc -zv</code> + <code>traceroute</code> từ DB Server tới Gateway; đối chiếu lại Port Matrix (Source Port = <code>ANY</code>, đúng Dest Port).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>nc -zv</code> báo ngay <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">Connection refused</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Firewall đã thông, nhưng dịch vụ nhận Agent trên Gateway chưa chạy hoặc nghe sai port.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">SSH vào Gateway chạy <code>ss -tulpn</code> kiểm tra port đang listen; kiểm tra và khởi động lại service Gateway.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Triển khai SPAN xong nhưng MX không thấy câu SQL nào (hoặc chỉ thấy chuỗi rác).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">(a) DB bật <strong>TLS 1.3 / ECDHE (PFS)</strong>; hoặc (b) Cấu hình SPAN chỉ bắt 1 chiều (<code>RX</code> quên <code>TX</code>) / ngược dây quang.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>tcpdump</code> trên cổng Sniffing xem đủ 2 chiều và payload có mã hóa TLS không. Nếu là TLS 1.3 → chuyển sang <strong>Agent</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cắm Inline xong App rớt kết nối chập chờn hoặc Audit thiếu phần Response.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Asymmetric Routing</strong> (chiều đi và chiều về chạy qua 2 Switch/GW khác nhau) hoặc lệch <strong>MTU</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Dùng <code>tcpdump</code> kiểm tra đủ bộ <code>SYN/SYN-ACK/ACK</code> trên cùng 1 GW; yêu cầu Network định tuyến đối xứng hoặc chuyển Agent.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Log Audit trên SIEM lệch 5–10 phút so với log Firewall / App.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quên mở cổng <strong>NTP (<code>UDP 123</code>)</strong> hoặc các máy dùng khác NTP Server / múi giờ (UTC vs GMT+7).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mở <code>UDP 123</code> về NTP nội bộ Bank; đồng bộ chung NTP Server &amp; Timezone trên toàn bộ MX, GW, DB và SIEM.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Không cắm được cáp quang 10G vào Gateway, hoặc Inline không tự bypass khi mất điện.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khảo sát sai loại cổng (mặc định là 8×1GbE Đồng) hoặc quên đặt tùy chọn card <strong>10GbE Fiber SR / Bypass NIC</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra loại cổng Switch khách hàng (Copper vs Fiber SR) và yêu cầu Fail-Open ngay từ bước lên BOM (xem Datasheet <code>X-series</code>).</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Nhanh

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Giải thích ngắn gọn dễ nhớ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>CIDR (<code>/24</code>, <code>/32</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cách viết gọn Subnet Mask; <code>/32</code> = đúng 1 IP duy nhất, <code>/24</code> = 254 IP sử dụng được.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>VLAN (802.1Q)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Mạng LAN ảo tách các phân vùng (App/DB/Mgmt) trên cùng Switch vật lý.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Access vs Trunk Port</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Access = 1 VLAN (cắm máy chủ); Trunk = nhiều VLAN có gắn thẻ Tag (nối Switch / VMware / SPAN).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Stateful Firewall</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Tường lửa nhớ trạng thái phiên → chỉ cần mở 1 chiều khởi tạo kết nối, chiều trả về tự thông.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Ephemeral Port</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cổng nguồn ngẫu nhiên của Client (<code>32768–65535</code>) → trong Port Matrix luôn để Source Port = <code>ANY</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>TCP RST</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Gói tin cắt ngang kết nối TCP ngay lập tức — Imperva dùng để ngắt phiên vi phạm.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SPAN / RSPAN / TAP</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Các cách sao chép lưu lượng mạng ra cổng phụ để Gateway nghe ngoại tuyến (Out-of-band).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Hardware Fail-Open</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cơ chế rơ-le phần cứng tự nối tắt 2 cổng mạng khi thiết bị Inline mất điện để không sập Bank.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Asymmetric Routing</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chiều đi và chiều về chạy qua 2 đường/Gateway khác nhau → làm hỏng kiểm tra Stateful/SQL.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>PFS (TLS 1.3 / ECDHE)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bảo mật chuyển tiếp hoàn hảo → mỗi phiên 1 khóa riêng, SPAN + Private Key không thể giải mã.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>VIP / Active–Standby</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">2 máy chủ MX chia sẻ 1 IP ảo (VIP); máy chính chết thì máy phụ lập tức tiếp quản VIP.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>OOB / IPMI</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Mạng &amp; cổng quản trị phần cứng độc lập, cứu thiết bị từ xa kể cả khi OS treo hoặc mất mạng chính.</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (5 Câu hỏi + 1 Bài tập Thiết kế)

Hãy trả lời từng câu theo đúng tư duy của một **Kỹ sư Triển khai** (không cần đẹp văn, cần đúng bản chất kỹ thuật!):

### A. 5 Câu hỏi Tình huống (Cơ bản → Chuyên sâu)

1. **[Cơ bản — Subnet & Routing]:** Máy chủ Oracle DB có IP `10.10.50.10/24` cần gửi log từ Agent tới Imperva Gateway có IP `10.10.50.25/24`. Gói tin này có cần đi qua Internal Firewall giữa các Zone không? Còn nếu Gateway có IP `10.20.99.5/24` thì sao?
2. **[Cơ bản — Troubleshooting `nc`]:** Bạn đứng trên DB Server Linux gõ `nc -zv 10.20.99.5 443` để test kết nối tới Imperva Gateway.
   - Trường hợp A máy báo **`Connection timed out`**.
   - Trường hợp B máy báo ngay **`Connection refused`**.
   Hãy nói rõ từng trường hợp lỗi nằm ở đâu và bạn sẽ gọi cho team nào xử lý?
3. **[Trung cấp — Firewall Port Matrix]:** Một bạn kỹ sư mới viết dòng Firewall Rule để App Server (`10.10.20.15`) kết nối vào Oracle DB (`10.10.50.10`) như sau:
   - `Source IP: 10.10.20.15` | `Source Port: 1521` | `Dest IP: 10.10.50.10` | `Dest Port: 1521` | `Protocol: TCP`
   Bạn thấy dòng này **sai ở chỗ nào** và sẽ sửa lại ra sao?
4. **[Nâng cao — TLS 1.3 & Kiến trúc]:** Ngân hàng bật **TLS 1.3** cho toàn bộ kết nối giữa Core Banking App và Oracle DB. Giám đốc CNTT nói: *"Đừng cài Agent lên máy chủ Oracle vì sợ tốn CPU, anh copy file Private Key của Oracle cho em nạp vào Gateway rồi cắm cổng SPAN trên Switch để giải mã là được!"*
   — Là kỹ sư triển khai, bạn giải thích thế nào để thuyết phục anh ấy rằng **cách đó về mặt toán học/kỹ thuật là KHÔNG làm được với TLS 1.3**?
5. **[Nâng cao — Inline & Asymmetric Routing]:** Ngân hàng có 2 Core Switch chạy dự phòng nên gói tin chiều đi `App → DB` qua Switch A, còn chiều về `DB → App` qua Switch B. Điều gì sẽ xảy ra nếu bạn đặt 1 con Imperva Gateway chạy **Inline** chỉ nằm trên nhánh của Switch A?

### B. Bài tập Mini Thực hành (Viết Port Matrix)
Giả sử bạn triển khai **1 máy chủ Imperva MX (`10.20.99.10`)** cần thực hiện **3 việc sau**:
- (a) Cho máy tính quản trị của bạn (`10.99.1.50`) truy cập giao diện Web cấu hình MX;
- (b) Đẩy cảnh báo **mã hóa bảo mật** sang máy chủ SIEM (`10.20.99.50`);
- (c) Kết nối xuống máy chủ MS SQL Server (`10.10.50.30`) để chạy quét lỗ hổng (VA Scan) & phân loại dữ liệu nhạy cảm.

👉 Hãy viết nhanh **3 dòng Firewall Rule** tương ứng (ghi đủ 5 cột: `Source IP`, `Source Port`, `Dest IP`, `Dest Port`, `Protocol`)!

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 3 (Linux Thực chiến)

- [ ] Hiểu rõ gói tin SQL đi qua 7 tầng OSI và tại sao Firewall mạng (L3–L4) không thay thế được DB Firewall (L7).
- [ ] Biết đọc CIDR cơ bản (`/24`, `/28`, `/30`, `/32`) và phân biệt được cùng Subnet vs khác Subnet.
- [ ] Phân biệt được VLAN Access Port vs Trunk Port và hình dung được 6 Zone chuẩn của Ngân hàng.
- [ ] Giải thích được 3-Way Handshake, `TCP RST`, Ephemeral Source Port (`ANY`), và phân biệt ngay được `Connection timed out` vs `Connection refused`.
- [ ] Giải thích rành mạch ưu/nhược điểm của **SPAN/TAP**, **Inline + Hardware Fail-Open**, và **Agent (Global vs Local)**.
- [ ] Giải thích được tại sao **TLS 1.3 / ECDHE (PFS)** làm vô hiệu hóa việc giải mã thụ động trên SPAN.
- [ ] Hiểu nguyên lý **VIP Active–Standby (MX)**, **Cluster `N+1` (Gateway)**, và vai trò của cổng **IPMI (OOB)**.
