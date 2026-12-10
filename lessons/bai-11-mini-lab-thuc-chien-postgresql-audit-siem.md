# BÀI 11 (A–Z HANDS-ON LAB): Mini-Lab Thực chiến 3 Máy ảo — PostgreSQL + `pgaudit` + TLS 1.3 + SIEM (`rsyslog`) + NFS Archiving

- **Thuộc lộ trình:** [01-LO-TRINH-HOC-FULL.md](file:///d:/Engify/docs/security_db/01-LO-TRINH-HOC-FULL.md) — Phần 4: Thực hành Mini-Lab & Dự án Tốt nghiệp
- **Mức độ:** Thực hành tay trực tiếp trên máy cá nhân (VMware Workstation / VirtualBox) → Chuẩn hóa 100% kỹ năng hạ tầng triển khai Ngân hàng
- **Tài liệu liên quan trong máy:** [bai-02-networking-a-to-z.md](file:///d:/Engify/docs/security_db/lessons/bai-02-networking-a-to-z.md) | [00-TONG-HOP-DOC-NHANH-IMPERVA.md](file:///d:/Engify/docs/security_db/00-TONG-HOP-DOC-NHANH-IMPERVA.md)

---

## 1. Mục tiêu bài học & Vì sao BẮT BUỘC phải dựng Mini-Lab 3 VM trước khi đi làm dự án thật?

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>VM / OVA</strong> <em>(Virtual Machine / Open Virtual Appliance)</em>: Máy ảo và định dạng gói đóng gói sẵn máy ảo để import vào VMware/VirtualBox.</li>
    <li><strong>SI</strong> <em>(System Integrator)</em>: Công ty tích hợp hệ thống triển khai giải pháp bảo mật cho Ngân hàng.</li>
    <li><strong>GUI</strong> <em>(Graphical User Interface)</em>: Giao diện đồ họa web quản trị (vd Imperva MX Web GUI).</li>
    <li><strong>Host-Only / CIDR</strong> <em>(Classless Inter-Domain Routing)</em>: Mạng ảo nội bộ khép kín giữa các VM &amp; máy thật, viết gọn dải mạng dạng <code>/24</code>.</li>
    <li><strong>TCP / TLS 1.3</strong> <em>(Transmission Control Protocol / Transport Layer Security)</em>: Giao thức truyền vận tin cậy và chuẩn mã hóa đường truyền mới nhất.</li>
    <li><strong>pgaudit / DDL</strong> <em>(PostgreSQL Audit Extension / Data Definition Language)</em>: Tiện ích kiểm toán chi tiết của PostgreSQL và nhóm lệnh đổi cấu trúc bảng (<code>CREATE/DROP</code>).</li>
    <li><strong>SPAN</strong> <em>(Switched Port Analyzer)</em>: Chế độ nhân bản lưu lượng mạng thụ động từ Switch sang cảm biến (bó tay trước TLS 1.3).</li>
    <li><strong>SIEM / NFSv4</strong> <em>(Security Information and Event Management / Network File System v4)</em>: Hệ thống gom log cảnh báo realtime &amp; giao thức chia sẻ kho lưu trữ dài hạn qua TCP 2049.</li>
  </ul>
</div>

Nhiều bạn mới học DB Security thường bị kẹt ở một suy nghĩ sai lầm: *"Em chưa có file OVA cài đặt hay bản quyền (license) Imperva chính hãng nên không thể thực hành được!"*

Thực tế khi bạn đi làm **Kỹ sư Triển khai & Tích hợp DB Security** tại các công ty SI hoặc Ngân hàng, **85% công việc hiện trường là thao tác hạ tầng Linux, Mạng, Firewall, TLS, CSDL, Syslog/SIEM và NFS Storage**. Giao diện Web MX của Imperva rất trực quan — nếu nền hạ tầng của bạn vững, bạn chỉ mất 2–3 ngày để làm chủ GUI của hãng. Ngược lại, nếu bạn chưa từng tự tay:
- Gõ `firewall-cmd` mở đúng cổng TCP `5432` / `514` / `2049` và kiểm chứng bằng `nc -zv`,
- Tự tay bắt gói tin bằng `tcpdump` để thấy sự khác biệt sống còn giữa **SQL chạy trần (Plaintext)** và **SQL bọc TLS 1.3 (Encrypted)**,
- Tự tay cấu hình `rsyslog` đẩy log audit SQL realtime qua mạng về SIEM và mount kho lưu trữ NFS dài hạn,

thì khi đứng trước hệ thống Production 35 máy chủ DB của Ngân hàng, bạn sẽ hoàn toàn lúng túng mỗi khi gặp lỗi `Connection timed out`, `Permission denied`, hay `Permission denied on server.key`.

**Hoàn thành trọn vẹn 5 bài Lab trong tài liệu này, bạn sẽ tự tay làm chủ:**
1. **Lab 1 (Networking & Firewall):** Quy hoạch mạng Host-Only `192.168.56.0/24`, cấu hình IP tĩnh trên 3 VM Linux, kiểm soát tường lửa `firewalld` theo nguyên tắc *Default Deny*, và test thông cổng bằng `nc -zv`.
2. **Lab 2 (Database & Audit Engine):** Cài đặt **PostgreSQL 16**, tạo bảng dữ liệu nhạy cảm `customers_cards`, kích hoạt extension **`pgaudit`** để ghi vết chi tiết `READ`, `WRITE`, `DDL`, `ROLE`.
3. **Lab 3 (Packet Sniffing vs TLS 1.3 Proof):** Dùng **`tcpdump` & Wireshark** bắt gói tin SQL ở 2 chế độ: **(A) Tắt TLS** *(đọc trần trụi toàn bộ câu `SELECT` và số thẻ)* vs **(B) Bật TLS 1.3** *(mù hoàn toàn 100% trên đường dây mạng — chứng minh tận mắt vì sao SPAN bó tay và cần Imperva Agent!)*.
4. **Lab 4 (SIEM Forwarding & NFS Archiving):** Cấu hình **`rsyslog`** đẩy log audit SQL theo thời gian thực từ `VM2` sang `VM3` (SIEM Receiver), đồng thời cấu hình **NFSv4 Server** trên `VM3` và mount về `VM2` làm kho lưu trữ log dài hạn (Archiving).
5. **Lab 5 (4 Kịch bản Tấn công & Giám sát Realtime):** Diễn tập 4 hành vi nguy hiểm chuẩn kiểm toán Ngân hàng (Data Exfiltration, phá hoại `DROP TABLE`, leo thang quyền `ALTER ROLE SUPERUSER`, Brute-force đăng nhập) và xem cảnh báo nổ realtime trên `VM3`.

<div style="clear:both;"></div>

---

## 2. Giải phẫu Kiến thức & Thiết kế Mini-Lab 3 VM từ A–Z (Deep Dive)

### 2.1. Sơ đồ Kiến trúc Mini-Lab 3 Máy ảo

Toàn bộ Mini-Lab chỉ cần một chiếc laptop RAM **12GB–16GB** (3 VM chỉ tiêu tốn tổng cộng **5GB RAM**), chạy miễn phí 100% trên **VMware Workstation Pro** *(nay đã miễn phí cho cá nhân)* hoặc **Oracle VirtualBox**, sử dụng hệ điều hành **Rocky Linux 9 / AlmaLinux 9** *(tương thích 100% hệ sinh thái RHEL của Ngân hàng và thiết bị Imperva)*.

![Sơ đồ Mini-Lab 3 VM thực chiến PostgreSQL + pgaudit + TLS + SIEM + NFS](./assets/bai11-minilab-3vm-topology.svg)

### 2.2. Bảng Quy hoạch Tài nguyên, IP & Firewall Port Matrix cho Mini-Lab

Trước khi bấm nút tạo máy ảo, hãy tập thói quen của Kỹ sư Triển khai chuyên nghiệp: **luôn viết bảng Quy hoạch IP & Port Matrix ra giấy trước khi gõ lệnh!**

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:15%;">Máy ảo (Hostname)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:17%;">IP Host-Only (Tĩnh)</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:14%;">Tài nguyên</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:left; width:29%;">Dịch vụ cài đặt</th>
      <th style="padding:10px 10px; border:1px solid #334155; text-align:center; width:25%;">Port mở trên <code>firewalld</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong><code>vm1-client</code></strong></td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><code>192.168.56.10/24</code></td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;">1 vCPU • 1GB RAM</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><code>psql</code> client, <code>nc</code> (nmap-ncat), <code>openssl</code>, script tấn công Lab 5</td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 22 (SSH)</span></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 10px; border:1px solid #334155;"><strong><code>vm2-db</code></strong></td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><code>192.168.56.20/24</code></td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;">2 vCPU • 2GB RAM</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong>PostgreSQL 16</strong> + <strong><code>pgaudit</code></strong> + <strong>TLS 1.3</strong> + <code>rsyslog</code> forwarder + <code>tcpdump</code> + NFS client</td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 22, 5432</span></td>
    </tr>
    <tr>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong><code>vm3-siem</code></strong></td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><code>192.168.56.30/24</code></td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;">1 vCPU • 2GB RAM</td>
      <td style="padding:9px 10px; border:1px solid #334155;"><strong><code>rsyslog</code> Collector (SIEM)</strong> + <strong>NFSv4 Server</strong> (<code>/srv/nfs/db_archive</code>)</td>
      <td style="padding:9px 10px; border:1px solid #334155; text-align:center;"><span style="background:#2e1065; color:#ddd6fe; padding:2px 7px; border-radius:4px; font-weight:700;">TCP 22, 514, 6514, 2049</span></td>
    </tr>
  </tbody>
</table>

> **Mẹo cấu hình 2 card mạng trên mỗi VM (rất tiện khi tự học):**
> - **Card 1 (`NAT`):** Chỉ dùng tạm lúc đầu để `dnf install` tải gói phần mềm từ Internet (PostgreSQL, `pgaudit`, `tcpdump`, `nfs-utils`).
> - **Card 2 (`Host-Only` — subnet `192.168.56.0/24`):** Mạng nội bộ cố định giữa 3 VM và laptop thật của bạn (để bạn SSH bằng MobaXterm/Windows Terminal hoặc copy file `.pcap` ra mở bằng Wireshark trên Windows cực nhanh!).

### 2.3. Hiểu sâu 3 Cơ chế Cốt lõi sẽ chứng kiến trong Lab

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>NAT</strong> <em>(Network Address Translation)</em>: Chế độ card mạng ảo giúp VM mượn kết nối máy thật đi ra Internet tải gói phần mềm.</li>
    <li><strong>CSV</strong> <em>(Comma-Separated Values)</em>: Định dạng dữ liệu phân tách bằng dấu phẩy giúp SIEM parse tự động từng trường Audit.</li>
    <li><strong>DDL / DML / DCL</strong> <em>(Data Definition / Manipulation / Control Language)</em>: 3 nhóm lệnh SQL sửa cấu trúc bảng, sửa dữ liệu và cấp/thu hồi quyền.</li>
    <li><strong>ECDHE / PFS</strong> <em>(Ephemeral Elliptic Curve Diffie-Hellman / Perfect Forward Secrecy)</em>: Trao đổi khóa phiên dùng một lần trong TLS 1.3 khiến lộ Private Key cũng không giải mã được gói tin cũ.</li>
    <li><strong>PAN / PII</strong> <em>(Primary Account Number / Personally Identifiable Information)</em>: Số thẻ thanh toán và dữ liệu định danh cá nhân (CCCD, họ tên).</li>
    <li><strong>SOC / EPS</strong> <em>(Security Operations Center / Events Per Second)</em>: Trung tâm giám sát ATTT và đơn vị tính phí bản quyền SIEM theo số log/giây.</li>
    <li><strong>SoD</strong> <em>(Separation of Duties)</em>: Tách biệt trách nhiệm — log lưu độc lập ngoài DB Server để DBA không tự xóa được.</li>
  </ul>
</div>

1. **Tại sao dùng `pgaudit` thay vì chỉ bật `log_statement = 'all'` của PostgreSQL?**
   - `log_statement = 'all'` chỉ ghi thô chuỗi lệnh gửi vào. Nếu ai đó chạy một đoạn `DO $$ ... $$` hoặc hàm lồng (*Stored Procedure*) âm thầm đọc bảng `customers_cards`, `log_statement` chỉ thấy tên hàm mà **không thấy đối tượng bảng bị tác động**.
   - **`pgaudit`** hook sâu vào tầng thực thi của PostgreSQL, ghi ra định dạng chuẩn CSV có cấu trúc: `AUDIT: SESSION,<stmt_id>,<substmt_id>,<class>,<command>,<object_type>,<object_name>,<statement>,<parameter>`. Nhờ đó SIEM có thể parse tự động đúng loại lệnh (`READ`, `WRITE`, `DDL`, `ROLE`) và đúng tên bảng!
2. **Tại sao Lab 3 (TLS 1.3 vs `tcpdump`) là bài thực hành "mở mắt" nhất của cả khóa học?**
   - Ở **Chế độ A (`ssl = off`)**: Gói tin TCP port `5432` truyền chữ trần hoàn toàn → `tcpdump` ở giữa đường mạng thấy nguyên câu `SELECT card_number, cvv FROM customers_cards` cùng dữ liệu thẻ trả về!
   - Ở **Chế độ B (`ssl = on` + `TLSv1.3`)**: TLS 1.3 bắt buộc sử dụng thuật toán trao đổi khóa **ECDHE (Perfect Forward Secrecy — PFS)**. Mỗi phiên kết nối sinh ra một khóa phiên tạm thời hoàn toàn mới; kể cả khi bạn copy file `server.key` (Private Key) của PostgreSQL nạp vào Wireshark, Wireshark cũng **KHÔNG THỂ giải mã được gói tin trên mạng**!
   - Nhưng trong lúc `tcpdump` mù hoàn toàn thì **`pgaudit` trên `VM2` (tương đương Imperva Agent trên DB Server)** vẫn ghi rõ 100% câu SQL và đẩy realtime về `VM3` (SIEM)!
3. **Tại sao vừa đẩy Syslog realtime vừa phải mount NFS Archiving?**
   - **SIEM (`rsyslog` TCP `514` / TLS `6514`)** phục vụ **SOC giám sát & cảnh báo thời gian thực** (thường chỉ lưu nóng 30–90 ngày vì license SIEM tính theo EPS/GB rất đắt).
   - **NFS Archive (`TCP 2049`)** phục vụ **lưu trữ dài hạn 3–5 năm** theo quy định Thông tư 09/50 của NHNN & PCI-DSS, chi phí lưu trữ rẻ hơn hàng chục lần và đảm bảo tách biệt khỏi máy chủ DB (đáp ứng *Separation of Duties*).

<div style="clear:both;"></div>

---

### 2.4. Giải phẫu Bản chất Hạ tầng Ảo hóa Lab, PKI Tự ký & Hàng đợi Log Rsyslog

Để khi tự dựng Lab (hoặc bước vào Data Center thật của Ngân hàng) bạn **không bao giờ phải gõ lệnh theo kiểu "copy-paste cầu may"**, hãy cùng bóc tách tận gốc 3 cơ chế nền tảng đang âm thầm vận hành dưới 3 chiếc máy ảo của bạn.

#### A. Bản chất 3 Chế độ Mạng Ảo hóa (`vSwitch` trong VMware Workstation / VirtualBox)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>vSwitch</strong> <em>(Virtual Switch)</em>: Bộ chuyển mạch mạng ảo chạy bằng phần mềm bên trong Hypervisor (VMware/VirtualBox) để nối các card mạng ảo của VM.</li>
    <li><strong>SNAT</strong> <em>(Source Network Address Translation)</em>: Kỹ thuật đổi IP nguồn của VM sang IP máy thật khi đi ra Internet.</li>
    <li><strong>MAC / 802.1X</strong>: Địa chỉ phần cứng card mạng Lớp 2 và cơ chế kiểm soát xác thực cổng Switch doanh nghiệp.</li>
    <li><strong>DHCP</strong> <em>(Dynamic Host Configuration Protocol)</em>: Dịch vụ tự động cấp phát địa chỉ IP động cho thiết bị mạng.</li>
  </ul>
</div>

Khi bạn cài VMware Workstation hoặc VirtualBox lên laptop Windows, phần mềm ảo hóa (**Hypervisor**) tạo ra các **Switch ảo (`vSwitch`)** chạy ngay trong bộ nhớ RAM của laptop. Việc chọn **NAT**, **Host-Only** hay **Bridged** thực chất là bạn đang chọn **cắm dây mạng của VM vào chiếc `vSwitch` nào**:

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:17%;">Chế độ Mạng ảo</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:31%;">Bản chất đấu nối dưới Hypervisor</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:26%;">Ai gọi được cho Ai?</th>
      <th style="padding:9px 10px; border:1px solid #334155; text-align:left; width:26%;">Đánh giá cho Lab Bảo mật</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:2px 7px; border-radius:4px; font-weight:700;">NAT</span><br><em>(vmnet8)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hypervisor dựng 1 <strong>Router NAT ảo</strong> đứng chắn trước VM, dùng kỹ thuật <strong>SNAT</strong> mượn IP của laptop thật để đi ra Internet.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">VM ra Internet tốt; nhưng Host hoặc các VM (ở chế độ NAT riêng của VirtualBox) <strong>khó gọi ngược vào nhau</strong> nếu không mở Port Forwarding.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chỉ nên gắn làm <strong>Card 1 tạm thời</strong> để chạy <code>dnf install</code> tải gói phần mềm từ Internet!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:2px 7px; border-radius:4px; font-weight:700;">Host-Only</span><br><em>(vmnet1 / vboxnet0)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Một chiếc <code>vSwitch</code> <strong>phòng thí nghiệm đóng kín 100%</strong>, KHÔNG nối dây ra Wi-Fi/Router vật lý — chỉ nối 3 VM với 1 card mạng ảo trên máy Host (<code>192.168.56.1</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>VM1 ↔ VM2 ↔ VM3 ↔ Laptop Host</code> thông nhau 100% tốc độ nội bộ; <strong>cô lập tuyệt đối</strong> với mạng công ty/Internet.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>CHUẨN VÀNG cho Lab Bảo mật!</strong> Đổi Wi-Fi quán cà phê hay lên công ty IP vẫn cố định <code>192.168.56.x</code>; chạy Brute-force Lab 5 không bao giờ làm nổ chuông SOC công ty!</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:2px 7px; border-radius:4px; font-weight:700;">Bridged</span><br><em>(vmnet0)</em></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Hypervisor "bắc cầu Lớp 2" nối thẳng card mạng ảo của VM xuống card Wi-Fi/LAN thật — VM xin IP trực tiếp từ Router vật lý như 1 laptop thứ hai.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mọi máy tính khác trong mạng LAN thật đều thấy và quét được VM (và ngược lại).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Tránh dùng cho Lab này:</strong> Đổi Wi-Fi là đổi dải IP làm vỡ sạch cấu hình <code>pg_hba.conf</code>; mạng Bank bật <code>802.1X / Port Security</code> sẽ khóa cổng ngay khi thấy MAC ảo lạ!</td>
    </tr>
  </tbody>
</table>

---

#### B. Bản chất `pg_hba.conf` ("First-Match Wins") & Chuỗi Chứng chỉ X.509 (`server.key` + `server.crt`) trên PostgreSQL

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>HBA</strong> <em>(Host-Based Authentication)</em>: Tệp kiểm soát quyền truy cập mức kết nối của PostgreSQL (<code>pg_hba.conf</code>).</li>
    <li><strong>PKI / CA</strong> <em>(Public Key Infrastructure / Certificate Authority)</em>: Hạ tầng khóa công khai và Cơ quan ký phát chứng chỉ số.</li>
    <li><strong>X.509</strong>: Chuẩn định dạng chứng chỉ số quốc tế chứa Public Key, danh tính <code>CN</code>, thời hạn &amp; chữ ký CA.</li>
    <li><strong>SCRAM-SHA-256</strong>: Giao thức xác thực mật khẩu hỏi-đáp có muối (salt) an toàn, thay thế MD5 cũ đã lỗi thời.</li>
  </ul>
</div>

1. **Bản chất luồng kiểm tra trong `pg_hba.conf` — Quy tắc Sống còn "First-Match Wins":**
   - Mỗi khi `VM1` mở kết nối TCP tới cổng `5432`, tiến trình `postgres` đọc tệp `/var/lib/pgsql/16/data/pg_hba.conf` **tuần tự từng dòng từ trên xuống dưới**.
   - Ngay khi gặp **dòng ĐẦU TIÊN** thỏa mãn đồng thời 4 điều kiện `(TYPE, DATABASE, USER, ADDRESS)`, PostgreSQL **chốt ngay `METHOD` của dòng đó và DỪNG KHÔNG ĐỌC CÁC DÒNG DƯỚI NỮA!**
   - **Phân biệt 3 từ khóa `TYPE` cực kỳ dễ nhầm:**
     - `host`: Khớp **CẢ kết nối không mã hóa (plaintext) LẪN kết nối TLS**! Nếu bạn để `host bank_demo all 192.168.56.10/32 scram-sha-256` ở trên đầu, kẻ tấn công chỉ cần truyền `sslmode=disable` là vẫn đăng nhập trần trụi được!
     - `hostssl`: **Chỉ khớp khi Client hoàn tất TLS Handshake thành công** — mọi kết nối plaintext bị gạt bỏ ngay lập tức, không bao giờ cho phép lọt mật khẩu hay SQL bản rõ ra dây mạng.
     - `hostnossl`: Chỉ khớp kết nối không mã hóa — thường dùng kèm `reject` (`hostnossl all all 0.0.0.0/0 reject`) để chặn tường minh từ đầu file.
   - *Quy tắc vàng xếp thứ tự:* Luôn đặt luật **cụ thể / chặt nhất (`hostnossl ... reject`, `hostssl ... /32`) lên trên**, luật rộng (`/24`, `all`) xuống dưới!

2. **Bản chất Chuỗi Chứng chỉ X.509 & Lý do PostgreSQL ép `chmod 600 server.key`:**
   - Khi chạy lệnh `openssl req -new -x509 ...` ở Lab 3B, OpenSSL sinh ra đúng **1 cặp bất đối xứng**:
     - **`server.key` (Private Key — Khóa bí mật):** Ở lại mãi mãi trên `VM2`, **không bao giờ truyền qua mạng**. Trong TLS 1.3, PostgreSQL dùng nó để **ký số lên tham số trao đổi khóa tạm thời ECDHE**, chứng minh với client rằng *"tôi thật sự là chủ nhân của chứng chỉ này"*.
     - **`server.crt` (X.509 Public Certificate — Chứng chỉ công khai):** Gửi công khai sang `VM1` ngay lúc bắt tay TLS, chứa **Public Key**, tên định danh `CN=vm2-db.banklab.local`, hạn 365 ngày và chữ ký số.
   - **Khác biệt giữa Lab (Self-Signed) và Ngân hàng thật (Enterprise PKI Chain):**
     - Trong Lab 3B, ta dùng **Self-Signed Cert** (chính `VM2` tự ký cho mình — giống tự in thẻ căn cước), nên client `VM1` dùng `sslmode=require` (đảm bảo **mã hóa 100% đường truyền bằng TLS 1.3**, nhưng chưa xác minh được kẻ giả mạo MITM).
     - Ở Ngân hàng thật, đội PKI có chuỗi tin cậy **`Bank Root CA → Issuing CA → DB Server Cert`**. Khi cài sẵn `Bank Root CA` lên App Server và bật **`sslmode=verify-full`**, client vừa mã hóa TLS 1.3 vừa kiểm tra chữ ký CA và đối chiếu khớp từng ký tự tên miền (`CN / SAN`) của DB Server — triệt tiêu 100% tấn công giả mạo!
   - **Tại sao PostgreSQL TỪ CHỐI khởi động nếu `server.key` rộng hơn `0600`?**
     - Trong hệ thống quyền Linux (`owner / group / others`), quyền `0644` (`-rw-r--r--`) cho phép **mọi user thường trên máy Linux** (ví dụ user chạy ứng dụng phụ, monitoring agent) đọc được file `server.key`. Chỉ cần lộ `server.key`, kẻ xấu có thể dựng một máy chủ DB giả mạo ký hợp lệ đúng chứng chỉ của bạn!
     - Do đó, mã nguồn lõi của PostgreSQL chủ động kiểm tra bit quyền bằng lời gọi hệ thống `stat()`: nếu chủ sở hữu là `postgres` mà bất kỳ bit quyền nào của Group hoặc Others khác `0` (`mode & 0077 != 0`), PostgreSQL sẽ **từ chối khởi động ngay lập tức** (`FATAL: private key file "server.key" has group or world access`) để ép kỹ sư khóa chặt file khóa về `0600` (`-rw-------`).

<div style="clear:both;"></div>

---

#### C. Bản chất Kiến trúc Đường ống `rsyslog`: Tại sao Disk-Assisted Queue Cứu Sống Audit Log khi SIEM Sập?

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DA Queue</strong> <em>(Disk-Assisted Queue)</em>: Hàng đợi lai RAM + Đĩa cứng của <code>rsyslog</code> giúp tự động tràn log xuống đĩa khi SIEM mất kết nối.</li>
    <li><strong>imuxsock / imfile</strong> <em>(Input Module Unix Socket / File)</em>: Mô-đun nhận log từ socket cục bộ <code>/dev/log</code> hoặc đọc theo đuôi file log trên đĩa.</li>
    <li><strong>omfwd</strong> <em>(Output Module Forward)</em>: Mô-đun truyền tải đẩy bản tin Syslog qua mạng (TCP/TLS/UDP) tới SIEM đích.</li>
    <li><strong>FIFO</strong> <em>(First-In, First-Out)</em>: Thứ tự đẩy bù log vào trước ra trước để SIEM giữ chuẩn trình tự thời gian sự kiện.</li>
  </ul>
</div>

Nhiều người mới tưởng `rsyslog` chỉ đơn giản "đọc 1 dòng log rồi bắn thẳng qua card mạng". Nếu thiết kế đơn giản như vậy thì chỉ cần máy chủ SIEM (`VM3`) khởi động lại 5 phút để vá lỗi bảo mật, toàn bộ log Audit SQL trên `VM2` trong 5 phút đó sẽ **bốc hơi vĩnh viễn**!

Thực tế, bên trong `rsyslog` là một **đường ống xử lý bất đồng bộ 4 tầng** (giống hệt cơ chế đệm của Imperva Agent & Gateway trên hệ thống thật):

1. **Tầng 1 — Input Modules (`imuxsock` / `imjournal` / `imfile`):**
   - Khi PostgreSQL cấu hình `syslog_facility = 'LOCAL0'`, nó ghi sự kiện `pgaudit` vào socket cục bộ của Linux (`imuxsock`/`imjournal`). (Trong trường hợp ứng dụng chỉ ghi ra file `.log` riêng, ta dùng `imfile` để theo dõi đuôi file kèm *state file* nhớ chính xác byte cuối đã đọc kể cả khi restart service).
2. **Tầng 2 — Main Message Queue (Hàng đợi Chính trong RAM):**
   - Mọi sự kiện từ các Input đổ vào vùng đệm RAM trung tâm để hấp thụ các cơn bão truy vấn đột ngột (*burst traffic*) mà không làm chậm PostgreSQL, sau đó đi qua bộ lọc **RainerScript** (`if $syslogfacility-text == 'local0' then ...`) để tách riêng luồng Audit DB.
3. **Tầng 3 — Action Queue có Hỗ trợ Đĩa (*Disk-Assisted Queue — DA Queue*):**
   - Đây chính là "chiếc két sắt tạm thời" quyết định đẳng cấp sản xuất (Production-grade):
     - **Lúc bình thường (`VM3` online):** Log đi qua hàng đợi RAM (`queue.type="LinkedList"`) với tốc độ hàng trăm nghìn sự kiện/giây, độ trễ dưới 1 mili-giây.
     - **Lúc sự cố (`VM3` tắt nguồn bảo trì hoặc đứt mạng 2 giờ):** Đầu ra `omfwd` báo không gửi được và kích hoạt thử lại vô hạn (`action.resumeRetryCount="-1"`). Hàng đợi RAM bắt đầu đầy dần; ngay khi chạm **ngưỡng tràn (*High Watermark*, mặc định ~80%)**, `rsyslog` tự động **ghi tràn toàn bộ log mới xuống thư mục spool trên ổ cứng** (`/var/lib/rsyslog/fwd_siem_db.00000001...`, tối đa theo `queue.maxDiskSpace="1g"`).
     - **Lúc hồi phục (`VM3` bật lại):** Ngay giây đầu tiên cổng `TCP 514/6514` mở lại, `rsyslog` tự động đọc tuần tự từ đĩa theo đúng thứ tự **FIFO** và **bắn bù toàn bộ log đã tích trữ sang SIEM**, sau đó tự xóa file đệm tạm — đảm bảo **0% mất mát bằng chứng kiểm toán!**
4. **Tầng 4 — Output Module (`omfwd`):**
   - Thực thi kết nối mạng TCP hoặc TLS (`StreamDriver="gtls"`) đẩy dữ liệu sạch sẽ về `192.168.56.30:514/6514`.

<div style="clear:both;"></div>

---

## 3. Ánh xạ Trực tiếp Mini-Lab sang Dự án Imperva DAM / DSF Ngân hàng

Khi đi phỏng vấn, bạn hoàn toàn có thể kể về hệ thống Mini-Lab 3 VM này và ánh xạ 1:1 sang kiến trúc Imperva thật như sau:

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thành phần trong Mini-Lab</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:34%;">Tương đương trên Imperva DAM / DSF</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:38%;">Kỹ năng thực chiến luyện được</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>VM1</code> (<code>psql</code> + Attack scripts)</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>App Server / DBA Jump Host / Insider</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Viết kịch bản kiểm thử nghiệm thu (<strong>UAT / ATP Test Cases</strong>)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><code>VM2</code> — <code>pgaudit</code> trên PostgreSQL</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Imperva DB Agent (Global Mode)</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Cơ chế đọc SQL sau khi giải mã TLS 1.3 &amp; bắt cả Local Login DBA</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>tcpdump</code> / Wireshark trên card mạng</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Imperva Gateway chế độ SPAN / Sniffing</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Troubleshoot rớt gói, kiểm tra TLS 1.3 PFS, chứng minh giới hạn của SPAN</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><code>VM2</code> <code>rsyslog</code> → <code>VM3</code> TCP 514/6514</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Imperva MX/GW → SIEM (QRadar / Splunk)</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Tích hợp Syslog TCP/TLS, lọc log chống Noise, đảm bảo toàn vẹn log</td>
    </tr>
    <tr>
      <td style="padding:9px 12px; border:1px solid #334155;"><code>VM3</code> NFSv4 (<code>/srv/nfs/db_archive</code>)</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>NAS / SAN Archiving (Lưu trữ 3–5 năm)</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Mount NFS bền vững qua <code>/etc/fstab</code>, xử lý phân quyền &amp; tự động nén log</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:9px 12px; border:1px solid #334155;"><code>firewalld</code> trên cả 3 VM</td>
      <td style="padding:9px 12px; border:1px solid #334155;"><strong>Internal Stateful Firewall Ngân hàng</strong></td>
      <td style="padding:9px 12px; border:1px solid #334155;">Mở đúng cổng theo Port Matrix &amp; phân biệt <code>timed out</code> vs <code>refused</code></td>
    </tr>
  </tbody>
</table>

### 3.1. Cách tiếp cận Imperva Partner Portal & OVA Lab chính hãng khi vào Công ty SI / Đối tác

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>DAM / DSF</strong> <em>(Database Activity Monitoring / Data Security Fabric)</em>: Hệ thống giám sát hoạt động CSDL &amp; nền tảng bảo mật dữ liệu hợp nhất Imperva.</li>
    <li><strong>NFR</strong> <em>(Not-For-Resale License)</em>: Bản quyền dùng thử/nội bộ hãng cấp cho đối tác SI để dựng Lab và đào tạo (không dùng thương mại).</li>
    <li><strong>PoC</strong> <em>(Proof of Concept)</em>: Giai đoạn triển khai thử nghiệm chứng minh năng lực giải pháp trước khi Ngân hàng ký hợp đồng.</li>
    <li><strong>ESXi / vCPU</strong> <em>(VMware Hypervisor / Virtual CPU)</em>: Nền tảng ảo hóa máy chủ doanh nghiệp và số nhân CPU ảo cấp cho từng VM.</li>
    <li><strong>UAT / ATP</strong> <em>(User Acceptance Testing / Acceptance Test Procedure)</em>: Kiểm thử &amp; quy trình nghiệm thu bàn giao dự án với khách hàng.</li>
    <li><strong>NAS / SAN</strong> <em>(Network Attached Storage / Storage Area Network)</em>: Hệ thống lưu trữ dữ liệu tập trung dùng cho Archiving log 3–5 năm.</li>
  </ul>
</div>

Khi bạn chính thức gia nhập một công ty tích hợp hệ thống (SI) là đối tác của **Thales / Imperva** (hoặc đội An ninh thông tin của Ngân hàng có mua bản quyền), đây là lộ trình 4 bước để tiếp cận môi trường Lab chính hãng:
1. **Tạo tài khoản Đối tác (Thales / Imperva Partner Portal):** Dùng email công ty (`@company.com`) đăng ký tài khoản trên **Imperva Partner Portal** và **Customer Support Portal** (`https://support.imperva.com`).
2. **Học & thi chứng chỉ trên Imperva University:** Trên cổng đào tạo chính hãng có sẵn các khóa kỹ thuật kèm phòng lab ảo chạy trực tiếp trên trình duyệt (*Hands-on Virtual Labs*) cho **SecureSphere DAM `v14.x`** và **DSF Hub (Sonar)**.
3. **Tải bộ cài OVA Lab (MX + Gateway + Agent):** Đối tác ủy quyền được cấp quyền tải các file `.ova` (cho VMware ESXi / Workstation) và **Evaluation / NFR License (Not-For-Resale)** dùng thử 30–90 ngày để dựng PoC (Proof of Concept) nội bộ.
4. **Cấu hình tối thiểu cho 1 cụm Lab OVA Imperva thật:** 1 máy chủ ESXi (hoặc Workstation RAM 32GB+) gồm: `MX` (4 vCPU, 16GB RAM) + `Gateway` (4 vCPU, 8–16GB RAM) + `DB Server` (2 vCPU, 4GB RAM cài Imperva Agent). Toàn bộ kiến thức IP, Port Matrix, TLS, Syslog, NFS bạn luyện ở Bài 11 này sẽ được áp dụng **nguyên xi 100%** lên cụm OVA thật đó!

<div style="clear:both;"></div>

---

## 4. Hướng dẫn Thực hành Chi tiết 5 Bài Lab (Copy-Paste Chạy Thực tế)

*(Các lệnh dưới đây chuẩn hóa cho **Rocky Linux 9 / AlmaLinux 9**. Nếu bạn dùng Ubuntu 22.04/24.04, chỉ cần đổi `dnf` → `apt` và `firewall-cmd` → `ufw`.)*

---

### LAB 1: Cấu hình Mạng Host-Only, IP Tĩnh, Firewall & Kiểm tra Thông cổng

#### Bước 1.1: Kiểm tra tên card mạng Host-Only và gán IP tĩnh bằng `nmcli`
Chạy trên từng VM (giả sử card Host-Only là `ens224` hoặc `enp0s8` — kiểm tra trước bằng `nmcli device status`):

```bash
# Kiểm tra danh sách card mạng hiện có
nmcli device status
```

**Trên `VM1` (`192.168.56.10/24`):**
```bash
sudo hostnamectl set-hostname vm1-client
sudo nmcli con mod "enp0s8" ipv4.addresses 192.168.56.10/24 ipv4.method manual autoconnect yes
sudo nmcli con up "enp0s8"
sudo dnf install -y nmap-ncat postgresql openssl
```

**Trên `VM2` (`192.168.56.20/24`):**
```bash
sudo hostnamectl set-hostname vm2-db
sudo nmcli con mod "enp0s8" ipv4.addresses 192.168.56.20/24 ipv4.method manual autoconnect yes
sudo nmcli con up "enp0s8"
sudo dnf install -y nmap-ncat tcpdump rsyslog nfs-utils
```

**Trên `VM3` (`192.168.56.30/24`):**
```bash
sudo hostnamectl set-hostname vm3-siem
sudo nmcli con mod "enp0s8" ipv4.addresses 192.168.56.30/24 ipv4.method manual autoconnect yes
sudo nmcli con up "enp0s8"
sudo dnf install -y nmap-ncat rsyslog nfs-utils
```

#### Bước 1.2: Cấu hình `firewalld` mở đúng Port theo Port Matrix

```bash
# --- CHẠY TRÊN VM2 (192.168.56.20) ---
sudo systemctl enable --now firewalld
sudo firewall-cmd --permanent --add-port=5432/tcp
sudo firewall-cmd --reload
sudo firewall-cmd --list-ports
# Kết quả chuẩn: 5432/tcp

# --- CHẠY TRÊN VM3 (192.168.56.30) ---
sudo systemctl enable --now firewalld
sudo firewall-cmd --permanent --add-port=514/tcp
sudo firewall-cmd --permanent --add-port=6514/tcp
sudo firewall-cmd --permanent --add-port=2049/tcp
sudo firewall-cmd --permanent --add-service=nfs
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
```

#### Bước 1.3: Nghiệm thu thông mạng & thông cổng bằng `ping` và `nc -zv`

```bash
# Chạy từ VM1 kiểm tra sang VM2 và VM3
ping -c 3 192.168.56.20
ping -c 3 192.168.56.30

# Thử test cổng 5432 trước khi cài Postgres (Sẽ thấy "Connection refused" -> chứng tỏ Firewall ĐÃ MỞ!)
nc -zv -w 3 192.168.56.20 5432
# Output: Ncat: Connection refused.  <-- Firewall đã thông, chỉ vì Postgres chưa chạy!

# Thử test cổng chưa mở (vd 9999) để thấy sự khác biệt
nc -zv -w 3 192.168.56.20 9999
# Output: Ncat: No route to host (hoặc Timed out nếu DROP) <-- Firewall đang CHẶN!
```

---

### LAB 2: Cài PostgreSQL 16 + Tạo Bảng Dữ liệu Nhạy cảm + Bật `pgaudit` trên `VM2`

#### Bước 2.1: Cài đặt PostgreSQL 16 và gói mở rộng `pgaudit` (Chạy trên `VM2`)

```bash
# Thêm kho cài đặt chính thức PGDG cho Rocky/AlmaLinux 9
sudo dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-9-x86_64/pgdg-redhat-repo-latest.noarch.rpm
sudo dnf -qy module disable postgresql

# Cài PostgreSQL 16 Server và extension pgaudit16
sudo dnf install -y postgresql16-server postgresql16-contrib pgaudit_16

# Khởi tạo cụm DB lần đầu
sudo /usr/pgsql-16/bin/postgresql-16-setup initdb
sudo systemctl enable --now postgresql-16
```

#### Bước 2.2: Cấu hình PostgreSQL lắng nghe trên mạng & kích hoạt `pgaudit`

Mở file `/var/lib/pgsql/16/data/postgresql.conf` và thêm/chỉnh các tham số cuối file:

```bash
sudo tee -a /var/lib/pgsql/16/data/postgresql.conf <<'EOF'

# === MINI-LAB DB SECURITY CONFIG ===
listen_addresses = '*'
port = 5432

# Bật extension pgaudit & ghi log chi tiết ra syslog + file
shared_preload_libraries = 'pgaudit'
pgaudit.log = 'read, write, ddl, role'
pgaudit.log_catalog = off
pgaudit.log_parameter = on
pgaudit.log_relation = on

# Ghi thêm sự kiện đăng nhập thành công / thất bại (bắt Brute-force!)
log_connections = on
log_disconnections = on
log_line_prefix = '%m [%p] user=%u db=%d app=%a client=%h '

# Gửi bản sao log sang hệ thống syslog local0 để rsyslog đẩy sang SIEM VM3
log_destination = 'stderr,syslog'
syslog_facility = 'LOCAL0'
syslog_ident = 'postgres'
EOF
```

Cho phép `VM1` (`192.168.56.10`) kết nối vào `VM2` trong `/var/lib/pgsql/16/data/pg_hba.conf`:

```bash
# Chế độ A (Lab 3A): tạm cho phép host (chưa ép TLS) để test bắt gói tin chữ trần
echo "host    bank_demo    all    192.168.56.10/32    scram-sha-256" | sudo tee -a /var/lib/pgsql/16/data/pg_hba.conf

# Khởi động lại PostgreSQL để nạp shared_preload_libraries = 'pgaudit'
sudo systemctl restart postgresql-16
sudo ss -tulpn | grep 5432
# Kết quả chuẩn: LISTEN ... 0.0.0.0:5432 ... users:(("postgres",...))
```

#### Bước 2.3: Tạo Database `bank_demo`, User và Bảng Nhạy cảm `customers_cards`

```bash
sudo -u postgres psql <<'SQL'
CREATE DATABASE bank_demo;
CREATE USER app_user WITH PASSWORD 'AppUser@2026!';
CREATE USER junior_dba WITH PASSWORD 'JuniorDba@2026!';

\c bank_demo

-- Kích hoạt extension pgaudit trong DB bank_demo
CREATE EXTENSION IF NOT EXISTS pgaudit;

-- Tạo bảng dữ liệu nhạy cảm (PII + PAN thẻ tín dụng)
CREATE TABLE customers_cards (
    customer_id SERIAL PRIMARY KEY,
    full_name   VARCHAR(100) NOT NULL,
    cccd_number VARCHAR(20)  NOT NULL,
    card_pan    VARCHAR(25)  NOT NULL,
    balance_vnd BIGINT       NOT NULL
);

INSERT INTO customers_cards (full_name, cccd_number, card_pan, balance_vnd) VALUES
('Nguyen Van An',  '001092001122', '4532-1198-7765-0011', 250000000),
('Tran Thi Binh',  '079195003344', '5412-7590-8821-4490', 890000000),
('Le Hoang Cuong', '048088005566', '4111-1111-2222-9988', 1500000000);

-- Cấp quyền tối thiểu cho app_user và junior_dba (chưa phải superuser)
GRANT SELECT, INSERT, UPDATE ON customers_cards TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON customers_cards TO junior_dba;
SQL
```

Kiểm tra nhanh từ `VM1`:
```bash
PGPASSWORD='AppUser@2026!' psql -h 192.168.56.20 -U app_user -d bank_demo -c "SELECT * FROM customers_cards;"
```
Nếu thấy 3 dòng khách hàng hiển thị ra màn hình → **Lab 2 hoàn thành 100%!**

---

### LAB 3: Bắt gói tin SQL bằng `tcpdump` / Wireshark — Chế độ A (Tắt TLS) vs Chế độ B (Bật TLS 1.3)

Đây là phần trực quan và "đắt giá" nhất giúp bạn hiểu bản chất tại sao Ngân hàng hiện đại **không thể chỉ dùng SPAN**.

#### Chế độ A: Tắt TLS (`ssl = off`) — Bắt gói tin SQL chữ trần (Plaintext)

1. **Mở Terminal 1 trên `VM2`** — bắt gói tin trên card Host-Only (`enp0s8`) vào file `.pcap` và in luôn ASCII (`-A`):
```bash
sudo tcpdump -i enp0s8 port 5432 -nn -A -s 0 -w /tmp/lab3a_plaintext.pcap
```
*(Muốn vừa nhìn trực tiếp chữ trần trên màn hình vừa thử, bỏ cờ `-w /tmp/lab3a_plaintext.pcap`.)*

2. **Mở Terminal trên `VM1`** — chạy truy vấn đọc bảng nhạy cảm:
```bash
PGPASSWORD='AppUser@2026!' psql "host=192.168.56.20 dbname=bank_demo user=app_user sslmode=disable" \
  -c "SELECT full_name, card_pan, balance_vnd FROM customers_cards;"
```

3. **Quay lại `VM2` bấm `Ctrl+C`** dừng `tcpdump`, rồi soi nội dung file bắt được:
```bash
strings /tmp/lab3a_plaintext.pcap | grep -E "SELECT|4532-|Nguyen Van An"
```
**Kết quả bạn sẽ giật mình tận mắt thấy:**
```text
SELECT full_name, card_pan, balance_vnd FROM customers_cards;
Nguyen Van An
4532-1198-7765-0011
Tran Thi Binh
5412-7590-8821-4490
```
👉 **Nhận xét Chế độ A:** Khi không bật TLS, toàn bộ câu lệnh SQL **và toàn bộ số thẻ tín dụng PAN** bay trần trụi trên dây mạng! Cổng SPAN đọc được hết, nhưng đồng thời hệ thống vi phạm nghiêm trọng chuẩn bảo mật PCI-DSS (bắt buộc mã hóa đường truyền).

---

#### Chế độ B: Bật TLS 1.3 (`ssl = on`, `ssl_min_protocol_version = 'TLSv1.3'`) — Chứng minh SPAN "mù 100%"!

1. **Tạo chứng chỉ TLS tự ký (Self-signed Cert) trên `VM2`:**
```bash
sudo -u postgres openssl req -new -x509 -days 365 -nodes -text \
  -out /var/lib/pgsql/16/data/server.crt \
  -keyout /var/lib/pgsql/16/data/server.key \
  -subj "/CN=vm2-db.banklab.local"

# BẮT BUỘC: PostgreSQL sẽ TỪ CHỐI khởi động nếu quyền file server.key không phải 0600!
sudo chmod 600 /var/lib/pgsql/16/data/server.key
sudo chown postgres:postgres /var/lib/pgsql/16/data/server.crt /var/lib/pgsql/16/data/server.key
```

2. **Bật TLS 1.3 trong `postgresql.conf` và bắt buộc `hostssl` trong `pg_hba.conf`:**
```bash
sudo tee -a /var/lib/pgsql/16/data/postgresql.conf <<'EOF'

# === CHẾ ĐỘ B: BẮT BUỘC TLS 1.3 (PFS / ECDHE) ===
ssl = on
ssl_cert_file = 'server.crt'
ssl_key_file = 'server.key'
ssl_min_protocol_version = 'TLSv1.3'
EOF

# Đổi dòng host cũ sang hostssl (từ chối mọi kết nối không mã hóa!)
sudo sed -i 's/^host    bank_demo/hostssl bank_demo/' /var/lib/pgsql/16/data/pg_hba.conf
sudo systemctl restart postgresql-16
```

3. **Bắt lại gói tin bằng `tcpdump` trên `VM2`:**
```bash
sudo tcpdump -i enp0s8 port 5432 -nn -s 0 -w /tmp/lab3b_tls13.pcap
```

4. **Chạy lại đúng câu truy vấn đó từ `VM1` (có bật `sslmode=require`):**
```bash
PGPASSWORD='AppUser@2026!' psql "host=192.168.56.20 dbname=bank_demo user=app_user sslmode=require" \
  -c "SELECT full_name, card_pan, balance_vnd FROM customers_cards;"
```
*(Nếu trên `VM1` bạn thử `sslmode=disable`, PostgreSQL sẽ từ chối ngay: `FATAL: no pg_hba.conf entry for host ... no encryption`! Bạn cũng có thể thấy dòng `SSL connection (protocol: TLSv1.3, cipher: TLS_AES_256_GCM_SHA384)` khi chạy tương tác `psql`.)*

5. **Dừng `tcpdump` (`Ctrl+C`) trên `VM2` và kiểm tra file pcap:**
```bash
strings /tmp/lab3b_tls13.pcap | grep -E "SELECT|4532-|Nguyen Van An"
# KẾT QUẢ: TRỐNG RỖNG (0 dòng tìm thấy!)

# Nhưng kiểm tra log pgaudit ngay trên VM2 (tương đương Imperva Agent):
sudo grep "AUDIT:" /var/log/messages | tail -n 5
# KẾT QUẢ: Thấy rõ 100% câu SELECT full_name, card_pan, balance_vnd FROM customers_cards!
```
👉 **Bài học vàng bạn vừa tự tay chứng minh:** Copy file `/tmp/lab3a_plaintext.pcap` và `/tmp/lab3b_tls13.pcap` về Windows mở bằng **Wireshark** (bộ lọc `pgsql` hoặc `tls`). Bạn sẽ thấy rõ: với **TLS 1.3**, SPAN/Sniffing trên mạng chỉ thấy các khối `Application Data` mã hóa kín bưng, trong khi cơ chế bám trên DB Server (`pgaudit` / **Imperva Agent Global Mode**) vẫn ghi nhận trọn vẹn từng ký tự SQL!

---

### LAB 4: Cấu hình `rsyslog` đẩy Log Audit Realtime sang `VM3` (SIEM) & Mount NFS Archiving

#### Bước 4.1: Cấu hình `VM3` (`192.168.56.30`) làm SIEM / Syslog Collector

Chạy trên `VM3`:
```bash
sudo tee /etc/rsyslog.d/10-siem-receiver.conf <<'EOF'
# Bật module nhận Syslog qua TCP 514 (đảm bảo không mất gói như UDP)
module(load="imtcp")
input(type="imtcp" port="514")

# Tạo thư mục & file log riêng cho DB Audit từ VM2 (192.168.56.20)
if ($fromhost-ip == '192.168.56.20' and $syslogfacility-text == 'local0') then {
    action(type="omfile" file="/var/log/remotedb/pg-audit.log")
    stop
}
EOF

sudo mkdir -p /var/log/remotedb
sudo chmod 755 /var/log/remotedb
sudo systemctl enable --now rsyslog
sudo systemctl restart rsyslog
sudo ss -tulpn | grep 514
# Kết quả chuẩn: LISTEN ... 0.0.0.0:514 ... rsyslogd
```
*(Ghi chú nâng cao cho môi trường Ngân hàng thật: để nâng lên **Syslog over TLS `6514`**, chỉ cần cài thêm gói `rsyslog-gnutls`, cấu hình `$DefaultNetstreamDriver gtls` + chứng chỉ CA chung giữa `VM2` và `VM3` rồi đổi port `514` → `6514`.)*

#### Bước 4.2: Cấu hình `VM2` (`192.168.56.20`) đẩy Realtime Audit Log sang `VM3`

Chạy trên `VM2`:
```bash
# Kiểm tra thông cổng 514 sang VM3 trước khi cấu hình!
nc -zv -w 3 192.168.56.30 514

# Tạo cấu hình forward local0 (log của PostgreSQL + pgaudit) qua TCP (dấu @@ = TCP, dấu @ = UDP)
sudo tee /etc/rsyslog.d/20-forward-pg-to-siem.conf <<'EOF'
# Đẩy toàn bộ log facility local0 (PostgreSQL + pgaudit) sang SIEM VM3 qua TCP 514
# Có bộ đệm đĩa (Disk-Assisted Queue) để không mất log nếu VM3 bảo trì tạm thời!
local0.* action(
    type="omfwd"
    target="192.168.56.30"
    port="514"
    protocol="tcp"
    queue.type="LinkedList"
    queue.filename="pg_siem_fwd"
    queue.maxdiskspace="100m"
    queue.saveonshutdown="on"
    action.resumeRetryCount="-1"
)
EOF

sudo systemctl restart rsyslog
```
> **Điểm ăn tiền Senior:** Đoạn cấu hình `queue.type="LinkedList"` + `queue.saveonshutdown="on"` tạo **bộ đệm đĩa (Spooling/Buffer)** — hệt như cơ chế Imperva Gateway/Agent tự đệm log vào ổ cứng khi mất kết nối tạm thời tới MX/SIEM và tự đẩy bù khi mạng thông lại!

#### Bước 4.3: Cấu hình NFSv4 Server trên `VM3` & Mount kho Lưu trữ Dài hạn trên `VM2`

**Trên `VM3` (`192.168.56.30`):**
```bash
sudo mkdir -p /srv/nfs/db_archive
sudo chown nobody:nobody /srv/nfs/db_archive
sudo chmod 775 /srv/nfs/db_archive

# Chỉ cho phép đúng IP của VM2 (192.168.56.20) được mount (nguyên tắc tối thiểu quyền!)
echo "/srv/nfs/db_archive 192.168.56.20(rw,sync,no_subtree_check)" | sudo tee /etc/exports

sudo systemctl enable --now nfs-server
sudo exportfs -rav
sudo exportfs -v
```

**Trên `VM2` (`192.168.56.20`):**
```bash
# Kiểm tra thông cổng NFS 2049 sang VM3
nc -zv -w 3 192.168.56.30 2049

# Tạo điểm mount và mount thử
sudo mkdir -p /mnt/audit_archive
sudo mount -t nfs4 192.168.56.30:/srv/nfs/db_archive /mnt/audit_archive

# Kiểm tra mount thành công
df -hT /mnt/audit_archive

# Thêm vào /etc/fstab để tự động mount lại sau khi reboot (có _netdev chống treo boot!)
echo "192.168.56.30:/srv/nfs/db_archive  /mnt/audit_archive  nfs4  defaults,_netdev,soft,timeo=30  0  0" | sudo tee -a /etc/fstab

# Test ghi 1 gói archive nén log PostgreSQL sang kho NFS VM3
sudo tar -czf /mnt/audit_archive/pg_audit_$(date +%Y%m%d_%H%M).tar.gz /var/lib/pgsql/16/data/log/
ls -lh /mnt/audit_archive/
```
Kiểm tra lại trên `VM3` bằng `ls -lh /srv/nfs/db_archive/` — nếu thấy file `.tar.gz` xuất hiện ngay lập tức, bạn đã làm chủ trọn vẹn luồng **Long-Term Archiving** chuẩn dự án Ngân hàng!

---

### LAB 5: Diễn tập 4 Kịch bản Phát hiện Tấn công & Theo dõi Realtime trên SIEM (`VM3`)

#### Bước 5.1: Bật màn hình Giám sát Realtime trên `VM3`

Mở cửa sổ Terminal trên `VM3` và chạy lệnh highlight tự động 4 dấu hiệu nguy hiểm:
```bash
tail -f /var/log/remotedb/pg-audit.log | grep --line-buffered -E "AUDIT:|FATAL:|authentication failed"
```

#### Bước 5.2: Chạy lần lượt 4 Kịch bản từ `VM1` (`192.168.56.10`) và quan sát `VM3` nổ log tức thì!

**Kịch bản 1 — Trích xuất Dữ liệu Nhạy cảm (Data Exfiltration / `SELECT` hàng loạt):**
```bash
PGPASSWORD='AppUser@2026!' psql "host=192.168.56.20 dbname=bank_demo user=app_user sslmode=require" \
  -c "SELECT * FROM customers_cards;"
```
- **Trên `VM3` nổ log:** `AUDIT: SESSION,...,READ,SELECT,TABLE,public.customers_cards,"SELECT * FROM customers_cards;"` + rõ ràng `user=app_user client=192.168.56.10`!

**Kịch bản 2 — Phá hoại cấu trúc bảng (`DDL` — `DROP TABLE`):**
```bash
# Giả lập tạo bảng tạm rồi DROP để quan sát sự kiện DDL
PGPASSWORD='JuniorDba@2026!' psql "host=192.168.56.20 dbname=bank_demo user=junior_dba sslmode=require" \
  -c "CREATE TABLE test_drop_table (id int); DROP TABLE test_drop_table;"
```
- **Trên `VM3` nổ log:** `AUDIT: SESSION,...,DDL,CREATE TABLE,...` và `AUDIT: SESSION,...,DDL,DROP TABLE,TABLE,public.test_drop_table,...` → Đây là sự kiện **Severity Critical** bắt buộc đối chiếu với Ticket thay đổi (ITSM Change Reconciliation)!

**Kịch bản 3 — Leo thang Đặc quyền (`ROLE` — `ALTER ROLE SUPERUSER`):**
```bash
# Chạy thử trên VM2 (mô phỏng DBA đăng nhập local trên DB Server tự nâng quyền cho tài khoản phụ!)
sudo -u postgres psql -d bank_demo -c "ALTER ROLE junior_dba WITH SUPERUSER;"
# Thu hồi lại ngay sau khi test xong:
sudo -u postgres psql -d bank_demo -c "ALTER ROLE junior_dba WITH NOSUPERUSER;"
```
- **Trên `VM3` nổ log:** `AUDIT: SESSION,...,ROLE,ALTER ROLE,,,ALTER ROLE junior_dba WITH SUPERUSER;` kèm `client=[local]`!
- 👉 **Giá trị cực lớn:** Bạn vừa chứng minh được **kể cả DBA đăng nhập trực tiếp tại máy chủ DB (`[local]` không đi qua dây mạng)**, hành vi leo thang đặc quyền vẫn bị tóm sống và đẩy ngay ra máy chủ SIEM `VM3` (nơi DBA không có quyền xóa)!

**Kịch bản 4 — Tấn công dò mật khẩu liên tục (Brute-Force Login):**
```bash
# Chạy vòng lặp 6 lần nhập sai mật khẩu từ VM1
for i in {1..6}; do
  PGPASSWORD="WrongPass_$i" psql "host=192.168.56.20 dbname=bank_demo user=app_user sslmode=require" \
    -c "SELECT 1;" 2>&1 | grep -i "FATAL"
done
```
- **Trên `VM3` nổ log dồn dập 6 dòng liên tiếp:** `FATAL: password authentication failed for user "app_user"` từ `client=192.168.56.10` → Trong thực tế, SIEM QRadar/Splunk hoặc Imperva Security Policy sẽ đếm `>= 5 lần sai / 60 giây` và lập tức bắn **Brute-Force Alert** hoặc tự động cắt phiên!

---

## 5. 6 "Cạm bẫy" Thực tế khi Dựng Mini-Lab & Cách Xử lý (Troubleshooting)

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
      <td style="padding:8px 10px; border:1px solid #334155;"><code>psql</code> từ VM1 báo <span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">no pg_hba.conf entry</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quên khai báo IP <code>192.168.56.10/32</code> trong <code>pg_hba.conf</code>, hoặc đặt dòng <code>hostssl</code> nhưng Client kết nối <code>sslmode=disable</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra <code>sudo tail -n 10 /var/lib/pgsql/16/data/pg_hba.conf</code>, sửa đúng IP/DB/SSL rồi chạy <code>sudo systemctl reload postgresql-16</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>2</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bật TLS xong, PostgreSQL không khởi động được (<code>failed</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">File khóa bí mật <code>server.key</code> có quyền quá rộng (vd <code>0644</code>) hoặc chủ sở hữu là <code>root</code> thay vì <code>postgres</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Xem lỗi bằng <code>sudo journalctl -u postgresql-16 -n 30</code>; chỉnh lại <code>chmod 600 server.key</code> và <code>chown postgres:postgres server.*</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>3</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>nc -zv 192.168.56.20 5432</code> báo <code>Connection refused</code> dù Postgres đang chạy!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Quên chỉnh <code>listen_addresses = '*'</code> trong <code>postgresql.conf</code> (mặc định Postgres chỉ nghe <code>127.0.0.1</code>!).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Chạy <code>ss -tulpn | grep 5432</code> xem đang là <code>127.0.0.1:5432</code> hay <code>0.0.0.0:5432</code>; sửa <code>listen_addresses</code> và <code>restart</code>.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>4</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><code>VM2</code> đẩy log nhưng <code>/var/log/remotedb/pg-audit.log</code> trên <code>VM3</code> không thấy tạo file.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">(a) Quên <code>--permanent</code> &amp; <code>--reload</code> trên <code>firewalld</code>; (b) <strong>SELinux</strong> chặn <code>rsyslog</code> tạo file ở thư mục lạ; (c) Sai cú pháp config <code>rsyslog</code>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra cú pháp bằng <code>sudo rsyslogd -N1</code>; test gửi log giả từ VM2 bằng <code>logger -p local0.info "TEST_SIEM"</code>; xem log SELinux bằng <code>ausearch -m avc -ts recent</code>.</td>
    </tr>
    <tr>
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>5</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mount NFS thành công nhưng khi chạy <code>tar</code> ghi vào <code>/mnt/audit_archive</code> bị <span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">Permission denied</span>.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Mặc định NFS bật <strong><code>root_squash</code></strong> — mọi thao tác ghi của user <code>root</code> từ <code>VM2</code> bị ép xuống thành user <code>nobody</code> trên <code>VM3</code>!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Trên <code>VM3</code> đảm bảo <code>chown nobody:nobody /srv/nfs/db_archive</code> và <code>chmod 775</code> (tuyệt đối hạn chế dùng <code>no_root_squash</code> ở Production vì rủi ro bảo mật!).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px; border:1px solid #334155; text-align:center;"><strong>6</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khởi động lại <code>VM2</code> bị treo cứng ở màn hình boot 90 giây khi <code>VM3</code> đang tắt!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Khai báo mount NFS trong <code>/etc/fstab</code> nhưng <strong>quên cờ <code>_netdev,soft,timeo=30</code></strong> (mặc định là <code>hard</code> nên OS đợi mãi không boot được).</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Luôn dùng bộ tùy chọn <code>defaults,_netdev,soft,timeo=30</code> (hoặc <code>nofail</code>) khi mount NFS trong <code>/etc/fstab</code> cho kho archive!</td>
    </tr>
  </tbody>
</table>

---

## 6. Bảng Từ điển Thuật ngữ & Cheat Sheet Lệnh Mini-Lab

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:28%;">Thuật ngữ / Lệnh</th>
      <th style="padding:10px 12px; border:1px solid #334155; text-align:left; width:72%;">Chức năng &amp; Ghi nhớ nhanh</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Host-Only Network</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Mạng ảo khép kín chỉ giao tiếp giữa các VM và máy thật (vd <code>192.168.56.0/24</code>), lý tưởng để dựng Lab an toàn không đụng mạng công ty.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>pgaudit</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Extension chuẩn doanh nghiệp của PostgreSQL ghi vết chi tiết các nhóm lệnh <code>READ</code>, <code>WRITE</code>, <code>DDL</code>, <code>ROLE</code> kèm đối tượng bảng.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>pg_hba.conf</code> (<code>host</code> vs <code>hostssl</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">File kiểm soát truy cập của PostgreSQL; <code>hostssl</code> cưỡng bức kết nối phải mã hóa TLS mới cho đăng nhập.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>rsyslog</code> (<code>@</code> vs <code>@@</code>)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Dịch vụ chuyển tiếp log chuẩn trên Linux; trong cú pháp cổ điển <code>@</code> là UDP 514, <code>@@</code> là TCP 514 (hoặc RainerScript <code>omfwd</code>).</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Disk-Assisted Queue</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Cơ chế đệm log tạm vào đĩa cứng trên máy gửi khi SIEM mất kết nối tạm thời, tránh mất dữ liệu kiểm toán.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>NFSv4</code> &amp; <code>_netdev</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Giao thức chia sẻ thư mục mạng chỉ dùng 1 cổng <code>TCP 2049</code> (rất thân thiện với Firewall Bank); cờ <code>_netdev</code> báo Linux chờ mạng lên rồi mới mount.</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>logger -p local0.info</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Lệnh bắn thử 1 dòng log giả lập ngay trên Linux để test đường ống <code>rsyslog → SIEM</code> trong 2 giây mà không cần đợi DB phát sinh sự kiện.</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong><code>rsyslogd -N1</code></strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Lệnh kiểm tra lỗi cú pháp file cấu hình <code>rsyslog</code> trước khi khởi động lại dịch vụ (tránh làm chết dịch vụ log).</td>
    </tr>
  </tbody>
</table>

---

## 7. Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)

### A. 5 Câu hỏi Tình huống (Cơ bản → Senior)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>TCP / UDP</strong> <em>(Transmission Control / User Datagram Protocol)</em>: TCP có xác nhận ACK (không mất log); UDP bắn mù không xác nhận.</li>
    <li><strong>CA</strong> <em>(Certificate Authority)</em>: Tổ chức/hệ thống cấp phát và ký xác thực chứng chỉ số TLS nội bộ Ngân hàng.</li>
    <li><strong>SELinux</strong> <em>(Security-Enhanced Linux)</em>: Cơ chế kiểm soát truy cập bắt buộc trên RHEL/Rocky (hay chặn <code>rsyslog</code> ghi vào thư mục lạ).</li>
    <li><strong>CLI</strong> <em>(Command-Line Interface)</em>: Giao diện dòng lệnh Linux dùng để thao tác <code>nmcli</code>, <code>nc</code>, <code>tcpdump</code>, <code>psql</code>.</li>
    <li><strong>DNS / NTP</strong> <em>(Domain Name System / Network Time Protocol)</em>: Dịch vụ phân giải tên miền và đồng bộ đồng hồ chuẩn toàn hệ thống cho log SIEM.</li>
    <li><strong>SQLi</strong> <em>(SQL Injection)</em>: Lỗ hổng chèn mã SQL độc hại qua đầu vào ứng dụng để đọc/phá hủy CSDL.</li>
    <li><strong>ATTT</strong> <em>(An toàn Thông tin)</em>: Bộ phận/phòng phụ trách bảo mật, giám sát SOC và kiểm soát tuân thủ tại Ngân hàng.</li>
  </ul>
</div>

1. **[Cơ bản — Firewall & `nc`]:** Trong Lab 1, trước khi cài PostgreSQL trên `VM2`, bạn mở sẵn port `5432/tcp` trên `firewalld` rồi đứng từ `VM1` chạy `nc -zv 192.168.56.20 5432`. Kết quả báo `Connection refused`. Điều này chứng tỏ điều gì về Firewall trên `VM2`?
2. **[Cơ bản — Phân quyền TLS]:** Trong Lab 3B, sau khi tạo chứng chỉ `server.crt` và `server.key` cho PostgreSQL bằng lệnh `sudo openssl ...`, dịch vụ `postgresql-16` không thể khởi động lại được. Hai lỗi phân quyền nào trên file `server.key` hay gây ra tình huống này nhất?
3. **[Trung cấp — Bằng chứng TLS 1.3]:** Giả sử bạn gửi file `lab3b_tls13.pcap` kèm luôn cả file `server.key` của `VM2` cho một kỹ sư mạng mở bằng Wireshark. Người đó có giải mã ra được câu lệnh `SELECT * FROM customers_cards` không? Giải thích ngắn gọn tại sao!
4. **[Trung cấp — Độ tin cậy Log SIEM]:** Trong Lab 4, vì sao ta cấu hình `rsyslog` gửi log sang `VM3` bằng **TCP `514` + Disk-Assisted Queue** thay vì dùng mặc định **UDP `514`**? Điều gì xảy ra nếu `VM3` phải reboot bảo trì trong 5 phút?
5. **[Senior — SoD & Kiến trúc]:** Ở Kịch bản 3 của Lab 5, DBA đăng nhập cục bộ trên `VM2` (`sudo -u postgres psql`) để nâng quyền `ALTER ROLE junior_dba WITH SUPERUSER`, sau đó xóa sạch file log nằm trong `/var/lib/pgsql/16/data/log/` trên `VM2`. Đội Bảo mật có mất bằng chứng không? Vì sao? *(Liên hệ với nguyên tắc Separation of Duties và Imperva DAM!)*

<div style="clear:both;"></div>

### B. Bài tập Mini Thực hành (Tự viết Bộ lọc Cảnh báo SOC trên `VM3`)
Hãy viết 1 lệnh/script bash ngắn chạy trên `VM3` đọc file `/var/log/remotedb/pg-audit.log` sao cho:
- Đếm tổng số lần đăng nhập thất bại (`authentication failed`) theo từng IP nguồn trong ngày;
- Xuất riêng ra danh sách tất cả các câu lệnh **`DDL`** (`DROP`, `ALTER`, `CREATE`) và **`ROLE`** (`GRANT`, `ALTER ROLE`) để gửi báo cáo kiểm toán cuối ngày cho Trưởng phòng ATTT!

---

## 8. Checklist Tự đánh giá Trước khi qua Bài 12 (Dự án Tốt nghiệp Ngân hàng ABC)

- [ ] Tự dựng được 3 VM trong mạng Host-Only `192.168.56.0/24`, gán IP tĩnh và mở đúng cổng bằng `firewalld`.
- [ ] Cài xong PostgreSQL 16 + `pgaudit` và truy vấn thành công bảng `customers_cards` từ `VM1`.
- [ ] Tự tay chạy `tcpdump` so sánh **Chế độ A (Plaintext)** thấy rõ số thẻ PAN vs **Chế độ B (TLS 1.3)** mù 100% trên đường dây mạng.
- [ ] Cấu hình thành công `rsyslog` đẩy log realtime từ `VM2` sang `VM3` và mount kho lưu trữ **NFSv4** nén log tự động.
- [ ] Diễn tập đủ 4 kịch bản tấn công (SELECT dump, DROP TABLE, ALTER ROLE SUPERUSER, Brute-force) và thấy đủ log đổ về `VM3`.
- [ ] Nắm rõ quy trình tiếp cận **Imperva Partner Portal / OVA Lab** khi gia nhập doanh nghiệp SI.

---

## 9. Đáp án Chi tiết & Giải thích (Tự đối chiếu sau khi làm Mục 7)

> **Lời khuyên Senior Mentor:** Trong thực tế triển khai DB Security tại Ngân hàng, 70% thời gian xử lý sự cố (*troubleshooting*) xoay quanh đúng 5 kỹ năng cốt lõi bạn vừa luyện trong Mini-Lab này: đọc kết quả `nc`, sửa quyền TLS, hiểu bản chất TLS 1.3/PFS, thiết kế đường ống Syslog không mất log và phân tích log trên SIEM. Hãy tự kiểm tra trước khi mở đáp án từng câu!

### Phần A: Đáp án 5 Câu hỏi Tình huống

<details>
<summary><strong>Xem đáp án Câu 1 (Cơ bản — Firewall &amp; Ý nghĩa của thông báo <code>Connection refused</code>)</strong></summary>

#### 1. Đáp án chốt
- Kết quả **`Connection refused`** chứng tỏ **Firewall (`firewalld`) trên `VM2` ĐÃ MỞ THÔNG THÀNH CÔNG cổng `5432/tcp`** (và định tuyến mạng L3 giữa `VM1` và `VM2` hoạt động hoàn toàn bình thường!).
- Lý do báo `Connection refused` đơn giản chỉ vì bạn **chưa cài / chưa khởi động PostgreSQL** trên `VM2`, nên chưa có dịch vụ nào đang lắng nghe (`LISTEN`) tại cổng `5432`.

![Sơ đồ bắt gói Plaintext vs TLS 1.3 và chẩn đoán nhanh lỗi nc Connection refused, phân quyền server.key](./assets/bai11-ans-minilab-plaintext-vs-tls13-flow.svg)

#### 2. Giải thích bản chất tầng mạng TCP/IP
- Khi `VM1` chạy `nc -zv 192.168.56.20 5432`, `VM1` gửi 1 gói **`TCP SYN`** tới `192.168.56.20:5432`.
- Gói tin đã **đi xuyên qua `firewalld`** của `VM2` và chạm thẳng tới nhân hệ điều hành Linux (TCP/IP stack) của `VM2`. Nhân Linux kiểm tra bảng socket thấy không có tiến trình nào mở cổng `5432` nên phản hồi ngay gói **`TCP RST/ACK`** → `nc` trên `VM1` nhận được gói `RST` liền báo tức thì: **`Connection refused`**.
- Ngược lại, nếu Firewall đang **chặn ngầm (`DROP`)**, gói `SYN` bị vứt bỏ không có hồi âm → `nc` sẽ treo đứng cho tới khi hết thời gian chờ và báo **`Connection timed out`**.

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:26%;">Kết quả lệnh <code>nc -zv</code></th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:37%;">Bản chất gói tin TCP / Mạng</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:37%;">Hành động của Kỹ sư Triển khai</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Connected / Succeeded</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Bắt tay 3 bước <code>SYN → SYN-ACK → ACK</code> thành công.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Firewall thông + Dịch vụ đang <code>LISTEN</code> chuẩn. Chuyển bước tiếp theo!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#451a03; color:#fde68a; padding:1px 6px; border-radius:4px; font-weight:700;">Connection refused</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Firewall <strong>đã thông</strong>, máy đích trả <code>TCP RST</code> vì chưa có dịch vụ mở cổng.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Đừng đổ lỗi đội Network!</strong> SSH vào máy đích kiểm tra <code>ss -tulpn | grep 5432</code> xem dịch vụ đã bật hoặc đang chỉ nghe <code>127.0.0.1</code> hay chưa.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Connection timed out</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Gói <code>SYN</code> bị Firewall <strong>DROP</strong> hoặc sai Routing / máy đích tắt.</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Kiểm tra <code>firewall-cmd --list-all</code> hoặc mở ticket yêu cầu đội Network kiểm tra rule Firewall / định tuyến!</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- Rất nhiều kỹ sư mới thấy chữ `"refused"` (từ chối) liền tưởng nhầm là *"Firewall từ chối gói tin"* rồi gửi mail réo đội Mạng Ngân hàng kiểm tra lại Firewall — trong khi lỗi thực tế lại do chính mình chưa bật dịch vụ hoặc quên đổi `listen_addresses = '*'`!

</details>

<details>
<summary><strong>Xem đáp án Câu 2 (Cơ bản — Hai lỗi phân quyền trên file <code>server.key</code> làm PostgreSQL không khởi động được)</strong></summary>

#### 1. Đáp án chốt
Hai lỗi phân quyền kinh điển nhất trên file khóa bí mật `/var/lib/pgsql/16/data/server.key` khiến dịch vụ `postgresql-16` từ chối khởi động là:
1. **Quyền truy cập file (File Permissions / Mode) quá rộng (không phải `0600`)** — ví dụ để mặc định `0644` (`-rw-r--r--`) cho phép *group* hoặc *others* đọc được khóa bí mật.
2. **Sai chủ sở hữu (File Ownership thuộc `root:root` thay vì `postgres:postgres`)** — xảy ra khi gõ `sudo openssl ...` mà quên `-u postgres`, tạo ra file thuộc `root` với quyền `0600` khiến tiến trình `postgres` không thể đọc khóa!

![Sơ đồ chẩn đoán nhanh lỗi phân quyền server.key và so sánh Plaintext vs TLS 1.3 trong Mini-Lab](./assets/bai11-ans-minilab-plaintext-vs-tls13-flow.svg)

#### 2. Giải thích kỹ thuật & Lệnh chẩn đoán/khắc phục chuẩn
PostgreSQL áp dụng cơ chế kiểm tra an toàn bắt buộc trước khi nạp TLS: nếu file Private Key có thể bị bất kỳ người dùng hệ thống nào khác ngoài `postgres` (hoặc `root` ở mức giới hạn `0640` cùng group `postgres`) đọc trộm, PostgreSQL sẽ **chủ động từ chối khởi động** để tránh vận hành trong trạng thái lộ khóa bí mật.

```bash
# 1. Xem nguyên nhân chính xác trong log systemd
sudo journalctl -u postgresql-16 -n 30 --no-pager
# Lỗi 1 thường hiện: FATAL: private key file "server.key" has group or world access
# Lỗi 2 thường hiện: FATAL: could not load private key file "server.key": Permission denied

# 2. Kiểm tra quyền & chủ sở hữu hiện tại
sudo ls -la /var/lib/pgsql/16/data/server.*

# 3. Khắc phục chuẩn 100%
sudo chown postgres:postgres /var/lib/pgsql/16/data/server.crt /var/lib/pgsql/16/data/server.key
sudo chmod 600 /var/lib/pgsql/16/data/server.key
sudo chmod 644 /var/lib/pgsql/16/data/server.crt

# 4. Nếu bật SELinux (RHEL/Rocky), khôi phục thêm nhãn context bảo mật:
sudo restorecon -v /var/lib/pgsql/16/data/server.*

# 5. Khởi động lại dịch vụ
sudo systemctl restart postgresql-16
```

#### 3. Bẫy hay nhầm
- **Thói quen nguy hiểm:** Thấy báo `Permission denied` liền vội chạy `chmod 777 server.key` hoặc `chmod 644 server.key` cho "dễ đọc"! Với PostgreSQL (và cả SSH key), nới quyền lên `644`/`777` sẽ **lập tức kích hoạt lỗi thứ nhất (`has group or world access`)** khiến dịch vụ vẫn chết cứng! Đúng chuẩn bắt buộc là **`chown postgres:postgres`** đi kèm **`chmod 600`**.

</details>

<details>
<summary><strong>Xem đáp án Câu 3 (Trung cấp — Gửi <code>lab3b_tls13.pcap</code> kèm luôn <code>server.key</code> có giải mã được TLS 1.3 không?)</strong></summary>

#### 1. Đáp án chốt
- **KHÔNG THỂ giải mã được!** Dù kỹ sư mạng có trong tay **cả file bắt gói `lab3b_tls13.pcap` lẫn khóa bí mật `server.key`** của `VM2`, Wireshark vẫn hoàn toàn **mù 100%**, không thể nào đọc ra câu lệnh `SELECT * FROM customers_cards` hay dữ liệu thẻ PAN!

![So sánh luồng bắt gói Plaintext vs TLS 1.3 PFS trong Mini-Lab PostgreSQL](./assets/bai11-ans-minilab-plaintext-vs-tls13-flow.svg)

#### 2. Giải thích bản chất mật mã học (Perfect Forward Secrecy — PFS)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>RSA</strong> <em>(Rivest–Shamir–Adleman)</em>: Thuật toán mã hóa bất đối xứng cũ từng dùng để trao đổi khóa phiên trên TLS 1.2 (không có PFS).</li>
    <li><strong>PFS</strong> <em>(Perfect Forward Secrecy)</em>: Tính bảo mật chuyển tiếp hoàn hảo — khóa phiên được sinh riêng mỗi lần kết nối rồi hủy.</li>
    <li><strong>ECDHE</strong> <em>(Ephemeral Elliptic Curve Diffie-Hellman)</em>: Thuật toán trao đổi khóa tạm thời bắt buộc trong TLS 1.3.</li>
    <li><strong>RAM</strong> <em>(Random Access Memory)</em>: Bộ nhớ truy cập ngẫu nhiên nơi Session Key tồn tại tạm thời trong tiến trình DB.</li>
  </ul>
</div>

- Ở chuẩn cũ **TLS 1.2 dùng RSA Key Exchange (không có PFS)**, Client tạo khóa phiên rồi mã hóa khóa phiên đó bằng Public Key của Server gửi qua mạng → ai nắm được `server.key` (Private Key) có thể giải mã lại khóa phiên và đọc sạch file `.pcap`.
- Tuy nhiên, **TLS 1.3 đã loại bỏ hoàn toàn RSA Key Exchange** và **bắt buộc 100% sử dụng cơ chế Perfect Forward Secrecy (PFS)** thông qua trao đổi khóa tạm thời **ECDHE (Ephemeral Elliptic Curve Diffie-Hellman)**:
  1. Mỗi kết nối TCP mới, `VM1` và `VM2` tự sinh một cặp khóa Diffie-Hellman **dùng một lần rồi hủy** để thỏa thuận ra **Khóa phiên đối xứng (Session Key / Traffic Secrets)** nằm riêng trong RAM.
  2. Khóa bí mật `server.key` của `VM2` **CHỈ dùng để ký số xác thực danh tính máy chủ (`CertificateVerify`)** chứng minh `VM2` là server thật — nó **không hề tham gia mã hóa hay sinh ra khóa phiên**!
  3. Do đó, ngay cả khi `server.key` bị lộ sau này (hoặc chủ động nạp vào Wireshark / thiết bị SPAN), kẻ nắm giữ nó vẫn **bất khả thi về mặt toán học** trong việc khôi phục lại nội dung các phiên TLS 1.3 đã ghi lại.

<div style="clear:both;"></div>

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:28%;">Cơ chế mã hóa đường truyền</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:center; width:26%;">Nạp <code>server.key</code> vào SPAN / Wireshark có giải mã được không?</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:46%;">Kiến trúc giám sát DAM bắt buộc tại Ngân hàng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Plaintext (Không TLS)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Đọc thẳng (không cần key)</td>
      <td style="padding:8px 10px; border:1px solid #334155;">SPAN đọc được nhưng <strong>vi phạm PCI-DSS / NHNN</strong> (lộ số thẻ PAN trên dây mạng).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TLS 1.2 RSA (Cũ, không PFS)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;">Giải mã được bằng <code>server.key</code></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Các hệ thống hiện đại đã loại bỏ vì rủi ro lộ khóa giải mã ngược toàn bộ quá khứ.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TLS 1.3 (Bắt buộc PFS / ECDHE)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155; text-align:center;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">KHÔNG THỂ (Mù 100%)</span></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Bắt buộc cài Imperva DB Agent (Global Mode)</strong> đọc trực tiếp câu SQL trong bộ nhớ DB sau khi tiến trình DB tự giải mã TLS!</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- Trong nhiều cuộc họp tiền dự án (Pre-sales), khách hàng Ngân hàng hay bảo: *"Em cứ cắm cổng SPAN đi, anh gửi cho file Private Key của Oracle/PostgreSQL để Imperva Gateway giải mã!"* — Nếu bạn không thuộc bản chất **TLS 1.3 PFS** vừa tự tay kiểm chứng ở Lab 3B, bạn sẽ nhận bừa mô hình SPAN và thất bại hoàn toàn lúc triển khai!

</details>

<details>
<summary><strong>Xem đáp án Câu 4 (Trung cấp — TCP <code>514</code> + Disk-Assisted Queue vs UDP <code>514</code> khi <code>VM3</code> Reboot 5 phút)</strong></summary>

#### 1. Đáp án chốt
- Ta bắt buộc chọn **TCP `514` + Disk-Assisted Queue** thay vì **UDP `514`** để đảm bảo **không mất dữ liệu kiểm toán (*Zero Audit Log Loss*)** khi mạng chập chờn hoặc SIEM bảo trì.
- **Điều xảy ra khi `VM3` reboot bảo trì trong 5 phút:**
  1. Do chạy **TCP**, `rsyslog` trên `VM2` phát hiện ngay kết nối tới `192.168.56.30:514` bị đứt (không còn nhận `TCP ACK`).
  2. Thay vì vứt bỏ log, `rsyslog` kích hoạt **Disk-Assisted Queue** (`queue.type="LinkedList"`, `queue.filename="pg_siem_fwd"`, `queue.maxdiskspace="100m"`, `queue.saveonshutdown="on"`): toàn bộ các dòng log Audit phát sinh trong 5 phút đó được **đệm an toàn vào RAM và xả ra file hàng đợi trên đĩa cứng của `VM2`**, đồng thời thử kết nối lại vô hạn (`action.resumeRetryCount="-1"`).
  3. Ngay khi `VM3` khởi động xong và mở lại cổng `TCP 514`, `rsyslog` trên `VM2` tự động **đẩy bù (replay/drain) toàn bộ log đang đệm trên đĩa sang `VM3`** → **0 dòng log kiểm toán bị thất lạc!**

![Đường ống log bền vững pgaudit, rsyslog Disk-Assisted Queue, VM3 SIEM và NFSv4 Archive](./assets/bai11-ans-rsyslog-queue-nfs-flow.svg)

#### 2. Bảng so sánh độ tin cậy 4 kiến trúc chuyển tiếp Syslog

<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:13px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:26%;">Cấu hình Syslog</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:38%;">Điều gì xảy ra khi SIEM (<code>VM3</code>) tắt 5 phút?</th>
      <th style="padding:8px 10px; border:1px solid #334155; text-align:left; width:36%;">Mức độ phù hợp môi trường Bank</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>UDP <code>514</code> (<code>@</code>)</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Cơ chế <em>Fire-and-Forget</em> (không ACK): <code>VM2</code> cứ bắn mù ra mạng → <strong>mất trắng 100% log trong 5 phút!</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#4c0519; color:#fda4af; padding:1px 6px; border-radius:4px; font-weight:700;">Không đạt chuẩn</span> (vi phạm tính toàn vẹn log).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TCP <code>514</code> không có Disk Queue</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Phát hiện đứt kết nối, nhưng hàng đợi RAM rất nhỏ → nhanh đầy rồi <strong>drop log</strong> hoặc mất sạch nếu <code>VM2</code> cũng reboot!</td>
      <td style="padding:8px 10px; border:1px solid #334155;">Tạm được ở mức cơ bản, dễ mất log khi SIEM bảo trì lâu.</td>
    </tr>
    <tr>
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>TCP <code>514</code> + Disk-Assisted Queue</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đệm toàn bộ vào đĩa (tối đa <code>100m</code>) và tự xả bù đầy đủ khi <code>VM3</code> sống lại (kể cả <code>VM2</code> restart nhờ <code>saveonshutdown="on"</code>).</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#064e3b; color:#6ee7b7; padding:1px 6px; border-radius:4px; font-weight:700;">Chuẩn Mini-Lab &amp; Mạng cô lập</span> (tương đương Local Spooling của Imperva).</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 10px; border:1px solid #334155;"><strong>Syslog over TLS <code>6514</code> + Disk Queue</strong></td>
      <td style="padding:8px 10px; border:1px solid #334155;">Đầy đủ lợi ích của TCP + Disk Queue, <strong>cộng thêm mã hóa đường truyền</strong> chống nghe lén nội dung SQL trong log.</td>
      <td style="padding:8px 10px; border:1px solid #334155;"><span style="background:#172554; color:#7dd3fc; padding:1px 6px; border-radius:4px; font-weight:700;">Chuẩn Production Ngân hàng</span> (PCI-DSS / NHNN).</td>
    </tr>
  </tbody>
</table>

#### 3. Bẫy hay nhầm
- Nhiều kỹ sư chỉ đặt `queue.maxdiskspace="100m"` nhưng **quên tham số `action.resumeRetryCount="-1"`** (mặc định bằng `0`, tức là không thử lại vĩnh viễn) → sau vài lần thử không được, `rsyslog` vẫn bỏ cuộc và vứt log! Luôn phải đi kèm cặp bài trùng `queue.type="LinkedList"` + `queue.filename` + `action.resumeRetryCount="-1"`.

</details>

<details>
<summary><strong>Xem đáp án Câu 5 (Senior — DBA xóa log cục bộ trên <code>VM2</code>, Nguyên tắc SoD &amp; Sức mạnh Imperva DAM)</strong></summary>

#### 1. Đáp án chốt
- **Đội Bảo mật KHÔNG MẤT BẰNG CHỨNG!** Toàn bộ dấu vết câu lệnh `AUDIT: SESSION,...,ROLE,ALTER ROLE,,,ALTER ROLE junior_dba WITH SUPERUSER;` kèm `client=[local]` vẫn nằm nguyên vẹn trên máy chủ SIEM **`VM3` (`/var/log/remotedb/pg-audit.log`)** — nơi DBA hoàn toàn không có quyền truy cập để sửa hay xóa!
- **Bản chất nguyên tắc SoD (*Separation of Duties* — Tách biệt Trách nhiệm):** Người thực thi thao tác trên dữ liệu (**DBA**) tuyệt đối không được phép là người nắm quyền xóa/sửa nhật ký giám sát hành vi của chính mình (**SOC / ATTT / Kiểm toán**).

![Đường ống log SIEM tách biệt trách nhiệm SoD khi DBA xóa log cục bộ so với Imperva DAM](./assets/bai11-ans-rsyslog-queue-nfs-flow.svg)

#### 2. Phân tích 2 tầng (Từ Mini-Lab nâng lên tầm Senior Imperva DAM)

<div style="float:right; width:285px; max-width:40%; margin:2px 0 14px 18px; padding:11px 13px; background-color:#0f172a; border:1px solid #38bdf8; border-left:4px solid #38bdf8; border-radius:8px; font-size:12.5px; line-height:1.5; color:#e2e8f0;">
  <div style="font-weight:700; color:#38bdf8; margin-bottom:6px; border-bottom:1px solid #334155; padding-bottom:4px;">📌 GIẢI MÃ TỪ VIẾT TẮT</div>
  <ul style="margin:0; padding-left:16px;">
    <li><strong>SoD</strong> <em>(Separation of Duties)</em>: Tách biệt trách nhiệm — DBA thao tác DB không được quyền xóa/sửa nhật ký giám sát của mình.</li>
    <li><strong>WORM</strong> <em>(Write Once, Read Many)</em>: Chế độ lưu trữ ghi một lần, chỉ đọc — chống xóa/sửa log Audit trong suốt thời hạn lưu trữ.</li>
    <li><strong>NHNN / PCI-DSS</strong> <em>(Ngân hàng Nhà nước / Payment Card Industry Data Security Standard)</em>: Quy định pháp lý (TT 09/50) &amp; chuẩn bảo mật thẻ thanh toán.</li>
  </ul>
</div>

1. **Tại sao trong Mini-Lab bằng chứng vẫn sống sót?**
   - Ở Lab 2, ta cấu hình `log_destination = 'stderr,syslog'` và `syslog_facility = 'LOCAL0'`. Ngay tại thời điểm DBA nhấn Enter chạy `ALTER ROLE junior_dba WITH SUPERUSER;`, PostgreSQL/`pgaudit` lập tức bắn một bản sao realtime qua `rsyslog` (`TCP 514`) sang `VM3`. Vì vậy, hành động xóa `/var/lib/pgsql/16/data/log/` trên `VM2` sau đó chỉ xóa bản log cục bộ — không thể rút lại gói tin đã nằm trên `VM3`!
2. **Góc nhìn Senior — Điểm yếu còn lại của Native Audit &amp; Tại sao Ngân hàng cần Imperva DAM:**
   - Trong Mini-Lab, nếu DBA có quyền `sudo`/`root` trên `VM2` và **lén chạy `ALTER SYSTEM SET pgaudit.log = 'none'` hoặc `systemctl stop rsyslog` TRƯỚC khi nâng quyền**, thì Native Audit (`pgaudit`) vẫn có thể bị DBA tự bịt miệng!
   - Với **Imperva DAM** triển khai chuẩn Bank:
     - **Imperva DB Agent** tách biệt hoàn toàn với cấu hình nội bộ của DB Engine và gửi **Heartbeat liên tục** về Gateway/MX. Nếu DBA cố tình giết tiến trình Agent hoặc thay đổi cấu hình, MX lập tức nổ cảnh báo **`Critical — Agent Disconnected / Tampering`** sang QRadar SOC!
     - Toàn bộ Audit Policy, Alert và kho lưu trữ dài hạn (**MX + NAS WORM / SIEM**) nằm trong **Security Zone** do đội ATTT quản trị độc lập → đạt chuẩn **Separation of Duties tuyệt đối** theo Thông tư 09/2020, Thông tư 50/2024 NHNN và PCI-DSS 10.5.

<div style="clear:both;"></div>

#### 3. Bẫy hay nhầm
- Nhiều bạn nghĩ chỉ cần bật `pgaudit` ghi ra ổ đĩa trên máy chủ DB là đã "có kiểm toán tuân thủ". **Sai hoàn toàn về SoD!** Nếu log chỉ nằm trên chính máy chủ DB mà không đẩy realtime ra ngoài sang SIEM / DAM độc lập, thì **DBA hoàn toàn có thể xóa sạch dấu vết trong 1 giây** (`rm -rf /var/lib/pgsql/16/data/log/*`)!

</details>

---

### Phần B: Đáp án Bài tập Mini Thực hành (Bộ lọc Cảnh báo SOC trên `VM3`)

<details>
<summary><strong>Xem đáp án Bài tập Mini B (Lệnh nhanh One-Liner &amp; Script Bash SOC hoàn chỉnh trên <code>VM3</code>)</strong></summary>

#### 1. Đáp án chốt (Phân tích cấu trúc dòng log trong `/var/log/remotedb/pg-audit.log`)
Nhờ cấu hình `log_line_prefix = '%m [%p] user=%u db=%d app=%a client=%h '` ở Lab 2, mỗi dòng log PostgreSQL đẩy sang `VM3` luôn chứa sẵn:
- Ngày chuẩn ISO từ `%m` (ví dụ `2026-12-10`), giúp lọc chính xác log **trong ngày hôm nay** bằng `$(date '+%Y-%m-%d')`.
- IP nguồn dạng `client=192.168.56.10` (hoặc `client=[local]`) ngay trên dòng `FATAL: password authentication failed`.
- Nhãn chuẩn hóa của `pgaudit` cho các lệnh thay đổi cấu trúc/quyền: `AUDIT: SESSION,...,DDL,...` và `AUDIT: SESSION,...,ROLE,...`.

![Luồng thu thập log pgaudit về VM3 SIEM, chạy Script báo cáo SOC cuối ngày và lưu trữ NFSv4](./assets/bai11-ans-rsyslog-queue-nfs-flow.svg)

#### 2. Cách 1 — Chạy nhanh tức thì bằng 2 lệnh One-Liner trên `VM3`

```bash
# (1) Đếm tổng số lần đăng nhập thất bại trong ngày theo từng IP nguồn (xếp giảm dần):
TODAY=$(date '+%Y-%m-%d')
grep "$TODAY" /var/log/remotedb/pg-audit.log \
  | grep "authentication failed" \
  | grep -oE "client=[^ ]+" \
  | sort | uniq -c | sort -nr

# (2) Xuất riêng toàn bộ câu lệnh DDL (DROP/ALTER/CREATE) và ROLE (GRANT/ALTER ROLE) trong ngày:
grep "$TODAY" /var/log/remotedb/pg-audit.log \
  | grep -E "AUDIT:.*,(DDL|ROLE),"
```

#### 3. Cách 2 — Script Bash Hoàn chỉnh Chuẩn Vận hành SOC (Tự động xuất Báo cáo Cuối ngày)

Lưu thành `/usr/local/bin/soc_daily_pg_report.sh` trên `VM3`:

```bash
#!/usr/bin/env bash
# ==============================================================================
# SOC Daily PostgreSQL Audit & Alert Summary Script (chạy trên VM3 - SIEM)
# Nguồn log: /var/log/remotedb/pg-audit.log
# ==============================================================================
set -euo pipefail

LOG_FILE="/var/log/remotedb/pg-audit.log"
TODAY="${1:-$(date '+%Y-%m-%d')}"   # Cho phép truyền ngày tùy chọn: ./script 2026-12-10
REPORT_DIR="/var/log/remotedb/reports"
REPORT_FILE="${REPORT_DIR}/soc_pg_report_${TODAY}.txt"
BRUTE_THRESHOLD=5                    # Ngưỡng cảnh báo Brute-Force (>= 5 lần/ngày)

mkdir -p "$REPORT_DIR"

if [[ ! -f "$LOG_FILE" ]]; then
  echo "[ERROR] Không tìm thấy file log: $LOG_FILE" >&2
  exit 1
fi

{
  echo "========================================================================"
  echo " BÁO CÁO GIÁM SÁT AN TOÀN CSDL POSTGRESQL HÀNG NGÀY (SOC DAILY REPORT)"
  echo " Ngày báo cáo : $TODAY"
  echo " Máy chủ SIEM : $(hostname) ($(hostname -I | awk '{print $1}'))"
  echo " Nguồn log    : $LOG_FILE"
  echo "========================================================================"
  echo ""

  echo "[1] THỐNG KÊ ĐĂNG NHẬP THẤT BẠI (AUTHENTICATION FAILED) THEO IP NGUỒN"
  echo "------------------------------------------------------------------------"
  FAILED_SUMMARY=$(
    grep "$TODAY" "$LOG_FILE" \
      | grep "authentication failed" \
      | grep -oE "client=[^ ]+" \
      | sed 's/^client=//' \
      | sort | uniq -c | sort -nr || true
  )

  if [[ -z "$FAILED_SUMMARY" ]]; then
    echo "  -> Không ghi nhận lần đăng nhập thất bại nào trong ngày $TODAY."
  else
    printf "  %-10s %-20s %s\n" "SỐ LẦN" "IP NGUỒN" "MỨC ĐỘ CẢNH BÁO"
    while read -r count ip; do
      [[ -z "${count:-}" ]] && continue
      if (( count >= BRUTE_THRESHOLD )); then
        level="[CRITICAL - NGHI NGỜ BRUTE-FORCE!]"
      else
        level="[INFO - Theo dõi]"
      fi
      printf "  %-10s %-20s %s\n" "$count" "$ip" "$level"
    done <<< "$FAILED_SUMMARY"
  fi

  echo ""
  echo "[2] DANH SÁCH LỆNH NHẠY CẢM DDL (CREATE/ALTER/DROP) & ROLE (GRANT/ALTER ROLE)"
  echo "    (Yêu cầu đối soát 100% với ITSM Change Ticket!)"
  echo "------------------------------------------------------------------------"
  DDL_ROLE_EVENTS=$(
    grep "$TODAY" "$LOG_FILE" \
      | grep -E "AUDIT:.*,(DDL|ROLE)," || true
  )

  if [[ -z "$DDL_ROLE_EVENTS" ]]; then
    echo "  -> Không ghi nhận lệnh DDL hoặc thay đổi ROLE nào trong ngày $TODAY."
  else
    DDL_COUNT=$(echo "$DDL_ROLE_EVENTS" | wc -l)
    echo "  Tổng số sự kiện DDL/ROLE phát hiện: $DDL_COUNT"
    echo ""
    echo "$DDL_ROLE_EVENTS"
  fi

  echo ""
  echo "========================================================================"
  echo " Kết thúc báo cáo lúc: $(date '+%Y-%m-%d %H:%M:%S %Z')"
  echo "========================================================================"
} > "$REPORT_FILE"

echo "[OK] Đã xuất báo cáo SOC tại: $REPORT_FILE"
cat "$REPORT_FILE"
```

**Cấp quyền thực thi & đặt lịch chạy tự động cuối ngày (`17:30`) trên `VM3`:**
```bash
sudo chmod +x /usr/local/bin/soc_daily_pg_report.sh
sudo /usr/local/bin/soc_daily_pg_report.sh

# Đặt cron chạy tự động 17:30 mỗi ngày:
# sudo crontab -e
# 30 17 * * * /usr/local/bin/soc_daily_pg_report.sh >/dev/null 2>&1
```

#### 4. Bẫy hay nhầm
- **Bẫy 1 (False Positive khi lọc từ khóa thô):** Nếu chỉ viết `grep -iE "DROP|ALTER|CREATE|GRANT"`, bạn sẽ bắt nhầm cả những câu `SELECT` bình thường có chứa tên cột `created_at` hoặc chuỗi mô tả `"drop"`! Lọc theo thẻ chuẩn hóa **`AUDIT:.*,(DDL|ROLE),`** của `pgaudit` vừa gọn vừa **chính xác 100% không nhiễu**.
- **Bẫy 2 (Bỏ quên `set -euo pipefail` với `grep` không ra kết quả):** Khi ngày hôm đó không có ai đăng nhập sai, lệnh `grep` trả mã thoát `1` sẽ làm script thoát ngang nếu có `set -e` → luôn nhớ thêm `|| true` vào cuối pipeline `grep` như script mẫu trên!

</details>
