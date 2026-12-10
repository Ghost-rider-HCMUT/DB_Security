# BÀI 2 (A–Z DEEP DIVE): Networking Thực chiến cho Kỹ sư Triển khai & Tích hợp DB Security

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 1: Nền tảng Hạ tầng
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Dự án Ngân hàng (Imperva DAM `v14.19` / DSF)
- **Tài liệu liên quan trong máy:** [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md)

---

## 1. Mục tiêu bài học & Vì sao Kỹ sư Triển khai BẮT BUỘC phải nắm sâu bài này?

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DAM / DSF</strong> <em>(Database Activity Monitoring / Data Security Fabric)</em>: Giải pháp giám sát và bảo mật CSDL hợp nhất của Imperva.</li>
    <li><strong>OSI</strong> <em>(Open Systems Interconnection)</em>: Mô hình 7 tầng chuẩn hóa cách gói tin mạng được đóng gói và truyền dẫn.</li>
    <li><strong>IPv4 / CIDR</strong> <em>(Internet Protocol v4 / Classless Inter-Domain Routing)</em>: Địa chỉ IP 32-bit và ký hiệu rút gọn Subnet Mask (<code>/24</code>, <code>/32</code>).</li>
    <li><strong>VLAN</strong> <em>(Virtual Local Area Network — 802.1Q)</em>: Mạng LAN ảo tách các vùng mạng trên cùng Switch vật lý.</li>
    <li><strong>TCP / UDP / RST</strong> <em>(Transmission Control / User Datagram Protocol / Reset)</em>: Giao thức tầng 4 và cờ <code>RST</code> cắt ngang phiên TCP tức thì.</li>
    <li><strong>SPAN / RSPAN / TAP</strong> <em>(Switched / Remote Port Analyzer / Test Access Point)</em>: Kỹ thuật sao chép hoặc tách tín hiệu mạng ngoại tuyến sang Gateway.</li>
    <li><strong>TLS / PFS</strong> <em>(Transport Layer Security / Perfect Forward Secrecy)</em>: Mã hóa đường truyền và cơ chế khóa tạm từng phiên khiến SPAN không thể giải mã.</li>
    <li><strong>HA / LACP / VRRP / VIP</strong> <em>(High Availability / Link Aggregation / Virtual Router Redundancy / Virtual IP)</em>: Các cơ chế dự phòng chống lỗi đơn cho mạng và MX.</li>
    <li><strong>IPMI / OOB</strong> <em>(Intelligent Platform Management Interface / Out-of-Band)</em>: Cổng và mạng quản trị phần cứng độc lập ngoài băng.</li>
  </ul>
</div>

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

<div style="clear:both;"></div>

---

## 2. Giải phẫu Kiến thức Mạng từ A–Z (Deep Dive)

### 2.0. Làm quen Từ Số 0: Switch, Router, Firewall, Gateway, Proxy, VM, NAS... thực sự là cái gì?

Nếu bạn là người mới hoàn toàn và nghe các từ như **Switch**, **Router**, **Default Gateway**, **Core Switch**, **Load Balancer**, **Proxy**, **VM**, **Tủ Rack**, **NAS/SAN** vẫn thấy mù mờ — hãy dừng lại **5 phút đọc kỹ phần này trước khi đi tiếp**. Nắm rõ "mặt mũi và công việc" của 9 thiết bị này là mọi bài sau sẽ sáng rực ngay!

> **Hình dung từ cục Wi-Fi ở nhà bạn:** Cục Wi-Fi màu trắng ở nhà thực ra là **4 thiết bị gộp chung trong 1 vỏ nhựa**: (1) Bộ phát sóng Wi-Fi, (2) **Switch** (4 lỗ cắm dây mạng phía sau nối các máy trong nhà), (3) **Router** (chỉ đường nối mạng nhà bạn ra mạng Internet bên ngoài), và (4) **Firewall** mini (chặn người ngoài tự ý chui vào máy tính nhà bạn).
> Trong **phòng máy Ngân hàng (Data Center)**, lưu lượng lớn gấp hàng triệu lần ở nhà nên họ **TÁCH RIÊNG từng chức năng thành từng thiết bị chuyên dụng cực mạnh**:

![Nhận diện 9 thiết bị mạng và hạ tầng cơ bản cho người mới từ số 0](./assets/bai02-hardware-devices-zero-to-hero.svg)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:20%;">Thiết bị / Khái niệm</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Ví dụ đời thường dễ nhớ</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:56%;">Bản chất nó làm gì trong Ngân hàng?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>1. NIC (Card mạng)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">"Miệng &amp; đôi tai" của máy tính</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Cổng vật lý trên máy chủ để cắm dây mạng đồng (<code>RJ45</code>) hoặc dây quang (<code>Fiber SFP+</code>). Một Server thường có từ 2 đến 8 cổng NIC để chia tải và dự phòng.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>2. Switch (Bộ chuyển mạch)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">"Ổ cắm chia mạng thông minh trong cùng 1 phòng"</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Thiết bị có 24–48 cổng mạng, nối các máy chủ <strong>trong cùng 1 mạng nội bộ (LAN / VLAN)</strong> nói chuyện trực tiếp với nhau. Switch chỉ nhìn <strong>địa chỉ MAC (Tầng 2)</strong>, biết chia <strong>VLAN</strong> và sao chép gói tin (<strong>SPAN</strong>).</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>3. Router (Bộ định tuyến)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">"Bưu điện liên tỉnh chỉ đường"</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Switch chỉ nối máy <em>cùng 1 mạng</em>, còn <strong>Router nối NHIỀU mạng khác nhau</strong> lại với nhau (vd: mạng App <code>10.10.20.x</code> sang mạng DB <code>10.10.50.x</code>, hoặc từ Ngân hàng ra Internet). Router đọc <strong>địa chỉ IP (Tầng 3)</strong> và tra bản đồ (<em>Routing Table</em>) để gửi gói tin đi đúng hướng.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>4. Core Switch L3</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">"Ngã tư siêu xa lộ trung tâm"</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Trong Data Center, họ dùng <strong>Switch Tầng 3 (Core Switch)</strong> — thực chất là <em>Switch tích hợp sẵn chức năng Router chạy bằng chip phần cứng siêu tốc</em> để gom dây từ tất cả các tủ Rack và định tuyến giữa các VLAN ở tốc độ 10G–100G.</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>5. Default Gateway</strong><br><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700; font-size:11px;">HAY NHẦM!</span></td>
      <td style="padding:9px 10px; border:1px solid #334155;">"Cánh cửa duy nhất để ra khỏi phòng"</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>KHÔNG phải tên thiết bị Imperva!</strong> <em>Default Gateway</em> chỉ là <strong>địa chỉ IP của cổng Router/Firewall đứng ở cửa mạng nhà bạn</strong> (vd: <code>10.10.50.1</code>). Khi máy DB muốn gửi gói tin cho 1 IP nằm ngoài mạng mình, nó ném gói tin tới cửa <em>Default Gateway</em> này nhờ chuyển đi hộ! <br><em>(Còn <strong>Imperva Gateway</strong> là tên thiết bị bảo mật <code>X2530/X4530/X6530</code> của hãng Imperva dùng để soi SQL!)</em></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>6. Firewall (Tường lửa mạng)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">"Bảo vệ gác cửa cầm danh sách duyệt"</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Đứng chắn giữa các vùng mạng (vd: Internet ↔ DMZ, App ↔ DB, DB ↔ Security). Nó kiểm tra từng gói tin theo bảng luật (<strong>Port Matrix</strong>): đúng IP &amp; Port cho phép thì <strong>ALLOW</strong>, không có trong danh sách thì <strong>DROP</strong> sạch! <em>(Nhưng nó KHÔNG hiểu tiếng SQL bên trong!)</em></td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>7. Load Balancer &amp; Proxy</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">"Người điều phối quầy &amp; Lễ tân đại diện"</td>
      <td style="padding:9px 10px; border:1px solid #334155;">• <strong>Load Balancer</strong> (F5, HAProxy): Nhận 100,000 khách gọi Mobile Banking rồi chia đều cho 10 máy chủ App để không máy nào chết.<br>• <strong>Forward Proxy</strong>: Máy đứng giữa thay mặt máy nội bộ đi ra Internet (vd: Imperva MX nhờ Proxy đi tải chữ ký ADC).<br>• <strong>Reverse Proxy</strong>: Máy đứng chắn trước mặt Server để nhận yêu cầu từ khách rồi mới chuyển vào Server thật bên trong.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>8. Server, Appliance, VM &amp; Tủ Rack</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">"Tòa nhà thật, Hộp chuyên dụng &amp; Căn hộ ảo"</td>
      <td style="padding:9px 10px; border:1px solid #334155;">• <strong>Server vật lý:</strong> Máy tính siêu khỏe chạy 24/7, thiết kế dẹt ngang để lắp xếp chồng trong <strong>Tủ Rack</strong> (chiều cao tính bằng <code>U</code>: <code>1U ≈ 4.45 cm</code>, <code>2U ≈ 8.9 cm</code>), cắm điện vào 2 thanh ổ cắm công nghiệp <strong>PDU A/B</strong>.<br>• <strong>Appliance:</strong> Server vật lý do hãng bảo mật (Imperva) đóng gói sẵn cả phần cứng + OS tối ưu (vd: <code>M180</code>, <code>X4530</code>).<br>• <strong>VM (Virtual Machine):</strong> Dùng phần mềm ảo hóa (<strong>Hypervisor</strong> như VMware ESXi, KVM) chia 1 Server vật lý khổng lồ thành nhiều "máy tính ảo" chạy độc lập.</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>9. NAS &amp; SAN</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">"Kho lưu trữ hồ sơ tập trung"</td>
      <td style="padding:9px 10px; border:1px solid #334155;">• <strong>NAS</strong> (<em>Network Attached Storage</em>): Thiết bị gắn hàng chục ổ cứng chia sẻ thư mục qua mạng Ethernet (giao thức <code>NFS / SMB</code>) — Imperva đẩy Audit Log sang NAS để lưu 1–5 năm.<br>• <strong>SAN</strong> (<em>Storage Area Network</em>): Mạng lưu trữ cao cấp chạy cáp quang chuyên biệt (<code>Fibre Channel</code>) tốc độ siêu cao dành cho Core Banking Database.</td>
    </tr>
  </tbody>
