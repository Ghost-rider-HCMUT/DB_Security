# BÀI 7 (A–Z DEEP DIVE): Cài đặt & Cấu hình Lõi Imperva DAM `v14.19` (MX, HA, Gateway Cluster & Agent)

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 2: Chuyên sâu Lõi Imperva DAM / DSF
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Thực địa Data Center Ngân hàng (`v14.19 Administration Guide`)
- **Tài liệu liên quan trong máy:** [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md) | [bai-05-kien-truc-imperva-dam-va-dsf-hub.md](file:///d:/Engify/docs/security_db/lessons/bai-05-kien-truc-imperva-dam-va-dsf-hub.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DAM</strong> <em>(Database Activity Monitoring)</em>: Hệ thống giám sát và bảo vệ hoạt động CSDL theo thời gian thực.</li>
    <li><strong>MX</strong> <em>(Management Server)</em>: Máy chủ quản trị trung tâm của Imperva (quản lý Policy, Audit, Gateway, Agent).</li>
    <li><strong>PDU</strong> <em>(Power Distribution Unit)</em>: Thanh nguồn đôi (A/B) cấp điện dự phòng trong tủ Rack Data Center.</li>
    <li><strong>IPMI</strong> <em>(Intelligent Platform Management Interface)</em>: Cổng quản trị phần cứng ngoài băng để điều khiển nguồn và xem console từ xa.</li>
    <li><strong>FTL</strong> <em>(First-Time Login)</em>: Trình hướng dẫn cấu hình khởi tạo lần đầu cho thiết bị Imperva Appliance.</li>
    <li><strong>HA / VIP</strong> <em>(High Availability / Virtual IP)</em>: Kiến trúc dự phòng sẵn sàng cao dùng chung 1 địa chỉ IP ảo.</li>
    <li><strong>ADC</strong> <em>(Application Defense Center)</em>: Trung tâm nghiên cứu Imperva phát hành chữ ký tấn công và bản cập nhật VA.</li>
    <li><strong>CLI</strong> <em>(Command-Line Interface)</em>: Giao diện dòng lệnh dùng để cấu hình, kiểm tra và cài đặt tự động.</li>
  </ul>
</div>

Đây là **bài học "cầm tay chỉ việc" cốt lõi nhất** của một Kỹ sư Triển khai Imperva. Khi thiết bị `M180` và `X4530/X6530` đã được gắn lên tủ Rack Ngân hàng, cáp nguồn PDU A/B, cáp quang 10GbE và cổng IPMI đã cắm xong — toàn bộ đội IT Ngân hàng nhìn vào bạn để biến những hộp sắt đó thành một hệ thống giám sát CSDL sống, chịu lỗi cao và an toàn tuyệt đối.

Một sai sót nhỏ ở giai đoạn cài đặt lõi có thể dẫn tới hậu quả cực nghiêm trọng:
- **Không kiểm tra Agent Compatibility Matrix** trước khi cài lên Oracle Linux / RHEL vừa nâng cấp Kernel → Agent lỗi không hook được hoặc thậm chí gây **Kernel Panic** làm sập máy chủ Core Banking!
- **Quên cấu hình CPU/Memory Threshold & Fail-Safe** trên Database Agent → tối cuối tháng DB chạy Batch Job chốt sổ CPU lên `95%`, Agent tiếp tục ăn thêm CPU làm giao dịch bị timeout hàng loạt!
- **Chiều theo yêu cầu đội System cài CrowdStrike / Zabbix Agent lên Appliance `M180` / `X6530`** → vi phạm thẳng **Điều khoản 2.3.4(i) trong Customer Support Guide 2024**, khiến Imperva **từ chối bảo hành & hỗ trợ kỹ thuật** khi sự cố xảy ra!

**Học xong Bài 7, bạn sẽ nắm chắc toàn bộ quy trình triển khai lõi `v14.19` từ A đến Z:**
1. **Chuẩn bị Tiền triển khai (Pre-requisites):** IP/DNS/NTP, Firewall check, và kỹ năng đọc **Imperva Agent Compatibility Matrix** (OS + Kernel + DBMS version).
2. **Khởi tạo & Cấu hình MX (`ftl` — First-Time Login):** Cấu hình mạng Bonding, License, NTP, DNS, thay chứng chỉ HTTPS Web UI (`8083`).
3. **Thiết lập MX High Availability (Active–Standby + VIP)** và quy trình **kiểm thử Failover** bài bản không gây Split-Brain.
4. **Cài đặt Gateway, đăng ký vào MX VIP và dựng Gateway Cluster (`N+1`).**
5. **Cài đặt, đăng ký, nâng cấp và gỡ Imperva Database Agent** trên cả **Linux** và **Windows** (kèm CLI flags thực tế, gán Primary/Secondary Gateway).
6. **Cơ chế Bảo vệ Production DB sống còn:** CPU/Memory Threshold, Auto Bypass / Fail-Safe, và giám sát sức khỏe Agent.
7. **Quản trị Vận hành Lõi:** Backup & Restore MX, cập nhật **ADC (Online qua Proxy vs Offline Air-gapped)**, quy trình nâng cấp Patch/Version đúng chuẩn hãng, và quy tắc cấm tuyệt đối 3rd-party agent trên Appliance.

<div style="clear:both;"></div>

---

## 2. Giải phẫu Quy trình Cài đặt & Kiến trúc Lõi `v14.19` (Deep Dive)

![Kiến trúc lõi MX HA Active-Standby, Gateway Cluster N+1 và Agent Fail-Safe](./assets/bai07-mx-ha-gw-cluster-agent-failsafe.svg)

### 2.1. Giai đoạn 0: Chuẩn bị Tiền triển khai (Pre-requisites Checklist)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>OOB</strong> <em>(Out-of-Band)</em>: Mạng quản trị tách biệt (như cổng IPMI) để cứu hộ thiết bị kể cả khi mạng chính gián đoạn.</li>
    <li><strong>NTP</strong> <em>(Network Time Protocol)</em>: Giao thức đồng bộ thời gian (<code>UDP 123</code>), bắt buộc để khớp log và xác thực TLS/HA.</li>
    <li><strong>DNS</strong> <em>(Domain Name System)</em>: Hệ thống phân giải tên miền sang địa chỉ IP (<code>UDP/TCP 53</code>).</li>
    <li><strong>TLS</strong> <em>(Transport Layer Security)</em>: Giao thức mã hóa đường truyền an toàn giữa các thành phần Imperva.</li>
    <li><strong>OS / Kernel</strong> <em>(Operating System)</em>: Hệ điều hành (RHEL, AIX, Windows) và nhân OS (<code>uname -r</code>) nơi Agent gắn móc giám sát.</li>
    <li><strong>eBPF / KTP</strong> <em>(Extended BPF / Kernel Tracking Package)</em>: Thành phần nhân Linux giúp Agent bắt lưu lượng SQL cục bộ và mã hóa.</li>
    <li><strong>DBMS</strong> <em>(Database Management System)</em>: Hệ quản trị cơ sở dữ liệu (Oracle, MS SQL Server, PostgreSQL...).</li>
    <li><strong>GW</strong> <em>(Gateway)</em>: Thiết bị thu thập, giải mã và kiểm tra gói tin SQL từ Agent/SPAN.</li>
    <li><strong>CR / UAT</strong> <em>(Change Request / User Acceptance Testing)</em>: Phiếu yêu cầu thay đổi đã duyệt và môi trường kiểm thử nghiệm thu trước Production.</li>
  </ul>
</div>

Tuyệt đối **không bao giờ** lao vào gõ lệnh cài đặt khi chưa kiểm xong 5 gạch đầu dòng sống còn này:
1. **Hạ tầng Mạng & Dịch vụ nền:**
   - Có đủ bảng quy hoạch IP: `MX-Primary IP`, `MX-Secondary IP`, **`MX-VIP`** *(bắt buộc chung Subnet / VLAN với 2 node MX)*, IP từng `Gateway`, IP cổng `IPMI OOB` riêng biệt.
   - Đã test thông **100% Firewall Port Matrix** bằng `nc -zv` (xem Bài 2).
   - Có sẵn **NTP Server nội bộ** (`UDP 123`) — lệch giờ quá vài chục giây sẽ làm hỏng xác thực TLS, hỏng đồng bộ MX HA và sai lệch thứ tự log điều tra!
   - Có sẵn **DNS nội bộ** (`UDP/TCP 53`) và file **License Imperva** (tải từ Customer Portal gắn với `Challenge Key` / Serial thiết bị).
2. **Kiểm tra Imperva Agent Compatibility Matrix (QUAN TRỌNG NHẤT!):**
   - Trước khi cài Agent lên **bất kỳ máy chủ DB nào**, kỹ sư phải mở tài liệu chính thức **SecureSphere Agent Compatibility Matrix (`v14.19`)** và đối chiếu **ĐỦ 4 YẾU TỐ** (thiếu 1 yếu tố là KHÔNG được cài!):
     1. **Hệ điều hành & Kiến trúc:** vd `RHEL 8.8 x86_64`, `AIX 7.2`, `Windows Server 2019`.
     2. **Phiên bản Kernel chính xác (`uname -r`):** Trên Linux, Imperva Agent có thể dùng thành phần nhân OS (*Kernel Module / eBPF / KTP*). Nếu máy chủ DB vừa chạy `yum update` lên 1 bản Kernel quá mới chưa nằm trong danh sách hỗ trợ của Agent version đó → Agent sẽ không khởi động hoặc chỉ chạy chế độ giới hạn!
     3. **Loại & Phiên bản DBMS + Patchset:** vd `Oracle 19c (19.20)`, `MS SQL Server 2019 CU22`, `PostgreSQL 15.x`.
     4. **Phiên bản Agent tương thích với MX/GW `v14.19`:** Theo nguyên tắc tương thích của Imperva, **phiên bản MX/Gateway phải luôn cao hơn hoặc bằng phiên bản Agent** (`MX/GW Version >= Agent Version`).
3. **Chuẩn bị Tài khoản Cài đặt & Phương án Rollback:**
   - Quyền `root` (Linux) hoặc `Local Administrator` (Windows) để cài đặt dịch vụ Agent.
   - Quyền **Change Request (CR)** đã được ký duyệt và **cửa sổ bảo trì (Maintenance Window)** đối với DB Production — luôn cài thử trên môi trường **UAT / Staging** trước ít nhất 48 giờ!

<div style="clear:both;"></div>

---

### 2.2. Giai đoạn 1: Khởi tạo & Cấu hình `MX` (`ftl` — First-Time Login)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>ISO / OVA</strong> <em>(Optical Disc Image / Open Virtualization Appliance)</em>: Định dạng ảnh cài đặt thiết bị hoặc máy ảo Imperva.</li>
    <li><strong>SOM</strong> <em>(System of Management)</em>: Tầng quản trị cấp cao điều phối tập trung nhiều máy chủ MX.</li>
    <li><strong>NIC / LACP</strong> <em>(Network Interface Card / Link Aggregation Control Protocol)</em>: Card mạng và chuẩn gộp cổng Bonding tăng băng thông, dự phòng.</li>
    <li><strong>GUI</strong> <em>(Graphical User Interface)</em>: Giao diện web quản trị của MX qua cổng <code>HTTPS 8083</code>.</li>
    <li><strong>VA / URM</strong> <em>(Vulnerability Assessment / User Rights Management)</em>: Module quét lỗ hổng CSDL và quản lý quyền người dùng DB.</li>
    <li><strong>HTTPS</strong> <em>(Hypertext Transfer Protocol Secure)</em>: Giao thức web mã hóa TLS cho giao diện quản trị MX.</li>
    <li><strong>CSR / CA</strong> <em>(Certificate Signing Request / Certificate Authority)</em>: Yêu cầu cấp chứng chỉ số và cơ quan cấp phát chứng chỉ nội bộ Bank.</li>
    <li><strong>SOC</strong> <em>(Security Operations Center)</em>: Trung tâm giám sát an ninh mạng vận hành 24/7.</li>
  </ul>
</div>

Khi cắm điện bật thiết bị `M180` (hoặc boot máy ảo Imperva ISO/OVA) lần đầu tiên, kỹ sư kết nối qua cổng **Serial Console RJ45** hoặc **IPMI Virtual Console**:

1. **Đăng nhập lần đầu:** Đăng nhập bằng tài khoản mặc định của hệ thống (`root` / mật khẩu mặc định theo tài liệu bản `v14.19`), hệ thống tự động gọi trình hướng dẫn **`ftl` (First-Time Login)** *(hoặc tự chạy lệnh `ftl` nếu cần cấu hình lại)*.
2. **Các tham số bắt buộc khai báo trong `ftl` cho MX:**
   - **Đặt mật khẩu mới** cho tài khoản OS `root`, tài khoản quản trị hệ thống (`admin`) và mật khẩu kho khóa nội bộ (tuân thủ độ phức tạp mật khẩu Bank).
   - **Chọn vai trò máy chủ (Server Role):** Chọn **`Management Server (MX)`** (hoặc `SOM` nếu dựng tầng tổng quản trị).
   - **Cấu hình Mạng Quản trị (`eth0` / `bond0`):** Khai báo IP tĩnh (vd `10.20.99.11/24`), Default Gateway (`10.20.99.1`), Hostname (`imp-mx-01.bank.local`), DNS Server và Search Domain. *(Khuyến nghị cấu hình **NIC Bonding Active–Backup hoặc LACP** trên 2 cổng `2 × GbE Copper` cắm vào 2 Switch khác nhau!).*
   - **Cấu hình Thời gian & NTP:** Chọn đúng Timezone (vd `Asia/Ho_Chi_Minh` hoặc `UTC` theo chuẩn SOC Ngân hàng) và khai báo **NTP Server nội bộ** (`UDP 123`).
3. **Đăng nhập Web GUI & Nạp License:**
   - Mở trình duyệt từ Jump Host truy cập `https://10.20.99.11:8083`.
   - Nạp **License Key** chính hãng (mở khóa đúng các module: DAM, DB Firewall, VA, URM, số lượng Gateway/Agent).
   - **Thay chứng chỉ số (HTTPS Certificate):** Tạo CSR từ MX, gửi sang Internal CA của Ngân hàng ký rồi nạp lại lên MX để trình duyệt Admin không còn cảnh báo đỏ *Self-signed certificate* và đạt chuẩn kiểm toán an ninh mạng.

<div style="clear:both;"></div>

---

### 2.3. Giai đoạn 2: Thiết lập MX High Availability (Active–Standby + VIP)

Trong môi trường Ngân hàng, **1 con MX đơn lẻ là Single Point of Failure** (mất MX là mất báo cáo tuân thủ, mất quản trị Policy, mất luồng đẩy Alert ra SIEM).

#### Cơ chế hoạt động của MX HA (`v14.19`)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SPOF</strong> <em>(Single Point of Failure)</em>: Điểm lỗi đơn — nếu thành phần này hỏng sẽ làm gián đoạn cả hệ thống.</li>
    <li><strong>SIEM</strong> <em>(Security Information and Event Management)</em>: Hệ thống thu thập và tương quan log an ninh tập trung của đội SOC.</li>
    <li><strong>VIP</strong> <em>(Virtual IP)</em>: Địa chỉ IP ảo tự động dịch chuyển giữa MX Primary và Secondary khi Failover.</li>
    <li><strong>RBAC</strong> <em>(Role-Based Access Control)</em>: Cơ chế phân quyền truy cập quản trị theo vai trò trên MX.</li>
    <li><strong>ARP / MAC</strong> <em>(Address Resolution Protocol / Media Access Control)</em>: Giao thức ánh xạ IP sang địa chỉ phần cứng; <em>Gratuitous ARP</em> báo Switch cập nhật nhanh khi đổi Active.</li>
  </ul>
</div>

- Gồm **MX Primary (`10.20.99.11`)** và **MX Secondary (`10.20.99.12`)** cài cùng chính xác 1 phiên bản + 1 mức Patch `v14.19.x` và đặt **cùng 1 Subnet/VLAN**.
- Hai máy chia sẻ chung 1 **Virtual IP — VIP (`10.20.99.10`)**. Mọi **Gateway** và **Admin** đều phải đăng ký/trỏ về **VIP `10.20.99.10`** (tuyệt đối không trỏ vào IP vật lý `.11`!).
- **Đồng bộ Dữ liệu (Continuous Replication):** Mọi thay đổi cấu hình Policy, Audit metadata, User RBAC trên Primary được đồng bộ liên tục sang Secondary.
- **Nhịp tim (Heartbeat):** Hai node liên tục kiểm tra sống còn của nhau. Nếu Primary mất điện hoặc treo dịch vụ → Secondary phát hiện mất Heartbeat sau ngưỡng timeout → tự động chiếm **VIP `10.20.99.10`** (gửi gói **Gratuitous ARP** báo Switch cập nhật bảng MAC) và chuyển trạng thái lên **Active**.
- **Phòng tránh Split-Brain:** Nếu dây mạng giữa Primary và Secondary bị đứt nhưng cả 2 đều còn điện → cả 2 đều tưởng con kia chết và cùng nhận VIP `.10` gây xung đột IP và hỏng dữ liệu đồng bộ! → *Cách phòng chống:* Luôn đặt 2 node MX trên hạ tầng mạng ổn định có NIC Bonding đôi, cấu hình **Ping Target / Gateway Quorum** (kiểm tra ping Default Gateway) để phân định rõ node nào thực sự bị cô lập mạng.

<div style="clear:both;"></div>

#### Quy trình Kiểm thử Failover Bắt buộc (UAT HA Test)
Không bao giờ chỉ cấu hình HA xong rồi để đó — kỹ sư bắt buộc phải test và chụp bằng chứng nghiệm thu 2 kịch bản:
1. **Graceful Switchover (Chuyển đổi chủ động):** Dùng lệnh CLI (`impctl server ha switchover` hoặc từ MX GUI) chuyển quyền Active từ `MX-01` sang `MX-02` → đo thời gian chuyển đổi, xác nhận Web UI truy cập bình thường qua VIP `.10`, toàn bộ Gateway tự kết nối lại (`Connected`) và không mất cấu hình mới tạo.
2. **Hard Failover (Giả lập sập đột ngột):** Rút dây nguồn hoặc ngắt mạng `MX-01` đang Active → xác nhận `MX-02` tự động chiếm VIP `.10` lên làm Active, sau đó cắm lại `MX-01` kiểm tra nó quay về đúng vai trò `Standby` và đồng bộ lại dữ liệu sạch sẽ (không bị Split-Brain).

---

### 2.4. Giai đoạn 3: Cài đặt Gateway & Dựng Gateway Cluster (`N+1`)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>N+1</strong> <em>(N Plus One Redundancy)</em>: Kiến trúc dự phòng luôn có ít nhất 1 Gateway dư sẵn sàng gánh tải khi 1 node gặp sự cố.</li>
    <li><strong>SPAN</strong> <em>(Switched Port Analyzer)</em>: Tính năng nhân bản lưu lượng mạng từ cổng Switch gửi sang Gateway phân tích thụ động.</li>
    <li><strong>NIC</strong> <em>(Network Interface Card)</em>: Card mạng chuyên dụng (vd <em>Bypass NIC</em> tự nối thông mạch khi mất điện chế độ Inline).</li>
    <li><strong>TCP</strong> <em>(Transmission Control Protocol)</em>: Giao thức truyền tải tin cậy (vd cổng <code>TCP 8083</code> để Gateway đăng ký vào MX).</li>
    <li><strong>GW</strong> <em>(Gateway)</em>: Thiết bị xử lý, phân tích gói tin SQL và thực thi chính sách giám sát/chặn.</li>
  </ul>
</div>

1. **Khởi tạo Gateway bằng `ftl`:**
   - Cắm console/IPMI vào `X2530/X4530/X6530`, chạy `ftl`.
   - Chọn vai trò **Gateway**, khai báo IP Management (vd `10.20.99.21/24` cho `GW-1`, `10.20.99.22/24` cho `GW-2`), NTP, DNS.
   - Chọn **Deployment Mode** phù hợp:
     - **Non-Inline / Agent Collector (Sniffing/Remote Agent):** Phổ biến nhất khi dùng Agent Global Mode (hoặc SPAN).
     - **Transparent Inline Bridge:** Khi cắm nối tiếp qua Bypass NIC (cấu hình cặp cổng `Bridge Pair` + bật `Hardware Fail-Open`).
   - Nhập **IP của MX (`VIP 10.20.99.10`)** và **Registration Password** (mật khẩu đăng ký thiết lập trên MX) → Gateway tự kết nối TCP `8083` đăng ký thành công vào MX.
2. **Dựng Gateway Cluster (`N+1`) trên MX GUI:**
   - Vào **Setup → Gateways** trên MX Web UI, xác nhận toàn bộ các Gateway (`GW-1`, `GW-2`, `GW-3`) đều hiển thị trạng thái xanh (**Running**).
   - Tạo **Gateway Group** (ví dụ: `GW-Group-CoreBanking`) gom các Gateway cùng Zone vào chung 1 nhóm phân tải & dự phòng.
   - Bật tùy chọn **Agent Failover / Load Balancing**: khi gán DB Agent vào Gateway Group, mỗi Agent sẽ được chỉ định rõ **Primary Gateway** và danh sách **Secondary Gateways**. Nếu `GW-1` bảo trì hoặc chết phần cứng, các Agent tự động đẩy luồng sang `GW-2` chỉ trong vài giây!

<div style="clear:both;"></div>

---

### 2.5. Giai đoạn 4: Cài đặt, Đăng ký, Nâng cấp & Gỡ Imperva Database Agent

#### A. Kiến trúc Gán Primary & Secondary Gateway cho Agent
Để tận dụng tối đa năng lực Cụm Gateway `N+1` (ví dụ 2 con `GW-1`, `GW-2`), **đừng trỏ toàn bộ 100% Agent vào `GW-1` làm Primary** (gây lệch tải 1 con `80%`, 1 con `0%`)! Hãy phân bổ xen kẽ (*Active–Active Load Sharing*):
- **Nhóm DB chẵn (50% tải):** `Primary = GW-1`, `Secondary = GW-2`.
- **Nhóm DB lẻ (50% tải):** `Primary = GW-2`, `Secondary = GW-1`.

#### B. Quy trình Vòng đời Agent (Linux & Windows)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>OS</strong> <em>(Operating System)</em>: Hệ điều hành máy chủ DB (Linux/Windows/AIX) phải khớp bộ cài Agent.</li>
    <li><strong>CLI</strong> <em>(Command-Line Interface)</em>: Giao diện dòng lệnh hỗ trợ cài đặt im lặng (<em>Silent/Unattended Install</em>) hàng loạt.</li>
    <li><strong>MSI</strong> <em>(Microsoft Installer)</em>: Định dạng gói cài đặt chuẩn trên Windows (triển khai/gỡ qua công cụ <code>msiexec</code>).</li>
    <li><strong>DB</strong> <em>(Database)</em>: Cơ sở dữ liệu đích được Agent gắn vào để thu thập lưu lượng SQL.</li>
  </ul>
</div>

1. **Cài đặt mới (Install):** Giải nén bộ cài Agent khớp đúng OS/Kiến trúc từ Imperva Portal, chạy bộ cài dạng CLI im lặng (*Unattended/Silent Install*) với các cờ quan trọng: tên Agent (`--agent-name`), IP Primary Gateway (`--gateway-ip`), cổng giao tiếp (`443/9443`), mật khẩu đăng ký (`--reg-password`), và thư mục cài đặt (`/opt/imperva/ragent` trên Linux hoặc `C:\Program Files\Imperva\RemoteAgent` trên Windows).
2. **Xác nhận trên MX & Khai báo Instance:** Sau khi Agent báo `Connected` trong **Setup → Agents**, kỹ sư cấu hình chế độ **Global Mode** (hoặc Local Mode), xác nhận Agent tự nhận diện đúng tiến trình DB (`Oracle Listener`, `sqlservr.exe`, `postgres`) và ánh xạ vào đúng **Server Group / Database Service** trên cây tài sản MX.
3. **Nâng cấp Agent (Upgrade):** Có thể nâng cấp tập trung từ MX (**Remote Agent Upgrade**) hoặc nâng cấp trực tiếp qua CLI trên từng DB Server trong cửa sổ bảo trì — **luôn nâng cấp MX → Gateway trước, rồi mới nâng cấp Agent sau!**
4. **Gỡ bỏ sạch sẽ (Uninstall):** Chạy script gỡ chuẩn của Imperva (`uninstall` trên Linux / `msiexec` hoặc Control Panel trên Windows), kiểm tra không còn tiến trình Agent đang chạy (`ps -ef | grep imp`) và xóa bản ghi cũ trên MX nếu máy chủ DB đã thanh lý.

<div style="clear:both;"></div>

---

### 2.6. Cơ chế Bảo vệ Production DB Sống còn (Agent Safety & Fail-Safe)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DBA</strong> <em>(Database Administrator)</em>: Quản trị viên CSDL chịu trách nhiệm vận hành và hiệu năng hệ thống DB.</li>
    <li><strong>CPU</strong> <em>(Central Processing Unit)</em>: Bộ xử lý trung tâm — được bảo vệ bằng ngưỡng <em>CPU Threshold</em> (tự Bypass khi quá tải).</li>
    <li><strong>RAM</strong> <em>(Random Access Memory)</em>: Bộ nhớ truy cập ngẫu nhiên — được khóa trần giới hạn riêng cho tiến trình Agent.</li>
    <li><strong>SQL</strong> <em>(Structured Query Language)</em>: Ngôn ngữ truy vấn cơ sở dữ liệu được Agent thu thập gửi về Gateway.</li>
    <li><strong>SIEM / SOC</strong> <em>(Security Information &amp; Event Management / Security Operations Center)</em>: Nơi nhận cảnh báo tức thời khi Agent rơi vào Bypass hoặc Disconnected.</li>
  </ul>
</div>

Đây là phần giúp bạn **giành 100% lòng tin của đội DBA Ngân hàng**. Khi DBA phản đối: *"Cài Agent lên lỡ nó bị lỗi treo CPU làm sập Core Banking thì ai chịu trách nhiệm?"*, bạn sẽ trình bày chính xác **4 lớp khóa an toàn** của Imperva Database Agent:

1. **CPU Utilization Threshold (Ngưỡng bảo vệ CPU máy chủ DB):**
   - Trên MX (**Setup → Agents → Advanced Configuration**), bạn thiết lập ngưỡng bảo vệ CPU tổng của máy chủ DB (ví dụ: **`Threshold = 80%`** trong vòng `30 giây`, và ngưỡng hồi phục **`Recovery = 60%`**).
   - **Điều gì xảy ra khi DB chạy Batch Job cuối ngày làm CPU vọt lên `85%`?** Agent lập tức tự động kích hoạt chế độ **Auto Bypass (Fail-Safe)**: ngắt hoàn toàn việc thu thập/đóng gói SQL để trả lại **100% tài nguyên CPU** cho Database Production hoạt động trơn tru!
   - Khi Batch Job chạy xong và CPU hạ xuống dưới `60%` ổn định → Agent tự động **Auto-Recovery** bật lại giám sát.
2. **Agent Process Memory & CPU Cap (Giới hạn riêng của tiến trình Agent):**
   - Khóa cứng trần RAM tối đa (ví dụ `512 MB – 1 GB`) và trần CPU riêng mà tiến trình Agent được phép sử dụng (ví dụ tối đa `15%–20%`), đảm bảo dù có lỗi memory leak hiếm gặp cũng **không bao giờ ăn cạn RAM** của máy chủ DB.
3. **Network Buffer & Drop-on-Full (Bảo vệ khi mất kết nối Gateway):**
   - Nếu cả Primary lẫn Secondary Gateway đều mất kết nối mạng, Agent chỉ dùng một vùng đệm RAM nhỏ có giới hạn cố định; khi đầy đệm, Agent **tự vứt bỏ sự kiện giám sát (Fail-Open)** chứ **tuyệt đối không block tiến trình DB chờ gửi mạng**!
4. **Alerting & Health Monitoring (Chống "Điểm mù Kiểm toán"):**
   - Bắt buộc cấu hình **System Event Alert** trên MX đẩy thẳng sang SIEM/Email mỗi khi có bất kỳ Agent nào rơi vào trạng thái: `Disconnected`, `Entered Bypass Mode`, `Stopped`, hoặc `Kernel Hook Error` — để đội SOC/Security nắm ngay thời điểm phát sinh điểm mù và phối hợp xử lý (hoặc phát hiện hành vi cố tình tắt Agent!).

<div style="clear:both;"></div>

---

### 2.7. Quản trị Vận hành Lõi: Backup/Restore MX, Cập nhật ADC & Quy tắc Bảo hành

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Tác vụ vận hành lõi</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:44%;">Quy trình thực hiện chuẩn v14.19</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:32%;">Lưu ý sống còn tại Ngân hàng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>1. Backup &amp; Restore MX</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Cấu hình lịch <strong>Automated Daily/Weekly Configuration Backup</strong> trong MX GUI (đẩy ra <strong>NAS/NFS/SFTP/SCP</strong> ngoài máy chủ MX). Trước mỗi lần nâng cấp Patch, chạy thêm backup thủ công (<code>impctl</code> / GUI) lưu cả cấu hình + dữ liệu cần thiết.</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Không bao giờ chỉ lưu file Backup nằm trên chính ổ cứng <code>M180</code>! Định kỳ kiểm thử quy trình Restore trên lab/DR.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>2. Cập nhật ADC (Online vs Offline)</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">• <strong>Online qua Proxy:</strong> Khai báo HTTP/HTTPS Proxy trên MX, mở <code>TCP 443</code> tới Imperva ADC Update Server, lập lịch tải tự động hằng ngày/tuần.<br>• <strong>Offline (Air-gapped):</strong> Dùng máy có Internet tải gói <code>ADC Content Update</code> từ Customer Portal → kiểm tra mã băm SHA256 → copy qua Jump Host upload vào MX GUI.</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Đăng ký nhận thông báo đẩy <strong>ADC content updates</strong> trong mục <em>My Subscriptions</em> trên Portal (Support Guide Phụ lục C).</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>3. Nâng cấp Patch &amp; Version</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Đọc kỹ <em>Release Notes</em> → Backup MX → Nâng cấp đúng thứ tự bắt buộc: <strong>1. SOM → 2. MX (Standby trước hoặc theo quy trình HA) → 3. Gateway (từng node một trong Cluster N+1 để không gián đoạn) → 4. Database Agents</strong>.</td>
      <td style="padding:9px 10px; border:1px solid #334155;">Tuyệt đối giữ nguyên tắc <strong><code>MX/GW Version &gt;= Agent Version</code></strong>; luôn test trên môi trường Staging trước khi lên Production.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>4. Cấm cài 3rd-Party Agent trên Appliance!</strong></td>
      <td style="padding:9px 10px; border:1px solid #334155;">Appliance <code>M180</code> và <code>X2530/X4530/X6530</code> là thiết bị đã gia cố (hardened). <strong>NGHIÊM CẤM</strong> cài thêm EDR/AV (CrowdStrike, SentinelOne), Zabbix Agent, Splunk Universal Forwarder hay bất kỳ agent bên thứ ba nào lên OS của Appliance!</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:2px 6px; border-radius:4px; font-weight:700;">Điều khoản 2.3.4(i) Support Guide 2024:</span> Cài 3rd-party agent là <strong>mất quyền bảo hành &amp; hỗ trợ từ Imperva!</strong> Giám sát thiết bị chỉ dùng <strong>SNMP (UDP 161/162)</strong> &amp; Syslog chuẩn.</td>
    </tr>
  </tbody>
</table>

---

### 2.8. Bản chất Kỹ thuật Cốt lõi: Kernel ABI, HA Heartbeat/Fencing & Cơ chế Watchdog Fail-Safe (First Principles)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>ABI</strong> <em>(Application Binary Interface)</em>: Giao diện nhị phân tầng nhân (bố cục bộ nhớ <code>struct</code>, địa chỉ hàm) — nhạy cảm với từng bản vá Kernel.</li>
    <li><strong>API</strong> <em>(Application Programming Interface)</em>: Giao diện lập trình tầng User-Space luôn được OS giữ ổn định lâu dài.</li>
    <li><strong>GARP</strong> <em>(Gratuitous ARP)</em>: Gói tin ARP quảng bá chủ động không cần hỏi, báo Switch &amp; Router cập nhật ngay MAC mới của VIP.</li>
    <li><strong>CAM Table</strong> <em>(Content Addressable Memory Table)</em>: Bảng ánh xạ địa chỉ MAC → Cổng vật lý bên trong Switch tầng 2.</li>
    <li><strong>WAL</strong> <em>(Write-Ahead Logging)</em>: Nhật ký giao dịch được đồng bộ liên tục từ MX Primary sang Standby.</li>
    <li><strong>Hysteresis</strong>: Khoảng đệm chênh lệch giữa ngưỡng kích hoạt (<code>80%</code>) và ngưỡng hồi phục (<code>60%</code>) để chống bật/tắt liên tục.</li>
  </ul>
</div>

Tại sao chỉ một lần chạy `yum update` nâng bản vá nhỏ trên Linux lại khiến Imperva Agent từ chối chạy? Tại sao khi MX Primary mất điện, toàn bộ Gateway chỉ mất vài giây đã tự chuyển sang MX Secondary dù IP không đổi? Và tại sao cơ chế Watchdog lại phải đặt **2 ngưỡng khác nhau (`80%` và `60%`)**? Hãy mổ xẻ tận gốc 3 cơ chế lõi này!

#### A. Bản chất Kernel Compatibility Matrix: Kernel ABI & Kernel Symbols

Nhiều kỹ sư Linux thắc mắc: *"Tôi chỉ nâng RHEL 9 từ bản vá nhỏ `5.14.0-362` lên `5.14.0-427` (cùng nhánh 5.14!), ứng dụng Java hay Oracle vẫn chạy bình thường, sao riêng Imperva Agent lại báo không hỗ trợ?"*

Câu trả lời nằm ở sự khác biệt sống còn giữa **User-Space API** và **Kernel-Space ABI**:
- **Ví von dễ hiểu:** **API** (nơi ứng dụng Java/Oracle gọi xuống OS) giống như **ổ cắm điện trên tường** — hãng sản xuất giữ nguyên hình dạng ổn định hàng chục năm. Còn **Kernel ABI** (nơi thành phần nhân **KTP / Kernel Module** của Imperva Agent móc thẳng vào để đọc Local IPC/Socket) giống như **sơ đồ vị trí từng chân mạch hàn chính xác đến từng mi-li-mét bên trong bo mạch chủ**!
- **Bên dưới nắp máy (Under-the-Hood):**
  - Để bắt lưu lượng ở tốc độ hàng chục nghìn câu SQL/giây, thành phần nhân của Imperva Agent tương tác trực tiếp với các hàm nội bộ nhân (**Kernel Symbols**, có thể xem trong `/proc/kallsyms`) và đọc trực tiếp các trường dữ liệu trong cấu trúc nhân (như `struct task_struct`, `struct sock`, `struct file`) theo **độ lệch byte cố định (memory offset)** tại thời điểm biên dịch.
  - Khi Red Hat / Oracle phát hành bản vá bảo mật minor (`5.14.0-362` → `5.14.0-427`), họ có thể chèn thêm 1 biến cờ kiểm tra vào giữa cấu trúc dữ liệu nội bộ nhân hoặc sửa tham số hàm nội bộ → làm **dịch chuyển độ lệch byte (offset shift)** và **thay đổi mã kiểm tra CRC của Kernel Symbol**!
- **Điều gì xảy ra khi lệch ABI?**
  - **Cơ chế an toàn của Imperva:** Khi Agent khởi động, nó kiểm tra chuỗi `uname -r` và mã đối chiếu của Kernel Symbols với bảng kiểm định trong gói **KTP**. Nếu không khớp → Agent **chủ động từ chối nạp móc nhân** (báo lỗi `Kernel not supported`) để bảo vệ tuyệt đối sự ổn định của máy chủ DB!
  - **Thảm họa nếu cố ép nạp sai phiên bản:** Mã chạy ở chế độ đặc quyền cao nhất **Ring 0 (Kernel Space)** không có lưới an toàn bảo vệ bộ nhớ như User Space; chỉ cần đọc/ghi lệch 4 byte vào sai địa chỉ vùng nhớ nhân (*Invalid Pointer Dereference / Memory Corruption*) → Nhân Linux lập tức kích hoạt **Kernel Panic** làm treo chết cứng toàn bộ máy chủ Core Banking!
- 👉 **Quy tắc phối hợp sống còn tại Bank:** Đưa kiểm tra **Imperva Agent Compatibility Matrix** thành **1 bước bắt buộc (Mandatory Gate)** trong quy trình OS Patching của đội System Linux — luôn tải & nạp gói **Agent Patch / KTP mới** *trước* đêm bảo trì nâng cấp Kernel!

<div style="clear:both;"></div>

#### B. Bản chất Cơ chế MX HA Active–Standby: Heartbeat, Replication, GARP & Hiểm họa Split-Brain

Để hiểu rõ điều gì diễn ra trong khoảnh khắc chuyển đổi dự phòng (*Failover*) giữa `MX-01` (`10.20.99.11`, MAC `AA:AA:..:11`) và `MX-02` (`10.20.99.12`, MAC `BB:BB:..:12`) dùng chung **`VIP 10.20.99.10`**, hãy theo dõi chính xác **4 cơ chế chạy ngầm**:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:22%;">Cơ chế lõi HA</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:46%;">Hoạt động chi tiết từng bước ở tầng Mạng &amp; Hệ thống</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:32%;">Ý nghĩa sống còn khi vận hành</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>1. Database Replication</strong><br>(Đồng bộ dữ liệu)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Mọi thay đổi trên <code>MX-01</code> Active (tạo Policy, sửa Sites Tree, thêm User RBAC, cập nhật Audit metadata) được ghi vào nhật ký giao dịch nội bộ (WAL/Transaction Stream) và <strong>đẩy liên tục sang <code>MX-02</code> Standby</strong> (đồng bộ nóng).</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Đảm bảo khi <code>MX-01</code> sập bất ngờ, <code>MX-02</code> có sẵn cấu hình mới nhất, không bị mất Policy vừa tạo.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>2. Heartbeat</strong><br>(Nhịp tim sống còn)</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Hai node trao đổi gói tin nhịp tim định kỳ (mỗi vài giây) để kiểm tra cả mạng lẫn dịch vụ lõi MX. Nếu quá ngưỡng <em>Dead Timeout</em> không nhận được phản hồi từ <code>MX-01</code>, <code>MX-02</code> kích hoạt quy trình chuyển quyền.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Phát hiện tự động cả lỗi <strong>mất điện phần cứng</strong> lẫn lỗi <strong>treo tiến trình dịch vụ</strong> trên Primary.</td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>3. Gratuitous ARP (GARP)</strong><br>(Chuyển hướng VIP)</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>MX-02</code> gán IP ảo <code>10.20.99.10</code> vào card mạng rồi lập tức phát gói <strong>GARP Broadcast (<code>FF:FF:FF:FF:FF:FF</code>)</strong> hô to khắp VLAN: <em>"IP <code>10.20.99.10</code> bây giờ nằm ở MAC <code>BB:BB:..:12</code>!"</em>. Switch lập tức sửa <strong>CAM Table</strong> sang cổng <code>MX-02</code>; mọi Gateway/Router sửa ngay <strong>ARP Cache</strong>.</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Cắt thời gian gián đoạn chuyển VIP xuống chỉ còn <strong>vài giây</strong> (nếu không có GARP phải chờ ARP Cache cũ hết hạn hàng phút!). Đây cũng là lý do 2 node MX <strong>bắt buộc cùng 1 Subnet/VLAN L2</strong>!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>4. Hiểm họa Split-Brain &amp; Fencing</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Nếu đường mạng giữa <code>MX-01</code> và <code>MX-02</code> bị đứt nhưng cả 2 còn điện → cả 2 đều tưởng con kia chết và <strong>cùng lên Active + cùng phát GARP giành VIP <code>.10</code></strong>! Dữ liệu từ các Gateway bị ghi tách đôi vào 2 CSDL riêng biệt (<em>Diverged State</em>), <strong>không thể tự gộp lại được</strong>!</td>
      <td style="padding:9px 12px; border:1px solid #334155;">Phòng chống bằng <strong>NIC Bonding 2 Switch</strong> + <strong>Ping Target / Quorum Fencing</strong>: node nào tự thấy mất đường ping tới Default Gateway sẽ <strong>tự hạ quyền (Self-Fence)</strong> nhường VIP cho node còn nối thông mạng chính.</td>
    </tr>
  </tbody>
</table>

#### C. Bản chất Cơ chế Watchdog Auto-Bypass & Nguyên lý Chống Nhấp nháy (*Hysteresis*)

Bên trong tiến trình Imperva DB Agent luôn có một luồng giám sát độc lập cực nhẹ gọi là **Watchdog** vận hành theo một **Máy trạng thái hữu hạn (Finite State Machine)** gồm 4 bước tuần hoàn để bảo vệ tuyệt đối hiệu năng của Core Banking:

1. **Vòng lặp Đo đạc (*Polling Loop*):** Cứ sau mỗi chu kỳ ngắn (ví dụ `5 giây`), Watchdog đọc trực tiếp chỉ số tải thật của máy chủ từ nhân OS (`/proc/stat` cho `%CPU` tổng, `/proc/meminfo` cho `%RAM` trên Linux; Performance Counters trên Windows) và mức tiêu thụ riêng của chính tiến trình Agent.
2. **Bộ lọc Chống nhiễu Ngắn hạn (*Consecutive Breach Counter — $N$ chu kỳ*):** Nếu máy chủ DB chỉ có một gai CPU nhảy lên `85%` trong đúng `2 giây` rồi tụt ngay về `40%`, Watchdog **chưa vội tắt giám sát**. Chỉ khi tải vượt ngưỡng nguy hiểm (ví dụ **`CPU > 80%`**) **liên tục trong $N$ chu kỳ** (vd `6 chu kỳ × 5s = 30 giây` không hạ) → Watchdog xác nhận hệ thống đang chịu tải cao thật sự!
3. **Kích hoạt Auto-Bypass (Fail-Safe):** Watchdog lập tức ra lệnh cho lõi thu thập **ngắt móc đọc luồng SQL (Detach / Bypass Capture)**, giải phóng bộ đệm và dừng đóng gói/nén → **mức tiêu thụ CPU của Agent rơi thẳng về `~0%`** để nhường 100% sức mạnh tính toán cho DB Production hoàn tất giao dịch/batch! Đồng thời, Agent vẫn giữ 1 nhịp tim siêu nhỏ báo lên MX trạng thái **`BYPASS`** để đội SOC biết chính xác thời điểm bắt đầu có điểm mù.
4. **Hồi phục Có Độ trễ (*Hysteresis Recovery* — Tại sao ngưỡng vào là `80%` nhưng ngưỡng ra phải là `60%`?):**
   - **Thử tưởng tượng nếu KHÔNG có Hysteresis** (đặt chung 1 ngưỡng: trên `80%` thì tắt, dưới `80%` thì bật):
     - Lúc `t = 0s`: DB đang chạy `78%` + Agent ăn `4%` = **`82%`** (`> 80%`) → Watchdog lập tức tắt Agent (Bypass)!
     - Lúc `t = 5s`: Vì bớt đi `4%` của Agent, tổng CPU máy chủ lập tức tụt xuống **`78%`** (`< 80%`) → Watchdog tưởng DB đã rảnh nên bật Agent lại!
     - Lúc `t = 10s`: Agent vừa bật lên ăn thêm `4%` → CPU lại vọt lên **`82%`** → Watchdog lại tắt!
     - 👉 Hiện tượng bật/tắt liên hồi này gọi là **Flapping (Dao động nhấp nháy)** — làm nổ hàng nghìn cảnh báo rác trên SIEM và gây rung lắc hiệu năng DB!
   - **Cơ chế Hysteresis giải quyết triệt để:** Bằng cách tạo một **"vùng đệm trễ" cách biệt `20%` (`60% ↔ 80%`)** kết hợp thời gian chờ ổn định (*Recovery Hold Window*, vd dưới `60%` liên tục 60 giây), Agent chỉ tự bật lại khi cơn bão Batch Job thực sự đã đi qua hoàn toàn!

---

## 3. Ánh xạ Trực tiếp: Trình tự Go-Live Chuẩn 7 Ngày tại Data Center Ngân hàng

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:14%;">Giai đoạn</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:46%;">Công việc thực thi ngoài hiện trường</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:40%;">Tiêu chí bàn giao (Gate Criteria)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Ngày 1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lắp đặt vật lý <code>M180</code> &amp; <code>X-series</code> lên Rack, cắm nguồn đôi PDU A/B, cáp quang 10G, cáp Mgmt &amp; IPMI. Xác minh Firewall Port Matrix bằng <code>nc -zv</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đèn nguồn/RAID xanh; IPMI truy cập được; 100% port cần thiết báo <code>Connected/Refused</code> (không Timeout).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Ngày 2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>ftl</code> khởi tạo MX Primary &amp; Secondary, cấu hình NTP/DNS/NIC Bonding, nạp License, thay HTTPS Cert, dựng <strong>MX HA Active–Standby</strong> &amp; test Failover.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">MX VIP <code>8083</code> xanh chứng chỉ; test Switchover &amp; Hard Failover thành công, không Split-Brain.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Ngày 3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>ftl</code> cho toàn bộ Gateway, đăng ký vào MX VIP, gom thành <strong>Gateway Cluster <code>N+1</code></strong>, gắn NAS Backup &amp; cập nhật gói <strong>ADC</strong> mới nhất.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tất cả GW trạng thái <code>Running</code>; Backup MX ra NAS chạy thành công; ADC lên bản mới nhất.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Ngày 4–5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cài Agent lên <strong>nhóm DB UAT/Staging</strong> trước (kiểm Compatibility Matrix), cấu hình <strong>CPU/RAM Threshold &amp; Fail-Safe</strong>, gán Primary/Secondary GW và test cắt 1 GW xem Agent tự failover.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Agent thu đủ SQL TLS 1.3 + Local DBA; CPU DB tăng <code>≤ 5%</code>; Agent failover sang Secondary GW trong vài giây.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>Ngày 6–7</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Triển khai cuốn chiếu (rolling deployment) Agent lên <strong>DB Production</strong> trong Maintenance Window, bật chế độ giám sát (Audit-only trước), theo dõi sức khỏe 48 giờ.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Zero tác động hiệu năng Core Banking; không có Agent nào treo/disconnect; ký biên bản hoàn thành pha Cài đặt Lõi.</td>
    </tr>
  </tbody>
</table>

---

## 4. Bộ Lệnh & Quy trình CLI Thực chiến (Hands-on)

### 4.1. Bộ lệnh Quản trị MX, HA & Gateway (`impctl`)

```bash
# =========================================================================
# 1. KHỞI TẠO & CẤU HÌNH BAN ĐẦU TRÊN APPLIANCE (MX / GATEWAY)
# =========================================================================
# Chạy trình hướng dẫn First-Time Login (cấu hình IP, Role, NTP, Password)
ftl

# Kiểm tra trạng thái phần cứng, đĩa RAID, NTP và dịch vụ
impctl platform show
impctl server status                # Trên MX
impctl gateway status               # Trên Gateway

# Kiểm tra đồng bộ thời gian NTP (rất quan trọng trước khi dựng MX HA!)
chronyc sources -v                  # Hoặc: ntpq -p

# =========================================================================
# 2. QUẢN TRỊ & KIỂM THỬ MX HIGH AVAILABILITY (ACTIVE–STANDBY)
# =========================================================================
# Xem trạng thái HA (Active hay Standby, trạng thái đồng bộ replication, VIP)
impctl server ha status

# Chủ động chuyển quyền Active sang Secondary để test UAT hoặc bảo trì Primary
impctl server ha switchover

# Xem log sự kiện HA khi troubleshoot đồng bộ
tail -n 100 /var/log/messages | grep -iE "ha|heartbeat|vip|imperva"

# =========================================================================
# 3. BACKUP THỦ CÔNG & THU THẬP GÓI LOG MỞ CASE IMPERVA SUPPORT
# =========================================================================
# Chạy sao lưu cấu hình MX trước khi nâng cấp Patch
impctl server backup

# Tạo gói chẩn đoán kỹ thuật (Tech Support Bundle / gettechinfo) gửi cho Imperva Support
# (Bắt buộc đính kèm khi mở Support Case theo Support Guide 2024 - Mục 05)
impctl techinfo collect
```

### 4.2. Bộ lệnh Cài đặt, Vận hành & Gỡ Imperva Database Agent (Linux & Windows)

```bash
# =========================================================================
# A. TRÊN MÁY CHỦ DB LINUX (RHEL / ORACLE LINUX / SUSE)
# =========================================================================
# Bước 1: Kiểm tra Compatibility Matrix trước khi cài!
cat /etc/redhat-release && uname -r -m

# Bước 2: Kiểm tra thông cổng TCP tới cả Primary GW và Secondary GW
nc -zv -w 3 10.20.99.21 443
nc -zv -w 3 10.20.99.22 443

# Bước 3: Chạy cài đặt Silent/Unattended (ví dụ cờ CLI chuẩn của bộ cài Imperva Agent)
chmod +x Imperva-ragent-Linux-x86_64-14.19.x.bsx
sudo ./Imperva-ragent-Linux-x86_64-14.19.x.bsx \
  -- \
  install \
  --agent-name="ORA-CORE-NODE01" \
  --gateway-ip="10.20.99.21" \
  --gateway-port="443" \
  --registration-password="<GW_REG_PASSWORD>" \
  --install-dir="/opt/imperva/ragent"

# Bước 4: Kiểm tra trạng thái Agent, kết nối GW, chế độ Global/Local & trạng thái Bypass
sudo /opt/imperva/ragent/bin/racli status
sudo /opt/imperva/ragent/bin/racli show

# Kiểm tra tải CPU & RAM thực tế của tiến trình Agent (xác minh ăn <= 3-7% CPU)
ps aux | grep -iE "ragent|imperva" | grep -v grep

# Khởi động lại / Dừng khẩn cấp Agent (khi DBA yêu cầu cô lập sự cố)
sudo /opt/imperva/ragent/bin/racli stop
sudo /opt/imperva/ragent/bin/racli start

# Gỡ cài đặt sạch sẽ Agent (khi thanh lý server)
sudo /opt/imperva/ragent/bin/uninstall
```

```powershell
# =========================================================================
# B. TRÊN MÁY CHỦ DB WINDOWS (MS SQL SERVER) — CHẠY POWERSHELL ADMINISTRATOR
# =========================================================================
# Bước 1: Kiểm tra phiên bản Windows & thông cổng tới Primary / Secondary Gateway
Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsHardwareAbstractionLayer
Test-NetConnection -ComputerName 10.20.99.21 -Port 443
Test-NetConnection -ComputerName 10.20.99.22 -Port 443

# Bước 2: Cài đặt Silent MSI cho MS SQL Server
msiexec /i "Imperva-ragent-Windows-x64-14.19.x.msi" /qn /l*v "C:\Temp\imperva_agent_install.log" `
  AGENT_NAME="MSSQL-CARD-NODE01" `
  GATEWAY_IP="10.20.99.21" `
  GATEWAY_PORT="443" `
  REG_PASSWORD="<GW_REG_PASSWORD>"

# Bước 3: Kiểm tra trạng thái Windows Service của Imperva Agent
Get-Service -Name "*Imperva*"

# Bước 4: Gỡ cài đặt sạch sẽ khi cần Rollback
msiexec /x "Imperva-ragent-Windows-x64-14.19.x.msi" /qn /l*v "C:\Temp\imperva_agent_uninstall.log"
```

*(Lưu ý thực chiến: Tên chính xác của file gói cài đặt và tham số cờ CLI có thể thay đổi nhẹ giữa các bản tiểu phát hành `14.19.x` — luôn chạy `./Imperva-ragent-*.bsx -- --help` hoặc đối chiếu trực tiếp `Agent Installation Guide v14.19` trước khi chạy lệnh trên môi trường thật!)*

---

## 5. 6 "Cạm bẫy" Cài đặt Lõi Thực tế & Troubleshooting (Real-World Pitfalls)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#4c0519; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:5%;">#</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:25%;">Triệu chứng (Symptom)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:35%;">Nguyên nhân gốc rễ (Root Cause)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:35%;">Cách kiểm tra &amp; Khắc phục</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cài xong Agent trên Linux nhưng báo <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Kernel not supported</span> hoặc không bắt được Local DBA.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Máy chủ DB vừa cập nhật Kernel mới nhất chưa nằm trong <strong>Agent Compatibility Matrix</strong> của phiên bản Agent đang cài.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>uname -r</code> đối chiếu Compatibility Matrix; tải bản <strong>Agent Patch / KTP mới nhất</strong> từ Imperva Portal (nâng cấp MX/GW nếu cần) hoặc dùng đúng phiên bản Kernel được hỗ trợ.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khi test MX HA Failover, toàn bộ Gateway bị <code>Disconnected</code> không kết nối lại vào MX Secondary.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lúc chạy <code>ftl</code> trên Gateway, kỹ sư đã điền <strong>IP thật của MX Primary (<code>.11</code>)</strong> thay vì điền <strong>MX Virtual IP (<code>.10</code>)</strong>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra cấu hình MX IP trên Gateway; đăng ký lại Gateway trỏ đúng vào <strong>MX VIP (<code>10.20.99.10</code>)</strong> rồi test lại Failover.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cài Agent xong, tối 23:00 hàng ngày MX liên tục báo <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">Agent Entered Bypass Mode</span> suốt 1 tiếng rồi tự hết.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">DB chạy Batch Job cuối ngày (EOD) đẩy CPU lên trên ngưỡng <strong>CPU Threshold</strong> → cơ chế Fail-Safe kích hoạt bảo vệ DB đúng thiết kế.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra biểu đồ CPU của máy chủ DB lúc 23:00; tối ưu Audit Policy (bỏ giám sát các bảng temp/batch nội bộ vô hại) và tinh chỉnh ngưỡng CPU phù hợp cùng DBA.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mở Support Case báo <code>X6530</code> hay bị treo bất thường, Imperva Support kiểm tra gói <code>techinfo</code> xong <strong>từ chối hỗ trợ</strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đội System Ngân hàng đã tự ý cài <strong>CrowdStrike EDR / Zabbix Agent</strong> lên OS của Appliance — vi phạm <strong>Điều khoản 2.3.4(i) Support Guide 2024</strong>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Gỡ bỏ lập tức toàn bộ 3rd-party agent (hoặc re-image sạch thiết bị từ ISO hãng); giám sát sức khỏe Appliance chỉ qua <strong>SNMP &amp; Syslog</strong>.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">MX nằm trong vùng cách ly không có Internet nên gói chữ ký <strong>ADC</strong> cũ mốc hơn 1 năm, quét VA không ra CVE mới.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Không thiết lập quy trình <strong>Offline ADC Update</strong> định kỳ và không bật thông báo <em>ADC content updates</em> trên Portal.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Lập SOP vận hành hằng tháng: tải gói Offline ADC từ Customer Portal, quét mã độc/check SHA256 và upload lên MX (hoặc xin mở Proxy chỉ định riêng domain Imperva qua <code>TCP 443</code>).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Vừa nâng cấp Agent lên <code>v14.19</code> trong khi MX/Gateway vẫn đang ở <code>v14.7</code> → Agent không kết nối được vào Gateway.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Làm ngược thứ tự nâng cấp! Imperva bắt buộc <strong><code>MX/Gateway Version &gt;= Agent Version</code></strong>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Rollback Agent về đúng bản tương thích <code>v14.7</code>, hoặc tiến hành nâng cấp tuần tự <strong>SOM → MX → Gateway Cluster → Agent</strong>.</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Vận hành Lõi

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ / Lệnh</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Chức năng &amp; Nguyên tắc cần thuộc lòng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>ftl</code> (First-Time Login)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Trình khởi tạo ban đầu qua Console/IPMI để cấu hình IP, Role (MX/GW), NTP, Password cho Appliance.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>impctl</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bộ lệnh CLI quản trị chính trên MX và Gateway (kiểm tra status, HA switchover, backup, thu gói <code>techinfo</code>).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>racli</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Công cụ CLI trên DB Server để kiểm tra trạng thái, xem cấu hình, start/stop Imperva Remote Agent.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Compatibility Matrix</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bảng đối chiếu bắt buộc 4 yếu tố: OS + <strong>Kernel (<code>uname -r</code>)</strong> + DBMS version + Agent version trước khi cài.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>MX Active–Standby + VIP</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Hai MX đồng bộ cấu hình &amp; Heartbeat; mọi GW và Admin luôn trỏ vào <strong>Virtual IP (VIP)</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Split-Brain</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Lỗi đứt link Heartbeat khiến cả 2 MX cùng tự phong làm Active và tranh giành VIP → phòng bằng NIC Bonding + Ping Target.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>CPU/RAM Threshold &amp; Fail-Safe</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cơ chế Agent tự động chuyển sang <strong>Auto Bypass</strong> khi tải máy chủ DB vượt ngưỡng để bảo vệ Production DB.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Thứ tự Nâng cấp Chuẩn</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>SOM → MX → Gateway Cluster (từng node) → Database Agents</code> (luôn đảm bảo <code>MX/GW &gt;= Agent</code>).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>ADC Online vs Offline</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cập nhật chữ ký tấn công/VA tự động qua Proxy <code>443</code> hoặc tải thủ công upload lên MX ở mạng cách ly.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Điều khoản 2.3.4(i)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Nghiêm cấm cài <strong>3rd-party agent</strong> (EDR/AV/Monitoring Agent) lên Imperva Appliance — vi phạm sẽ mất quyền Hỗ trợ từ hãng!</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Cơ bản → Chuyên sâu)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>EDR / AV</strong> <em>(Endpoint Detection &amp; Response / Antivirus)</em>: Phần mềm bảo vệ điểm cuối (như CrowdStrike) — bị cấm cài trên Imperva Appliance.</li>
    <li><strong>DC</strong> <em>(Data Center)</em>: Trung tâm dữ liệu nơi đặt tủ Rack máy chủ Ngân hàng.</li>
    <li><strong>RU</strong> <em>(Release Update)</em>: Bản cập nhật vá lỗi/bảo mật định kỳ của Oracle Database (cần đối chiếu Compatibility Matrix).</li>
    <li><strong>UEK / RHCK</strong> <em>(Unbreakable Enterprise Kernel / Red Hat Compatible Kernel)</em>: Hai nhánh nhân Linux trên Oracle Linux.</li>
    <li><strong>NAS / SNMP</strong> <em>(Network Attached Storage / Simple Network Management Protocol)</em>: Lưu trữ mạng cho Backup MX và giao thức giám sát Appliance hợp chuẩn.</li>
    <li><strong>SOM</strong> <em>(System of Management)</em>: Tầng quản trị cao nhất luôn phải được nâng cấp đầu tiên trước MX/GW/Agent.</li>
  </ul>
