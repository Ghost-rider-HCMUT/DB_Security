/**
 * Interactive Flow Simulator Engine for all 12 DB Security Academy Lessons.
 * Zero external dependencies — works 100% online (GitHub Pages) & offline (file://).
 */
(function () {
  const LABS = {
    'bai-01': {
      title: 'Mô phỏng Luồng Thực chiến: Bề mặt Tấn công & 3 Điểm mù CSDL',
      subtitle: 'So sánh đường tấn công SQLi từ Internet vs Đường vòng nội bộ DBA Local IPC — xem nơi Firewall bị mù và cách Imperva bảo vệ.',
      scenarios: [
        {
          id: 'sqli',
          label: '🔥 Kịch bản 1: Hacker SQL Injection từ Internet',
          nodes: [
            { id: 'hacker', x: 75, y: 115, title: 'Hacker', sub: 'Internet', color: 'rose' },
            { id: 'fw', x: 245, y: 115, title: 'Network FW', sub: 'L3–L4 (:443/:1521)', color: 'amber' },
            { id: 'app', x: 420, y: 115, title: 'App Server', sub: 'VLAN 20', color: 'blue' },
            { id: 'db', x: 605, y: 115, title: 'Core DB + Agent', sub: 'Oracle :1521', color: 'violet' },
            { id: 'gw', x: 790, y: 115, title: 'Imperva GW/MX', sub: 'Security Zone', color: 'emerald' },
          ],
          steps: [
            {
              from: 'hacker', to: 'fw', color: 'rose', label: 'HTTPS SQLi',
              badge: 'BƯỚC 1 / 4 · ĐIỂM MÙ #1',
              headline: 'Network Firewall cho gói tin đi qua vì đúng IP & Port',
              detail: 'Hacker gửi payload SQL Injection ẩn trong HTTPS :443. Network Firewall chỉ lọc L3–L4 (IP/Port) nên không hiểu nội dung SQL → Allow 100%.',
              telemetry: 'PROTO: TCP :443 → :1521 | FW ACTION: ALLOW (Mù tầng 7)',
            },
            {
              from: 'fw', to: 'app', color: 'amber', label: 'SQL Payload',
              badge: 'BƯỚC 2 / 4 · APP FORWARD',
              headline: 'App Server ghép chuỗi lỗi tạo câu lệnh rút 500,000 bản ghi PII',
              detail: 'Ứng dụng không dùng Prepared Statement nên chuyển thẳng lệnh "SELECT cccd, balance FROM accounts" xuống kết nối DB dùng tài khoản pool app_svc.',
              telemetry: 'SQL: SELECT cccd, balance FROM accounts | USER: app_svc',
            },
            {
              from: 'app', to: 'db', color: 'blue', label: 'TLS 1.3 :1521',
              badge: 'BƯỚC 3 / 4 · AGENT HOOK',
              headline: 'Imperva DB Agent trên máy DB đọc rõ SQL sau khi giải mã TLS 1.3',
              detail: 'Agent móc ngay vào tiến trình DB (tốn 3–7% CPU), vượt qua mã hóa TLS 1.3 và gửi bản sao câu lệnh độc lập ra ngoài vùng bảo mật.',
              telemetry: 'CAPTURE: Agent Global Mode | OVERHEAD: ~4% CPU | TLS 1.3 DECODED',
            },
            {
              from: 'db', to: 'gw', color: 'emerald', label: 'Alert + Block',
              badge: 'BƯỚC 4 / 4 · PHẢN ỨNG & SoD',
              headline: 'Imperva Gateway phát hiện SQLi, bắn cảnh báo SIEM & lưu log độc lập',
              detail: 'Gateway phân tích cú pháp SQL tầng 7, chặn/ngắt phiên vi phạm, đẩy Alert sạch sang SOC và lưu log ký số trên MX/NAS (đạt TT 09/2020 & PCI-DSS).',
              telemetry: 'IMP ACTION: BLOCK / TCP RST | SIEM: CEF Alert | SoD: COMPLIANT',
            },
          ],
        },
        {
          id: 'insider',
          label: '🕵️ Kịch bản 2: Nội gián DBA dùng Local IPC (Bỏ qua FW & WAF)',
          nodes: [
            { id: 'dba', x: 95, y: 115, title: 'Insider DBA', sub: 'SSH Jump Host', color: 'rose' },
            { id: 'ipc', x: 315, y: 115, title: 'OS Local IPC', sub: 'sqlplus / as sysdba', color: 'amber' },
            { id: 'agent', x: 545, y: 115, title: 'Imperva Agent', sub: 'Memory Hook (L7)', color: 'emerald' },
            { id: 'mx', x: 780, y: 115, title: 'MX + SOC SIEM', sub: 'Audit Độc lập SoD', color: 'blue' },
          ],
          steps: [
            {
              from: 'dba', to: 'ipc', color: 'rose', label: 'SSH → IPC',
              badge: 'BƯỚC 1 / 3 · ĐIỂM MÙ #2',
              headline: 'DBA đăng nhập trực tiếp OS DB — Firewall, WAF và SPAN mù hoàn toàn',
              detail: 'Lệnh "sqlplus / as sysdba" giao tiếp qua Shared Memory/IPC trong RAM, không hề đi qua card mạng (NIC) nên mọi thiết bị nghe lén mạng đều bó tay.',
              telemetry: 'PATH: Local Bequeath / IPC | NETWORK PACKETS: 0 | SPAN: BLIND',
            },
            {
              from: 'ipc', to: 'agent', color: 'emerald', label: 'IPC Intercept',
              badge: 'BƯỚC 2 / 3 · AGENT BẮT TRỌN',
              headline: 'Imperva Agent bắt trọn 100% thao tác SYSDBA trong bộ nhớ',
              detail: 'Ngay khi DBA cố export bảng CUSTOMERS hoặc tắt Native Audit, Agent ghi nhận tức thì và gửi mã hóa TLS về Gateway — DBA không thể sửa hay xóa log!',
              telemetry: 'CAPTURED: ALTER SYSTEM SET audit_trail=NONE | OS_USER: oracle',
            },
            {
              from: 'agent', to: 'mx', color: 'blue', label: 'TLS :9443',
              badge: 'BƯỚC 3 / 3 · BẢO TOÀN SoD',
              headline: 'Đẩy cảnh báo đỏ lên SOC & lưu bằng chứng Forensic chống giả mạo',
              detail: 'Đội InfoSec/Audit nội bộ nhận ngay cảnh báo thời gian thực trên Imperva MX & SIEM — thực thi triệt để nguyên tắc Phân tách trách nhiệm (SoD).',
              telemetry: 'SEVERITY: CRITICAL | AUDIT TRAIL: Signed & Archived on NAS',
            },
          ],
        },
      ],
    },

    'bai-02': {
      title: 'Mô phỏng Luồng Mạng: TCP 3-Way Handshake, TLS 1.3 & Bắn TCP RST',
      subtitle: 'Quan sát trực quan quá trình thiết lập phiên TCP, thời điểm Imperva soi SQL tầng 7 và bắn gói TCP RST cắt phiên vi phạm 2 chiều.',
      scenarios: [
        {
          id: 'rst',
          label: '⚡ Luồng 1: TCP Handshake & Imperva bắn TCP RST cắt phiên',
          nodes: [
            { id: 'app', x: 110, y: 115, title: 'App Server', sub: '10.10.20.15:54321', color: 'blue' },
            { id: 'fw', x: 335, y: 115, title: 'Zone Firewall', sub: 'Allow :1521', color: 'amber' },
            { id: 'gw', x: 560, y: 115, title: 'Imperva GW', sub: 'Soi SQL L7', color: 'emerald' },
            { id: 'db', x: 785, y: 115, title: 'Oracle DB', sub: '10.10.50.10:1521', color: 'violet' },
          ],
          steps: [
            {
              from: 'app', to: 'db', color: 'blue', label: '1. SYN',
              badge: 'BƯỚC 1 / 5 · TCP HANDSHAKE',
              headline: 'App gửi gói SYN từ Ephemeral Port 54321 tới Oracle :1521',
              detail: 'OS máy App tự chọn Source Port ngẫu nhiên (54321). Vì vậy khi viết Firewall Port Matrix, Source Port luôn phải là ANY!',
              telemetry: 'TCP: 10.10.20.15:54321 → 10.10.50.10:1521 [SYN] Seq=1000',
            },
            {
              from: 'db', to: 'app', color: 'emerald', label: '2. SYN-ACK',
              badge: 'BƯỚC 2 / 5 · XÁC NHẬN',
              headline: 'Oracle Listener hồi đáp SYN-ACK mở phiên',
              detail: 'Stateful Firewall tự động mở đường hồi đáp ngược lại cho đúng cặp (IP:Port) này mà không cần tạo rule chiều ngược.',
              telemetry: 'TCP: 10.10.50.10:1521 → 10.10.20.15:54321 [SYN, ACK]',
            },
            {
              from: 'app', to: 'db', color: 'amber', label: '3. DROP TABLE',
              badge: 'BƯỚC 3 / 5 · LỆNH VI PHẠM',
              headline: 'Phiên đã mở → Kẻ tấn công gửi lệnh DROP TABLE accounts',
              detail: 'Zone Firewall vẫn cho qua bình thường vì phiên TCP :1521 đang hợp lệ. Gói tin đi vào bộ phân tích Oracle TNS (L7) của Imperva.',
              telemetry: 'L7 TNS PAYLOAD: DROP TABLE core.accounts; | FW: PASS',
            },
            {
              from: 'gw', to: 'app', color: 'rose', label: '4a. TCP RST ◀',
              badge: 'BƯỚC 4 / 5 · CẮT PHÍA CLIENT',
              headline: 'Imperva bắn gói TCP RST (L4) đá văng Client ngay lập tức',
              detail: 'Imperva giả mạo đúng Sequence Number của phiên TCP hiện tại, gửi cờ RST về App khiến kết nối bị đóng cưỡng bức ngay tức thì.',
              telemetry: 'TCP FLAGS: [RST, ACK] → 10.10.20.15:54321 | STATUS: KILLED',
            },
            {
              from: 'gw', to: 'db', color: 'rose', label: '4b. TCP RST ▶',
              badge: 'BƯỚC 5 / 5 · CẮT PHÍA DB',
              headline: 'Đồng thời bắn TCP RST về phía Oracle DB để giải phóng phiên',
              detail: 'Cả 2 đầu App và DB đều ngắt phiên đồng bộ — chặn đứng hoàn toàn lệnh phá hoại trước khi thực thi tiếp.',
              telemetry: 'TCP FLAGS: [RST, ACK] → 10.10.50.10:1521 | DATA SAFE',
            },
          ],
        },
        {
          id: 'modes',
          label: '🔀 Luồng 2: So sánh SPAN (Mù TLS 1.3) vs Agent Global Mode',
          nodes: [
            { id: 'client', x: 95, y: 115, title: 'App (TLS 1.3)', sub: 'ECDHE / PFS', color: 'blue' },
            { id: 'sw', x: 315, y: 115, title: 'Switch SPAN', sub: 'L2 Mirror', color: 'amber' },
            { id: 'db', x: 550, y: 115, title: 'DB + Agent', sub: 'Sau giải mã L6→L7', color: 'emerald' },
            { id: 'gw', x: 780, y: 115, title: 'GW Cluster', sub: 'Phân tích Policy', color: 'violet' },
          ],
          steps: [
            {
              from: 'client', to: 'sw', color: 'blue', label: 'Ciphertext',
              badge: 'BƯỚC 1 / 3 · MÃ HÓA TLS 1.3',
              headline: 'Dữ liệu SQL rời App đã bị mã hóa bằng khóa phiên tạm (PFS)',
              detail: 'Với TLS 1.3, khóa phiên được sinh động qua ECDHE và hủy sau phiên — không thể giải mã thụ động bằng Private Key tĩnh.',
              telemetry: 'L6: TLS 1.3 (TLS_AES_256_GCM_SHA384) | PFS: ENABLED',
            },
            {
              from: 'sw', to: 'gw', color: 'rose', label: 'SPAN = Mù!',
              badge: 'BƯỚC 2 / 3 · GIỚI HẠN SPAN',
              headline: 'Nhánh Switch SPAN chỉ nhận được chuỗi mật mã vô nghĩa',
              detail: 'Switch nhân bản Frame ở L2 gửi sang GW nhưng GW không có khóa phiên ECDHE → không đọc được câu SQL nào.',
              telemetry: 'SPAN DECODER: UNENCRYPTED=0% | STATUS: BLIND',
            },
            {
              from: 'db', to: 'gw', color: 'emerald', label: 'Agent = Rõ 100%',
              badge: 'BƯỚC 3 / 3 · GIẢI PHÁP AGENT',
              headline: 'Agent trên DB đọc bản rõ sau tầng TLS rồi gửi về GW Cluster',
              detail: 'Đó là lý do >80% hệ thống Core Banking hiện đại bắt buộc chọn mô hình Agent Global Mode.',
              telemetry: 'AGENT DECODER: SQL=100% VISIBLE | FAIL-SAFE: ACTIVE',
            },
          ],
        },
      ],
    },

    'bai-03': {
      title: 'Mô phỏng Luồng Linux: Kernel Hook, CPU Fail-Safe & Troubleshooting',
      subtitle: 'Theo dõi cách Imperva Agent chạy trên RHEL/Rocky Linux và cơ chế tự ngắt bảo vệ Core DB khi CPU tăng vọt.',
      scenarios: [
        {
          id: 'failsafe',
          label: '🛡️ Kịch bản 1: DB tải đỉnh EOD → Cơ chế CPU Auto-Bypass',
          nodes: [
            { id: 'db', x: 100, y: 115, title: 'Oracle Process', sub: 'RHEL 8.9 Kernel', color: 'violet' },
            { id: 'kern', x: 325, y: 115, title: 'Kernel Hook', sub: 'uname -r Matched', color: 'blue' },
            { id: 'agent', x: 555, y: 115, title: 'Imperva Agent', sub: 'Threshold 85%', color: 'emerald' },
            { id: 'gw', x: 785, y: 115, title: 'GW / MX Alert', sub: 'Bypass Event', color: 'amber' },
          ],
          steps: [
            {
              from: 'db', to: 'kern', color: 'blue', label: 'EOD Batch Load',
              badge: 'BƯỚC 1 / 4 · KIỂM TRA KERNEL',
              headline: 'Agent gắn đúng phiên bản Kernel theo Compatibility Matrix',
              detail: 'Trước khi cài, kỹ sư SI kiểm tra uname -r (vd 4.18.0-513.el8) khớp 100% bảng tương thích Imperva để đảm bảo không bao giờ gây Kernel Panic.',
              telemetry: 'CMD: uname -r → 4.18.0-513.el8.x86_64 | STATUS: SUPPORTED',
            },
            {
              from: 'kern', to: 'agent', color: 'amber', label: 'CPU = 91%!',
              badge: 'BƯỚC 2 / 4 · VƯỢT NGƯỠNG CPU',
              headline: 'Batch cuối ngày (EOD) kéo tổng CPU máy DB chạm 91% (> ngưỡng 85%)',
              detail: 'Tiến trình giám sát tài nguyên của Agent phát hiện CPU vượt ngưỡng cứng đã thống nhất trong phiếu CR với đội DBA.',
              telemetry: 'TOP: %Cpu(s): 91.2 us | THRESHOLD: 85% EXCEEDED',
            },
            {
              from: 'agent', to: 'db', color: 'emerald', label: 'Auto-Bypass',
              badge: 'BƯỚC 3 / 4 · BẢO VỆ CORE DB',
              headline: 'Agent lập tức kích hoạt Fail-Safe nhả giám sát, trả 100% CPU cho DB',
              detail: 'Giao dịch ngân hàng tiếp tục chạy mượt không hề treo hay tăng độ trễ — giữ trọn cam kết SLA với đội DBA.',
              telemetry: 'AGENT STATE: AUTO-BYPASS | DB IMPACT: 0% CPU',
            },
            {
              from: 'agent', to: 'gw', color: 'amber', label: 'Health Alert',
              badge: 'BƯỚC 4 / 4 · TỰ KHÔI PHỤC',
              headline: 'Gửi cảnh báo Bypass về MX & tự động bật lại khi CPU hạ xuống <70%',
              detail: 'SOC ghi nhận khoảng thời gian Bypass để theo dõi, và Agent tự động nối lại giám sát ngay khi batch kết thúc.',
              telemetry: 'MX EVENT: Agent Entered/Exited Fail-Safe | NTP SYNC: OK',
            },
          ],
        },
        {
          id: 'debug',
          label: '🔧 Kịch bản 2: Quy trình 4 lệnh Debug khi Agent mất kết nối GW',
          nodes: [
            { id: 's1', x: 95, y: 115, title: '1. systemd', sub: 'systemctl status', color: 'blue' },
            { id: 's2', x: 315, y: 115, title: '2. Port Check', sub: 'nc -zv GW 9443', color: 'amber' },
            { id: 's3', x: 550, y: 115, title: '3. tcpdump', sub: 'Soi SYN/RST', color: 'violet' },
            { id: 's4', x: 780, y: 115, title: '4. Fix & Log', sub: 'firewalld / chrony', color: 'emerald' },
          ],
          steps: [
            {
              from: 's1', to: 's2', color: 'blue', label: 'Active (running)',
              badge: 'BƯỚC 1 / 3 · KIỂM TRA SERVICE',
              headline: 'Service Agent vẫn sống → kiểm tra thông cổng tới Gateway bằng nc',
              detail: 'Chạy "nc -zv 10.10.99.21 9443": nếu treo Timeout = Firewall đang Drop; nếu Connection Refused = tiến trình GW chưa mở cổng.',
              telemetry: 'CMD: nc -zv -w 3 10.10.99.21 9443 → Connection timed out',
            },
            {
              from: 's2', to: 's3', color: 'violet', label: 'tcpdump -nn',
              badge: 'BƯỚC 2 / 3 · BẮT GÓI BẰNG CHỨNG',
              headline: 'Bắt tcpdump thấy SYN đi ra liên tục nhưng không có SYN-ACK quay về',
              detail: 'Đưa bằng chứng tcpdump rõ ràng (IP nguồn, IP đích, Port 9443) cho đội Network/Firewall để xử lý nhanh trong 5 phút thay vì đổ lỗi qua lại.',
              telemetry: 'TCPDUMP: 10.10.50.10 > 10.10.99.21.9443: Flags [S] (no reply)',
            },
            {
              from: 's3', to: 's4', color: 'emerald', label: 'Rule Opened!',
              badge: 'BƯỚC 3 / 3 · KHÔI PHỤC & ĐỒNG BỘ GIỜ',
              headline: 'Đội Firewall mở đúng rule + kiểm tra chronyc đảm bảo lệch giờ <1s',
              detail: 'Agent tự động kết nối lại Gateway màu xanh trên MX; đồng bộ NTP giúp timestamp log khớp chính xác với SIEM.',
              telemetry: 'STATUS: CONNECTED | CHRONY OFFSET: +0.002s | DISK /var: 38%',
            },
          ],
        },
      ],
    },

    'bai-04': {
      title: 'Mô phỏng Luồng CSDL: SQL Injection vs Phân quyền & Native Audit',
      subtitle: 'Xem cách một câu truy vấn SQL độc hại đi qua Parser DBMS và bị Imperva chặn trước khi rút dữ liệu nhạy cảm.',
      scenarios: [
        {
          id: 'sqli-flow',
          label: '💉 Luồng 1: Giải phẫu Tấn công SQL Injection (UNION / Tautology)',
          nodes: [
            { id: 'in', x: 95, y: 115, title: 'Web Input', sub: "id=' OR 1=1--", color: 'rose' },
            { id: 'parser', x: 320, y: 115, title: 'Imperva Parser', sub: 'AST Tokenize (L7)', color: 'emerald' },
            { id: 'db', x: 555, y: 115, title: 'DBMS Engine', sub: 'Oracle / MSSQL', color: 'violet' },
            { id: 'data', x: 780, y: 115, title: 'Bảng ACCOUNTS', sub: 'PII / Số dư', color: 'blue' },
          ],
          steps: [
            {
              from: 'in', to: 'parser', color: 'rose', label: 'UNION SELECT',
              badge: 'BƯỚC 1 / 3 · TIÊM PAYLOAD',
              headline: 'Kẻ tấn công chèn chuỗi phá vỡ cấu trúc câu SQL gốc',
              detail: 'Câu truy vấn bị biến dạng thành: SELECT * FROM users WHERE id=\'\' UNION SELECT card_no, cvv FROM cards--.',
              telemetry: 'RAW SQL: ...UNION SELECT pan, expiry FROM card_vault--',
            },
            {
              from: 'parser', to: 'db', color: 'emerald', label: 'Signature Match!',
              badge: 'BƯỚC 2 / 3 · PHÂN TÍCH CÂY CÚ PHÁP (AST)',
              headline: 'Imperva phát hiện cấu trúc SQL lệch hoàn toàn Dynamic Profile',
              detail: 'Bộ máy SQL Grammar của Imperva nhận diện mệnh đề UNION bất thường truy cập bảng nhạy cảm chưa từng có trong Profile của ứng dụng.',
              telemetry: 'RULE: SQL Injection - UNION Manipulation | RISK: HIGH',
            },
            {
              from: 'parser', to: 'data', color: 'emerald', label: 'BLOCKED ✓',
              badge: 'BƯỚC 3 / 3 · BẢO VỆ BẢNG DỮ LIỆU',
              headline: 'Ngăn chặn rút dữ liệu hàng loạt trước khi chạm tới bảng thẻ',
              detail: 'Phiên bị cắt (hoặc cảnh báo tức thì ở chế độ Alert), bảng ACCOUNTS/CARDS an toàn tuyệt đối mà không cần bật Native Audit gây nặng CPU DB.',
              telemetry: 'ROWS EXFILTRATED: 0 | DB NATIVE AUDIT CPU SAVED: 15–25%',
            },
          ],
        },
      ],
    },

    'bai-05': {
      title: 'Mô phỏng Kiến trúc: Imperva DAM v14.19 & DSF Hub (Tăng 2.4–2.6× TPS)',
      subtitle: 'Hiểu vì sao tách tầng lưu trữ & phân tích sang DSF Hub giúp Gateway X6530 nhảy vọt từ 25,000 lên 60,000 TPS và phủ 65+ nguồn Cloud.',
      scenarios: [
        {
          id: 'dsf-arch',
          label: '🏗️ Luồng Hybrid: On-Premises Agent + Cloud Agentless → DSF Hub',
          nodes: [
            { id: 'onprem', x: 90, y: 80, title: 'On-Prem DBs', sub: 'Oracle/MSSQL Agent', color: 'blue' },
            { id: 'cloud', x: 90, y: 155, title: 'Cloud DBaaS', sub: 'AWS RDS / Snowflake', color: 'amber' },
            { id: 'gw', x: 345, y: 80, title: 'GW X6530', sub: '60K TPS (DSF Mode)', color: 'emerald' },
            { id: 'dsf', x: 585, y: 115, title: 'DSF Hub (Sonar)', sub: '65+ Sources + DRA ML', color: 'violet' },
            { id: 'soc', x: 800, y: 115, title: 'SOC / SIEM', sub: 'Unified Compliance', color: 'emerald' },
          ],
          steps: [
            {
              from: 'onprem', to: 'gw', color: 'blue', label: 'Agent Stream',
              badge: 'BƯỚC 1 / 4 · THU THẬP ON-PREMISES',
              headline: 'Agent trên Oracle/MSSQL đẩy luồng SQL đã nén về Gateway X6530',
              detail: 'Gateway tập trung 100% CPU cho việc phân tích Real-time Policy & Blocking thay vì phải tự ôm ghi đĩa Audit cục bộ.',
              telemetry: 'X6530 CAPACITY: 25K TPS (DAM Only) → 60K TPS (with DSF Hub = 2.4×!)',
            },
            {
              from: 'gw', to: 'dsf', color: 'emerald', label: 'Audit Offload',
              badge: 'BƯỚC 2 / 4 · GIẢI PHÓNG TẢI SANG DSF HUB',
              headline: 'Gateway đẩy dữ liệu Audit siêu tốc sang DSF Hub (Sonar)',
              detail: 'Nhờ kiến trúc giải tải (offload) dữ liệu audit & lưu trữ dài hạn sang DSF Hub, ngân hàng tiết kiệm hơn một nửa số lượng phần cứng Gateway cần mua.',
              telemetry: 'OFFLOAD: Compressed JSON/Sonar Stream | STORAGE: Multi-Year Ready',
            },
            {
              from: 'cloud', to: 'dsf', color: 'amber', label: 'Agentless API',
              badge: 'BƯỚC 3 / 4 · PHỦ ĐA ĐÁM MÂY KHÔNG CẦN AGENT',
              headline: 'DSF Hub kéo trực tiếp Native Audit từ AWS RDS, Azure SQL & Snowflake',
              detail: 'Các dịch vụ Cloud DBaaS không cho cài Agent vào OS → DSF Hub kết nối qua Cloud API chuẩn hóa toàn bộ log về chung 1 định dạng duy nhất.',
              telemetry: 'CLOUD PULL: CloudWatch / EventHub / Snowflake Audit → Unified Schema',
            },
            {
              from: 'dsf', to: 'soc', color: 'violet', label: 'DRA ML Incidents',
              badge: 'BƯỚC 4 / 4 · MACHINE LEARNING GIẢM 99% NHIỄU',
              headline: 'DRA gom hàng triệu câu SQL thành vài chục sự cố USER × DATA cho SOC',
              detail: 'Đội SOC quản trị tập trung cả On-Prem lẫn Cloud trên 1 màn hình duy nhất, phát hiện ngay tài khoản bị chiếm quyền hay đánh cắp dữ liệu.',
              telemetry: 'NOISE REDUCTION: 10M events → 12 High-Confidence DRA Incidents',
            },
          ],
        },
      ],
    },

    'bai-06': {
      title: 'Mô phỏng Sizing & Hàng đợi M/M/1: Quy tắc Ngưỡng 80% & Cluster N+1',
      subtitle: 'Quan sát lý do bắt buộc thiết kế tải tối đa ≤ 80% công suất Gateway và cách cụm N+1 gánh tải khi 1 máy chết.',
      scenarios: [
        {
          id: 'nplus1',
          label: '⚖️ Kịch bản 1: Cụm 3× X4530 (N+1) hoạt động & Failover khi GW2 chết',
          nodes: [
            { id: 'dbs', x: 95, y: 115, title: '12 Core DBs', sub: '18,000 TPS Peak', color: 'blue' },
            { id: 'gw1', x: 350, y: 60, title: 'GW1 (X4530)', sub: 'Active · 12K Max', color: 'emerald' },
            { id: 'gw2', x: 350, y: 170, title: 'GW2 (X4530)', sub: 'Failed / Bảo trì', color: 'rose' },
            { id: 'gw3', x: 585, y: 115, title: 'GW3 (X4530)', sub: 'Active N+1 Spare', color: 'emerald' },
            { id: 'nas', x: 800, y: 115, title: 'MX HA + NAS', sub: '90TB Archive 3 năm', color: 'violet' },
          ],
          steps: [
            {
              from: 'dbs', to: 'gw1', color: 'blue', label: '6,000 TPS',
              badge: 'BƯỚC 1 / 4 · TRẠNG THÁI BÌNH THƯỜNG (3 GW)',
              headline: '18,000 TPS chia đều 3 Gateway → mỗi máy chỉ chạy 50% tải',
              detail: 'Theo lý thuyết hàng đợi M/M/1, ở mức Utilization ρ = 0.50, thời gian chờ xử lý W_q cực thấp (< 0.2 ms), dư địa cực lớn cho đột biến cuối tháng.',
              telemetry: 'LOAD/GW: 6,000 / 12,000 TPS (ρ = 50%) | QUEUE DELAY: ~0.1 ms',
            },
            {
              from: 'dbs', to: 'gw2', color: 'rose', label: 'GW2 DOWN!',
              badge: 'BƯỚC 2 / 4 · SỰ CỐ PHẦN CỨNG GW2',
              headline: 'Giả sử GW2 hỏng nguồn/bo mạch hoặc đang nâng cấp bản vá',
              detail: 'Nếu trước đó chỉ mua đúng 2 Gateway vừa khít tải, khi 1 máy chết máy còn lại lập tức chạm 100% và rơi gói tin audit!',
              telemetry: 'ALERT: GW2 Heartbeat Lost | FAILOVER TRIGGERED (< 5s)',
            },
            {
              from: 'dbs', to: 'gw3', color: 'emerald', label: '9,000 TPS/GW',
              badge: 'BƯỚC 3 / 4 · CHUYỂN TẢI SANG N+1 (GW1 & GW3)',
              headline: 'Agent tự chia lại tải cho GW1 & GW3 — mỗi máy 9,000 TPS (75% ≤ 80%)',
              detail: 'Nhờ dự phòng N+1 và hệ số an toàn 80%, ngay cả khi mất hẳn 1 thiết bị vật lý, cụm vẫn nằm trong vùng xanh an toàn!',
              telemetry: 'SURVIVING LOAD: 9,000 / 12,000 TPS (ρ = 75% ≤ 80%) | DROP: 0',
            },
            {
              from: 'gw3', to: 'nas', color: 'violet', label: 'Archive 3 năm',
              badge: 'BƯỚC 4 / 4 · SIZING LƯU TRỮ NAS/SAN',
              headline: 'MX lưu 90 ngày online → tự động nén Archive 3 năm lên NAS 90–100TB',
              detail: 'Đáp ứng trọn vẹn TT 09/2020/TT-NHNN & PCI-DSS mà không làm đầy ổ cứng RAID 1 nội bộ trên MX.',
              telemetry: 'DAILY: ~64.8 GB/ngày | 3 YEARS + 20% BUFFER = ~90 TB Usable',
            },
          ],
        },
      ],
    },

    'bai-07': {
      title: 'Mô phỏng Cài đặt Lõi v14.19: MX HA Active–Standby & ADC Update',
      subtitle: 'Trực quan hóa cơ chế đồng bộ cấu hình MX HA, phân luồng Agent Cluster và quy trình cập nhật chữ ký ADC (Online vs Air-Gap).',
      scenarios: [
        {
          id: 'mx-ha',
          label: '🔄 Luồng MX HA Active–Standby & VIP Failover',
          nodes: [
            { id: 'admin', x: 90, y: 115, title: 'InfoSec Admin', sub: 'Web UI :8083', color: 'blue' },
            { id: 'vip', x: 280, y: 115, title: 'MX VIP', sub: '10.10.99.10', color: 'emerald' },
            { id: 'mx1', x: 500, y: 60, title: 'MX Primary', sub: 'Active (.11)', color: 'emerald' },
            { id: 'mx2', x: 500, y: 170, title: 'MX Secondary', sub: 'Standby (.12)', color: 'amber' },
            { id: 'gw', x: 770, y: 115, title: 'GW Cluster', sub: 'Nhận Policy :8083', color: 'violet' },
          ],
          steps: [
            {
              from: 'admin', to: 'vip', color: 'blue', label: 'HTTPS :8083',
              badge: 'BƯỚC 1 / 4 · TRUY CẬP QUA ĐỊA CHỈ VIP',
              headline: 'Quản trị viên & Gateway luôn trỏ về địa chỉ ảo MX VIP (10.10.99.10)',
              detail: 'Không bao giờ trỏ cứng về IP vật lý .11 của MX Primary để khi failover toàn bộ hệ thống tự chuyển mượt không cần sửa cấu hình.',
              telemetry: 'TARGET: https://10.10.99.10:8083 | PROTOCOL: TLS 1.2/1.3',
            },
            {
              from: 'mx1', to: 'mx2', color: 'amber', label: 'DB/Config Sync',
              badge: 'BƯỚC 2 / 4 · ĐỒNG BỘ LIÊN TỤC ACTIVE → STANDBY',
              headline: 'MX Primary đồng bộ thời gian thực Policy, Sites Tree & Audit sang MX Secondary',
              detail: 'Lưu ý thực tế: tuyệt đối KHÔNG cài Agent diệt virus/EDR bên thứ 3 lên Appliance MX/GW vì có thể khóa file đồng bộ HA!',
              telemetry: 'HA LINK: Dedicated Heartbeat + Sync | LAG: < 1s',
            },
            {
              from: 'vip', to: 'mx2', color: 'emerald', label: 'Failover VIP!',
              badge: 'BƯỚC 3 / 4 · MX PRIMARY SỰ CỐ → STANDBY LÊN NGÔI',
              headline: 'MX Secondary tiếp quản địa chỉ VIP 10.10.99.10 trở thành Active mới',
              detail: 'Đội InfoSec đăng nhập lại cùng địa chỉ VIP đó, toàn bộ Policy và dữ liệu Audit vẫn còn nguyên vẹn.',
              telemetry: 'MX2 ROLE: STANDBY → ACTIVE | VIP 10.10.99.10 OWNED BY MX2',
            },
            {
              from: 'mx2', to: 'gw', color: 'violet', label: 'Push Policy',
              badge: 'BƯỚC 4 / 4 · GATEWAY VẪN CHẠY ĐỘC LẬP',
              headline: 'Ngay cả trong giây phút MX đang chuyển đổi, Gateway vẫn bảo vệ DB 100%',
              detail: 'Gateway lưu sẵn bản sao Policy trong RAM nên không bị mất bảo vệ khi MX restart; sau failover Gateway tự đồng bộ lại với MX mới.',
              telemetry: 'GW PROTECTION: 100% CONTINUOUS | ZERO BLIND WINDOW',
            },
          ],
        },
      ],
    },

    'bai-08': {
      title: 'Mô phỏng Đường ống Nghiệp vụ MX: Sites Tree → Profiling → Policy',
      subtitle: 'Theo dõi từng chặng xử lý một câu lệnh SQL bên trong bộ não Imperva MX/Gateway để lọc sạch nhiễu và chỉ chặn đúng tấn công thật.',
      scenarios: [
        {
          id: 'pipeline',
          label: '🎯 Đường ống 5 Tầng: Từ Raw SQL → Audit Sạch & Virtual Patching',
          nodes: [
            { id: 'raw', x: 85, y: 115, title: 'Raw SQL', sub: '10,000 QPS', color: 'blue' },
            { id: 'tree', x: 265, y: 115, title: 'Sites Tree', sub: 'Site→Group→Svc', color: 'violet' },
            { id: 'prof', x: 455, y: 115, title: 'Dynamic Profile', sub: 'Baseline Học hành vi', color: 'amber' },
            { id: 'pol', x: 640, y: 115, title: 'Audit & Security', sub: 'Policy + CAV Patch', color: 'emerald' },
            { id: 'act', x: 810, y: 115, title: 'Action', sub: 'Log / Alert / Block', color: 'rose' },
          ],
          steps: [
            {
              from: 'raw', to: 'tree', color: 'blue', label: 'Classify',
              badge: 'BƯỚC 1 / 4 · ĐỊNH DANH TRÊN SITES TREE',
              headline: 'Gán đúng câu SQL vào nhánh Core Banking → Oracle Prod → Service :1521',
              detail: 'Sites Tree phân cấp chuẩn giúp áp dụng chính sách riêng cho nhóm DB Tier 0 (PCI-DSS/Core) khác hẳn nhóm UAT/Dev.',
              telemetry: 'PATH: Site[DC-HCM] / ServerGroup[Core-Oracle] / Service[ORCL:1521]',
            },
            {
              from: 'tree', to: 'prof', color: 'amber', label: 'Baseline Check',
              badge: 'BƯỚC 2 / 4 · ĐỐI CHIẾU DYNAMIC PROFILING',
              headline: 'So sánh câu SQL với hành vi chuẩn đã học (User, IP, Ứng dụng, Cấu trúc SQL)',
              detail: 'Dynamic Profiling tự học trong 2–4 tuần để biết App hợp lệ chỉ chạy nhóm câu lệnh nào → phát hiện ngay câu lệnh lạ mà không cần viết rule thủ công.',
              telemetry: 'PROFILE MATCH: DEVIATION DETECTED (New Source IP + DDL Command)',
            },
            {
              from: 'prof', to: 'pol', color: 'emerald', label: 'Rule Engine',
              badge: 'BƯỚC 3 / 4 · LỌC NHIỄU AUDIT & VIRTUAL PATCHING',
              headline: 'Bỏ qua truy vấn healthcheck vô nghĩa, chỉ giữ Audit trọng yếu & kiểm tra CVE',
              detail: 'Kết hợp bộ chữ ký ADC/CAV giúp vá ảo (Virtual Patching) lỗ hổng DBMS chưa kịp downtime để patch chính thức.',
              telemetry: 'AUDIT FILTER: Dropped 85% Noise | VIRTUAL PATCH: CVE-2024 Checked',
            },
            {
              from: 'pol', to: 'act', color: 'rose', label: 'Alert → Block',
              badge: 'BƯỚC 4 / 4 · LỘ TRÌNH AN TOÀN ALERT → BLOCKING',
              headline: 'Giai đoạn đầu chạy Alert-Only để Tuning → sau 1 chu kỳ EOM mới bật Blocking',
              detail: 'Tuyệt đối không bật Blocking ngay ngày đầu triển khai để tránh chặn nhầm (False Positive) làm gián đoạn batch hạch toán ngân hàng!',
              telemetry: 'MODE: Phase 1 (Alert + Tune) → Phase 2 (Selective Blocking)',
            },
          ],
        },
      ],
    },

    'bai-09': {
      title: 'Mô phỏng Hub Tích hợp Doanh nghiệp: SIEM, LDAPS, NFSv4 & REST API',
      subtitle: 'Quan sát 4 luồng tích hợp chuẩn mực của Imperva MX trong ngân hàng — đặc biệt chiến lược phân tầng Log để không nổ phí EPS SIEM.',
      scenarios: [
        {
          id: 'int-hub',
          label: '🔌 Luồng Tích hợp 4 Hướng từ Imperva MX',
          nodes: [
            { id: 'mx', x: 120, y: 115, title: 'Imperva MX', sub: '10.10.99.10', color: 'emerald' },
            { id: 'siem', x: 430, y: 55, title: 'SIEM (QRadar/Splunk)', sub: 'Syslog TLS :6514', color: 'amber' },
            { id: 'nas', x: 430, y: 175, title: 'NAS Archive', sub: 'NFSv4 :2049 (WORM)', color: 'blue' },
            { id: 'ad', x: 750, y: 55, title: 'Active Directory', sub: 'LDAPS :636 RBAC', color: 'violet' },
            { id: 'api', x: 750, y: 175, title: 'ITSM / Automation', sub: 'REST API :8083', color: 'emerald' },
          ],
          steps: [
            {
              from: 'mx', to: 'siem', color: 'amber', label: 'CEF/LEEF :6514',
              badge: 'LUỒNG 1 / 4 · SIEM PHÂN TẦNG (CHỐNG NỔ EPS)',
              headline: 'Chỉ đẩy Alert, DBA, DDL/DCL & Failed Login định dạng CEF/LEEF qua Syslog TLS',
              detail: 'Tuyệt đối không đẩy 100% câu SELECT thường vào SIEM để giữ EPS thấp, tránh vỡ ngân sách License Splunk/QRadar.',
              telemetry: 'PROTO: TCP/TLS 6514 | FORMAT: CEF/LEEF | EPS: ~50 (Filtered)',
            },
            {
              from: 'mx', to: 'nas', color: 'blue', label: 'Archive :2049',
              badge: 'LUỒNG 2 / 4 · LƯU TRỮ PHÁP LÝ 3–5 NĂM',
              headline: 'Đẩy 100% Audit Log chi tiết đã nén + ký số lên NAS NFSv4 chế độ WORM',
              detail: 'Phục vụ thanh tra NHNN và điều tra sự cố (Forensic) nhiều năm sau mà không tốn dung lượng SIEM.',
              telemetry: 'MOUNT: /var/imperva/archive → NAS NFSv4 | RETENTION: 3–5 Years',
            },
            {
              from: 'mx', to: 'ad', color: 'violet', label: 'LDAPS :636',
              badge: 'LUỒNG 3 / 4 · XÁC THỰC TẬP TRUNG & SoD RBAC',
              headline: 'Tích hợp AD qua LDAPS 2-Step Bind tự động ánh xạ Group → Quyền MX',
              detail: 'Group SOC_Admin quản trị Policy; Group Internal_Audit chỉ có Read-Only; DBA không thuộc group nào trên MX.',
              telemetry: 'AUTH: LDAPS :636 (TLS) | RBAC: Role Mapped by AD Security Group',
            },
            {
              from: 'mx', to: 'api', color: 'emerald', label: 'REST JSON :8083',
              badge: 'LUỒNG 4 / 4 · TỰ ĐỘNG HÓA VẬN HÀNH',
              headline: 'Dùng MX REST API tự động tạo Site, xuất báo cáo định kỳ & mở Ticket ITSM',
              detail: 'Giúp kỹ sư SI quản lý hàng trăm DB tự động hóa bằng script Python/Ansible thay vì click tay từng DB.',
              telemetry: 'API: POST /SecureSphere/api/v1/auth/session → 200 OK',
            },
          ],
        },
      ],
    },

    'bai-10': {
      title: 'Mô phỏng 2 Bài toán Khó nhất Bank: Connection Pooling (UUT) & PAM/ITSM',
      subtitle: 'Giải mã cách Imperva truy ra đúng tên nhân viên thật đằng sau tài khoản App dùng chung và kiểm soát DBA theo Ticket.',
      scenarios: [
        {
          id: 'uut',
          label: '🔍 Bài toán 1: Connection Pooling & Universal User Tracking (UUT)',
          nodes: [
            { id: 'emp', x: 90, y: 115, title: 'GDV: nguyen.a', sub: 'Web Core Bank', color: 'blue' },
            { id: 'pool', x: 315, y: 115, title: 'App Pool', sub: 'User: CORE_APP', color: 'amber' },
            { id: 'db', x: 550, y: 115, title: 'Oracle Core', sub: 'Chỉ thấy CORE_APP', color: 'violet' },
            { id: 'uut', x: 785, y: 115, title: 'Imperva UUT', sub: 'Map: nguyen.a ✓', color: 'emerald' },
          ],
          steps: [
            {
              from: 'emp', to: 'pool', color: 'blue', label: 'Session ID',
              badge: 'BƯỚC 1 / 3 · NỖI ĐAU CONNECTION POOLING',
              headline: '5,000 giao dịch viên dùng chung 1 tài khoản DB duy nhất (CORE_APP)',
              detail: 'Nhân viên nguyen.a đăng nhập Web Core Banking và bấm tra cứu số dư tài khoản khách VIP.',
              telemetry: 'APP USER: nguyen.a | WEB SESSION: JSESSIONID=9f8a...',
            },
            {
              from: 'pool', to: 'db', color: 'amber', label: 'SQL (CORE_APP)',
              badge: 'BƯỚC 2 / 3 · MẤT DẤU NGƯỜI DÙNG Ở DB',
              headline: 'Oracle DB chỉ ghi nhận tài khoản CORE_APP chạy lệnh SELECT',
              detail: 'Nếu không có UUT, Kiểm toán nội bộ sẽ không bao giờ biết ai trong 5,000 nhân viên đã xem trộm hồ sơ khách hàng.',
              telemetry: 'DB USER: CORE_APP | REAL HUMAN: UNKNOWN (without UUT)',
            },
            {
              from: 'db', to: 'uut', color: 'emerald', label: 'UUT Correlated!',
              badge: 'BƯỚC 3 / 3 · IMPERVA UUT ÁNH XẠ 1–1',
              headline: 'Imperva ghép phiên Ứng dụng ↔ phiên DB → chỉ đích danh nguyen.a!',
              detail: 'Thông qua UUT (kết hợp WAF/App Sensor hoặc Client Identifier), báo cáo Audit ghi rõ cả DB User lẫn End-User thật.',
              telemetry: 'AUDIT RECORD: EndUser=nguyen.a | DBUser=CORE_APP | Table=VIP_CIF',
            },
          ],
        },
        {
          id: 'pam',
          label: '🎫 Bài toán 2: Đối soát DBA qua CyberArk PAM + Ticket ITSM',
          nodes: [
            { id: 'dba', x: 95, y: 115, title: 'DBA', sub: 'Yêu cầu bảo trì', color: 'blue' },
            { id: 'pam', x: 320, y: 115, title: 'CyberArk PAM', sub: 'Cấp quyền tạm', color: 'amber' },
            { id: 'db', x: 550, y: 115, title: 'Core DB + Agent', sub: 'Chạy ALTER TABLE', color: 'violet' },
            { id: 'rec', x: 785, y: 115, title: 'MX + ServiceNow', sub: 'So khớp CR Ticket', color: 'emerald' },
          ],
          steps: [
            {
              from: 'dba', to: 'pam', color: 'blue', label: 'CR-2026-089',
              badge: 'BƯỚC 1 / 3 · ĐĂNG NHẬP QUA PAM',
              headline: 'DBA bắt buộc mượn tài khoản SYSDBA qua PAM gắn mã Ticket CR',
              detail: 'PAM ghi hình toàn bộ phiên làm việc và giới hạn thời gian mở khóa tài khoản trong đúng Change Window.',
              telemetry: 'PAM VAULT: Checkout SYSDBA | TICKET: CR-2026-089 | TTL: 2h',
            },
            {
              from: 'pam', to: 'db', color: 'amber', label: 'DDL Command',
              badge: 'BƯỚC 2 / 3 · THỰC THI TRÊN DB',
              headline: 'Imperva Agent ghi nhận mọi câu lệnh DDL/DML DBA vừa chạy',
              detail: 'Dù DBA đi qua PAM hay đi đường vòng trực tiếp, Imperva đều ghi nhận 100% câu lệnh thực thi thực tế trên DB.',
              telemetry: 'EXECUTED: ALTER TABLE accounts ADD col_note VARCHAR2(50);',
            },
            {
              from: 'db', to: 'rec', color: 'emerald', label: 'Auto Reconcile',
              badge: 'BƯỚC 3 / 3 · ĐỐI SOÁT TICKET TỰ ĐỘNG',
              headline: 'Có Ticket khớp phạm vi → Đánh dấu Hợp lệ; Không có Ticket → Báo động ĐỎ!',
              detail: 'Giúp đội SOC phát hiện ngay DBA thao tác "lậu" ngoài giấy phép CR đã duyệt.',
              telemetry: 'RECONCILIATION: MATCHED CR-2026-089 (Green) | UNAPPROVED → ALERT!',
            },
          ],
        },
      ],
    },

    'bai-11': {
      title: 'Mô phỏng Luồng Mini-Lab 3 VM: PostgreSQL + pgaudit + TLS 1.3 + SIEM',
      subtitle: 'Nhìn trước toàn cảnh 3 máy ảo tự dựng miễn phí để hiểu từng câu lệnh copy-paste trong 5 bài thực hành.',
      scenarios: [
        {
          id: 'minilab',
          label: '🧪 Luồng 3 VM: Client → PostgreSQL 16 (pgaudit) → SIEM & NFSv4',
          nodes: [
            { id: 'vm1', x: 100, y: 115, title: 'VM1: Client', sub: '192.168.56.11', color: 'blue' },
            { id: 'vm2', x: 380, y: 115, title: 'VM2: Postgres 16', sub: '192.168.56.12:5432', color: 'emerald' },
            { id: 'wire', x: 380, y: 195, title: 'Wireshark/tcpdump', sub: 'Mô phỏng SPAN', color: 'amber' },
            { id: 'vm3', x: 740, y: 115, title: 'VM3: SIEM + NFS', sub: '192.168.56.13 :6514', color: 'violet' },
          ],
          steps: [
            {
              from: 'vm1', to: 'vm2', color: 'blue', label: 'psql TLS 1.3',
              badge: 'LAB 1–3 · MÃ HÓA TLS 1.3',
              headline: 'VM1 gửi truy vấn SQL qua kết nối mã hóa sslmode=verify-full (TLS 1.3)',
              detail: 'Bạn trực tiếp tự kiểm chứng: trước khi bật TLS, tcpdump đọc rõ chữ SQL; sau khi bật TLS 1.3, Wireshark chỉ còn thấy Application Data mã hóa!',
              telemetry: 'CMD: psql "host=192.168.56.12 sslmode=require" | CIPHER: TLSv1.3',
            },
            {
              from: 'vm2', to: 'wire', color: 'amber', label: 'Mù trên dây mạng',
              badge: 'LAB 3 · ĐIỂM MÙ SPAN',
              headline: 'Wireshark bắt gói mạng hoàn toàn không thấy câu SQL bên trong TLS 1.3',
              detail: 'Trong khi đó, extension pgaudit (đóng vai trò như Imperva Agent) nằm bên trong tiến trình PostgreSQL vẫn ghi rõ 100% câu SELECT/DELETE!',
              telemetry: 'WIRESHARK: Encrypted | PGAUDIT: AUDIT: SESSION,1,1,READ,SELECT...',
            },
            {
              from: 'vm2', to: 'vm3', color: 'violet', label: 'rsyslog TLS :6514',
              badge: 'LAB 4–5 · ĐẨY LOG SIEM & ARCHIVE NFSv4',
              headline: 'rsyslog trên VM2 đẩy log mã hóa TLS (:6514) sang VM3 + lưu Archive NFS',
              detail: 'Hoàn thiện trọn vẹn vòng đời dữ liệu Audit giống 95% kiến trúc triển khai thực tế tại ngân hàng!',
              telemetry: 'VM3: /var/log/remotedb/pg.log + /mnt/nfs_archive (Disk Queue OK)',
            },
          ],
        },
      ],
    },

    'bai-12': {
      title: 'Mô phỏng Dự án Tốt nghiệp "Ngân hàng ABC": DC + DR Full Architecture',
      subtitle: 'Tổng hợp toàn bộ 11 bài vào 1 kiến trúc hoàn chỉnh của Ngân hàng ABC — sẵn sàng trình bày LLD & trả lời phỏng vấn Senior.',
      scenarios: [
        {
          id: 'bank-abc',
          label: '🏦 Kiến trúc Tổng thể DC + DR (24 DBs · 3× X4530 · MX HA · QRadar)',
          nodes: [
            { id: 'dc-db', x: 95, y: 70, title: 'DC Core & Card', sub: 'Oracle RAC + MSSQL', color: 'blue' },
            { id: 'dr-db', x: 95, y: 165, title: 'DR Site DBs', sub: 'Standby Agents Ready', color: 'amber' },
            { id: 'gw', x: 365, y: 115, title: '3× GW X4530', sub: 'Cluster N+1 (DC+DR)', color: 'emerald' },
            { id: 'mx', x: 605, y: 115, title: '2× MX M180 HA', sub: 'Active–Standby', color: 'emerald' },
            { id: 'ext', x: 815, y: 115, title: 'QRadar + NAS', sub: 'LEEF :6514 & 3Y WORM', color: 'violet' },
          ],
          steps: [
            {
              from: 'dc-db', to: 'gw', color: 'blue', label: 'Agent Global',
              badge: 'HỒ SƠ 1 · LLD & BOM CHUẨN',
              headline: 'Toàn bộ 24 OS Hosts (cả DC lẫn DR) cài Imperva Agent Global Mode',
              detail: 'Cài sẵn Agent ở cả DR giúp khi diễn tập DR Drill (chuyển mạch từ DC sang DR), hệ thống giám sát liên tục 0 giây điểm mù.',
              telemetry: 'BOM: 24 Agent Licenses + 3× X4530 GW + 2× M180 MX HA',
            },
            {
              from: 'dr-db', to: 'gw', color: 'amber', label: 'DR Failover OK',
              badge: 'HỒ SƠ 2 · KIỂM THỬ UAT / ATP (15 TEST CASES)',
              headline: 'Chạy 15 Test Cases UAT: TLS 1.3, Local IPC, CPU Auto-Bypass & GW Failover',
              detail: 'Tất cả bằng chứng chụp màn hình log Audit, kết quả bắn Alert sang QRadar và demo rút dây nguồn GW được ký biên bản nghiệm thu ATP.',
              telemetry: 'UAT RESULT: 15/15 PASSED | ZERO DB DOWNTIME',
            },
            {
              from: 'gw', to: 'mx', color: 'emerald', label: 'Policy & UUT',
              badge: 'HỒ SƠ 3 · RUNBOOK VẬN HÀNH & PHÂN QUYỀN SoD',
              headline: 'MX HA quản trị tập trung, phân quyền AD/LDAPS tách bạch DBA–InfoSec–Audit',
              detail: 'Trang bị sẵn Runbook 6 sự cố khẩn cấp (Agent Bypass, GW mất kết nối, Disk MX đầy, Split-brain HA, lệch giờ NTP, đứt Syslog).',
              telemetry: 'SoD: 3 Independent AD Roles | SLA: Premium 24×7 Support',
            },
            {
              from: 'mx', to: 'ext', color: 'violet', label: 'LEEF + 3Y NAS',
              badge: 'BÀN GIAO · SẴN SÀNG PHỎNG VẤN & ĐI LÀM',
              headline: 'Đẩy cảnh báo sạch LEEF sang QRadar SIEM & lưu trữ Archive 3 năm trên NAS',
              detail: 'Hoàn thành trọn vẹn lộ trình từ số 0 → Kỹ sư Triển khai & Tích hợp DB Security (Imperva DAM/DSF) chuẩn doanh nghiệp!',
              telemetry: 'COMPLIANCE: TT 09/2020 + TT 50/2024 + PCI-DSS v4.0 = 100%',
            },
          ],
        },
      ],
    },

    /* ==================== CUỐN 2: CCNA 200-301 (VOL 1 & VOL 2) ==================== */
    'ccna-01': {
      title: 'Mô phỏng CCNA: Switch Learning / Flooding / Forwarding & Đổi MAC qua Router',
      subtitle: 'Quan sát cách Switch Layer 2 học địa chỉ MAC từ Source MAC và cách Frame L2 thay đổi mỗi khi gói tin bước qua Router.',
      scenarios: [
        {
          id: 'mac-learn',
          label: '🔀 Kịch bản 1: Switch Học MAC, Flooding & Unicast Forwarding',
          nodes: [
            { id: 'pc1', x: 95, y: 115, title: 'PC1 (AAAA)', sub: '10.0.0.1 · Gi0/1', color: 'blue' },
            { id: 'sw', x: 380, y: 115, title: 'Cisco Switch L2', sub: 'MAC Table (CAM)', color: 'emerald' },
            { id: 'pc2', x: 755, y: 60, title: 'PC2 (BBBB)', sub: '10.0.0.2 · Gi0/2', color: 'violet' },
            { id: 'pc3', x: 755, y: 170, title: 'PC3 (CCCC)', sub: '10.0.0.3 · Gi0/3', color: 'amber' },
          ],
          steps: [
            {
              from: 'pc1', to: 'sw', color: 'blue', label: 'Src:AAAA Dst:BBBB',
              badge: 'BƯỚC 1 / 3 · LEARNING (HỌC SOURCE MAC)',
              headline: 'PC1 gửi Frame cho PC2 → Switch ghi ngay AAAA ↔ Gi0/1 vào bảng MAC',
              detail: 'Bảng MAC đang trống. Switch luôn học địa chỉ MAC NGUỒN (Source MAC) của mọi Frame đi vào cổng.',
              telemetry: 'MAC TABLE: [AAAA -> Gi0/1 (VLAN 1)] | DST BBBB: UNKNOWN',
            },
            {
              from: 'sw', to: 'pc3', color: 'amber', label: 'FLOODING!',
              badge: 'BƯỚC 2 / 3 · FLOODING (UNKNOWN UNICAST)',
              headline: 'Chưa biết BBBB ở đâu → Switch nhân bản ra MỌI cổng khác (Gi0/2 & Gi0/3)',
              detail: 'PC3 thấy Dest MAC ≠ CCCC nên hủy bỏ; PC2 thấy khớp BBBB nên nhận và gửi hồi đáp lại PC1.',
              telemetry: 'ACTION: FLOOD ALL PORTS EXCEPT Gi0/1 | PC3: DROP | PC2: ACCEPT',
            },
            {
              from: 'pc2', to: 'sw', color: 'emerald', label: 'Reply (Unicast)',
              badge: 'BƯỚC 3 / 3 · FORWARDING ĐÍCH DANH',
              headline: 'Switch học thêm BBBB ↔ Gi0/2 → từ giờ PC1 ↔ PC2 đi thẳng không cần Flood!',
              detail: 'Tra bảng thấy AAAA nằm ở Gi0/1 → đẩy duy nhất ra Gi0/1 (Unicast tốc độ dây, PC3 không bị làm phiền).',
              telemetry: 'MAC TABLE: [AAAA->Gi0/1, BBBB->Gi0/2] | MODE: UNICAST FORWARD',
            },
          ],
        },
      ],
    },

    'ccna-02': {
      title: 'Mô phỏng CCNA: 802.1Q VLAN Trunking, STP Root Election & LACP EtherChannel',
      subtitle: 'Xem cách gắn thẻ VLAN 802.1Q khi đi qua đường Trunk LACP và cách STP/RSTP khóa 1 đường thừa chống Broadcast Storm.',
      scenarios: [
        {
          id: 'trunk-stp',
          label: '🏷️ Luồng 802.1Q Trunk + RSTP Chống Loop',
          nodes: [
            { id: 'app', x: 90, y: 115, title: 'App Server', sub: 'Access VLAN 20', color: 'blue' },
            { id: 'sw1', x: 320, y: 115, title: 'SW-Access', sub: 'Non-Root (BID 32768)', color: 'amber' },
            { id: 'core', x: 585, y: 65, title: 'CORE-ROOT', sub: 'Root Bridge (BID 4096)', color: 'emerald' },
            { id: 'sw2', x: 585, y: 170, title: 'SW-Backup', sub: 'Blocked Port (RSTP)', color: 'rose' },
            { id: 'db', x: 810, y: 115, title: 'Core L3 / DB', sub: 'Trunk 802.1Q', color: 'violet' },
          ],
          steps: [
            {
              from: 'app', to: 'sw1', color: 'blue', label: 'Untagged Frame',
              badge: 'BƯỚC 1 / 4 · ACCESS PORT (KHÔNG THẺ)',
              headline: 'App Server gửi Frame Ethernet thường (không có thẻ VLAN) vào cổng Access VLAN 20',
              detail: 'Cổng Access bật sẵn PortFast + BPDU Guard giúp server lên mạng ngay 0 giây và chống cắm Switch lạ.',
              telemetry: 'PORT Gi0/1: Access VLAN 20 | PORTFAST: ON | BPDUGUARD: ON',
            },
            {
              from: 'sw1', to: 'core', color: 'emerald', label: 'Tag 802.1Q [V20]',
              badge: 'BƯỚC 2 / 4 · GẮN THẺ TRUNK + LACP',
              headline: 'SW-Access kẹp thêm 4-byte Tag VLAN 20 rồi đẩy qua kênh LACP Port-Channel 1',
              detail: '2 dây vật lý được gộp thành 1 đường Logic LACP (Active–Active) → nhân đôi băng thông mà không bị STP khóa.',
              telemetry: 'ENCAP: IEEE 802.1Q | TAG: VLAN 20 | PORT-CHANNEL 1 (2×10G LACP)',
            },
            {
              from: 'sw1', to: 'sw2', color: 'rose', label: 'RSTP Discarding',
              badge: 'BƯỚC 3 / 4 · CHỐNG VÒNG LẶP RSTP',
              headline: 'Nhánh dự phòng sang SW-Backup ở trạng thái Discarding để triệt tiêu Loop',
              detail: 'Nhờ hạ Priority Core xuống 4096, Core luôn làm Root Bridge; nếu dây chính đứt, RSTP mở nhánh dự phòng trong 1–2 giây!',
              telemetry: 'RSTP 802.1w: Root=CORE (4096) | Alt Port=DISCARDING (Failover <2s)',
            },
            {
              from: 'core', to: 'db', color: 'violet', label: 'Forward VLAN 20',
              badge: 'BƯỚC 4 / 4 · GIAO ĐÚNG PHÂN VÙNG',
              headline: 'Core Switch đọc thẻ VLAN 20 và chuyển tiếp chính xác không lẫn với VLAN 50',
              detail: 'Native VLAN được đổi sang VLAN 999 bỏ trống ở cả 2 đầu Trunk để chống tấn công VLAN Hopping.',
              telemetry: 'NATIVE VLAN: 999 (Matched) | ISOLATION: VLAN 20 ≠ VLAN 50',
            },
          ],
        },
      ],
    },

    'ccna-03': {
      title: 'Mô phỏng CCNA: Chia Subnet Magic Number & Quy hoạch VLSM Không Trùng IP',
      subtitle: 'Theo dõi cách bóc 1 dải /24 thành nhiều Subnet kích thước khác nhau theo nguyên tắc chia từ lớn đến nhỏ.',
      scenarios: [
        {
          id: 'vlsm',
          label: '🧮 Luồng Chia VLSM cho dải 192.168.10.0/24',
          nodes: [
            { id: 'root', x: 100, y: 115, title: '192.168.10.0/24', sub: '256 IP Gốc', color: 'blue' },
            { id: 'lan', x: 350, y: 60, title: 'Phòng GD (100 PC)', sub: '.0/25 (126 Hosts)', color: 'emerald' },
            { id: 'db', x: 350, y: 170, title: 'Server DB (25 IP)', sub: '.128/27 (30 Hosts)', color: 'violet' },
            { id: 'p2p', x: 640, y: 115, title: 'Link R1↔FW (2 IP)', sub: '.160/30 (2 Hosts)', color: 'amber' },
            { id: 'free', x: 815, y: 115, title: 'Dư dự phòng', sub: '.164 – .255 Free', color: 'emerald' },
          ],
          steps: [
            {
              from: 'root', to: 'lan', color: 'emerald', label: 'Cấp lớn nhất (/25)',
              badge: 'BƯỚC 1 / 4 · PHÂN VÙNG LỚN NHẤT TRƯỚC',
              headline: 'Cắt nửa đầu .0 – .127 (/25, bước nhảy 128) cho 100 máy giao dịch',
              detail: 'Usable Hosts = 2^7 - 2 = 126 (đủ 100 máy). Network = .0, Broadcast = .127.',
              telemetry: 'SUBNET 1: 192.168.10.0/25 | USABLE: .1 → .126 | BCAST: .127',
            },
            {
              from: 'root', to: 'db', color: 'violet', label: 'Tiếp nối .128/27',
              badge: 'BƯỚC 2 / 4 · PHÂN VÙNG SERVER TIẾP THEO',
              headline: 'Lấy tiếp từ .128 cắt block /27 (bước nhảy 32) cho 25 máy chủ DB',
              detail: 'Usable Hosts = 2^5 - 2 = 30. Network = .128, Broadcast = .159 — tuyệt đối không chồng lấn .0/25!',
              telemetry: 'SUBNET 2: 192.168.10.128/27 | USABLE: .129 → .158 | BCAST: .159',
            },
            {
              from: 'db', to: 'p2p', color: 'amber', label: 'Cắt gọn .160/30',
              badge: 'BƯỚC 3 / 4 · LINK POINT-TO-POINT /30',
              headline: 'Dùng /30 (bước nhảy 4, đúng 2 IP dùng được) cho dây nối Router ↔ Firewall',
              detail: 'Chỉ tốn 4 IP (.160–.163) thay vì lãng phí cả 1 dải /24!',
              telemetry: 'SUBNET 3: 192.168.10.160/30 | USABLE: .161 & .162 | BCAST: .163',
            },
            {
              from: 'p2p', to: 'free', color: 'emerald', label: 'Tiết kiệm 92 IP',
              badge: 'BƯỚC 4 / 4 · DƯ ĐỊA MỞ RỘNG',
              headline: 'Vẫn còn nguyên 92 IP (.164–.255) sạch sẽ cho các VLAN tương lai',
              detail: 'Đó là sức mạnh của VLSM — chia từ lớn xuống nhỏ giúp tối ưu 100% không gian IPv4.',
              telemetry: 'OVERLAPPING: 0 | REMAINING FREE SPACE: .164 → .255',
            },
          ],
        },
      ],
    },

    'ccna-04': {
      title: 'Mô phỏng CCNA: Inter-VLAN SVI, OSPF Neighbor & Longest Prefix Match',
      subtitle: 'Quan sát cách 2 Router OSPF trao đổi Hello/LSA để lên trạng thái FULL và chọn đường theo Prefix dài nhất.',
      scenarios: [
        {
          id: 'ospf',
          label: '🧭 Luồng OSPF Area 0 & Longest Prefix Match',
          nodes: [
            { id: 'v20', x: 95, y: 115, title: 'App (VLAN 20)', sub: '10.10.20.15', color: 'blue' },
            { id: 'r1', x: 325, y: 115, title: 'Core L3 (R1)', sub: 'RID 1.1.1.1 · SVI', color: 'emerald' },
            { id: 'r2', x: 575, y: 115, title: 'DC Router (R2)', sub: 'RID 2.2.2.2 · DR', color: 'amber' },
            { id: 'v50', x: 800, y: 115, title: 'DB (VLAN 50)', sub: '10.10.50.10/24', color: 'violet' },
          ],
          steps: [
            {
              from: 'r1', to: 'r2', color: 'amber', label: 'OSPF Hello 224.0.0.5',
              badge: 'BƯỚC 1 / 3 · BẮT TAY OSPF NEIGHBOR',
              headline: 'R1 & R2 trao đổi Hello (khớp Area 0, Mask, Timer 10s/40s) → lên trạng thái FULL',
              detail: 'R2 có Router ID 2.2.2.2 cao hơn nên thắng bầu cử làm DR; hai bên đồng bộ LSDB và chạy thuật toán Dijkstra SPF.',
              telemetry: 'OSPF STATE: DOWN → INIT → 2-WAY → EXSTART → FULL/DR',
            },
            {
              from: 'v20', to: 'r1', color: 'blue', label: 'Dst: 10.10.50.10',
              badge: 'BƯỚC 2 / 3 · LONGEST PREFIX MATCH',
              headline: 'R1 có Static 10.10.0.0/16 (AD 1) và OSPF 10.10.50.0/24 (AD 110) → chọn OSPF /24!',
              detail: 'Quy tắc vàng CCNA: Prefix dài hơn (/24) luôn thắng (/16) khi định tuyến gói tin, bất chấp AD của Static nhỏ hơn!',
              telemetry: 'RIB LOOKUP: 10.10.50.0/24 [110/2] via R2 > 10.10.0.0/16 [1/0]',
            },
            {
              from: 'r2', to: 'v50', color: 'emerald', label: 'Forward L3→L2',
              badge: 'BƯỚC 3 / 3 · GIAO TỚI DB ZONE',
              headline: 'R2 đổi MAC đích sang DB Server 10.10.50.10 và chuyển tiếp tốc độ dây',
              detail: 'Cổng nối xuống LAN được cấu hình passive-interface để chặn gói Hello thừa và tăng bảo mật.',
              telemetry: 'NEXT-HOP: Connected VLAN 50 | PASSIVE-INTF: ENABLED',
            },
          ],
        },
      ],
    },

    'ccna-05': {
      title: 'Mô phỏng CCNA: IPv6 NDP/SLAAC & Đường hầm Wi-Fi CAPWAP (AP ↔ WLC)',
      subtitle: 'Hiểu cách thiết bị IPv6 tự xin Prefix qua Router Advertisement và cách Cisco AP đóng gói lưu lượng qua CAPWAP về WLC.',
      scenarios: [
        {
          id: 'capwap',
          label: '📶 Luồng Wi-Fi Doanh nghiệp: Laptop → Lightweight AP → CAPWAP → WLC',
          nodes: [
            { id: 'sta', x: 95, y: 115, title: 'Laptop (WPA3)', sub: '802.1X User', color: 'blue' },
            { id: 'ap', x: 325, y: 115, title: 'Lightweight AP', sub: 'Split-MAC (5GHz)', color: 'emerald' },
            { id: 'wlc', x: 575, y: 115, title: 'Cisco WLC', sub: 'CAPWAP 5246/5247', color: 'amber' },
            { id: 'rad', x: 800, y: 115, title: 'RADIUS / ISE', sub: 'Xác thực AD', color: 'violet' },
          ],
          steps: [
            {
              from: 'sta', to: 'ap', color: 'blue', label: '802.11 + 802.1X',
              badge: 'BƯỚC 1 / 3 · KẾT NỐI KHÔNG DÂY WPA3-ENTERPRISE',
              headline: 'Laptop kết nối vào AP bằng chuẩn bảo mật WPA3-Enterprise (tài khoản AD cá nhân)',
              detail: 'AP dùng băng tần 5 GHz nhiều kênh không chồng lấn để tránh nhiễu sóng 2.4 GHz (chỉ có 3 kênh 1, 6, 11).',
              telemetry: 'WLAN: CORP-BANK | SECURITY: WPA3-Enterprise (802.1X/EAP)',
            },
            {
              from: 'ap', to: 'wlc', color: 'amber', label: 'CAPWAP UDP 5246',
              badge: 'BƯỚC 2 / 3 · ĐƯỜNG HẦM CAPWAP',
              headline: 'AP đẩy yêu cầu xác thực qua đường hầm CAPWAP Control (UDP 5246 mã hóa DTLS) về WLC',
              detail: 'Toàn bộ chính sách Roaming, bảo mật và cấu hình hàng trăm AP được điều khiển tập trung từ WLC.',
              telemetry: 'TUNNEL: CAPWAP Control (UDP 5246 DTLS) + Data (UDP 5247)',
            },
            {
              from: 'wlc', to: 'rad', color: 'violet', label: 'RADIUS :1812',
              badge: 'BƯỚC 3 / 3 · CẤP QUYỀN & PHÂN VLAN ĐỘNG',
              headline: 'RADIUS/ISE xác thực tài khoản nhân viên thành công → WLC mở luồng vào đúng VLAN',
              detail: 'Nếu nhân viên đi sang tầng khác, WLC thực hiện Roaming liền mạch không rớt cuộc gọi hay phiên làm việc.',
              telemetry: 'AUTH: ACCESS-ACCEPT | ASSIGNED VLAN: 30 (Staff Wi-Fi)',
            },
          ],
        },
      ],
    },

    'ccna-06': {
      title: 'Mô phỏng CCNA: Cơ chế Duyệt Top-Down của Extended ACL & Implicit Deny',
      subtitle: 'Xem từng gói tin đi qua các dòng rule của Extended ACL — nơi khớp dòng đầu tiên sẽ quyết định ngay số phận gói tin.',
      scenarios: [
        {
          id: 'acl-filter',
          label: '🚧 Luồng Lọc Gói Tin qua Extended ACL (DB-ZONE-GUARD)',
          nodes: [
            { id: 'src', x: 95, y: 115, title: 'Gói tin đến', sub: 'Vào cổng Gi0/0 (in)', color: 'blue' },
            { id: 'r10', x: 315, y: 65, title: 'Rule 10: PERMIT', sub: 'App → DB :1521', color: 'emerald' },
            { id: 'r30', x: 315, y: 165, title: 'Rule 30: DENY', sub: 'Any → DB (log)', color: 'rose' },
            { id: 'imp', x: 585, y: 165, title: 'Implicit Deny', sub: 'Luật ẩn cuối ACL', color: 'amber' },
            { id: 'db', x: 805, y: 65, title: 'Oracle DB', sub: '10.10.50.10:1521', color: 'violet' },
          ],
          steps: [
            {
              from: 'src', to: 'r10', color: 'emerald', label: 'App → :1521 ✓',
              badge: 'TRƯỜNG HỢP 1 · KHỚP DÒNG 10 (PERMIT)',
              headline: 'App 10.10.20.15 gọi Oracle :1521 khớp ngay Rule 10 → Cho qua ngay lập tức!',
              detail: 'Do cơ chế First-Match Wins, Router không xét tiếp dòng 30 bên dưới. Extended ACL đặt GẦN NGUỒN để lọc sớm nhất.',
              telemetry: 'MATCH SEQ 10: permit tcp 10.10.20.0 0.0.0.255 host 10.10.50.10 eq 1521',
            },
            {
              from: 'r10', to: 'db', color: 'violet', label: 'Forward to DB',
              badge: 'KẾT QUẢ 1 · ĐỊNH TUYẾN THÀNH CÔNG',
              headline: 'Gói tin hợp lệ đi tiếp qua bảng định tuyến tới Oracle DB',
              detail: 'Mẹo nhớ: Wildcard Mask 0.0.0.255 khớp toàn bộ /24; host = Wildcard 0.0.0.0.',
              telemetry: 'HIT COUNT SEQ 10: +1 | STATUS: FORWARDED',
            },
            {
              from: 'src', to: 'r30', color: 'rose', label: 'PC Lạ → :1521 ✗',
              badge: 'TRƯỜNG HỢP 2 · KHÔNG KHỚP RULE 10 → RỚT RULE 30',
              headline: 'Máy trạm nhân viên (10.10.88.5) cố gọi DB :1521 → Dính Rule 30 DENY + LOG!',
              detail: 'Router hủy gói tin ngay cổng vào (tiết kiệm băng thông mạng lõi) và đẩy Syslog cảnh báo truy cập trái phép.',
              telemetry: 'MATCH SEQ 30: deny ip any 10.10.50.0 0.0.0.255 log | DROPPED!',
            },
            {
              from: 'r30', to: 'imp', color: 'amber', label: 'Nhớ Implicit Deny!',
              badge: 'CẠM BẪY KINH ĐIỂN · IMPLICIT DENY ANY',
              headline: 'Mọi gói không khớp rule nào đều bị dòng ẩn cuối ACL chặn sạch!',
              detail: 'Vì vậy sau khi deny riêng DB Zone, phải thêm Rule 40 "permit ip any any" nếu muốn traffic Internet/DNS khác vẫn chạy.',
              telemetry: 'TAIL RULE: deny ip any any (hidden) — Always verify!',
            },
          ],
        },
      ],
    },

    'ccna-07': {
      title: 'Mô phỏng CCNA: Bộ đôi DHCP Snooping + Dynamic ARP Inspection (DAI)',
      subtitle: 'Quan sát cách Switch lập bảng Binding Table từ DHCP thật rồi tự động Drop gói ARP Spoofing của kẻ tấn công MITM.',
      scenarios: [
        {
          id: 'dai-block',
          label: '🛡️ Chặn đứng Rogue DHCP & ARP Spoofing trên Switch L2',
          nodes: [
            { id: 'dhcp', x: 95, y: 65, title: 'DHCP Server Thật', sub: 'Gi0/24 (TRUSTED)', color: 'emerald' },
            { id: 'atk', x: 95, y: 170, title: 'Hacker MITM', sub: 'Gi0/5 (UNTRUSTED)', color: 'rose' },
            { id: 'sw', x: 430, y: 115, title: 'Switch L2 + DAI', sub: 'Binding Table', color: 'blue' },
            { id: 'pc', x: 785, y: 115, title: 'PC Nạn nhân', sub: '10.10.20.50', color: 'violet' },
          ],
          steps: [
            {
              from: 'dhcp', to: 'sw', color: 'emerald', label: 'DHCP ACK (Trust)',
              badge: 'BƯỚC 1 / 3 · XÂY BẢNG DHCP SNOOPING BINDING',
              headline: 'Chỉ cổng Trusted (Gi0/24) được gửi DHCP Offer/Ack → Switch ghi nhận IP↔MAC chuẩn',
              detail: 'Switch tự động lưu bản ghi: MAC=AAAA ↔ IP=10.10.20.50 ↔ VLAN 20 ↔ Port Gi0/10.',
              telemetry: 'BINDING TABLE: [AAAA | 10.10.20.50 | VLAN 20 | Gi0/10]',
            },
            {
              from: 'atk', to: 'sw', color: 'rose', label: 'Fake ARP / Rogue DHCP',
              badge: 'BƯỚC 2 / 3 · HACKER GIẢ MẠO DEFAULT GATEWAY',
              headline: 'Hacker cắm vào cổng Untrusted Gi0/5 bắn gói ARP giả nhận mình là Gateway .1',
              detail: 'Nếu không có DAI, PC nạn nhân sẽ gửi toàn bộ mật khẩu/traffic qua máy Hacker (Man-in-the-Middle)!',
              telemetry: 'MALICIOUS ARP: "10.10.20.1 is at MAC_HACKER" on Untrusted Gi0/5',
            },
            {
              from: 'sw', to: 'pc', color: 'emerald', label: 'DAI DROPPED ✓',
              badge: 'BƯỚC 3 / 3 · DAI ĐỐI CHIẾU & CHẶN TỨC THÌ',
              headline: 'DAI kiểm tra thấy MAC_HACKER không khớp Binding Table → DROP ngay tại Switch!',
              detail: 'Kết hợp thêm Port Security (maximum 2, violation restrict/shutdown) để khóa chặt toàn bộ bề mặt Layer 2.',
              telemetry: 'DAI ACTION: INVALID ARP DROPPED | SYSLOG ALERT SENT | PC SAFE',
            },
          ],
        },
      ],
    },

    'ccna-08': {
      title: 'Mô phỏng CCNA: PAT (NAT Overload) & HSRP Active–Standby VIP Failover',
      subtitle: 'Hiểu cách nhiều máy nội bộ dùng chung 1 Public IP qua số Port và cách cặp Router HSRP bảo vệ Default Gateway.',
      scenarios: [
        {
          id: 'pat-hsrp',
          label: '🌐 Luồng PAT (NAT Overload) & HSRP VIP 10.10.20.1',
          nodes: [
            { id: 'pc', x: 90, y: 115, title: 'PC Nội bộ', sub: 'Inside Local .15', color: 'blue' },
            { id: 'vip', x: 300, y: 115, title: 'HSRP VIP (.1)', sub: 'R1 Active / R2 Stby', color: 'emerald' },
            { id: 'nat', x: 550, y: 115, title: 'PAT Overload', sub: '203.113.10.5:40001', color: 'amber' },
            { id: 'web', x: 800, y: 115, title: 'Internet Server', sub: 'Outside Global 8.8.8.8', color: 'violet' },
          ],
          steps: [
            {
              from: 'pc', to: 'vip', color: 'blue', label: 'GW: 10.10.20.1',
              badge: 'BƯỚC 1 / 3 · DEFAULT GATEWAY ẢO HSRP',
              headline: 'PC gửi gói tin tới HSRP Virtual IP 10.10.20.1 (do R1 Active đảm nhận)',
              detail: 'Nếu R1 chết nguồn, R2 Standby lập tức tiếp quản cùng VIP 10.10.20.1 & Virtual MAC trong vài giây mà PC không mất mạng!',
              telemetry: 'HSRP GROUP 20: R1 Active (Prio 110) | R2 Standby (Prio 100)',
            },
            {
              from: 'vip', to: 'nat', color: 'amber', label: 'Dịch IP + Port',
              badge: 'BƯỚC 2 / 3 · PAT OVERLOAD (NHIỀU → 1)',
              headline: 'Router đổi Inside Local 10.10.20.15:54321 → Inside Global 203.113.10.5:40001',
              detail: 'Nhờ gắn số Port duy nhất trong bảng NAT Translation, hàng nghìn PC cùng chia sẻ 1 Public IP duy nhất.',
              telemetry: 'NAT TABLE: 10.10.20.15:54321 ↔ 203.113.10.5:40001 → 8.8.8.8:443',
            },
            {
              from: 'nat', to: 'web', color: 'violet', label: 'HTTPS + Syslog/NTP',
              badge: 'BƯỚC 3 / 3 · ĐỒNG BỘ GIỜ & GIÁM SÁT',
              headline: 'Gói tin ra Internet chuẩn xác; Router đồng bộ NTP (:123) và đẩy Syslog (:514)/SNMPv3',
              detail: 'Khi gói hồi đáp quay về 203.113.10.5:40001, Router tra bảng NAT trả về đúng máy 10.10.20.15.',
              telemetry: 'NTP STRATUM: 2 | SYSLOG TRAP: Warnings (0–4) | SNMPv3: AuthPriv',
            },
          ],
        },
      ],
    },

    'ccna-09': {
      title: 'Mô phỏng CCNA: Kiến trúc Data Center Spine–Leaf (East–West 2 Hop)',
      subtitle: 'So sánh vì sao Data Center hiện đại dùng Spine–Leaf ECMP (độ trễ đồng đều, không khóa dây STP) thay cho 3-Tier cũ.',
      scenarios: [
        {
          id: 'spine-leaf',
          label: '🏛️ Luồng East–West trên Data Center Spine–Leaf',
          nodes: [
            { id: 'app', x: 90, y: 115, title: 'App Server', sub: 'Rack 1 · Leaf 1', color: 'blue' },
            { id: 'l1', x: 295, y: 115, title: 'Leaf Switch 1', sub: 'Top-of-Rack', color: 'emerald' },
            { id: 'sp1', x: 525, y: 60, title: 'Spine Switch 1', sub: 'L3 ECMP Active', color: 'amber' },
            { id: 'sp2', x: 525, y: 170, title: 'Spine Switch 2', sub: 'L3 ECMP Active', color: 'amber' },
            { id: 'l2', x: 775, y: 115, title: 'Leaf 2 → DB', sub: 'Rack 2 · Core DB', color: 'violet' },
          ],
          steps: [
            {
              from: 'app', to: 'l1', color: 'blue', label: 'East–West SQL',
              badge: 'BƯỚC 1 / 3 · LƯU LƯỢNG NỘI BỘ DATA CENTER',
              headline: 'App ở Rack 1 gọi Database ở Rack 2 (East–West Traffic chiếm >80% DC)',
              detail: 'Mọi máy chủ đều cắm vào Leaf Switch ngay trên đỉnh tủ Rack (Top-of-Rack).',
              telemetry: 'HOP 0: App Server → Leaf 1 (10GbE/25GbE SFP28)',
            },
            {
              from: 'l1', to: 'sp1', color: 'amber', label: 'L3 ECMP (100G)',
              badge: 'BƯỚC 2 / 3 · CÂN BẰNG TẢI TOÀN BỘ ĐƯỜNG LÊN SPINE',
              headline: 'Leaf 1 chạy định tuyến L3 ECMP tận dụng đồng thời cả Spine 1 lẫn Spine 2',
              detail: 'Không có đường nào bị STP khóa lãng phí! Mất 1 Spine thì toàn bộ lưu lượng chuyển tức thì sang Spine còn lại.',
              telemetry: 'ROUTING: Layer 3 ECMP | STP BLOCKED LINKS: 0 | BANDWIDTH: 100%',
            },
            {
              from: 'sp1', to: 'l2', color: 'violet', label: 'Đúng 2 Hop!',
              badge: 'BƯỚC 3 / 3 · ĐỘ TRỄ ĐỒNG ĐỀU TUYỆT ĐỐI',
              headline: 'Từ bất kỳ Rack nào sang bất kỳ Rack nào luôn đi qua đúng 1 Spine (Leaf → Spine → Leaf)',
              detail: 'Mở rộng băng thông cực dễ: thiếu cổng server thì gắn thêm Leaf; thiếu băng thông trục thì gắn thêm Spine.',
              telemetry: 'LATENCY: Deterministic (Fixed 2-Hop East–West Path)',
            },
          ],
        },
      ],
    },

    'ccna-10': {
      title: 'Mô phỏng CCNA: SDN Controller (NBI/SBI) & Ansible Agentless Push',
      subtitle: 'Xem cách kỹ sư mạng tự động hóa cấu hình 50 Switch bằng 1 lệnh Ansible Playbook hoặc REST API JSON thay vì SSH gõ tay.',
      scenarios: [
        {
          id: 'sdn-ansible',
          label: '🤖 Luồng Automation: Ansible / REST API → SDN Controller → 50 Switches',
          nodes: [
            { id: 'eng', x: 95, y: 115, title: 'DevNet / Ansible', sub: 'YAML Playbook', color: 'blue' },
            { id: 'nbi', x: 335, y: 115, title: 'REST API (NBI)', sub: 'POST / JSON', color: 'amber' },
            { id: 'ctrl', x: 575, y: 115, title: 'SDN Controller', sub: 'Cisco DNA Center', color: 'emerald' },
            { id: 'sws', x: 805, y: 115, title: '50× Switches', sub: 'SBI (NETCONF/SSH)', color: 'violet' },
          ],
          steps: [
            {
              from: 'eng', to: 'nbi', color: 'blue', label: 'HTTPS POST JSON',
              badge: 'BƯỚC 1 / 3 · NORTHBOUND INTERFACE (NBI)',
              headline: 'Kỹ sư chạy Ansible Playbook (Agentless) gửi cấu hình mong muốn qua REST API',
              detail: 'Ansible viết bằng Python, cấu hình bằng YAML cực dễ đọc, không cần cài bất kỳ Agent nào lên thiết bị mạng.',
              telemetry: 'HTTP: POST /dna/intent/api/v1/template | BODY: application/json',
            },
            {
              from: 'nbi', to: 'ctrl', color: 'emerald', label: 'Control Plane',
              badge: 'BƯỚC 2 / 3 · BỘ NÃO SDN CONTROLLER',
              headline: 'SDN Controller biên dịch Intent thành cấu hình chuẩn xác cho từng đời Switch',
              detail: 'Gom Control Plane tập trung giúp tránh 100% lỗi gõ nhầm tay (Human Error) khi triển khai hàng loạt.',
              telemetry: 'SDN ENGINE: Intent Validated | TARGETS: 50 Bank Switches',
            },
            {
              from: 'ctrl', to: 'sws', color: 'violet', label: 'Push (SBI)',
              badge: 'BƯỚC 3 / 3 · SOUTHBOUND INTERFACE (SBI)',
              headline: 'Đẩy cấu hình đồng loạt xuống 50 Switch qua NETCONF/RESTCONF/SSH trong 15 giây!',
              detail: 'Ghi nhớ thi CCNA: Ansible = Agentless + Push + YAML; Puppet/Chef = Agent-based + Pull + Ruby.',
              telemetry: 'SBI PROTOCOL: NETCONF/SSH | RESULT: 50/50 CHANGED, 0 FAILED',
            },
          ],
        },
      ],
    },
  };

  const PALETTE = {
    blue: { fill: '#172554', stroke: '#38bdf8', text: '#7dd3fc', dot: '#38bdf8' },
    emerald: { fill: '#064e3b', stroke: '#34d399', text: '#6ee7b7', dot: '#34d399' },
    amber: { fill: '#451a03', stroke: '#fbbf24', text: '#fde68a', dot: '#fbbf24' },
    rose: { fill: '#4c0519', stroke: '#fb7185', text: '#fda4af', dot: '#fb7185' },
    violet: { fill: '#2e1065', stroke: '#a78bfa', text: '#ddd6fe', dot: '#a78bfa' },
  };

  function mountFlowLab() {
    const container = document.getElementById('interactiveFlowLab');
    if (!container) return;
    const lessonId = document.body.dataset.lessonId;
    const config = LABS[lessonId];
    if (!config) return;

    let scenarioIdx = 0;
    let stepIdx = 0;
    let isPlaying = true;
    let timer = null;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) isPlaying = false;

    function render() {
      const sc = config.scenarios[scenarioIdx];
      const st = sc.steps[stepIdx];
      const nodeMap = new Map(sc.nodes.map((n) => [n.id, n]));
      const fromNode = nodeMap.get(st.from);
      const toNode = nodeMap.get(st.to);
      const stepPalette = PALETTE[st.color] || PALETTE.blue;

      // Build background passive edges connecting sequential or step pairs
      const edgeKeys = new Set();
      const bgEdges = [];
      sc.steps.forEach((s) => {
        const key = `${s.from}->${s.to}`;
        if (edgeKeys.has(key)) return;
        edgeKeys.add(key);
        const a = nodeMap.get(s.from);
        const b = nodeMap.get(s.to);
        if (!a || !b) return;
        bgEdges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#334155" stroke-width="2" stroke-dasharray="5,5" />`);
      });

      // Compute active curved path between fromNode and toNode so return arrows don't overlap
      const dx = toNode.x - fromNode.x;
      const dy = toNode.y - fromNode.y;
      const mx = (fromNode.x + toNode.x) / 2;
      const my = (fromNode.y + toNode.y) / 2 + (dx < 0 ? -42 : dy === 0 ? -24 : 0);
      const pathD = `M ${fromNode.x} ${fromNode.y} Q ${mx} ${my} ${toNode.x} ${toNode.y}`;
      const labelX = (fromNode.x + 2 * mx + toNode.x) / 4;
      const labelY = (fromNode.y + 2 * my + toNode.y) / 4 - 12;

      const nodesSvg = sc.nodes
        .map((n) => {
          const p = PALETTE[n.color] || PALETTE.blue;
          const isActive = n.id === st.from || n.id === st.to;
          const isTarget = n.id === st.to;
          const glowFilter = isActive ? ` filter="url(#flGlow)"` : '';
          const strokeW = isActive ? 2.6 : 1.5;
          const ring = isTarget && !reducedMotion
            ? `<rect x="${n.x - 74}" y="${n.y - 34}" width="148" height="68" rx="14" fill="none" stroke="${p.stroke}" stroke-width="2" opacity="0.65">
                 <animate attributeName="opacity" values="0.75;0.1;0.75" dur="1.4s" repeatCount="indefinite" />
               </rect>`
            : '';
          return `
            <g class="fl-node ${isActive ? 'is-active' : ''}">
              ${ring}
              <rect x="${n.x - 68}" y="${n.y - 28}" width="136" height="56" rx="11" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${strokeW}"${glowFilter} />
              <text x="${n.x}" y="${n.y - 4}" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700" font-family="Inter, Segoe UI, sans-serif">${n.title}</text>
              <text x="${n.x}" y="${n.y + 15}" text-anchor="middle" fill="${p.text}" font-size="10.5" font-weight="600" font-family="Inter, Segoe UI, sans-serif">${n.sub}</text>
            </g>`;
        })
        .join('');

      const packetAnim = reducedMotion
        ? ''
        : `
          <circle r="7.5" fill="${stepPalette.dot}" opacity="0.28">
            <animateMotion dur="1.45s" repeatCount="indefinite" path="${pathD}" />
          </circle>
          <circle r="4.5" fill="#ffffff" stroke="${stepPalette.dot}" stroke-width="2.2">
            <animateMotion dur="1.45s" repeatCount="indefinite" path="${pathD}" />
          </circle>`;

      const scenarioTabs = config.scenarios.length > 1
        ? `<div class="fl-scenarios">
            ${config.scenarios
              .map(
                (item, idx) =>
                  `<button type="button" class="fl-tab ${idx === scenarioIdx ? 'active' : ''}" data-fl-scenario="${idx}">${item.label}</button>`
              )
              .join('')}
          </div>`
        : '';

      const stepPills = sc.steps
        .map(
          (_, idx) =>
            `<button type="button" class="fl-step-dot ${idx === stepIdx ? 'active' : idx < stepIdx ? 'done' : ''}" data-fl-step="${idx}" aria-label="Bước ${idx + 1}">${idx + 1}</button>`
        )
        .join('');

      container.innerHTML = `
        <div class="fl-card">
          <div class="fl-header">
            <div>
              <div class="fl-kicker">🎬 MÔ PHỎNG LUỒNG TƯƠNG TÁC (LIVE FLOW LAB)</div>
              <h3 class="fl-title">${config.title}</h3>
              <p class="fl-sub">${config.subtitle}</p>
            </div>
            <div class="fl-controls">
              <button type="button" class="fl-ctrl-btn" data-fl-prev title="Bước trước">◀</button>
              <button type="button" class="fl-ctrl-btn primary" data-fl-play>${isPlaying ? '⏸ Tạm dừng' : '▶ Chạy tự động'}</button>
              <button type="button" class="fl-ctrl-btn" data-fl-next title="Bước tiếp">▶</button>
            </div>
          </div>

          ${scenarioTabs}

          <div class="fl-stage">
            <svg viewBox="0 0 900 230" width="100%" height="auto" role="img" aria-label="${config.title}">
              <defs>
                <filter id="flGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${stepPalette.dot}" flood-opacity="0.55" />
                </filter>
                <marker id="flArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="${stepPalette.dot}" />
                </marker>
              </defs>
              <rect x="1" y="1" width="898" height="228" rx="12" fill="#080f1e" stroke="#1e293b" stroke-width="1.5" />
              ${bgEdges.join('')}
              <path d="${pathD}" fill="none" stroke="${stepPalette.dot}" stroke-width="3" stroke-dasharray="8,6" marker-end="url(#flArr)" class="fl-active-path" />
              ${nodesSvg}
              <g>
                <rect x="${Math.max(12, Math.min(760, labelX - 66))}" y="${Math.max(8, labelY - 12)}" width="132" height="24" rx="12" fill="${stepPalette.fill}" stroke="${stepPalette.dot}" stroke-width="1.4" />
                <text x="${Math.max(78, Math.min(826, labelX))}" y="${Math.max(24, labelY + 4)}" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800" font-family="Inter, Segoe UI, sans-serif">${st.label}</text>
              </g>
              ${packetAnim}
            </svg>
          </div>
          <div class="fl-swipe-hint">← Vuốt ngang sơ đồ để xem rõ toàn bộ luồng →</div>

          <div class="fl-footer">
            <div class="fl-step-info">
              <div class="fl-step-meta">
                <span class="fl-badge" style="border-color:${stepPalette.dot};color:${stepPalette.text};background:${stepPalette.fill};">${st.badge}</span>
                <div class="fl-steps-bar">${stepPills}</div>
              </div>
              <div class="fl-headline">${st.headline}</div>
              <p class="fl-detail">${st.detail}</p>
              <div class="fl-telemetry"><code>${st.telemetry}</code></div>
            </div>
          </div>
        </div>
      `;

      // Bind events
      container.querySelectorAll('[data-fl-scenario]').forEach((btn) => {
        btn.addEventListener('click', () => {
          scenarioIdx = Number(btn.dataset.flScenario);
          stepIdx = 0;
          render();
          resetTimer();
        });
      });
      container.querySelectorAll('[data-fl-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stepIdx = Number(btn.dataset.flStep);
          render();
          resetTimer();
        });
      });
      const prevBtn = container.querySelector('[data-fl-prev]');
      const nextBtn = container.querySelector('[data-fl-next]');
      const playBtn = container.querySelector('[data-fl-play]');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          const total = config.scenarios[scenarioIdx].steps.length;
          stepIdx = (stepIdx - 1 + total) % total;
          render();
          resetTimer();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          const total = config.scenarios[scenarioIdx].steps.length;
          stepIdx = (stepIdx + 1) % total;
          render();
          resetTimer();
        });
      }
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          isPlaying = !isPlaying;
          render();
          resetTimer();
        });
      }
    }

    function resetTimer() {
      clearInterval(timer);
      if (isPlaying) {
        timer = setInterval(() => {
          const total = config.scenarios[scenarioIdx].steps.length;
          stepIdx = (stepIdx + 1) % total;
          render();
        }, 3400);
      }
    }

    render();
    resetTimer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountFlowLab);
  } else {
    mountFlowLab();
  }
})();