</table>

👉 **Mẹo nhớ siêu nhanh trong 1 câu:** *Các máy **cùng 1 phòng** nối nhau qua **Switch** (bằng MAC) → muốn **ra phòng khác** phải bước qua cửa **Default Gateway** trên **Router/Core Switch** (bằng IP) → bị ông bảo vệ **Firewall** kiểm tra vé IP/Port → còn **Imperva DB Firewall** là máy soi X-quang đọc tận từng câu SQL ngay trước kho bạc **Database**!*

---

### 2.1. Mô hình OSI 7 tầng — Gói tin SQL được "bọc" và đi qua mạng như thế nào?

Khi một App Server gửi câu lệnh `SELECT balance FROM accounts WHERE id = 10` tới Oracle DB Server, câu lệnh đó không chạy trần trụi trên dây cáp mà được **đóng gói qua từng tầng (Encapsulation)** giống như bỏ thư vào nhiều lớp phong bì:

![Mô hình OSI 7 tầng và vị trí phân tích SQL của Imperva](./assets/bai02-osi-7-layers.svg)

**Rút ra ngay 3 điều cực kỳ quan trọng cho dân DB Security:**
- **Switch (L2)** chỉ nhìn MAC và VLAN Tag — không biết IP, không biết SQL.
- **Router / Firewall truyền thống (L3–L4)** chỉ nhìn IP (`10.10.20.15 → 10.10.50.10`) và Port (`1521`) — hoàn toàn "mù" nội dung Tầng 7.
- **Imperva DB Firewall / DAM** phải bóc hết L2 → L3 → L4 → (giải mã L6 nếu có) → phân tích sâu **Tầng 7 (SQL Protocol Parser)** để biết chính xác: *Ai gửi, dùng lệnh gì (`SELECT`/`DROP`), tác động bảng nào, trả về bao nhiêu dòng*.

#### B. Bản chất Đóng gói (Encapsulation), Đơn vị Dữ liệu (PDU), MTU & Tầng 2 (MAC, Switch, ARP)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>PDU</strong> <em>(Protocol Data Unit)</em>: Tên gọi đơn vị gói tin ở từng tầng OSI (L2: Frame, L3: Packet, L4: Segment).</li>
    <li><strong>MTU / MSS</strong> <em>(Maximum Transmission Unit / Maximum Segment Size)</em>: Kích thước tối đa của 1 khung mạng (chuẩn <code>1500 Bytes</code>) và phần dữ liệu TCP bên trong (<code>1460 Bytes</code>).</li>
    <li><strong>CAM / MAC Table</strong> <em>(Content Addressable Memory)</em>: Bảng ánh xạ cổng Switch ↔ địa chỉ MAC để chuyển gói tin đúng đích.</li>
    <li><strong>GARP</strong> <em>(Gratuitous ARP)</em>: Gói ARP chủ động quảng bá MAC mới của 1 IP ảo (VIP) khi Failover HA.</li>
    <li><strong>NAT / SNAT / DNAT</strong> <em>(Network / Source / Destination Address Translation)</em>: Kỹ thuật dịch địa chỉ IP nguồn/đích tại Firewall/Router.</li>
  </ul>
</div>

Để thực sự làm chủ mạng từ gốc rễ, người mới cần hiểu **4 cơ chế nền tảng hoạt động âm thầm dưới mọi kết nối**:

1. **Quá trình Đóng gói (Encapsulation) & Bóc gói (Decapsulation):**
   - Khi gửi dữ liệu đi (từ L7 xuống L1), mỗi tầng dán thêm **Header** (nhãn thông tin) của riêng nó vào phía trước: `SQL Payload (L7)` → dán TCP Header thành **Segment (L4)** → dán IP Header thành **Packet (L3)** → dán Ethernet Header (MAC + VLAN) + đuôi kiểm tra lỗi FCS thành **Frame (L2)** → đổi thành xung điện/ánh sáng **Bits `0/1` (L1)** chạy trên dây cáp.
   - Khi tới DB Server (từ L1 lên L7), máy nhận bóc ngược từng vỏ phong bì (**Decapsulation**) để lấy ra đúng câu lệnh SQL gốc.
2. **MTU (`1500 Bytes`), MSS (`1460 Bytes`) & Phân mảnh (Fragmentation):**
   - Mỗi đường mạng Ethernet tiêu chuẩn chỉ chở tối đa **`1,500 Bytes`** dữ liệu bên trong 1 Frame (gọi là **MTU**). Trừ đi `20 Bytes` IP Header + `20 Bytes` TCP Header, phần dữ liệu SQL thực tế tối đa trong 1 Segment là **`1,460 Bytes`** (**MSS**).
   - Nếu 1 câu SQL dài 4,000 Bytes, TCP tự cắt nhỏ thành 3 Segment vừa khít MSS. **Cạm bẫy thực chiến:** Khi bật đường hầm **ERSPAN / GRE / VPN** (dán thêm 24–50 Bytes header phụ), tổng gói vượt quá 1500 Bytes → bị **phân mảnh (IP Fragmentation)** hoặc bị rớt gói âm thầm nếu bật cờ *Don't Fragment (DF)* → đây là nguyên nhân kinh điển làm kẹt lưu lượng SPAN/Inline nếu không kiểm tra MTU!
3. **Địa chỉ MAC (48-bit) & Cách Switch hoạt động (Flood → Learn → Forward):**
   - Mỗi card mạng vật lý được nhà sản xuất khắc cứng 1 mã định danh **48-bit** viết ở hệ thập lục phân (Hex), ví dụ `00:1A:2B:3C:4D:5E` (3 cặp đầu là mã hãng sản xuất — OUI).
   - Switch Tầng 2 duy trì một bảng gọi là **MAC Address Table (CAM Table)**: *"Cổng 1 nối với MAC `AA:01`, Cổng 2 nối với MAC `BB:99`"*.
   - Khi lần đầu nhận Frame từ Cổng 1 gửi tới MAC `BB:99` (chưa biết ở đâu): Switch **học (Learn)** rằng `AA:01` nằm ở Cổng 1 → rồi **phát tràn (Flood)** Frame ra tất cả các cổng khác cùng VLAN → máy `BB:99` ở Cổng 2 trả lời → Switch học nốt Cổng 2 → từ lần sau **chuyển thẳng (Forward)** 1-đối-1 siêu tốc độ phần cứng (ASIC)!
4. **Giao thức ARP (Address Resolution Protocol) từng bước:**
   - App biết **IP đích** (ví dụ `10.10.50.25`) nhưng để đóng được **Ethernet Frame (L2)**, nó BẮT BUỘC phải biết **MAC đích**!
   - **Bước 1 (ARP Request — Broadcast):** Máy gửi hét to cho cả VLAN (gửi tới địa chỉ Broadcast `FF:FF:FF:FF:FF:FF`): *"Ai đang giữ IP `10.10.50.25`? Hãy báo địa chỉ MAC cho tôi (`10.10.50.10` / `AA:01`)!"*
   - **Bước 2 (ARP Reply — Unicast):** Đúng máy `.25` trả lời riêng cho `.10`: *"Tôi là `10.10.50.25`, MAC của tôi là `BB:25`!"*
   - **Bước 3 (ARP Cache):** Máy gửi lưu cặp `10.10.50.25 ↔ BB:25` vào bộ nhớ đệm (xem bằng lệnh `ip neigh` hoặc `arp -a`) trong vài phút để khỏi phải hỏi lại.

<div style="clear:both;"></div>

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

#### B2. Bản chất Nhị phân 8-bit, Phép toán Bitwise AND & Cách tự chia Subnet trong 10 giây

Đừng học thuộc vẹt bảng CIDR — hiểu đúng **hệ nhị phân 8-bit** bạn sẽ tự tính được MỌI mạng con trong 10 giây:
- Mỗi cụm (octet) của IPv4 có 8 bit mang trọng số cố định từ trái sang phải: **`128 | 64 | 32 | 16 | 8 | 4 | 2 | 1`** *(bit nào là `1` thì cộng trọng số đó, bit nào là `0` thì bỏ qua)*.
  - Ví dụ đổi số `192` sang nhị phân: `192 = 128 + 64` → **`11000000`**.
  - Ví dụ đổi số `70` sang nhị phân: `70 = 64 + 4 + 2` → **`01000110`**.