</div>

1. **[Cơ bản — Compatibility Matrix]:** Đội DBA vừa gửi danh sách 20 máy chủ Oracle Linux 8 để bạn cài Imperva Agent vào tối nay, nhưng trong file Excel họ chỉ ghi cột OS là `"Oracle Linux 8"` và DB là `"Oracle 19c"`. Thông số **cực kỳ quan trọng nào còn thiếu** mà bạn phải yêu cầu DBA chạy lệnh cung cấp trước khi bấm cài?
2. **[Cơ bản — MX HA VIP]:** Bạn dựng xong cặp MX HA (`MX-1: 10.20.99.11`, `MX-2: 10.20.99.12`, `VIP: 10.20.99.10`). Khi cấu hình `ftl` cho `GW-1`, bạn lỡ nhập MX IP là `10.20.99.11`. Hệ thống vẫn chạy xanh bình thường suốt 2 tháng — chuyện gì sẽ xảy ra vào ngày `MX-1` bị lỗi phần cứng và `MX-2` lên làm Active?
3. **[Trung cấp — Trấn an DBA bằng cơ chế Fail-Safe]:** Trưởng nhóm DBA lo ngại cài Imperva Agent lên Core Banking sẽ làm treo DB khi chạy chốt sổ cuối tháng (lúc CPU DB thường nhảy lên `90%`). Hãy trình bày **3 lớp cơ chế an toàn** bạn sẽ cấu hình cho Agent để cam kết không làm ảnh hưởng hiệu năng DB, và cách đảm bảo đội SOC vẫn biết nếu Agent tạm dừng giám sát.
4. **[Nâng cao — Điều khoản Cấm 3rd-party Agent]:** Đội Bảo mật Endpoint (SOC) của Ngân hàng gửi ticket bắt buộc bạn cài **CrowdStrike Falcon Agent** và **Zabbix Agent** lên 2 máy chủ `M180` và 3 máy chủ `X6530` theo quy định nội bộ *"100% máy chủ Linux trong DC phải có EDR & Zabbix Agent"*. Là Kỹ sư Triển khai Imperva, bạn trích dẫn quy định nào của hãng để từ chối chuyên nghiệp và đề xuất giải pháp giám sát thay thế hợp lệ là gì?
5. **[Nâng cao — Thứ tự Nâng cấp Không gián đoạn]:** Ngân hàng đang chạy `v14.7` trên `2 × MX HA`, `3 × GW Cluster (N+1)` và `60 × DB Agents`. Bạn cần nâng cấp toàn hệ thống lên `v14.19` trong cuối tuần với mục tiêu **không mất giám sát DB (Zero Monitoring Downtime)**. Hãy nêu **chính xác thứ tự các bước nâng cấp** (gồm cả bước Backup trước khi làm và cách nâng cấp từng node trong Gateway Cluster).

