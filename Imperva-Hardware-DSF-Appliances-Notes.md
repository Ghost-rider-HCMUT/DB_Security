# BẢN DỊCH ĐẦY ĐỦ: Imperva Hardware DSF Appliances (Datasheet)

- **Tài liệu gốc:** [Imperva-Hardware-DSF-Appliances-Datasheet.pdf](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Datasheet.pdf)
- **Đơn vị phát hành:** Imperva (a Thales company) — `imperva.com`
- **Bản quyền:** Copyright © 2024 THALES. All rights reserved.
- **Loại tài liệu:** Bản dịch đầy đủ nguyên văn theo từng trang (Trang 1 – Trang 4).

---

## Trang 1

**Imperva — a Thales company**
**TÀI LIỆU THÔNG SỐ KỸ THUẬT (DATASHEET)**

# Thiết bị phần cứng Imperva Hardware DSF Appliances

### Linh hoạt mở rộng. Tin cậy. Đa dụng. *(Scalable. Reliable. Flexible)*

Các thiết bị phần cứng của Imperva mang đến một nền tảng đã được gia cố bảo mật (*hardened*), có khả năng mở rộng, độ tin cậy cao và linh hoạt để vận hành hệ thống **Imperva Database Activity Monitoring** (Giám sát hoạt động cơ sở dữ liệu). Với thông lượng đa gigabit (*multigigabit throughput*), các giao diện mở khi lỗi (*fail open interfaces*), quản trị ngoài băng an toàn (*secure out-of-band management*) và độ trễ thấp (*low latency*), các thiết bị của Imperva đảm bảo mức độ tin cậy cao, tốc độ nhanh, hiệu quả về chi phí và dễ quản trị.

### Kiến trúc Hiệu năng cao *(High-Performance Architecture)*

Các thiết bị phần cứng của Imperva mang lại hiệu năng vượt trội, cho phép các tổ chức hợp nhất việc quản lý thiết bị và đáp ứng các yêu cầu băng thông trong tương lai. Thiết bị của Imperva có thể xử lý khối lượng lưu lượng mạng lớn mà không làm ảnh hưởng đến hiệu năng của ứng dụng hoặc hệ thống mạng.

### Thiết kế Phần cứng Chịu lỗi *(Fault-Tolerant Hardware Design)*

Để tối đa hóa thời gian hoạt động liên tục (*uptime*) của hệ thống, các thiết bị của Imperva cung cấp các thành phần dự phòng có thể thay thế nóng (*redundant, hot-swappable*), bao gồm bộ nguồn dự phòng và ổ cứng dự phòng. Trong trường hợp xảy ra lỗi phần cứng, thành phần dự phòng sẽ tự động tiếp quản, đảm bảo hệ thống vận hành liên tục.

> **TÙY CHỌN TRIỂN KHAI LINH HOẠT *(FLEXIBLE DEPLOYMENT OPTIONS)*:**
> Để tối đa hóa thời gian hoạt động liên tục của hệ thống, các thiết bị của Imperva cung cấp các thành phần dự phòng có thể thay thế nóng, bao gồm bộ nguồn dự phòng và ổ cứng dự phòng. Trong trường hợp xảy ra lỗi phần cứng, thành phần dự phòng sẽ tự động tiếp quản, đảm bảo hệ thống vận hành liên tục.
> *(Lưu ý: Trong tài liệu PDF gốc, nội dung khung bên phải này lặp lại đoạn mô tả Thiết kế Phần cứng Chịu lỗi; hình minh họa trên trang 1 là thiết bị Imperva X6520).*

---

## Trang 2

### Tùy chọn Mở rộng Linh hoạt để Đáp ứng Nhu cầu Kinh doanh Đặc thù *(Flexible Expansion Options to Address Unique Business Needs)*

Các thiết bị được xây dựng trên một nền tảng phần cứng chung với định hướng linh hoạt. Thiết bị của Imperva có thể được mở rộng để cung cấp khả năng quản trị và giám sát ngoài băng từ xa (*remote, out-of-band management and monitoring*), tăng tốc hiệu năng và nhiều tính năng khác thông qua các module mở rộng.