- **Cách máy tính tự tìm Network ID bằng phép `Bitwise AND`:** Lấy từng bit của IP `AND` với bit tương ứng của Subnet Mask (`1 AND 1 = 1`; mọi cặp có `0` đều ra `0`).
- **Mẹo "Bước nhảy (Block Size)" tính nhẩm mọi Subnet trong 5 giây:**
  - Lấy **`256 - (giá trị octet cuối của Subnet Mask)`** = **Bước nhảy (Block Size)**.
  - Ví dụ với **`/26`** (`255.255.255.192`): Bước nhảy = `256 - 192 = 64` → Mạng `/24` bị chia làm 4 khu phố con đều nhau: `.0` (`.0–.63`), `.64` (`.64–.127`), `.128` (`.128–.191`), `.192` (`.192–.255`). Thấy IP `10.10.50.70/26` là biết ngay nó nằm trong khu **`.64–.127`** (Network ID `.64`, dùng từ `.65` đến `.126`, Broadcast `.127`)!
  - Ví dụ với **`/28`** (`255.255.255.240`): Bước nhảy = `256 - 240 = 16` → Các mạng con là `.0, .16, .32, .48...` (mỗi mạng có `16 - 2 = 14` IP khả dụng).

![Bản chất nhị phân Subnetting phép AND và định tuyến Hop-by-Hop IP-MAC](./assets/bai02-binary-subnetting-and-arp.svg)

#### C. Định tuyến (Routing) hoạt động như thế nào?

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>IPv4 / RFC 1918</strong> <em>(Internet Protocol v4 / Request for Comments 1918)</em>: Chuẩn địa chỉ IP 32-bit và 3 dải IP nội bộ (<code>10/8</code>, <code>172.16/12</code>, <code>192.168/16</code>).</li>
    <li><strong>CIDR</strong> <em>(Classless Inter-Domain Routing)</em>: Ký hiệu <code>/N</code> xác định số bit phần mạng của Subnet Mask.</li>
    <li><strong>MAC</strong> <em>(Media Access Control)</em>: Địa chỉ phần cứng vật lý duy nhất của card mạng hoạt động ở Tầng 2 (Switch).</li>
    <li><strong>ARP</strong> <em>(Address Resolution Protocol)</em>: Giao thức hỏi tìm địa chỉ MAC tương ứng với một địa chỉ IP trong cùng Subnet.</li>
    <li><strong>L2 / L3 / L4 / L7</strong> <em>(OSI Layers 2, 3, 4, 7)</em>: Tầng Switch (MAC), tầng Router (IP), tầng Port (TCP/UDP) và tầng Ứng dụng/SQL.</li>
    <li><strong>SYN / SYN-ACK</strong> <em>(Synchronize / Synchronize-Acknowledge)</em>: 2 bước đầu trong bắt tay 3 bước thiết lập kết nối TCP.</li>
    <li><strong>GW / SI</strong> <em>(Gateway / System Integrator)</em>: Thiết bị phân tích lưu lượng Imperva Gateway và Kỹ sư triển khai tích hợp.</li>
  </ul>
</div>

Khi máy `A` (`10.10.50.10/24`) muốn gửi gói tin tới máy `B`:
1. **Trường hợp 1 — Cùng Subnet** (vd `B = 10.10.50.20`): `A` chạy phép `AND` thấy cùng mạng `10.10.50.0/24` → hỏi địa chỉ MAC của `B` qua giao thức **ARP** → gửi **thẳng qua Switch (Tầng 2)**, **KHÔNG đi qua Router/Firewall**.
2. **Trường hợp 2 — Khác Subnet** (vd `B = 10.20.99.5` ở Security Zone): `A` thấy khác mạng → gửi gói tin lên **Default Gateway** (`10.10.50.1`, thường là Core Switch L3 hoặc Internal Firewall) → thiết bị này tra **Bảng định tuyến (Routing Table)** và kiểm tra **Firewall Policy** rồi mới chuyển tiếp sang mạng `10.20.99.0/24`.
3. **3 Nguyên lý Bản chất của Routing & NAT mà dân DB Security PHẢI thuộc lòng:**
   - **Quy tắc `Longest Prefix Match` (Khớp tiền tố dài nhất):** Nếu bảng định tuyến của Router có 3 dòng cùng khớp IP `10.20.99.5`: dòng 1 (`0.0.0.0/0` — Default Route), dòng 2 (`10.20.0.0/16`), dòng 3 (`10.20.99.0/24`) → Router **luôn chọn tuyến cụ thể nhất (`/24` thắng `/16` thắng `/0`)**!
   - **Nguyên lý Hop-by-Hop (IP giữ nguyên, MAC thay đổi qua từng Router):** Khi gói tin từ `App (10.10.20.15)` đi qua Internal Firewall tới `DB (10.10.50.10)`, **IP nguồn/đích giữ nguyên xuyên suốt hành trình** (như địa chỉ người gửi/người nhận ghi trên phong bì thư), nhưng **MAC nguồn/đích bị bóc ra thay mới ở từng chặng Router** (như tên người giao thư thay đổi qua từng bưu cục — xem Phần 2 sơ đồ phía trên!).
   - **Cạm bẫy NAT / SNAT (Source NAT) trong dự án Imperva:** Nếu đội Network vô tình bật **SNAT** trên Firewall nội bộ giữa vùng User/App và vùng DB, Firewall sẽ **xóa IP nguồn thật** của máy người dùng (`10.99.1.50`) và thay bằng IP của chính Firewall (`10.10.50.1`)! Hậu quả: trên báo cáo Audit Imperva, **100% truy cập đều hiện cùng 1 Source IP là Firewall** → mất hoàn toàn khả năng truy vết máy tính thật nào đã tấn công DB! *(Nguyên tắc triển khai Bank: Tắt SNAT trong mạng nội bộ giữa App/User và DB; nếu bắt buộc có Load Balancer/Proxy thì dùng Proxy Protocol / X-Forwarded-For / UUT).*

#### D. Định tuyến Bất đối xứng (*Asymmetric Routing*) — "Sát thủ thầm lặng" của Imperva!
- **Bình thường (Symmetric Routing):** Chiều đi `App → GW1 → DB` và chiều về `DB → GW1 → App` **cùng đi qua 1 con Imperva Gateway**. Gateway thấy đủ cả *câu hỏi (Query)* lẫn *câu trả lời (Response / số dòng dữ liệu trả về)*.
- **Bất đối xứng (Asymmetric Routing):** Chiều đi qua `Switch A / GW1`, nhưng chiều về lại rẽ sang `Switch B / GW2`!
  - **Hậu quả thảm khốc:**
    1. Nếu chạy **Inline/Stateful**: `GW1` chỉ thấy gói `SYN` mà không thấy `SYN-ACK` → tưởng gói lỗi → **DROP kết nối làm sập ứng dụng!**
    2. Nếu chạy **SPAN**: `GW1` thấy câu `SELECT` nhưng mất phần `Response` → không đếm được số bản ghi trả về, báo lỗi phân tích giao thức SQL sai lệch!
  - 👉 **Bài học cho SI:** Khi triển khai SPAN hoặc Inline trên mạng có 2 đường dự phòng (Core Switch A/B), bắt buộc phải hỏi đội Network xác nhận **không bị Asymmetric Routing** hoặc phải gộp mirror cả 2 chiều về cùng 1 Gateway / dùng **Agent**.

<div style="clear:both;"></div>

---

### 2.3. VLAN (802.1Q) & 6 Vùng mạng Chuẩn trong Data Center Ngân hàng

#### A. VLAN là gì? Giải phẫu Thẻ 4-Byte 802.1Q, Access Port vs Trunk Port
Thay vì phải mua 5 cái Switch vật lý riêng cho 5 phòng ban, người ta dùng **1 Switch vật lý chia logic thành nhiều mạng ảo (VLAN)** để tách rời **Broadcast Domain** (gói Broadcast ARP của VLAN 20 không bao giờ lọt sang VLAN 50).

**Bên dưới lớp vỏ Ethernet, chuẩn IEEE 802.1Q làm gì?**
Switch chèn đúng **4 Bytes thẻ VLAN Tag** vào ngay giữa phần `Source MAC` và `EtherType` của Ethernet Frame (làm kích thước khung tối đa tăng từ `1518 Bytes` lên `1522 Bytes`):
- **`TPID` (16 bit = `0x8100`):** Dấu hiệu báo cho Switch biết *"Khung này có gắn thẻ VLAN 802.1Q!"*.
- **`PCP` (3 bit) & `DEI` (1 bit):** Độ ưu tiên chất lượng dịch vụ (QoS — ưu tiên gói thoại/giao dịch lõi).
- **`VID` — VLAN ID (12 bit):** Số hiệu VLAN từ **`1` đến `4094`** ($2^{12} - 2$, trừ 0 và 4095 dành riêng).