<div style="clear:both;"></div>

### B. Bài tập Mini Thực hành (Thiết kế Phân tải Gateway Cluster `N+1`)
Bạn có cụm **3 Gateway `X4530`** (`GW-1: .21`, `GW-2: .22`, `GW-3: .23`) bảo vệ cho **6 máy chủ DB** có tải tương đương nhau: `DB-1, DB-2, DB-3, DB-4, DB-5, DB-6`.
👉 Hãy lập nhanh bảng gán **Primary Gateway** và **Secondary Gateway** cho cả 6 máy chủ DB sao cho:
1. Tải bình thường chia đều nhất cho cả 3 Gateway (`2 DB / GW`).
2. Nếu **bất kỳ 1 Gateway nào bị chết**, 2 Gateway còn lại mỗi con chỉ phải gánh tối đa `3 DB` (không bị dồn toàn bộ tải về 1 con duy nhất)!

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 8 (Discovery, Classification, VA & URM)

- [ ] Nắm chắc bộ kiểm tra tiền triển khai và biết đối chiếu đủ **4 yếu tố trong Agent Compatibility Matrix** (`OS + Kernel + DBMS + Agent Version`).
- [ ] Biết rõ quy trình khởi tạo `ftl`, cấu hình NIC Bonding, NTP, DNS, nạp License và thay HTTPS Cert cho MX `v14.19`.
- [ ] Giải thích được cơ chế hoạt động của **MX HA Active–Standby (VIP + Heartbeat + Replication)**, cách tránh **Split-Brain** và 2 kịch bản test Failover bắt buộc.
- [ ] Thành thạo cách đăng ký Gateway vào **MX VIP**, dựng **Gateway Cluster `N+1`** và phân bổ cân bằng Primary/Secondary GW cho Agent.
- [ ] Hiểu quy trình cài đặt, kiểm tra (`racli status`), nâng cấp và gỡ Agent trên Linux & Windows.
- [ ] Giải thích và cấu hình được **CPU/RAM Threshold + Auto Bypass (Fail-Safe) + Alert giám sát sức khỏe Agent** để bảo vệ Production DB.
- [ ] Nắm chắc quy trình **Backup/Restore MX ra NAS ngoài**, cập nhật **ADC Online/Offline**, đúng thứ tự nâng cấp `SOM → MX → GW → Agent`, và nhớ nằm lòng **Điều khoản 2.3.4(i) cấm cài 3rd-party agent lên Appliance**.

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — Compatibility Matrix: Thông số còn thiếu trước khi cài Agent trên 20 máy Oracle Linux 8)</strong></summary>

