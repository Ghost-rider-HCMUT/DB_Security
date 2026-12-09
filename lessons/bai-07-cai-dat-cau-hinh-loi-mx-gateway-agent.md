# BÀI 7 (A–Z DEEP DIVE): Cài đặt & Cấu hình Lõi Imperva DAM `v14.19` (MX, HA, Gateway Cluster & Agent)

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 2: Chuyên sâu Lõi Imperva DAM / DSF
- **Mức độ:** Từ số 0 → Chuyên sâu Triển khai Thực địa Data Center Ngân hàng (`v14.19 Administration Guide`)
- **Tài liệu liên quan trong máy:** [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md) | [Imperva_Customer_Support_Guide_2024-Notes.md](file:///d:/Engify/docs/security_db/Imperva_Customer_Support_Guide_2024-Notes.md) | [bai-05-kien-truc-imperva-dam-va-dsf-hub.md](file:///d:/Engify/docs/security_db/lessons/bai-05-kien-truc-imperva-dam-va-dsf-hub.md)

---

## 1. Mục tiêu bài học & Bối cảnh Dự án Thật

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

---

## 2. Giải phẫu Quy trình Cài đặt & Kiến trúc Lõi `v14.19` (Deep Dive)

![Kiến trúc lõi MX HA Active-Standby, Gateway Cluster N+1 và Agent Fail-Safe](./assets/bai07-mx-ha-gw-cluster-agent-failsafe.svg)

### 2.1. Giai đoạn 0: Chuẩn bị Tiền triển khai (Pre-requisites Checklist)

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

---

### 2.2. Giai đoạn 1: Khởi tạo & Cấu hình `MX` (`ftl` — First-Time Login)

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

---

### 2.3. Giai đoạn 2: Thiết lập MX High Availability (Active–Standby + VIP)

Trong môi trường Ngân hàng, **1 con MX đơn lẻ là Single Point of Failure** (mất MX là mất báo cáo tuân thủ, mất quản trị Policy, mất luồng đẩy Alert ra SIEM).

#### Cơ chế hoạt động của MX HA (`v14.19`)
- Gồm **MX Primary (`10.20.99.11`)** và **MX Secondary (`10.20.99.12`)** cài cùng chính xác 1 phiên bản + 1 mức Patch `v14.19.x` và đặt **cùng 1 Subnet/VLAN**.
- Hai máy chia sẻ chung 1 **Virtual IP — VIP (`10.20.99.10`)**. Mọi **Gateway** và **Admin** đều phải đăng ký/trỏ về **VIP `10.20.99.10`** (tuyệt đối không trỏ vào IP vật lý `.11`!).
- **Đồng bộ Dữ liệu (Continuous Replication):** Mọi thay đổi cấu hình Policy, Audit metadata, User RBAC trên Primary được đồng bộ liên tục sang Secondary.
- **Nhịp tim (Heartbeat):** Hai node liên tục kiểm tra sống còn của nhau. Nếu Primary mất điện hoặc treo dịch vụ → Secondary phát hiện mất Heartbeat sau ngưỡng timeout → tự động chiếm **VIP `10.20.99.10`** (gửi gói **Gratuitous ARP** báo Switch cập nhật bảng MAC) và chuyển trạng thái lên **Active**.
- **Phòng tránh Split-Brain:** Nếu dây mạng giữa Primary và Secondary bị đứt nhưng cả 2 đều còn điện → cả 2 đều tưởng con kia chết và cùng nhận VIP `.10` gây xung đột IP và hỏng dữ liệu đồng bộ! → *Cách phòng chống:* Luôn đặt 2 node MX trên hạ tầng mạng ổn định có NIC Bonding đôi, cấu hình **Ping Target / Gateway Quorum** (kiểm tra ping Default Gateway) để phân định rõ node nào thực sự bị cô lập mạng.

#### Quy trình Kiểm thử Failover Bắt buộc (UAT HA Test)
Không bao giờ chỉ cấu hình HA xong rồi để đó — kỹ sư bắt buộc phải test và chụp bằng chứng nghiệm thu 2 kịch bản:
1. **Graceful Switchover (Chuyển đổi chủ động):** Dùng lệnh CLI (`impctl server ha switchover` hoặc từ MX GUI) chuyển quyền Active từ `MX-01` sang `MX-02` → đo thời gian chuyển đổi, xác nhận Web UI truy cập bình thường qua VIP `.10`, toàn bộ Gateway tự kết nối lại (`Connected`) và không mất cấu hình mới tạo.
2. **Hard Failover (Giả lập sập đột ngột):** Rút dây nguồn hoặc ngắt mạng `MX-01` đang Active → xác nhận `MX-02` tự động chiếm VIP `.10` lên làm Active, sau đó cắm lại `MX-01` kiểm tra nó quay về đúng vai trò `Standby` và đồng bộ lại dữ liệu sạch sẽ (không bị Split-Brain).

---

### 2.4. Giai đoạn 3: Cài đặt Gateway & Dựng Gateway Cluster (`N+1`)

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

---

### 2.5. Giai đoạn 4: Cài đặt, Đăng ký, Nâng cấp & Gỡ Imperva Database Agent

#### A. Kiến trúc Gán Primary & Secondary Gateway cho Agent
Để tận dụng tối đa năng lực Cụm Gateway `N+1` (ví dụ 2 con `GW-1`, `GW-2`), **đừng trỏ toàn bộ 100% Agent vào `GW-1` làm Primary** (gây lệch tải 1 con `80%`, 1 con `0%`)! Hãy phân bổ xen kẽ (*Active–Active Load Sharing*):
- **Nhóm DB chẵn (50% tải):** `Primary = GW-1`, `Secondary = GW-2`.
- **Nhóm DB lẻ (50% tải):** `Primary = GW-2`, `Secondary = GW-1`.

#### B. Quy trình Vòng đời Agent (Linux & Windows)
1. **Cài đặt mới (Install):** Giải nén bộ cài Agent khớp đúng OS/Kiến trúc từ Imperva Portal, chạy bộ cài dạng CLI im lặng (*Unattended/Silent Install*) với các cờ quan trọng: tên Agent (`--agent-name`), IP Primary Gateway (`--gateway-ip`), cổng giao tiếp (`443/9443`), mật khẩu đăng ký (`--reg-password`), và thư mục cài đặt (`/opt/imperva/ragent` trên Linux hoặc `C:\Program Files\Imperva\RemoteAgent` trên Windows).
2. **Xác nhận trên MX & Khai báo Instance:** Sau khi Agent báo `Connected` trong **Setup → Agents**, kỹ sư cấu hình chế độ **Global Mode** (hoặc Local Mode), xác nhận Agent tự nhận diện đúng tiến trình DB (`Oracle Listener`, `sqlservr.exe`, `postgres`) và ánh xạ vào đúng **Server Group / Database Service** trên cây tài sản MX.
3. **Nâng cấp Agent (Upgrade):** Có thể nâng cấp tập trung từ MX (**Remote Agent Upgrade**) hoặc nâng cấp trực tiếp qua CLI trên từng DB Server trong cửa sổ bảo trì — **luôn nâng cấp MX → Gateway trước, rồi mới nâng cấp Agent sau!**
4. **Gỡ bỏ sạch sẽ (Uninstall):** Chạy script gỡ chuẩn của Imperva (`uninstall` trên Linux / `msiexec` hoặc Control Panel trên Windows), kiểm tra không còn tiến trình Agent đang chạy (`ps -ef | grep imp`) và xóa bản ghi cũ trên MX nếu máy chủ DB đã thanh lý.

---

### 2.6. Cơ chế Bảo vệ Production DB Sống còn (Agent Safety & Fail-Safe)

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

1. **[Cơ bản — Compatibility Matrix]:** Đội DBA vừa gửi danh sách 20 máy chủ Oracle Linux 8 để bạn cài Imperva Agent vào tối nay, nhưng trong file Excel họ chỉ ghi cột OS là `"Oracle Linux 8"` và DB là `"Oracle 19c"`. Thông số **cực kỳ quan trọng nào còn thiếu** mà bạn phải yêu cầu DBA chạy lệnh cung cấp trước khi bấm cài?
2. **[Cơ bản — MX HA VIP]:** Bạn dựng xong cặp MX HA (`MX-1: 10.20.99.11`, `MX-2: 10.20.99.12`, `VIP: 10.20.99.10`). Khi cấu hình `ftl` cho `GW-1`, bạn lỡ nhập MX IP là `10.20.99.11`. Hệ thống vẫn chạy xanh bình thường suốt 2 tháng — chuyện gì sẽ xảy ra vào ngày `MX-1` bị lỗi phần cứng và `MX-2` lên làm Active?
3. **[Trung cấp — Trấn an DBA bằng cơ chế Fail-Safe]:** Trưởng nhóm DBA lo ngại cài Imperva Agent lên Core Banking sẽ làm treo DB khi chạy chốt sổ cuối tháng (lúc CPU DB thường nhảy lên `90%`). Hãy trình bày **3 lớp cơ chế an toàn** bạn sẽ cấu hình cho Agent để cam kết không làm ảnh hưởng hiệu năng DB, và cách đảm bảo đội SOC vẫn biết nếu Agent tạm dừng giám sát.
4. **[Nâng cao — Điều khoản Cấm 3rd-party Agent]:** Đội Bảo mật Endpoint (SOC) của Ngân hàng gửi ticket bắt buộc bạn cài **CrowdStrike Falcon Agent** và **Zabbix Agent** lên 2 máy chủ `M180` và 3 máy chủ `X6530` theo quy định nội bộ *"100% máy chủ Linux trong DC phải có EDR & Zabbix Agent"*. Là Kỹ sư Triển khai Imperva, bạn trích dẫn quy định nào của hãng để từ chối chuyên nghiệp và đề xuất giải pháp giám sát thay thế hợp lệ là gì?
5. **[Nâng cao — Thứ tự Nâng cấp Không gián đoạn]:** Ngân hàng đang chạy `v14.7` trên `2 × MX HA`, `3 × GW Cluster (N+1)` và `60 × DB Agents`. Bạn cần nâng cấp toàn hệ thống lên `v14.19` trong cuối tuần với mục tiêu **không mất giám sát DB (Zero Monitoring Downtime)**. Hãy nêu **chính xác thứ tự các bước nâng cấp** (gồm cả bước Backup trước khi làm và cách nâng cấp từng node trong Gateway Cluster).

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