Từ cấu trúc 4-byte này, bạn hiểu ngay bản chất 2 loại cổng Switch:
- **Access Port (Untagged):** Cổng Switch cắm thẳng vào **1 máy chủ** (ví dụ DB Server hay cổng Management của MX). Máy chủ không cần biết VLAN là gì — khi Frame đi vào cổng Access, Switch tự dán thẻ VLAN của cổng đó; khi Frame đi ra tới máy chủ, Switch **bóc sạch thẻ 4-byte** đi.
- **Trunk Port (Tagged):** Cổng Switch nối giữa **Switch ↔ Switch**, **Switch ↔ Firewall**, hoặc **Switch ↔ Máy chủ ảo hóa VMware ESXi / Cổng SPAN gom nhiều VLAN**. Cho phép **nhiều VLAN đi chung 1 sợi cáp quang**, mọi Frame đi qua đều **giữ nguyên thẻ 4-byte VID** để đầu kia phân loại đúng về từng VLAN (trừ duy nhất 1 **Native VLAN** không gắn thẻ — nên đổi khỏi VLAN 1 mặc định để tránh tấn công *VLAN Hopping*).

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>VLAN / 802.1Q</strong> <em>(Virtual LAN / IEEE 802.1Q)</em>: Chuẩn gắn thẻ VLAN ID vào khung Ethernet để tách nhiều mạng ảo trên 1 Switch.</li>
    <li><strong>DMZ</strong> <em>(Demilitarized Zone)</em>: Vùng mạng đệm ngăn cách Internet bên ngoài với vùng ứng dụng và CSDL lõi bên trong.</li>
    <li><strong>TCP / UDP</strong> <em>(Transmission Control / User Datagram Protocol)</em>: TCP có bắt tay tin cậy (DB, Imperva); UDP gửi nhanh không bắt tay (NTP, DNS, SNMP).</li>
    <li><strong>SYN / ACK / FIN / RST</strong> <em>(Synchronize / Acknowledge / Finish / Reset)</em>: 4 cờ điều khiển phiên TCP — mở, xác nhận, đóng lịch sự và cắt phiên tức thì.</li>
    <li><strong>NTP / DNS / SNMP</strong> <em>(Network Time / Domain Name / Simple Network Management Protocol)</em>: Bộ giao thức hạ tầng — đồng bộ giờ (<code>123</code>), phân giải tên miền (<code>53</code>), giám sát thiết bị (<code>161/162</code>).</li>
    <li><strong>SIEM / TLS</strong> <em>(Security Info &amp; Event Management / Transport Layer Security)</em>: Hệ thống gom log tập trung và giao thức mã hóa Syslog over TLS (<code>TCP 6514</code>).</li>
  </ul>
</div>

- **Đóng lịch sự (`FIN`):** Hai bên chào nhau rồi đóng phiên.
- **Cắt thô bạo (`RST` — Reset):** Cắt đứt phiên TCP ngay lập tức không cần hỏi! Khi Imperva triển khai ở chế độ **Agent** hoặc **Sniffing + Blocking** mà thấy lệnh vi phạm (ví dụ: dùng SQL Developer trái phép chạy `DROP TABLE`), Imperva có thể thực hiện hành động **Terminate / TCP Reset** để đá văng phiên kết nối đó ngay lập tức.
- **Source Port (Ephemeral Port) vs Destination Port:**
  - Khi máy Client gọi tới Oracle Server, **Destination Port** luôn cố định là `1521`, nhưng **Source Port** do hệ điều hành Client tự bốc ngẫu nhiên (thường từ `32768` đến `65535` trên Linux, hoặc `49152–65535` trên Windows).
  - 👉 **Bẫy người mới hay mắc:** Khi xin mở Firewall Rule, **Source Port luôn để `ANY`**, chỉ cố định **Destination Port**! Nếu bạn ghi Source Port là `1521` thì kết nối sẽ chết 100%!
  - Vì Firewall Ngân hàng là **Stateful Firewall** (nhớ trạng thái phiên TCP), bạn chỉ cần xin mở **chiều khởi tạo kết nối** (`Initiator → Responder`); chiều gói tin trả về tự động được Firewall cho phép!

#### B. Giải phẫu Cấu trúc TCP Header (20 Bytes), Số `Seq/Ack`, Bảng Conntrack & So sánh UDP