### Đáp án chốt
Thông số cực kỳ quan trọng còn thiếu mà bạn **bắt buộc phải yêu cầu DBA cung cấp** trước khi bấm cài là:
1. **Phiên bản Kernel chính xác (`uname -r`)** và **kiến trúc CPU (`uname -m`)** của từng máy trong 20 máy chủ (đặc biệt trên Oracle Linux 8 phải biết rõ đang chạy nhánh **UEK — Unbreakable Enterprise Kernel** hay **RHCK — Red Hat Compatible Kernel**!).
2. **Phiên bản Minor của OS** (vd: `Oracle Linux 8.6`, `8.8`, `8.10`) và **Patchset / Release Update chi tiết của Oracle 19c** (vd: `19.18`, `19.20`, `19.24`).

### Giải thích bản chất kỹ thuật & Lệnh yêu cầu DBA chạy
Imperva Database Agent trên Linux sử dụng thành phần nhân OS (**Kernel Module / KTP / eBPF**) để móc nối (*hook*) trực tiếp vào lưu lượng Local IPC/Shared Memory và giải mã kết nối mã hóa TLS/TCPS ngay tại tiến trình DBMS. Chỉ ghi chung chung `"Oracle Linux 8"` và `"Oracle 19c"` là hoàn toàn không đủ vì một bản cập nhật bảo mật `dnf update` nâng Kernel lên một bản quá mới chưa có trong **SecureSphere Agent Compatibility Matrix (`v14.19`)** có thể khiến Agent báo `Kernel not supported`, không bắt được phiên Local DBA, hoặc tệ nhất gây **mất ổn định / Kernel Panic** cho máy chủ Core Banking!