Các tùy chọn bao gồm:
- Khe cắm card mạng thứ 2 (*2nd Network Card Slot*)
- Công nghệ sẵn sàng cho tương lai (*Future Proof Technology*)
- Module bảo mật phần cứng (*Hardware Security Module - HSM*)
- Giao diện kênh quang (*Fibre Channel interfaces*)

### Bảng so sánh dòng thiết bị Gateway (`X6530`, `X4530`, `X2530`)

| Thông số | X6530 | X4530 | X2530 |
| :--- | :--- | :--- | :--- |
| **CÁC GATEWAY ON-PREMISES ĐƯỢC HỖ TRỢ** *(SUPPORTED ON-PREMISES GATEWAYS)* | Database Activity Monitoring<br>Database Firewall | Database Activity Monitoring<br>Database Firewall | Database Activity Monitoring<br>Database Firewall |
| **TPS CHUẨN CHO DAM** *(DAM STANDARD TPS)* | 25,000 TPS | 12,500 TPS | 6,900 TPS |
| **TPS CHO DAM KHI DÙNG DSF HUB** *(DAM TPS WITH DSF HUB)* | 60,000 TPS | 30,000 TPS | 18,000 TPS |
| **SỐ LƯỢNG DATABASE AGENT ĐI KÈM** *(DATABASE AGENTS INCLUDED)* | 100 | 50 | 25 |
| **SỐ LƯỢNG ĐÁNH GIÁ LỖ HỔNG CSDL ĐI KÈM** *(DATABASE VULNERABILITY ASSESSMENTS INCLUDED)* | 400 | 200 | 100 |

#### THÔNG SỐ KỸ THUẬT VẬT LÝ CỦA THIẾT BỊ *(APPLIANCE PHYSICAL SPECIFICATIONS)*

| Thông số | X6530 | X4530 | X2530 |
| :--- | :--- | :--- | :--- |
| **KHẢ NĂNG CHỊU LỖI** *(FAULT TOLERANCE — bản gốc ghi lỗi chính tả "FALLOUT TOLERANCE")* | Ổ cứng đôi thay thế nóng (*Dual hot-swap hard drive*), Bộ nguồn đôi thay thế nóng (*Dual hot-swap power supplies*) | Ổ cứng đôi thay thế nóng, Bộ nguồn đôi thay thế nóng | Ổ cứng đôi thay thế nóng, Bộ nguồn đôi thay thế nóng |
| **MODULE GIAO DIỆN KHE 1 - MẶC ĐỊNH** *(INTERFACE MODULE SLOT 1 - DEFAULT)* | 8× GbE Copper (8 cổng đồng Gigabit Ethernet) | 8× GbE Copper | 8× GbE Copper |
| **MODULE GIAO DIỆN KHE 1 - TÙY CHỌN** *(INTERFACE MODULE SLOT 1 - OPTIONAL)* | 4× GbE Fiber SR<br>2× 10GbE Fiber SR<br>4× 10GbE Fiber SR | 4× GbE Fiber SR<br>2× 10GbE Fiber SR<br>4× 10GbE Fiber SR | 4× GbE Fiber SR<br>2× 10GbE Fiber SR<br>4× 10GbE Fiber SR |
| **MODULE GIAO DIỆN KHE 2 - MẶC ĐỊNH** *(INTERFACE MODULE SLOT 2 - DEFAULT)* | Không áp dụng (N/A) | Không áp dụng (N/A) | Không áp dụng (N/A) |
| **MODULE GIAO DIỆN KHE 2 - TÙY CHỌN** *(INTERFACE MODULE SLOT 2 - OPTIONAL)* | 8× GbE Copper<br>4× GbE Fiber SR<br>2× 10GbE Fiber SR<br>4× 10GbE Fiber SR | 8× GbE Copper<br>4× GbE Fiber SR<br>2× 10GbE Fiber SR<br>4× 10GbE Fiber SR | 8× GbE Copper<br>4× GbE Fiber SR<br>2× 10GbE Fiber SR<br>4× 10GbE Fiber SR |
| **GIAO DIỆN QUẢN TRỊ** *(MANAGEMENT INTERFACES)* | 2 × GbE Copper<br>1 × GbE Copper (IPMI)<br>1 × Serial Console RJ45<br>2 × USB 3.0<br>Màn hình & nút điều khiển LCD (*LCD Control & Display*) | 2 × GbE Copper<br>1 × GbE Copper (IPMI)<br>1 × Serial Console RJ45<br>2 × USB 3.0<br>Màn hình & nút điều khiển LCD | 2 × GbE Copper<br>1 × GbE Copper (IPMI)<br>1 × Serial Console RJ45<br>2 × USB 3.0<br>Màn hình & nút điều khiển LCD |