Để thực sự hiểu **vì sao Stateful Firewall chỉ cần mở 1 chiều**, **vì sao Imperva bắn `TCP RST` cắt được kết nối**, và **vì sao Asymmetric Routing làm rớt mạng**, hãy nhìn thẳng vào các trường lõi bên trong 1 **TCP Header (20 Bytes)** vs **UDP Header (8 Bytes)**:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Trường trong Header</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:14%;">Kích thước</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:62%;">Bản chất hoạt động &amp; Ứng dụng thực chiến trong Imperva / Firewall</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Source Port &amp; Dest Port</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">16 bit + 16 bit</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Định danh ứng dụng (<code>0–65535</code>). Kết hợp với Src IP, Dst IP, Protocol tạo thành <strong>5-Tuple</strong> định danh duy nhất 1 phiên kết nối.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Sequence Number (<code>Seq</code>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">32 bit (chỉ TCP)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đánh số thứ tự từng byte dữ liệu gửi đi (vd: <code>SYN Seq=100</code>) → giúp đầu nhận ghép đúng thứ tự câu SQL dù gói tin đến lộn xộn hoặc phát hiện mất gói để gửi lại!</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Acknowledgment (<code>Ack</code>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">32 bit (chỉ TCP)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Báo cho bên gửi biết *"tôi đã nhận đủ đến byte trước số này, hãy gửi tiếp từ byte này"* (vd: <code>SYN-ACK Seq=300, Ack=101</code>). <strong>Muốn bắn <code>TCP RST</code> cắt phiên thành công, Imperva phải điền khớp chính xác số <code>Seq</code> hiện tại của phiên!</strong></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TCP Flags (6 cờ chính)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">6 bit (chỉ TCP)</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>SYN</code> (mở phiên) • <code>ACK</code> (xác nhận) • <code>PSH</code> (đẩy ngay dữ liệu SQL lên App không chờ đầy đệm) • <code>FIN</code> (đóng lịch sự 4 bước) • <code>RST</code> (cắt phăng phiên tức thì) • <code>URG</code> (khẩn cấp).</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Window Size</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">16 bit (chỉ TCP)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cơ chế <strong>Flow Control</strong>: đầu nhận báo còn bao nhiêu RAM đệm rảnh để đầu gửi hãm tốc độ nếu cần (chống tràn bộ đệm).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Bảng Conntrack (Stateful FW)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Trong RAM FW</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khi thấy <code>SYN</code> hợp lệ theo Firewall Rule, Stateful Firewall ghi dòng <strong>5-Tuple</strong> vào bảng <strong>Connection Tracking (Conntrack)</strong> ở trạng thái <code>SYN_SENT → ESTABLISHED</code> → tự động cho phép chiều gói tin trả về mà không cần rule ngược!</td>
    </tr>
  </tbody>
</table>

#### C. Bản chất UDP (User Datagram Protocol — Header siêu nhẹ chỉ 8 Bytes)
- Header UDP chỉ có vỏn vẹn **4 trường** (`Src Port`, `Dst Port`, `Length`, `Checksum` = **8 Bytes**): **không có `Seq/Ack`, không bắt tay 3 bước, không gửi lại khi mất gói, không kiểm soát tắc nghẽn** (*fire-and-forget*).
- Dùng cho **Syslog UDP (`514`)**, **NTP (`123`)**, **SNMP (`161/162`)**, **DNS (`53`)**.
- **Lưu ý thực chiến:** Với **SIEM ở Ngân hàng**, ngày nay nhiều nơi bắt buộc chuyển từ **Syslog UDP `514`** sang **Syslog TCP `514`** hoặc **Syslog over TLS `6514`** để tận dụng cơ chế `Seq/Ack` đảm bảo không mất gói log kiểm toán khi mạng nghẽn và mã hóa log nhạy cảm trên đường truyền!

<div style="clear:both;"></div>

---

### 2.5. Giải phẫu sâu 3 Cơ chế Thu thập & Chặn Lưu lượng của Imperva

![So sánh 3 mô hình triển khai Imperva: SPAN vs Inline vs Agent](./assets/bai02-span-inline-agent.svg)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SPAN / RSPAN / ERSPAN</strong> <em>(Switched / Remote / Encapsulated Remote Port Analyzer)</em>: Kỹ thuật sao chép gói tin trên Switch cục bộ, qua VLAN hoặc qua tunnel GRE tầng L3.</li>
    <li><strong>RX / TX</strong> <em>(Receive / Transmit)</em>: Lưu lượng chiều nhận vào và chiều phát ra của cổng Switch/card mạng.</li>
    <li><strong>GRE</strong> <em>(Generic Routing Encapsulation)</em>: Giao thức tạo đường hầm đóng gói gói tin chạy xuyên qua mạng L3.</li>
    <li><strong>TAP</strong> <em>(Test Access Point)</em>: Thiết bị phần cứng tách 100% tín hiệu quang/đồng vật lý, không bao giờ rớt gói.</li>
    <li><strong>IPC</strong> <em>(Inter-Process Communication)</em>: Kênh giao tiếp nội bộ trên máy DB (Shared Memory/Bequeath), không bước ra dây mạng.</li>
    <li><strong>NIC</strong> <em>(Network Interface Card)</em>: Card mạng vật lý trên thiết bị (loại <code>Bypass NIC</code> có rơ-le Hardware Fail-Open).</li>
    <li><strong>OS / AIX</strong> <em>(Operating System / IBM AIX)</em>: Hệ điều hành máy chủ DB (Linux, Windows, IBM AIX, Solaris).</li>
  </ul>
</div>

#### A. Mô hình 1: Out-of-Band Sniffing (`SPAN` / `RSPAN` / `ERSPAN` / `Network TAP`)
1. **SPAN (Switched Port Analyzer):** Cấu hình ngay trên Switch: *"Mọi gói tin đi vào (`RX`) và đi ra (`TX`) cổng cắm DB Server (hoặc cả VLAN DB) hãy copy 1 bản bắn ra cổng `Gi1/0/48` nơi cắm Imperva Gateway"*.
   - **RSPAN (Remote SPAN):** DB ở Switch A, Gateway ở Switch B → Switch A đẩy bản copy qua 1 VLAN chuyên dụng sang Switch B.
   - **ERSPAN:** Đóng gói bản copy vào tunnel GRE chạy qua mạng L3 sang Gateway ở xa.
   - **Nhược điểm SPAN (Oversubscription):** Khi copy đồng thời cả 2 chiều `TX` (10 Gbps) + `RX` (10 Gbps) — tổng tới 20 Gbps — nhồi vào 1 cổng SPAN 10 Gbps duy nhất, hoặc khi Switch quá tải ASIC/CPU, Switch **ưu tiên lưu lượng thật và tự động VỨT BỎ (drop) gói tin SPAN** → mất dữ liệu Audit mà không báo lỗi!
2. **Network TAP (Test Access Point):** Thiết bị phần cứng vật lý cắm xen vào sợi cáp quang/đồng, sử dụng gương bán mạ **Passive Optical Splitter** (tỷ lệ chia sáng `70/30` hoặc `50/50`) tách 100% tín hiệu gửi sang 2 cổng thu riêng biệt (1 cổng `TX`, 1 cổng `RX`) của Gateway. **Không bao giờ drop packet**, không cần nguồn điện (quang thụ động), nhưng tốn thêm chi phí mua TAP và tăng suy hao quang (cần kiểm tra công suất quang dBm).
3. **Điểm yếu chí mạng của SPAN/TAP:**
   - **Không thấy Local Traffic** (DBA SSH vào DB Server rồi gõ `sqlplus / as sysdba` chạy qua IPC/Shared Memory nội bộ — gói tin không hề bước ra dây mạng!).
   - **Bị "mù" với TLS 1.3** (xem mục 2.6 bên dưới).
   - **Không chặn gói tin trước khi tới DB** (chỉ có thể bắn `TCP RST` cắt phiên *sau khi* phát hiện vi phạm).

#### B. Mô hình 2: Inline Transparent Bridge (L2) vs Reverse Proxy (L7) + Cơ chế **Fail-Open**
- **Transparent Inline Bridge (L2):** Imperva Gateway ghép 2 cổng mạng thành 1 cặp cầu nối (**Bridge Pair** — hoạt động như sợi dây nối thông minh ở Tầng 2, **không gán IP, không đổi MAC/IP**, trong suốt 100% với App và DB!). Gói tin đi vào cổng 1 → Gateway bóc tách phân tích SQL (độ trễ `< 1 ms`) → sạch thì đẩy ra cổng 2 tới DB, độc hại (SQLi/vi phạm) thì **DROP ngay tại chỗ, không cho chạm tới DB!**
- **Reverse Proxy (L7 — ít dùng cho Core DB nhưng cần hiểu bản chất):** Khác với L2 Bridge, Reverse Proxy **cắt đôi kết nối TCP thành 2 phiên hoàn toàn độc lập**: Phiên 1 (`App ↔ Imperva Proxy`) và Phiên 2 (`Imperva Proxy ↔ DB`). Vì Imperva đứng giữa đóng vai Server với App và đóng vai Client với DB, nó **có thể giải mã được TLS 1.3** ngay trên đường mạng — nhưng phải sửa chuỗi kết nối (*Connection String*) của toàn bộ App trỏ về IP Proxy và tạo điểm nghẽn phức tạp khi HA.
- **Phân biệt 3 chế độ khi Gateway Inline gặp sự cố:**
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

<div style="clear:both;"></div>

---

### 2.6. Giải phẫu TLS / SSL (TLS 1.2 vs TLS 1.3) — Tại sao SPAN "bó tay" với TLS hiện đại?

Đây là kiến thức phân biệt rõ **Kỹ sư Junior** và **Kỹ sư Senior**:

#### A. TLS hoạt động thế nào? (3 mảnh ghép cơ bản)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>TLS / SSL</strong> <em>(Transport Layer Security / Secure Sockets Layer)</em>: Giao thức mã hóa đường truyền (SSL đã lỗi thời, chuẩn hiện tại là TLS 1.2/1.3).</li>
    <li><strong>RSA</strong> <em>(Rivest–Shamir–Adleman)</em>: Thuật toán mã hóa bất đối xứng kiểu cũ (không có PFS nếu dùng trao đổi khóa).</li>
    <li><strong>ECDHE</strong> <em>(Elliptic-Curve Diffie–Hellman Ephemeral)</em>: Thuật toán trao đổi khóa tạm thời giúp mỗi phiên có Session Key riêng.</li>
    <li><strong>AES-256-GCM</strong> <em>(Advanced Encryption Standard 256-bit Galois/Counter Mode)</em>: Mã hóa đối xứng tốc độ cao dùng cho toàn bộ phiên SQL.</li>
    <li><strong>CA</strong> <em>(Certificate Authority)</em>: Tổ chức tin cậy ký cấp chứng chỉ số (<code>.crt</code>/<code>.pem</code>) xác thực danh tính máy chủ.</li>
    <li><strong>PFS</strong> <em>(Perfect Forward Secrecy)</em>: Bảo mật chuyển tiếp hoàn hảo — lộ Private Key vẫn không giải mã được gói tin cũ.</li>
  </ul>
</div>

1. **Mã hóa Bất đối xứng (Asymmetric — RSA / ECC):** Dùng cặp khóa toán học đi liền nhau: **Public Key** (chia sẻ công khai cho mọi người) và **Private Key** (giữ bí mật tuyệt đối trong máy chủ DB, file `.key`). Chậm gấp ~1,000 lần mã hóa đối xứng nên chỉ dùng lúc **bắt tay ban đầu (TLS Handshake)** để xác thực danh tính và thỏa thuận an toàn một "chìa khóa chung".
2. **Mã hóa Đối xứng (Symmetric — AES-256-GCM):** Sau khi 2 bên đã có chung 1 "chìa khóa phiên" (**Session Key**), toàn bộ hàng triệu câu lệnh SQL được mã hóa và xác thực toàn vẹn siêu nhanh bằng chính Session Key này (có hỗ trợ tăng tốc phần cứng AES-NI ngay trên CPU).
3. **Hàm băm Mật mã (Cryptographic Hash — SHA-256) & Chữ ký số (Digital Signature):** Hash biến mọi dữ liệu thành 1 "dấu vân tay" cố định 256-bit (sửa 1 dấu chấm là đổi sạch dấu vân tay). Khi DB Server dùng **Private Key** ký lên dấu vân tay đó → tạo ra **Chữ ký số**; bất kỳ App nào có **Public Key** đều kiểm chứng được đúng DB thật ký mà không ai giả mạo nổi!
4. **Chuỗi Chứng chỉ số PKI / X.509 (`Root CA → Intermediate CA → Server Cert`):** Để chống kẻ tấn công xen giữa (**Man-in-the-Middle**) tự bịa ra Public Key giả, DB Server phải trình **Chứng chỉ số (`.crt` / `.pem`)** chứa Public Key của mình có chữ ký bảo lãnh của **CA (Certificate Authority)** nội bộ Ngân hàng. Khi kiểm tra trên Linux/Imperva, bạn cần phân biệt: **`.crt`/`.pem`** là chứng chỉ công khai (chia sẻ được), còn **`.key`** là khóa bí mật (lộ là mất bảo mật!).

<div style="clear:both;"></div>

#### B. Trực quan hóa Bắt tay TLS 1.2 (RSA) vs TLS 1.3 (ECDHE PFS) & Phép ẩn dụ "Pha màu sơn"

![Giải phẫu TLS 1.2 RSA cũ vs TLS 1.3 ECDHE PFS và phép ẩn dụ pha màu Diffie-Hellman](./assets/bai02-tls12-vs-tls13-handshake-pfs.svg)

#### C. So sánh "chết người" giữa **TLS 1.2 (RSA)** và **TLS 1.2 (ECDHE) / TLS 1.3 (PFS)**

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

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>HA</strong> <em>(High Availability)</em>: Kiến trúc sẵn sàng cao giúp hệ thống chạy liên tục không gián đoạn khi lỗi phần cứng.</li>
    <li><strong>SPOF</strong> <em>(Single Point of Failure)</em>: Điểm lỗi đơn — mắt xích mà nếu chết sẽ kéo sập toàn bộ hệ thống.</li>
    <li><strong>LACP</strong> <em>(Link Aggregation Control Protocol — 802.3ad)</em>: Chuẩn gộp 2 cổng mạng vật lý (NIC Bonding) để dự phòng đứt cáp/Switch.</li>
    <li><strong>PDU</strong> <em>(Power Distribution Unit)</em>: Thanh nguồn điện trong tủ Rack (luôn đấu 2 dây nguồn vào 2 PDU A/B độc lập).</li>
    <li><strong>VIP / VRRP</strong> <em>(Virtual IP / Virtual Router Redundancy Protocol)</em>: Địa chỉ IP ảo dùng chung tự chuyển giao sang máy Standby khi Active chết.</li>
    <li><strong>OOB / IPMI</strong> <em>(Out-of-Band / Intelligent Platform Management Interface)</em>: Mạng và chip quản trị phần cứng độc lập, vào BIOS/reboot ngay cả khi OS treo.</li>
    <li><strong>GbE / RJ45 / BIOS</strong> <em>(Gigabit Ethernet / Registered Jack 45 / Basic Input-Output System)</em>: Cổng mạng đồng 1Gbps, cổng Console và trình khởi động phần cứng.</li>
  </ul>
</div>

Trong môi trường Ngân hàng (yêu cầu Uptime `99.99%`), không bao giờ có "điểm lỗi đơn" (*Single Point of Failure — SPOF*):

1. **Dự phòng Dây mạng — NIC Bonding / Teaming (LACP 802.3ad hoặc Active–Backup):**
   - Mỗi thiết bị (`M180`, `X4530`) đều có **2 cổng Management** và **2 bộ nguồn 550W** → cắm 2 dây nguồn vào 2 thanh PDU khác nhau (Nguồn A / Nguồn B), cắm 2 dây mạng vào **2 Switch khác nhau** (hỗ trợ **vPC / MLAG**) chạy Bonding → đứt 1 dây hoặc chết 1 Switch, thiết bị vẫn online bình thường.
   - **Bản chất thuật toán băm LACP (`layer2` vs `layer3+4`):** LACP không cộng dồn 2 cổng `1GbE` thành 1 đường `2GbE` cho *một kết nối TCP duy nhất*! Nó dùng hàm băm trên địa chỉ MAC (`layer2`) hoặc IP+Port (`layer3+4`) để chọn cố định 1 sợi cáp cho mỗi luồng TCP nhằm tránh gói tin đến sai thứ tự. Vì vậy với cụm DB lớn, luôn cấu hình **`xmit_hash_policy=layer3+4`** (hoặc dùng card **10GbE Fiber SR**).
2. **Dự phòng Management Server (`MX` trên `M180`) — Active / Standby + VIP + Gratuitous ARP (GARP):**
   - Gồm **MX Primary (Active)** và **MX Secondary (Standby)**.
   - Hai máy có IP riêng (vd `.11` và `.12`), nhưng chia sẻ chung 1 **IP ảo (VIP — Virtual IP, vd `.10`)** và thường xuyên gửi nhịp tim (**Heartbeat**) kiểm tra nhau.
   - **Điều gì thực sự xảy ra dưới tầng mạng trong `< 1 giây` khi Primary chết?** Ngay khi Standby phát hiện mất Heartbeat, Standby tự gắn `VIP .10` lên card mạng của mình và lập tức phát ra một gói tin Broadcast gọi là **`Gratuitous ARP (GARP)`**: *"Chào tất cả Switch và Router! Từ giây này IP `10.20.99.10` thuộc về địa chỉ MAC mới của tôi!"* → Bảng MAC trên toàn bộ Switch cập nhật tức thì và mọi Gateway/Admin chuyển mạch sang MX mới hoàn toàn mượt mà!
   - *(Lưu ý kỹ thuật: phải cấu hình link Heartbeat ổn định để tránh hiện tượng **Split-Brain** — cả 2 con đều tưởng con kia chết rồi liên tục bắn GARP tranh giành VIP làm gây **ARP Flapping** và hỏng đồng bộ DB nội bộ!).*
3. **Dự phòng Gateway (`X2530/X4530/X6530`) — Cluster `N+1` & Agent Failover:**
   - Khi đăng ký Agent, mỗi Agent được gán 1 **Primary Gateway** và 1 (hoặc nhiều) **Secondary Gateway** trong cụm Cluster `N+1`.
   - Nếu `GW1` bảo trì hoặc chết phần cứng → các Agent đang gửi về `GW1` tự động chuyển luồng sang `GW2` chỉ trong vài giây, không mất dữ liệu giám sát.
4. **Mạng Quản trị Ngoài băng (*Out-of-Band — OOB / IPMI*):**
   - Nhớ lại Datasheet `M180` & `X6530`: có **1 cổng `GbE Copper (IPMI)`** + **1 cổng `Serial Console RJ45`**.
   - **Tác dụng:** Kể cả khi bạn cấu hình sai IP làm rớt mạng chính, hoặc hệ điều hành Linux của MX bị treo màn hình đen → bạn vẫn vào được cổng **IPMI** (chạy độc lập bằng chip BMC riêng ngay cả khi OS tắt, chỉ cần có nguồn điện) để xem màn hình BIOS, reboot cứng hoặc cài lại OS từ xa mà không phải chạy xe vào Data Center!
5. **Hai Dịch vụ Mạng Hạ tầng Sống còn — DNS (`UDP/TCP 53`) & NTP (`UDP 123`):**
   - **DNS (Domain Name System):** Dịch tên miền thân thiện (vd `ad01.bank.local`, `adc.imperva.com`) sang IPv4 thông qua bản ghi **`A`** (tên → IP), **`PTR`** (tra ngược IP → tên, giúp báo cáo Audit hiện tên máy chủ thay vì chỉ hiện IP khô khan!), và **`SRV`** (tìm Domain Controller của Active Directory).
   - **NTP (Network Time Protocol — phân cấp Stratum 0 → 1 → 2 → 3):** Đồng hồ phần cứng trên máy chủ tự nhiên bị trôi vài giây mỗi tuần (*Clock Drift*). Ngân hàng đặt cặp **NTP Server nội bộ (Stratum 1/2 đồng bộ GPS/nguyên tử)** làm chuẩn duy nhất — toàn bộ MX, Gateway, DB, AD và SIEM phải mở `UDP 123` trỏ về cùng nguồn NTP này để tránh **Clock Skew** (lệch > 5 phút làm hỏng cả xác thực Kerberos AD lẫn đối soát chứng cứ điều tra trên SIEM!).

<div style="clear:both;"></div>

---

## 3. Ánh xạ Trực tiếp: Bảng Firewall Port Matrix Mẫu cho 1 Dự án Imperva DAM Thực tế

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>LLD / BOM</strong> <em>(Low-Level Design / Bill of Materials)</em>: Tài liệu thiết kế chi tiết và bảng kê cấu hình phần cứng/card mạng/license.</li>
    <li><strong>GUI / CLI</strong> <em>(Graphical / Command-Line Interface)</em>: Giao diện Web HTTPS quản trị MX (<code>TCP 8083</code>) và dòng lệnh SSH (<code>TCP 22</code>).</li>
    <li><strong>CEF / LEEF</strong> <em>(Common / Log Event Extended Format)</em>: Hai chuẩn định dạng log Syslog gửi sang SIEM (Splunk/QRadar).</li>
    <li><strong>AD / LDAP / RBAC</strong> <em>(Active Directory / Lightweight Directory Access Protocol / Role-Based Access Control)</em>: Xác thực tập trung (<code>389/636</code>) và phân quyền theo vai trò.</li>
    <li><strong>NFS / SMB</strong> <em>(Network File System / Server Message Block)</em>: Giao thức gắn ổ lưu trữ mạng NAS (<code>TCP 2049 / 445</code>) cho Audit Archiving.</li>
    <li><strong>SMTP / SNMP</strong> <em>(Simple Mail Transfer / Simple Network Management Protocol)</em>: Gửi email cảnh báo (<code>25/587</code>) và giám sát phần cứng (<code>UDP 161/162</code>).</li>
    <li><strong>ADC / MTU</strong> <em>(Application Defense Center / Maximum Transmission Unit)</em>: Máy chủ cập nhật chữ ký bảo mật Imperva (<code>TCP 443</code>) và kích thước gói tin tối đa trên mạng.</li>
  </ul>
</div>

Đây là **bản mẫu thật** mà Kỹ sư Triển khai Imperva phải viết trong tài liệu **LLD (Low-Level Design)** và gửi cho đội Network Ngân hàng mở trước ngày đi cài đặt:

<div style="clear:both;"></div>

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

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

> **Hướng dẫn học chủ động:** Hãy tự tính subnet, chẩn đoán lỗi mạng và tự viết nháp 3 dòng Port Matrix trước khi mở từng khung đáp án bên dưới. Đây đều là các tình huống gặp trực tiếp gần như 100% trong tuần đầu tiên đi triển khai tại Ngân hàng.

### A. Đáp án 5 Câu hỏi Tình huống

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — Subnet &amp; Routing: Cùng Subnet vs Khác Subnet)</strong></summary>