Yêu cầu DBA chạy bộ lệnh sau trên toàn bộ 20 máy và gửi lại bảng đối chiếu đủ **4 yếu tố** (và luôn đảm bảo quy tắc `MX/Gateway Version >= Agent Version`):

```bash
# Chạy trên từng máy chủ Oracle Linux 8 để thu thập đủ dữ liệu đối chiếu Compatibility Matrix
hostname && cat /etc/oracle-release && uname -r -m

# Kiểm tra phiên bản chi tiết + Release Update (RU) của Oracle 19c
sqlplus -S / as sysdba <<'EOF'
SELECT version_full FROM v$instance;
SELECT patch_id, action, status, description FROM dba_registry_sqlpatch ORDER BY action_time DESC FETCH FIRST 5 ROWS ONLY;
EXIT;
EOF
```

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:8%;">STT</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Yếu tố Compatibility Matrix</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:30%;">DBA gửi (Thiếu)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:36%;">Thông số chuẩn cần thu thập</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>1</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Hệ điều hành &amp; Kiến trúc</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>"Oracle Linux 8"</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Oracle Linux Server 8.8 (x86_64)</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Phiên bản Kernel (<code>uname -r</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">KHÔNG CÓ!</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>5.4.17-2136.322.6.el8uek.x86_64</code> (UEK) hoặc <code>4.18.0-477.el8.x86_64</code> (RHCK)</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>DBMS &amp; Patchset / RU</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>"Oracle 19c"</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Oracle Database 19c Enterprise 19.20.0.0.0</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Agent Version vs MX/GW</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><em>(Chưa đối chiếu)</em></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Chọn gói <code>ragent 14.19.x</code> + gói <strong>KTP</strong> khớp đúng kernel từng máy; đảm bảo <code>MX/GW &gt;= Agent</code>.</td>
    </tr>
  </tbody>