---

## Trang 3

#### THÔNG SỐ KỸ THUẬT VẬT LÝ CỦA THIẾT BỊ *(tiếp theo)*

| Thông số | X6530 | X4530 | X2530 |
| :--- | :--- | :--- | :--- |
| **Ổ CỨNG** *(HARD DRIVE)* | 2 × 4TB (RAID 1) | 2 × 4TB (RAID 1) | 2 × 4TB (RAID 1) |
| **BỘ NHỚ RAM** *(MEMORY)* | 128GB DDR4 | 128GB DDR4 | 128GB DDR4 |
| **TÙY CHỌN BỔ SUNG** *(ADD-ONS)* | Card kênh quang Fiber Channel HBA<br>Module bảo mật phần cứng Hardware Security Module (HSM) | Card kênh quang Fiber Channel HBA<br>Module bảo mật phần cứng Hardware Security Module (HSM) | Card kênh quang Fiber Channel HBA<br>Module bảo mật phần cứng Hardware Security Module (HSM) |
| **NGUỒN ĐIỆN** *(POWER SUPPLY)* | 2 × 550W thay thế nóng (*Hot Swappable*), 100–240 VAC (50/60 Hz) | 2 × 550W thay thế nóng, 100–240 VAC (50/60 Hz) | 2 × 550W thay thế nóng, 100–240 VAC (50/60 Hz) |
| **NHIỆT LƯỢNG TỎA RA - TOÀN TẢI (BTU)** *(HEAT OUTPUT - FULL LOAD)* | 570 | 570 | 570 |
| **CÔNG SUẤT TIÊU THỤ - TOÀN TẢI (W)** *(POWER CONSUMPTION - FULL LOAD)* | 210 | 210 | 210 |
| **KÍCH CỠ RACK** *(FORM FACTOR)* | 2U | 2U | 2U |
| **KÍCH THƯỚC** *(DIMENSIONS)* | 81 × 59.5 × 27.5 cm | 81 × 59.5 × 27.5 cm | 81 × 59.5 × 27.5 cm |
| **KHỐI LƯỢNG** *(WEIGHT)* | 24.5 kg | 24.5 kg | 24.5 kg |
| **MÔI TRƯỜNG VẬN HÀNH** *(OPERATING ENVIRONMENT)* | Nhiệt độ: 5° – 40°C<br>Độ ẩm tương đối: 20 – 90% | Nhiệt độ: 5° – 40°C<br>Độ ẩm tương đối: 20 – 90% | Nhiệt độ: 5° – 40°C<br>Độ ẩm tương đối: 20 – 90% |
| **MÔI TRƯỜNG LƯU KHO** *(STORAGE ENVIRONMENT)* | Nhiệt độ: 0° – 70°C<br>Độ ẩm tương đối: 20 – 90% | Nhiệt độ: 0° – 70°C<br>Độ ẩm tương đối: 20 – 90% | Nhiệt độ: 0° – 70°C<br>Độ ẩm tương đối: 20 – 90% |
| **CHỨNG NHẬN AN TOÀN** *(SAFETY AGENCY APPROVAL)* | CE, FCC, IC, RCM, VCCI, KC, CB, TUV, BSMI, NOM, CCC, BIS, TEC | CE, FCC, IC, RCM, VCCI, KC, CB, TUV, BSMI, NOM, CCC, BIS, TEC | CE, FCC, IC, RCM, VCCI, KC, CB, TUV, BSMI, NOM, CCC, BIS, TEC |