- **Đáp án chốt:**
  - **Trường hợp 1 (Gateway `10.10.50.25/24`):** **KHÔNG** đi qua Internal Firewall. Gói tin chạy thẳng ở Tầng 2 qua Switch nội bộ trong cùng VLAN.
  - **Trường hợp 2 (Gateway `10.20.99.5/24`):** **BẮT BUỘC** đi qua Default Gateway (Core Router L3 / Internal Firewall) giữa DB Zone và Security Zone, và **phải xin mở Firewall Rule** mới thông được.

- **Giải thích bản chất kỹ thuật:** Trước khi gửi gói tin, ngăn xếp mạng (TCP/IP stack) của máy Oracle DB (`10.10.50.10/24`) lấy **Subnet Mask `/24` (`255.255.255.0`)** thực hiện phép toán AND nhị phân lên cả IP nguồn lẫn IP đích để xác định **Network ID**:
  - Với `10.10.50.25/24`: Cả hai đều có cùng Network ID là **`10.10.50.0/24`** (cùng "khu phố"). Máy DB gửi gói **ARP Request** hỏi trực tiếp địa chỉ MAC của `.25` và đẩy khung Ethernet thẳng qua **Switch (L2)**, hoàn toàn không chạm tới Router hay Internal Firewall.
  - Với `10.20.99.5/24`: Network ID đích là **`10.20.99.0/24` ≠ `10.10.50.0/24`** (khác "khu phố" / khác Zone). Máy DB buộc phải gửi gói tin lên **Default Gateway** (thường là `.1`, đặt trên Internal Firewall hoặc Core L3). Vì Internal Firewall ngân hàng áp dụng **`Default Deny`**, nếu chưa có rule cho phép `10.10.50.10/32 → 10.20.99.5/32`, gói tin sẽ bị chặn ngay lập tức.