</table>

![Luồng kiểm soát tương thích Kernel (uname -r), Thứ tự nâng cấp và Cơ chế Auto-Bypass Fail-Safe của Imperva Agent](./assets/bai07-ans-agent-kernel-failsafe-flow.svg)

### Bẫy hay nhầm
- **Nghĩ rằng 20 máy cùng ghi "Oracle Linux 8" là giống hệt nhau:** Trong Data Center Ngân hàng, 15 máy có thể chạy Kernel cũ, nhưng 5 máy mới cấp phát hoặc vừa vá lỗ hổng tuần trước lại đang chạy Kernel mới hơn hoàn toàn. Nếu chỉ kiểm 1 máy đại diện rồi cài hàng loạt cả 20 máy sẽ gặp lỗi ngay trong Maintenance Window!

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — MX HA VIP: Hậu quả khi trỏ GW-1 vào IP vật lý MX-1 thay vì VIP)</strong></summary>

### Đáp án chốt
Vào ngày `MX-1 (10.20.99.11)` bị lỗi phần cứng và `MX-2 (10.20.99.12)` tiếp quản quyền **Active**, **`GW-1` sẽ lập tức rơi vào trạng thái `Disconnected` và KHÔNG thể tự kết nối sang `MX-2`**. Toàn bộ khả năng đẩy Audit/Alert/Policy giữa `GW-1` và MX bị tê liệt cho đến khi bạn cấu hình lại thủ công!