### Thiết bị Quản trị Imperva *(Imperva Management Appliances)*

Thiết bị quản trị Imperva là thành phần bắt buộc để cấu hình các thiết bị gateway, cung cấp khả năng quan sát vào hoạt động vận hành của hệ thống và quản lý trạng thái bảo mật cũng như tuân thủ (*security and compliance posture*) của khách hàng. Các sản phẩm quản trị của Imperva mang lại hiệu năng vượt trội, khả năng mở rộng và năng lực quản trị hợp nhất cho mọi quy mô triển khai. Cho dù bạn đang quản lý một trung tâm dữ liệu nhỏ, hay một số lượng lớn đơn vị kinh doanh, trung tâm dữ liệu hoặc khách hàng, các sản phẩm của Imperva đều cung cấp cho bạn khả năng quan sát và kiểm soát nhằm giảm thiểu gánh nặng vận hành quản trị và đảm bảo vị thế bảo mật dữ liệu vững chắc. Các thiết bị quản trị hỗ trợ **Imperva MX Manager** và **Security Operations Manager (SOM)**.

---

## Trang 4

### Bảng thông số Thiết bị Quản trị `M180`

| Thông số | M180 |
| :--- | :--- |
| **KHẢ NĂNG CHỊU LỖI** *(FAULT TOLERANCE)* | Ổ cứng đôi thay thế nóng (*Dual hot-swap hard drive*), Bộ nguồn đôi thay thế nóng (*Dual hot-swap power supplies*) |
| **BỘ NHỚ RAM** *(MEMORY)* | 128 GB DDR4 |
| **Ổ CỨNG** *(HARD DRIVE)* | 2 × 4TB (RAID 1) |
| **GIAO DIỆN QUẢN TRỊ** *(MANAGEMENT INTERFACES)* | 2 × GbE Copper<br>1 × GbE Copper (IPMI)<br>1 × Serial Console RJ45<br>2 × USB 3.0<br>Màn hình & nút điều khiển LCD (*LCD Control & Display*) |
| **KÊNH QUANG FIBRE CHANNEL** *(FIBRE CHANNEL)* | Tùy chọn (*Optional*) |
| **CỔNG QUẢN TRỊ** *(MANAGEMENT PORT)* | 2 × 100/1000 Copper |
| **NGUỒN ĐIỆN** *(POWER SUPPLY)* | 2 × 550W thay thế nóng (*Hot Swappable*), 100–240 VAC (50/60 Hz) |
| **NHIỆT LƯỢNG TỎA RA - TOÀN TẢI (BTU)** *(HEAT OUTPUT - FULL LOAD)* | 570 |
| **CÔNG SUẤT TIÊU THỤ - TOÀN TẢI (W)** *(POWER CONSUMPTION - FULL LOAD)* | 210 |
| **KÍCH CỠ RACK** *(FORM FACTOR)* | 2U |
| **KÍCH THƯỚC** *(DIMENSIONS)* | 81 × 59.5 × 27.5 cm |
| **KHỐI LƯỢNG** *(WEIGHT)* | 24.5 kg |
| **MÔI TRƯỜNG VẬN HÀNH** *(OPERATING ENVIRONMENT)* | Nhiệt độ: 5° – 40°C<br>Độ ẩm tương đối: 20 – 90% |
| **MÔI TRƯỜNG LƯU KHO** *(STORAGE ENVIRONMENT)* | Nhiệt độ: 0° – 70°C<br>Độ ẩm tương đối: 20 – 90% |
| **CHỨNG NHẬN AN TOÀN** *(SAFETY AGENCY APPROVAL)* | CE, FCC, IC, RCM, VCCI, KC, CB, TUV, BSMI, NOM, CCC, BIS, TEC |
| **SẢN PHẨM QUẢN TRỊ IMPERVA ĐƯỢC HỖ TRỢ** *(SUPPORTED IMPERVA MANAGEMENT PRODUCTS)* | MX - Manager<br>SOM - Security Operations Manager |