![Sơ đồ luồng gói tin Cùng Subnet vs Khác Subnet, chẩn đoán nc -zv và Ephemeral Source Port](./assets/bai02-ans-routing-nc-portmatrix.svg)

- **Bảng đối chiếu đường đi gói tin giữa 2 trường hợp:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Đích (Imperva GW)</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Network ID</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:24%;">Qua Internal Firewall?</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:30%;">Cơ chế truyền gói tin</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.10.50.25/24</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.10.50.0/24</code> (Cùng mạng)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">KHÔNG</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hỏi MAC qua <strong>ARP</strong> → đi thẳng qua Switch Tầng 2</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.20.99.5/24</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.20.99.0/24</code> (Khác mạng)</td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:2px 7px; border-radius:4px; font-weight:700;">CÓ (Bắt buộc)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đẩy lên Default Gateway → tra Routing &amp; Firewall Rule</td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Người mới thường quên kiểm tra **OS Firewall cục bộ (`firewalld` / `iptables`)** ngay trên máy chủ DB hoặc Gateway khi 2 máy nằm cùng Subnet — dù không đi qua Internal Firewall mạng, `firewalld` cục bộ vẫn có thể chặn gói tin!

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — Troubleshooting <code>nc -zv</code>: Timeout vs Refused)</strong></summary>

- **Đáp án chốt:**
  - **Trường hợp A (`Connection timed out`):** Lỗi nằm ở **tầng Mạng / Firewall chặn âm thầm (`DROP`) hoặc sai Routing** (gói tin đi không tới đích hoặc bị vứt bỏ không phản hồi) → **Gọi đội Network / Firewall** kiểm tra rule và định tuyến.
  - **Trường hợp B (`Connection refused`):** Mạng và Firewall **ĐÃ THÔNG 100%**, lỗi nằm ở **chính máy chủ Imperva Gateway đích** (chưa bật dịch vụ lắng nghe cổng `443`, service bị dừng, hoặc đang nghe cổng khác như `9443`) → **Tự kiểm tra trên Imperva Gateway** (hoặc phối hợp đội System/Imperva), **không đổ lỗi đội Network**.

- **Giải thích bản chất kỹ thuật:** Khi chạy `nc -zv 10.20.99.5 443`, máy DB gửi gói mở phiên **`TCP SYN`** tới cổng `443`:
  - Nếu gặp Firewall cấu hình **`DROP`** (chuẩn bảo mật Ngân hàng để ẩn hạ tầng) hoặc sai đường định tuyến: không có bất kỳ gói tin nào quay về → `nc` ngồi chờ hết bộ đếm thời gian rồi in ra **`Connection timed out`**.
  - Nếu gói `SYN` đi xuyên qua toàn bộ Router/Firewall và chạm tới đúng card mạng của `10.20.99.5`, nhưng không có tiến trình nào đăng ký lắng nghe (`LISTEN`) trên cổng `443`: nhân hệ điều hành của `10.20.99.5` lập tức lịch sự trả về gói **`TCP RST/ACK`** → `nc` nhận ngay lập tức và báo **`Connection refused`**.

![Sơ đồ luồng gói tin chẩn đoán nc -zv Timeout vs Connection Refused](./assets/bai02-ans-routing-nc-portmatrix.svg)

- **Bảng chẩn đoán nhanh 3 kết quả `nc -zv` &amp; lệnh xác minh tiếp theo:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Kết quả <code>nc -zv</code></th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Gói tin TCP trả về</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:28%;">Nguyên nhân gốc rễ</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:26%;">Đội xử lý &amp; Lệnh kiểm tra</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">succeeded!</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>SYN-ACK</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mạng, Firewall &amp; Dịch vụ đều OK</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hoàn tất — tiến hành đăng ký Agent</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 6px; border-radius:4px; font-weight:700;">Connection refused</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>RST/ACK</code> (ngay lập tức)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Firewall đã mở; Gateway chưa listen port <code>443</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Đội SI/Imperva:</strong> SSH vào GW chạy <code>ss -tulpn</code> &amp; <code>impctl gateway status</code></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Connection timed out</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Không có phản hồi</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Firewall <code>DROP</code>, sai Routing, hoặc máy đích tắt</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Đội Network/FW:</strong> Chạy <code>traceroute</code> &amp; đối chiếu Port Matrix</td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Nhiều kỹ sư mới thấy chữ `refused` (bị từ chối) liền tưởng nhầm là *"Firewall từ chối chặn rồi"* và gửi email khiếu nại đội Network — làm mất mặt trước khách hàng vì thực ra dịch vụ trên chính thiết bị Imperva của mình chưa bật!

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — Lỗi kinh điển trong Firewall Port Matrix)</strong></summary>

- **Đáp án chốt:** Dòng Firewall Rule đó **sai chí mạng ở cột `Source Port: 1521`** — bắt buộc phải sửa thành **`Source Port: ANY`** (hoặc dải Ephemeral Port `1024–65535`), đồng thời nên viết chuẩn CIDR **`/32`** cho IP đơn lẻ (`10.10.20.15/32` và `10.10.50.10/32`).

- **Giải thích bản chất kỹ thuật:** Trong giao tiếp TCP Client–Server, chỉ có **Destination Port** là cố định trên phía Server lắng nghe (Oracle Listener luôn nghe tại `TCP 1521`). Còn phía Client (App Server `10.10.20.15`), mỗi khi mở một kết nối TCP mới tới DB, hệ điều hành tự động cấp phát ngẫu nhiên một **Ephemeral Port** (Linux: `32768–65535`, Windows: `49152–65535`) làm **Source Port** để phân biệt hàng trăm phiên song song trong Connection Pool. Nếu Firewall rule khóa cứng `Source Port = 1521`, mọi gói `SYN` đi ra từ App (vd từ cổng `48120 → 1521`) đều không khớp rule và bị chặn sạch **100%**! Ngoài ra, vì Firewall Ngân hàng là **Stateful Firewall**, bạn chỉ cần mở đúng 1 chiều khởi tạo kết nối (`App → DB`), chiều trả về tự động được cho phép.

![Sơ đồ Ephemeral Source Port giải thích tại sao Source Port trong Firewall Rule bắt buộc là ANY](./assets/bai02-ans-routing-nc-portmatrix.svg)

- **Bảng đối chiếu Dòng viết sai vs Dòng sửa chuẩn LLD:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:16%;">Trạng thái</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Source IP</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:16%;">Source Port</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:22%;">Dest IP</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:12%;">Dest Port</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:center; width:12%;">Protocol</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">SAI</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.10.20.15</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>1521</code> ❌</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.10.50.10</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>1521</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">TCP</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 6px; border-radius:4px; font-weight:700;">CHUẨN</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.10.20.15/32</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong><code>ANY</code></strong> ✅</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.10.50.10/32</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><code>1521</code></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">TCP</td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Ngoài lỗi ghi nhầm Source Port bằng Dest Port, kỹ sư mới còn hay xin mở thừa thêm chiều ngược lại (`DB → App`) trên Stateful Firewall, khiến đội Security của Ngân hàng trả về hồ sơ yêu cầu chỉnh sửa lại từ đầu.

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — Tại sao SPAN + Private Key vô hiệu hoàn toàn trước TLS 1.3)</strong></summary>

- **Đáp án chốt:** Với **TLS 1.3**, cách nạp Private Key của Oracle lên Gateway rồi cắm cổng SPAN là **bất khả thi về mặt toán học** vì TLS 1.3 **loại bỏ hoàn toàn RSA Key Exchange** và **bắt buộc 100% dùng ECDHE (Perfect Forward Secrecy — PFS)**. Giải pháp đúng kỹ thuật và chuẩn Ngân hàng là triển khai **Imperva Agent (Global Mode)** kết hợp cơ chế *Auto-Bypass* bảo vệ CPU.

- **Giải thích bản chất kỹ thuật:**
  - Ở **TLS 1.2 kiểu cũ (RSA Key Exchange):** App tự sinh khóa phiên (*Pre-Master Secret*), mã hóa bằng Public Key của Oracle rồi gửi qua mạng. Ai giữ **Private Key** của Oracle đều có thể nghe lén qua cổng SPAN và giải mã ngược lại để lấy ra *Session Key* đọc câu SQL.
  - Ở **TLS 1.3 (RFC 8446 — bắt buộc PFS):** App và Oracle dùng thuật toán trao đổi khóa tạm thời **Ephemeral Diffie-Hellman (ECDHE)** — mỗi phiên tạo ra một cặp khóa bí mật dùng một lần nằm trong RAM hai đầu mút để tự tính ra *Session Key* chung. **Private Key của Oracle chỉ dùng để ký xác thực danh tính máy chủ (Digital Signature), hoàn toàn không dùng để mã hóa hay giải mã Session Key!** Do đó, dù Gateway cắm SPAN có trong tay Private Key của Oracle, Gateway vẫn **chỉ thấy các chuỗi byte mã hóa vô nghĩa** và không thể giải mã bất kỳ câu lệnh SQL nào.
  - **Cách xoa dịu lo ngại CPU của Giám đốc CNTT:** Giải thích rằng **Imperva Agent Global Mode** đọc câu lệnh SQL ngay tại bộ nhớ/thư viện trên máy DB *sau khi đã giải mã xong* (bắt được cả **TLS 1.3** lẫn **Local IPC của DBA**), chỉ ăn ~**3%–7% CPU** vì đẩy toàn bộ phân tích sang Gateway phần cứng, có tính năng **CPU Threshold Auto-Bypass** tự nhả tải khi DB cao điểm, và cam kết đo kiểm thực tế trên UAT trước khi lên Production.