### Giải thích bản chất kỹ thuật
- Trong cụm **MX HA Active–Standby**, mỗi node giữ một **IP quản trị vật lý cố định** (`MX-1 = .11`, `MX-2 = .12`), và hai node chia sẻ chung một **Virtual IP (`VIP = 10.20.99.10`)**.
- Khi `MX-1` còn sống suốt 2 tháng, `GW-1` trỏ thẳng vào `.11` nên kênh điều khiển `TCP 8083` vẫn thông suốt và giao diện MX vẫn báo xanh — đây chính là **lỗi cấu hình ngầm (silent misconfiguration)** không thể thấy bằng mắt thường nếu không test Failover!
- Khi `MX-1` chết phần cứng:
  1. `MX-2` phát hiện mất Heartbeat, tự động gắn **VIP `10.20.99.10`** lên card mạng của mình và phát gói **Gratuitous ARP** để Switch cập nhật bảng MAC chuyển hướng lưu lượng `.10` về `MX-2`.
  2. Tuy nhiên, **IP vật lý `10.20.99.11` không hề di chuyển sang `MX-2`** — nó biến mất hoàn toàn cùng với con `MX-1` đã chết!
  3. `GW-1` tiếp tục gọi vào `10.20.99.11:8083` và bị timeout liên tục → mất đồng bộ Policy mới, không gửi được Audit/Security Alert lên MX (SIEM cũng bị mất cảnh báo từ nhánh DB của `GW-1`), và nếu kéo dài sẽ tràn buffer cục bộ trên `GW-1`.

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Tình huống hệ thống</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">GW-1 trỏ SAI vào IP vật lý <code>10.20.99.11</code></th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">GW-1 trỏ ĐÚNG vào MX VIP <code>10.20.99.10</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Bình thường (<code>MX-1</code> Active)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kết nối bình thường (đèn xanh giả tạo, che giấu lỗi).</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kết nối bình thường qua VIP <code>.10</code> đang nằm trên <code>MX-1</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>MX-1</code> chết phần cứng → <code>MX-2</code> lên Active</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">GW-1 Disconnected!</span> Mất đẩy log Audit/Alert sang MX &amp; SIEM; không cập nhật được Policy.</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Tự động reconnect!</span> VIP <code>.10</code> sang <code>MX-2</code>, <code>GW-1</code> nối lại sau vài chục giây, không mất dữ liệu.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Cách khắc phục &amp; kiểm chứng</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;" colspan="2">Cập nhật/đăng ký lại MX IP trên <code>GW-1</code> về đúng <strong><code>10.20.99.10</code></strong>, sau đó bắt buộc test nghiệm thu cả <strong>Graceful Switchover</strong> (<code>impctl server ha switchover</code>) lẫn <strong>Hard Failover</strong>.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Chỉ kiểm tra trạng thái "xanh" sau cài đặt mà bỏ qua bước Test HA Failover trong UAT:** Nếu không chạy ít nhất 1 lần `impctl server ha switchover` và 1 lần rút mạng/nguồn `MX-1` lúc nghiệm thu, lỗi nhập nhầm IP vật lý `.11` sẽ nằm im nhiều tháng và chỉ nổ ra đúng lúc gặp sự cố thật!

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — Trấn an DBA bằng 3 lớp Fail-Safe & Cơ chế chống điểm mù cho SOC)</strong></summary>

### Đáp án chốt
Để cam kết tuyệt đối **không làm chậm hay treo Core Banking** khi chạy Batch chốt sổ cuối tháng (CPU lên `90%`), bạn cấu hình đầy đủ **3 lớp bảo vệ tự động (Fail-Safe)** tại `Setup → Agents → Advanced Configuration`, đồng thời bật **System Event Alerting sang SIEM/Email/SNMP** để đội SOC nắm ngay mọi thời điểm Agent tạm ngưng giám sát.

### Giải thích bản chất kỹ thuật (3 Lớp An toàn DB + 1 Lớp An toàn Kiểm toán SOC)

![Luồng bảo vệ Production DB bằng Auto-Bypass (Fail-Safe), Auto-Recovery và Cảnh báo tức thời cho SOC](./assets/bai07-ans-agent-kernel-failsafe-flow.svg)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:24%;">Lớp bảo vệ</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Cấu hình khuyến nghị</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:50%;">Cơ chế vận hành khi Core Banking chạy Batch chốt sổ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Lớp 1: CPU Utilization Threshold &amp; Auto Bypass</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>Bypass Threshold = 80%</code> (duy trì 30s)<br><code>Recovery Threshold = 60%</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Khi CPU máy chủ DB vọt lên <code>90%</code>, Agent lập tức kích hoạt <strong>Auto Bypass (Fail-Safe)</strong>: ngừng thu thập/đóng gói SQL để trả lại <strong>100% CPU</strong> cho DB. Khi Batch xong và CPU hạ ổn định dưới <code>60%</code>, Agent tự động <strong>Auto-Recovery</strong> giám sát lại.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Lớp 2: Agent Process CPU &amp; Memory Cap</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Trần RAM: <code>512 MB – 1 GB</code><br>Trần CPU riêng: <code>15% – 20%</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Khóa cứng lượng RAM và CPU tối đa riêng của tiến trình <code>ragent</code>. Kể cả khi gặp lỗi memory leak hoặc lưu lượng SQL đột biến, Agent <strong>không bao giờ ăn cạn RAM (OOM)</strong> hay tranh chấp tài nguyên với tiến trình Oracle/MSSQL.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Lớp 3: Network Buffer &amp; Drop-on-Full (Fail-Open)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Vùng đệm RAM cố định + cơ chế <code>Fail-Open / Drop</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Nếu mạng giữa DB và cả Primary/Secondary Gateway bị đứt hoặc nghẽn, khi vùng đệm nhỏ của Agent đầy, Agent <strong>tự xả bỏ sự kiện giám sát</strong> chứ <strong>tuyệt đối không block luồng xử lý của Database</strong> chờ gửi gói tin!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Lớp 4 (Cho SOC): System Event Alerting</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đẩy Syslog SIEM + Email + SNMP Trap tức thời</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Bắt buộc cấu hình cảnh báo ngay trên MX cho các sự kiện: <code>Agent Entered Bypass Mode</code>, <code>Agent Disconnected</code>, <code>Agent Stopped</code>, <code>Kernel Hook Error</code> → SOC biết chính xác thời điểm phát sinh điểm mù để đối chiếu lịch Batch EOM hoặc phát hiện hành vi nội gián cố tình tắt Agent!</td>
    </tr>
  </tbody>
</table>

*(Mẹo thực chiến thêm với DBA: Đề xuất chạy kiểm chứng trên môi trường UAT/Staging với kịch bản Stress Test trước 48 giờ, dùng `racli status` và `ps aux | grep ragent` chứng minh Agent bình thường chỉ ăn khoảng `2%–5% CPU` và tự kích hoạt Bypass chuẩn xác khi tải giả lập vượt `80%`!)*

### Bẫy hay nhầm
- **Bật Auto Bypass để chiều DBA nhưng QUÊN cấu hình Alert sang SOC:** Hậu quả là Agent rơi vào trạng thái Bypass âm thầm nhiều ngày không ai biết, tạo "lỗ hổng mù kiểm toán" đúng thời điểm nhạy cảm.
- **Tắt hẳn Auto Bypass vì sợ mất log:** Cực kỳ rủi ro — nếu có sự cố hiệu năng thật trên Core Banking, DBA sẽ quy trách nhiệm cho Imperva Agent và yêu cầu gỡ bỏ toàn bộ dự án!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Nâng cao — Điều khoản Cấm 3rd-party Agent trên Appliance M180 / X6530)</strong></summary>

### Đáp án chốt
1. **Cơ sở từ chối chính thức từ hãng:** Trích dẫn trực tiếp **Điều khoản 2.3.4(i) trong tài liệu *Imperva Customer Support Guide 2024*** — quy định nghiêm cấm cài đặt bất kỳ phần mềm/agent bên thứ ba nào (EDR/AV như CrowdStrike Falcon, Monitoring Agent như Zabbix Agent, Splunk Universal Forwarder...) lên hệ điều hành của thiết bị chuyên dụng Imperva Appliance (`M180`, `X2530/X4530/X6530`). Nếu vi phạm, **Imperva có quyền từ chối hỗ trợ kỹ thuật và vô hiệu hóa cam kết SLA/bảo hành** khi thiết bị gặp sự cố!
2. **Giải pháp thay thế hợp chuẩn:** Đề nghị làm thủ tục **Security Exception (Miễn trừ chuẩn Hardened Appliance)** và đáp ứng đầy đủ nhu cầu giám sát an ninh & hạ tầng của đội SOC/System qua **SNMP v3 (`authPriv`, UDP `161/162`)** + **Syslog (`TCP 514 / TLS 6514`)** chuẩn của Imperva.

### Giải thích bản chất kỹ thuật & Quy trình phối hợp với SOC Ngân hàng
- **Tại sao hãng cấm tuyệt đối?** `M180` và `X6530` không phải máy chủ Linux đa năng mà là **Hardened Security Appliance** đã được hãng tối ưu hóa nhân hệ điều hành, tinh chỉnh bộ nhớ/NIC cho lưu lượng dữ liệu cực lớn và đóng chặt các cổng/dịch vụ dư thừa. Cài CrowdStrike (hook sâu vào kernel/syscall) hay Zabbix Agent sẽ tranh chấp CPU/I/O, gây rớt gói tin giám sát DB, treo dịch vụ bất thường và xung đột khi nâng cấp bản vá Imperva. Khi mở Support Case gửi gói `impctl techinfo collect`, hãng quét ra tiến trình 3rd-party là sẽ yêu cầu **gỡ sạch hoặc re-image lại từ ISO hãng** trước khi tiếp nhận xử lý!

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Yêu cầu của SOC / System</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:34%;">Hệ quả nếu cài 3rd-party Agent</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:42%;">Giải pháp thay thế hợp lệ 100% chuẩn hãng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Giám sát sức khỏe (Zabbix Agent)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Vi phạm <strong>Điều khoản 2.3.4(i)</strong>; mất quyền bảo hành &amp; hỗ trợ Imperva.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Dùng <strong>SNMP v3 (<code>authPriv</code> — SHA + AES)</strong>: Zabbix poll qua <code>UDP 161</code> (nạp Imperva MIB) + MX/GW bắn Trap tức thời qua <code>UDP 162</code> + có thể kết hợp <strong>MX REST API</strong>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Giám sát an ninh thiết bị (CrowdStrike EDR)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Can thiệp kernel, gây suy giảm throughput <code>X6530</code>, nguy cơ treo appliance &amp; mất SLA hãng.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Gửi 100% <strong>System/Admin/OS Audit Logs</strong> qua <strong>Syslog TLS <code>6514</code></strong> về SIEM; cô lập VLAN OOB/Mgmt (chỉ cho SSH/<code>8083</code> từ Jump Host + PAM); cập nhật định kỳ bản vá bảo mật chính hãng Imperva.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Thỏa hiệp kiểu "cài tạm Zabbix Agent cho qua đợt kiểm tra hạ tầng":** Không có ngoại lệ nào trong Điều khoản 2.3.4(i) — kể cả monitoring agent nhẹ cũng vi phạm chính sách hỗ trợ của hãng. Luôn xử lý bài bản bằng biên bản trích dẫn tài liệu hãng + giải pháp SNMP/Syslog thay thế.

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Nâng cao — Thứ tự Nâng cấp Không gián đoạn từ v14.7 lên v14.19)</strong></summary>

### Đáp án chốt
Bắt buộc tuân thủ nguyên tắc vàng **`MX / Gateway Version >= Agent Version`** và nâng cấp cuốn chiếu (*Rolling Upgrade*) theo đúng **5 bước tuần tự**:
1. **Bước 0 — Pre-check & Full Backup MX ra NAS/SFTP ngoài** (kiểm tra *Upgrade Path `v14.7 → v14.19`* trong Release Notes + *Agent Compatibility Matrix* cho cả 60 DB Server + test trước trên Staging).
2. **Bước 1 — Nâng cấp SOM** *(nếu hệ thống có tầng SOM)*.
3. **Bước 2 — Nâng cấp cụm `2 × MX HA Active–Standby`** (theo đúng quy trình HA của bản phát hành, xác nhận `impctl server ha status` đồng bộ xanh cả 2 node trước khi qua Bước 3).
4. **Bước 3 — Nâng cấp cuốn chiếu từng node trong `3 × GW Cluster (N+1)`**: nâng cấp tuần tự **`GW-1` → kiểm tra xanh → `GW-2` → kiểm tra xanh → `GW-3`** (tuyệt đối không nâng cấp cùng lúc từ 2 Gateway trở lên!).
5. **Bước 4 — Nâng cấp cuốn chiếu `60 × DB Agents`** (chia theo lô nhỏ trong Maintenance Window, kiểm tra `racli status` và CPU sau từng lô).

### Giải thích bản chất kỹ thuật (Tại sao đạt Zero Monitoring Downtime?)

![Sơ đồ Cổng tương thích Kernel và Thứ tự Nâng cấp cuốn chiếu SOM → MX → GW → Agent](./assets/bai07-ans-agent-kernel-failsafe-flow.svg)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 8px; border:1px solid #334155; text-align:center; width:10%;">Bước</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:24%;">Thành phần nâng cấp</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">Cách thực thi để không mất giám sát</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Tiêu chí kiểm chứng (Gate Check)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>0</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Pre-check &amp; Backup MX</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kiểm tra <em>Release Notes</em> (xem <code>14.7 → 14.19</code> lên thẳng hay cần bản trung gian) &amp; <em>Compatibility Matrix</em> 60 DB. Chạy <code>impctl server backup</code> đẩy file backup ra <strong>NAS/SFTP ngoài</strong> + chuẩn bị Rollback Plan.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">File backup lưu an toàn ngoài MX (đã kiểm SHA256); 100% OS/Kernel của 60 DB tương thích Agent mới.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>1–2</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>(SOM →) 2 × MX HA</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Nâng cấp cụm MX HA lên <code>v14.19</code> theo chuẩn hãng. Trong lúc MX khởi động lại ngắn, 3 Gateway vẫn chạy độc lập, tiếp tục thu thập SQL từ 60 Agent và lưu đệm (buffer) cục bộ không mất sự kiện!</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>impctl server ha status</code> báo Active/Standby xanh, Replication đồng bộ; cả 3 GW <code>v14.7</code> kết nối lại bình thường vào MX <code>v14.19</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3 × Gateway Cluster (<code>N+1</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Nâng cấp <strong>từng con một</strong>: Khi đưa <code>GW-1</code> vào bảo trì, các Agent của nó <strong>tự động Failover sang <code>GW-2</code> / <code>GW-3</code></strong> trong vài giây. Nâng <code>GW-1</code> xong và ổn định mới sang <code>GW-2</code>, rồi cuối cùng là <code>GW-3</code>.</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Sau mỗi node: MX báo GW <code>Running</code> (<code>v14.19</code>); biểu đồ traffic &amp; Audit Events thu thập đều, không rớt Agent.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>60 × DB Agents</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Gateway <code>v14.19</code> tương thích ngược với Agent <code>v14.7</code> nên có thể nâng cấp cuốn chiếu 60 Agent theo từng đợt nhỏ (vd 10–15 máy/đợt, nhóm DB không trọng yếu trước → Core Banking sau) qua <em>Remote Agent Upgrade</em> hoặc CLI.</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>racli status</code> xanh trên từng DB; CPU DB bình thường; đủ log Audit sau nâng cấp.</td>
    </tr>
  </tbody>
</table>

### Bẫy hay nhầm
- **Nâng cấp Agent trước MX/Gateway:** Ngay lập tức làm gãy kết nối giữa Agent mới và Gateway cũ do vi phạm nguyên tắc tương thích `MX/GW >= Agent`!
- **Nâng cấp cùng lúc cả 3 Gateway cho nhanh:** Mất sạch khả năng dự phòng `N+1`, tạo khoảng trống mất giám sát toàn bộ 60 DB Production.
- **Quên kiểm tra *Direct Upgrade Path*:** Khi nhảy khoảng cách lớn (`v14.7 → v14.19`), luôn đọc kỹ *Upgrade Guide* xem có cần nâng qua bước đệm hay cập nhật gói OS/Patch nào trước không.

</details>

<details>
<summary><strong>Xem đáp án Bài tập Mini Phần B (Thiết kế Phân tải Gateway Cluster N+1 cho 3 GW & 6 DB)</strong></summary>

### Đáp án chốt
Để tải bình thường chia đều **`2 DB / GW`** VÀ khi **bất kỳ 1 Gateway nào chết**, 2 Gateway còn lại mỗi con chỉ gánh tối đa **`3 DB`**, bạn phải áp dụng thiết kế **Phân bổ Primary vòng tròn + Chia đôi Secondary đối xứng (Staggered Secondary)** — tức 2 DB dùng chung 1 Primary Gateway **bắt buộc phải có 2 Secondary Gateway KHÁC NHAU**!

![Sơ đồ Phân tải Gateway Cluster N+1 (3 GW – 6 DB) ở trạng thái bình thường và khi GW-1 gặp sự cố Failover](./assets/bai07-ans-mini-3gw-6db-failover-flow.svg)

### Bảng 1: Ma trận Gán Primary / Secondary / Tertiary Gateway cho 6 DB

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:16%;">Máy chủ DB</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:28%;">Primary Gateway</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:28%;">Secondary Gateway (Ưu tiên Failover 1)</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:center; width:28%;">Tertiary Gateway (Dự phòng tầng 2)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong><code>DB-1</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">GW-1 (.21)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-2 (.22)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-3 (.23)</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong><code>DB-2</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 8px; border-radius:4px; font-weight:700;">GW-1 (.21)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-3 (.23)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-2 (.22)</code></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong><code>DB-3</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">GW-2 (.22)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-1 (.21)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-3 (.23)</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong><code>DB-4</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 8px; border-radius:4px; font-weight:700;">GW-2 (.22)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-3 (.23)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-1 (.21)</code></td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong><code>DB-5</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 8px; border-radius:4px; font-weight:700;">GW-3 (.23)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-1 (.21)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-2 (.22)</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><strong><code>DB-6</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 8px; border-radius:4px; font-weight:700;">GW-3 (.23)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-2 (.22)</code></td>
      <td style="padding:8px 12px; border:1px solid #334155; text-align:center;"><code>GW-1 (.21)</code></td>
    </tr>
  </tbody>
</table>

### Bảng 2: Kiểm chứng Cân bằng Tải qua Cả 4 Kịch bản Vận hành

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:22%;">Kịch bản</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Tải trên <code>GW-1 (.21)</code></th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Tải trên <code>GW-2 (.22)</code></th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:26%;">Tải trên <code>GW-3 (.23)</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Bình thường (3/3 sống)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>2 DB:</strong> <code>DB-1, DB-2</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>2 DB:</strong> <code>DB-3, DB-4</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>2 DB:</strong> <code>DB-5, DB-6</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>GW-1</code> chết</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">DOWN (0 DB)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3 DB:</strong> <code>DB-3, DB-4</code> + <em><code>DB-1</code></em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3 DB:</strong> <code>DB-5, DB-6</code> + <em><code>DB-2</code></em></td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>GW-2</code> chết</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3 DB:</strong> <code>DB-1, DB-2</code> + <em><code>DB-3</code></em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">DOWN (0 DB)</span></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3 DB:</strong> <code>DB-5, DB-6</code> + <em><code>DB-4</code></em></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>GW-3</code> chết</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3 DB:</strong> <code>DB-1, DB-2</code> + <em><code>DB-5</code></em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3 DB:</strong> <code>DB-3, DB-4</code> + <em><code>DB-6</code></em></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">DOWN (0 DB)</span></td>
    </tr>
  </tbody>
</table>

*(Lưu ý Firewall: Để cơ chế Failover trên chạy thật, phải mở sẵn cổng Agent → Gateway `TCP 443 / 9443` từ **cả 6 DB Server tới ĐẦY ĐỦ cả 3 Gateway `.21`, `.22`, `.23`** ngay từ ngày đầu!)*

### Bẫy hay nhầm
- **Gán Secondary kiểu "nối vòng đơn giản" (cả `DB-1` và `DB-2` cùng lấy `GW-2` làm Secondary):** Lúc bình thường vẫn chia `2-2-2`, nhưng khi `GW-1` chết thì cả 2 DB của nó dồn hết sang `GW-2` (gánh **4 DB — quá tải cục bộ**) trong khi `GW-3` chỉ chạy **2 DB**!
- **Quên mở Firewall tới Secondary/Tertiary Gateway:** Cấu hình trên MX cực đẹp nhưng khi `GW-1` chết thật thì Agent không nối sang `GW-2`/`GW-3` được vì Firewall chỉ mở tới `GW-1`!

</details>