![Sơ đồ TLS 1.3 ECDHE (PFS) làm vô hiệu hóa SPAN và lỗi Asymmetric Routing khi chạy Inline](./assets/bai02-ans-tls13-asymmetric-flow.svg)

- **Bảng đối chiếu nhanh để trình bày trước Ban lãnh đạo CNTT:**

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Cơ chế mã hóa</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:38%;">Vai trò của Oracle Private Key</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:38%;">Khả năng đọc SQL của Imperva</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TLS 1.2 (RSA cũ)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Giải mã trực tiếp Session Key gửi qua mạng</td>
      <td style="padding:8px 10px; border:1px solid #334155;">SPAN + Private Key đọc được (nhưng không đạt chuẩn PFS mới)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TLS 1.3 (Bắt buộc PFS)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Chỉ ký xác thực</strong>; Session Key tạo riêng từng phiên bằng ECDHE</td>
      <td style="padding:8px 10px; border:1px solid #334155;">SPAN <strong>MÙ 100%</strong> → Bắt buộc dùng <strong>Imperva Agent (Global Mode)</strong></td>
    </tr>
  </tbody>
</table>

- **Bẫy hay nhầm:** Nhiều kỹ sư trả lời mơ hồ *"TLS 1.3 mạnh hơn nên không giải được"* mà không nêu đúng từ khóa **ECDHE / Perfect Forward Secrecy (PFS)** và vai trò thực sự của Private Key — rất khó thuyết phục các lãnh đạo CNTT xuất thân từ dân hệ thống/mạng kỳ cựu.

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Nâng cao — Hậu quả của Inline + Asymmetric Routing)</strong></summary>

- **Đáp án chốt:** Nếu đặt 1 Imperva Gateway chạy **Inline** chỉ nằm trên nhánh Switch A trong mạng có **Asymmetric Routing** (`App → DB` qua Switch A, `DB → App` qua Switch B), kết nối giữa App và DB sẽ **bị DROP làm sập giao dịch (Severity 1 Outage)** hoặc làm hỏng hoàn toàn khả năng phân tích SQL Response!

- **Giải thích bản chất kỹ thuật:** Imperva Inline Bridge hoạt động theo cơ chế **Stateful TCP &amp; SQL Protocol Inspection** — nó theo dõi chặt chẽ bảng trạng thái phiên TCP (3-Way Handshake `SYN` → `SYN-ACK` → `ACK`, số thứ tự Sequence/Ack) và ghép cặp từng câu truy vấn (`Request`) với kết quả trả về (`Response`):
  1. App gửi gói **`SYN`** qua Switch A → Gateway ghi nhận phiên đang ở trạng thái *chờ `SYN-ACK`*.
  2. DB trả gói **`SYN-ACK`** vòng qua **Switch B** → **Gateway không hề nhìn thấy `SYN-ACK`!**
  3. App gửi tiếp gói **`ACK`** và câu lệnh SQL qua Switch A → Gateway thấy gói tin đến sai trạng thái phiên (*Out-of-state TCP packet*) → **DROP thẳng tay** làm rớt kết nối Core Banking!
  4. Ngay cả khi tắt chế độ kiểm tra TCP nghiêm ngặt, Gateway vẫn mất hoàn toàn 100% lưu lượng chiều về (`Response`), không đếm được số dòng dữ liệu bị đánh cắp (*Row Count*) và phân tích sai giao thức SQL.

![Sơ đồ lỗi Asymmetric Routing làm Imperva Inline Gateway DROP gói ACK gây rớt kết nối](./assets/bai02-ans-tls13-asymmetric-flow.svg)

- **Hướng giải quyết chuẩn Senior:**
  - **Phương án 1 (Khuyến nghị số 1 cho Core Banking):** Chuyển sang **Imperva Agent (Global Mode)** — Agent nằm ngay tại máy chủ DB nên luôn thấy đủ 100% cả 2 chiều `TX/RX`, miễn nhiễm hoàn toàn với Asymmetric Routing và không bao giờ trở thành điểm tắc nghẽn mạng.
  - **Phương án 2 (Nếu bắt buộc chạy Inline):** Yêu cầu đội Network chỉnh định tuyến về **Symmetric Routing** (ép cả 2 chiều đi qua cùng 1 nhánh), hoặc triển khai cặp **2 Gateway Inline** có đồng bộ trạng thái phiên chuyên dụng (phức tạp và tốn kém hơn nhiều).

- **Bẫy hay nhầm:** Kỹ sư mới hay chỉ test `ping` thấy thông hoặc test thử 1 chiều khi khảo sát mà quên chạy `tcpdump` kiểm tra đủ cả 2 chiều `SYN` và `SYN-ACK` trên cùng 1 cổng mạng trước khi đấu nối Inline.

</details>

### B. Đáp án Bài tập Mini Thực hành (Viết Firewall Port Matrix)

<details>
<summary><strong>Xem đáp án Bài tập Mini — 3 dòng Firewall Port Matrix chuẩn LLD cho Imperva MX</strong></summary>

- **Đáp án chốt:** Dưới đây là **3 dòng Firewall Rule chuẩn LLD** đáp ứng chính xác cả 3 yêu cầu `(a)`, `(b)`, `(c)` cho máy chủ Imperva MX (`10.20.99.10/32`):

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 8px; border:1px solid #334155; text-align:center; width:6%;">Mục</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:18%;">Source IP</th>
      <th style="padding:9px 8px; border:1px solid #334155; text-align:center; width:12%;">Source Port</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:18%;">Dest IP</th>
      <th style="padding:9px 8px; border:1px solid #334155; text-align:center; width:12%;">Dest Port</th>
      <th style="padding:9px 8px; border:1px solid #334155; text-align:center; width:10%;">Protocol</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:24%;">Mục đích &amp; Lưu ý thực chiến</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>(a)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.99.1.50/32</code><br/><em>(Admin PC)</em></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><code>ANY</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.20.99.10/32</code><br/><em>(Imperva MX)</em></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">8083</span></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>TCP</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Truy cập giao diện Web HTTPS quản trị MX (mở thêm <code>TCP 22</code> nếu cần SSH)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>(b)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.20.99.10/32</code><br/><em>(Imperva MX)</em></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><code>ANY</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.20.99.50/32</code><br/><em>(SIEM Server)</em></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">6514</span></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>TCP</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đẩy cảnh báo <strong>Syslog over TLS</strong> (mã hóa bảo mật &amp; không mất gói). <em>Lưu ý: nếu cùng VLAN <code>10.20.99.0/24</code> thì chỉ cần kiểm tra OS Firewall cục bộ!</em></td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>(c)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.20.99.10/32</code><br/><em>(Imperva MX)</em></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><code>ANY</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>10.10.50.30/32</code><br/><em>(MS SQL Server)</em></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">1433</span></td>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>TCP</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">MX kết nối trực tiếp chạy VA Scan &amp; Discovery/Classification (xác nhận lại nếu DBA đổi non-default port)</td>
    </tr>
  </tbody>
</table>

![Sơ đồ 3 luồng Firewall Port Matrix quanh Imperva MX (Web 8083, SIEM TLS 6514, VA Scan MS SQL 1433)](./assets/bai02-ans-mini-mx-portmatrix-flow.svg)

- **Giải thích bản chất kỹ thuật:**
  - **Dòng (a):** Giao diện Web quản trị của Imperva MX không chạy trên cổng 443 thông thường mà chạy mặc định trên **`TCP 8083`** (HTTPS).
  - **Dòng (b):** Đề bài nhấn mạnh **"mã hóa bảo mật"** → phải dùng **Syslog over TLS (`TCP 6514`)** thay vì Syslog UDP/TCP `514` chạy rõ (*cleartext*). Một điểm cộng cực lớn của kỹ sư tinh mắt: MX (`10.20.99.10`) và SIEM (`10.20.99.50`) nhiều khả năng nằm **cùng Subnet `/24`** (nếu Bank chia `/24`) — khi đó gói tin đi trực tiếp L2 qua Switch không qua Firewall mạng, nhưng vẫn nên ghi rõ trong Port Matrix và kiểm tra tường lửa cục bộ của SIEM.
  - **Dòng (c):** Các tính năng **VA Scan (quét lỗ hổng)** và **Discovery &amp; Classification** do chính **Imperva MX chủ động mở kết nối trực tiếp xuống cổng DBMS (`TCP 1433` của MS SQL)**, không đi qua Agent! Nếu quên dòng này, hệ thống vẫn giám sát bình thường nhưng khi chạy quét VA hoặc phân loại dữ liệu sẽ báo lỗi `Connection timed out`.

- **Bẫy hay nhầm:** Hai bẫy phổ biến nhất ở bài này là: (1) ghi nhầm cổng Web MX thành `443` thay vì **`8083`**, và (2) ghi nhầm cổng đẩy log mã hóa sang SIEM thành `UDP 514` (không mã hóa, dễ rớt gói) thay vì **`TCP 6514` (Syslog over TLS)**.

</details>
