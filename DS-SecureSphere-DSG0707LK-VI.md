# BẢN DỊCH ĐẦY ĐỦ: SecureSphere® Database Security Gateway (Datasheet — 2007)

- **Tài liệu gốc:** [DS_SecureSphere_DSG0707LK.pdf](file:///d:/Engify/docs/security_db/Imperva/DS_SecureSphere_DSG0707LK.pdf)
- **Đơn vị phát hành:** Imperva, Inc. — Mã tài liệu `#DS-DSG0707rev1`
- **Bản quyền:** © Copyright 2007, Imperva, Inc. *(Lưu ý: Đây là datasheet thế hệ cũ từ 2007; phần lý thuyết công nghệ ở Trang 2–3 vẫn là nền tảng cốt lõi của Imperva, còn thông số phần cứng dòng `G4/G8/G16` ở Trang 4 đã được thay thế bởi dòng `X2530/X4530/X6530` & `M180` năm 2024).*
- **Loại tài liệu:** Bản dịch đầy đủ nguyên văn theo từng trang (Trang 1 – Trang 4).

---

## Trang 1

# SecureSphere® Database Security Gateway
### Gắn liền Nghiệp vụ, Bảo mật Chuyên sâu, Hiệu quả Vận hành *(Business Relevance, Deep Security, Operational Efficiency)*

Bảo mật cơ sở dữ liệu là một trong những mảng đầy thách thức nhất của hạ tầng CNTT. Lạm dụng đặc quyền nội bộ (*insider privilege abuse*), lây nhiễm sâu mạng (*worm infection*) và tấn công tầng ứng dụng là những mối đe dọa thường trực. Các quy định pháp lý mới liên tục mở rộng yêu cầu về đánh giá, kiểm soát và kiểm toán đối với cơ sở dữ liệu và ứng dụng nghiệp vụ. Tất cả các quy trình này đều phải được triển khai trong môi trường trung tâm dữ liệu nơi quyền người dùng thay đổi liên tục, tốc độ giao dịch cao và yêu cầu tính sẵn sàng nghiêm ngặt.

**SecureSphere Database Security Gateway** giải quyết trọn vẹn bài toán bảo mật cơ sở dữ liệu đó. Các chính sách bảo mật CSDL chuyên sâu giúp phát hiện toàn bộ phạm vi tấn công CSDL với độ chính xác cực cao. Khả năng triển khai trong suốt (*transparent deployment*), lập hồ sơ người dùng thích ứng (*adaptive user profiling*), tính sẵn sàng cao linh hoạt (*flexible high-availability*) và hiệu năng đa gigabit mang lại hiệu quả vận hành vượt trội. Bên cạnh đó, dịch vụ tùy chọn **ADC Insight Services** giúp tiết kiệm thời gian nghiên cứu các thông lệ kiểm toán và bảo mật chi tiết gắn với từng quy định pháp lý và ứng dụng nghiệp vụ cụ thể.

*(Imperva — Application Data Security and Compliance™)*

---

## Trang 2

### Giới thiệu SecureSphere Database Security Gateway

**SecureSphere® Database Security Gateway** cung cấp khả năng giám sát hoạt động, kiểm toán và bảo vệ tự động cho các hệ quản trị CSDL: **Oracle, MS-SQL Server, DB2 (bao gồm cả mainframe), Sybase và Informix**. Công nghệ **Lập hồ sơ Động (Dynamic Profiling)** tự động tạo hồ sơ sử dụng CSDL và các chính sách bảo mật chi tiết tới tận mức câu truy vấn (*query level*) cho mọi người dùng và ứng dụng truy cập CSDL. Khả năng kiểm toán và báo cáo hoạt động CSDL chi tiết giúp đơn giản hóa việc tuân thủ các yêu cầu kiểm toán quy định với **tác động bằng 0 lên hiệu năng CSDL**. Các công nghệ phân tích hoạt động nghiệp vụ và tương quan độc đáo mang lại khả năng quản trị và bảo vệ theo thời gian thực bằng cách tách biệt các rủi ro và tấn công thực sự khỏi những biến động vô hại trong hành vi người dùng.

*(Hình minh họa: Kiến trúc Mạng SecureSphere — Internal users & Internet → SecureSphere Database Security Gateway nằm trước Data Center & DMZ chứa Enterprise Databases Oracle/Sybase/MS-SQL/DB2 → kết nối tới SecureSphere Management Server).*

### Giám sát và Bảo mật Chuyên sâu *(Deep Monitoring and Security)*

#### 1. Đánh giá Bảo mật *(Security Assessment)*
SecureSphere độc đáo ở việc cung cấp 3 năng lực đánh giá riêng biệt: **đánh giá cấu hình, đánh giá hành vi, và khám phá dữ liệu nhạy cảm**. Kết hợp lại, các năng lực này mang đến bức tranh phân tích chi tiết nhất ngành về trạng thái bảo mật và tuân thủ, trình bày qua báo cáo dễ hiểu giúp ưu tiên rủi ro, hỗ trợ khắc phục đúng trọng tâm và lưu hồ sơ tuân thủ.
- **Đánh giá Cấu hình *(Configuration Assessment)*:** Truy vấn CSDL kiểm tra tuân thủ với **hơn 350 bài kiểm tra bảo mật** thuộc 5 lĩnh vực chính: lỗ hổng phần mềm đã biết (*known software flaws*), cấu hình phần mềm (*software configuration*), đặc quyền (*privileges*), đối tượng bên ngoài (*external objects*) và tuân thủ (*compliance*).
- **Đánh giá Hành vi *(Behavior Assessment)*:** Nhận diện các lỗ hổng chỉ có thể phát hiện bằng cách theo dõi hành vi người dùng theo thời gian. Ví dụ: phân tích các sự kiện đăng nhập theo thời gian để phát hiện tình trạng **dùng chung tài khoản quản trị hệ thống** (hoặc bất kỳ tài khoản nào) bởi nhiều người dùng — một vi phạm rõ ràng bị nhấn mạnh bởi hầu hết các khung bảo mật (như COBIT...).
- **Khám phá Máy chủ & Dữ liệu Nhạy cảm *(Sensitive Server and Data Discovery)*:** Trước tiên quét mạng tìm vị trí của mọi máy chủ CSDL, ứng dụng và web, sau đó tìm dữ liệu nhạy cảm (số thẻ tín dụng, số an sinh xã hội SSN...) bên trong các hệ thống đó. **Ngay cả dữ liệu đã mã hóa cũng có thể được nhận diện và giám sát.**

#### 2. Bảo vệ Chống Hành vi Trái phép — Dynamic Profiling của Imperva *(Unauthorized Behavior Protection – Imperva’s Dynamic Profiling)*
Công nghệ **Dynamic Profiling** của SecureSphere tự động tạo và duy trì các hồ sơ cơ sở đã xác minh (*verified baseline profiles*) cho hoạt động nghiệp vụ của từng người dùng. Nhân sự bảo mật và tuân thủ có thể đối chiếu hồ sơ người dùng với chức năng công việc, yêu cầu pháp lý hoặc thông lệ chuẩn. Hồ sơ sau đó có thể được tùy chỉnh hoặc chuyển đổi ngay thành chính sách giúp SecureSphere phát hiện hành vi trái phép và sai lệch tuân thủ theo thời gian.

Một sai lệch đáng kể khỏi hồ sơ được phép sẽ sinh cảnh báo và có thể tùy chọn **chặn**. Ví dụ: một chuyên viên marketing trực tiếp bình thường chỉ kéo dữ liệu từ bảng địa chỉ khách hàng, bỗng nhiên truy cập vào bảng thẻ tín dụng. SecureSphere nhận ra sự sai lệch này so với hành vi bình thường, phát cảnh báo và có thể chặn truy cập.

#### 3. Trách nhiệm Giải trình của Người dùng *(User Accountability — Universal User Tracking)*
Một trong những mục tiêu hàng đầu của mọi hệ thống bảo mật là xác lập trách nhiệm giải trình của từng cá nhân (*user accountability*). Tuy nhiên, khi người dùng truy cập bản ghi CSDL thông qua các ứng dụng nghiệp vụ (Oracle, SAP, PeopleSoft, ứng dụng tự viết...), **ID người dùng thật không được gửi xuống CSDL** và do đó không thể bị phát hiện bởi các giải pháp audit, giám sát CSDL thông thường.

Công nghệ **Theo dõi Người dùng Toàn diện (Universal User Tracking — UUT)** của SecureSphere giúp gắn trách nhiệm chính xác tới từng cá nhân — ngay cả khi họ truy cập qua ứng dụng nghiệp vụ. Để nhận diện ID ứng dụng, một giao diện chuyên dụng của SecureSphere giám sát các phiên người dùng ứng dụng và **tương quan (correlate)** các phiên đó với các giao dịch CSDL cụ thể. Ví dụ: báo cáo audit SOX cho hồ sơ tài chính có thể chỉ rõ ID người dùng ứng dụng nào đã thực hiện thay đổi cụ thể nào trong CSDL — kể cả khi thay đổi được thực hiện qua phần mềm tài chính.

#### 4. Bảo vệ Nền tảng CSDL *(Database Platform Protection)*
- **Hệ thống Ngăn chặn Xâm nhập tích hợp *(Integrated IPS)*:** Bảo vệ chống lại sâu mạng (*worms*) và các tấn công khai thác lỗ hổng đã biết trên nền tảng máy chủ CSDL. IPS bao gồm đầy đủ bộ chữ ký tương thích **Snort®** (mọi giao thức) và bộ chữ ký chuyên biệt cho SQL từ **ADC**. Ngoài ra, năng lực **xác thực giao thức SQL (*SQL protocol validation*)** độc quyền giúp giảm thiểu rủi ro từ các kỹ thuật khai thác giao thức CSDL ngày càng gia tăng.
- **Tường lửa mạng có trạng thái tích hợp *(Integrated Stateful Network Firewall)*:** Chống lại người dùng trái phép, giao thức nguy hiểm, tấn công tầng mạng phổ biến và sâu mạng; đồng thời đáp ứng yêu cầu tuân thủ về hạn chế lưu lượng mạng không thiết yếu vào CSDL.

#### 5. Phát hiện Tấn công Tinh vi *(Sophisticated Attack Detection — CAV)*
Công nghệ **Xác thực Tấn công Tương quan (Correlated Attack Validation — CAV)** độc quyền của Imperva tương quan các vi phạm trên nhiều lớp bảo mật và theo thời gian để nhận diện chính xác các cuộc tấn công phức tạp nhất. Ví dụ: một vi phạm hồ sơ đơn lẻ của người dùng có thể chưa đủ khẳng định là tấn công; nhưng khi tương quan tổ hợp giữa **vi phạm hồ sơ (profile violation)** với **vi phạm chữ ký (signature violation)** từ cùng một người dùng, cuộc tấn công được xác thực chắc chắn không còn nghi ngờ.

#### 6. Giám sát CSDL Cục bộ *(Local Database Monitoring)*
**SecureSphere DBA Monitor Agent** theo dõi toàn bộ hoạt động CSDL cục bộ / qua console. Khả năng giám sát của Agent không chỉ bao gồm console, telnet và ssh mà còn mở rộng sang cả hoạt động **IPC / bộ nhớ chia sẻ (*shared memory*)**. Sự kết hợp giữa SecureSphere Agent và Appliance đảm bảo bao phủ mọi phương thức truy cập CSDL.

#### 7. Định nghĩa Chính sách Kiểm toán Linh hoạt *(Flexible Audit Policy Definition)*
Trình hướng dẫn **Audit Policy Wizard** của SecureSphere cho phép giám sát mọi sự kiện hoặc theo dõi chọn lọc dựa trên tổ hợp thuộc tính. Dữ liệu kiểm toán mở rộng từ các thuộc tính mức cao (như tên người dùng) đến ghi nhận chi tiết nội dung câu truy vấn (*query text*), nội dung phản hồi (*response text*), mã phản hồi (*response codes*), v.v., đồng thời mở rộng quy mô trên các trung tâm dữ liệu toàn cầu lớn nhất.

---

## Trang 3

### Hiệu quả Vận hành *(Operational Efficiency)*

#### 1. Chính sách Bảo mật Tự động *(Automated Security Policy)*
Việc phát hiện hành vi trái phép của người dùng CSDL đòi hỏi xây dựng các hồ sơ cơ sở chi tiết. Tuy nhiên, việc yêu cầu nhân sự bảo mật/kiểm toán tự tạo và duy trì thủ công hồ sơ cho từng người dùng hay từng nhóm là không khả thi và tốn kém vì hồ sơ có thể chứa hàng nghìn phần tử và thay đổi hằng ngày. **Dynamic Profiling** của Imperva loại bỏ hoàn toàn việc cấu hình và tinh chỉnh hồ sơ thủ công bằng thuật toán học thích ứng (*adaptive learning*) để tự động phát triển và điều chỉnh hồ sơ khi hành vi thay đổi theo thời gian (quản trị viên vẫn có toàn quyền chỉnh sửa hoặc tạo hồ sơ tùy chỉnh), giúp giảm đồng thời rủi ro và tổng chi phí sở hữu (TCO).

#### 2. Triển khai Trong suốt — Không cần Thay đổi Hệ thống *(Transparent Deployment – No Change Required)*
SecureSphere có thể triển khai trên mạng dưới dạng **cầu nối trong suốt nội tuyến (*transparent inline bridge*)**, **bộ định tuyến nội tuyến (*inline router*)**, hoặc **thiết bị giám sát mạng ngoại tuyến (*offline network monitor*)**. Không yêu cầu thay đổi phần mềm CSDL, mạng xung quanh, máy chủ hay hạ tầng ứng dụng.

#### 3. Không Ảnh hưởng Hiệu năng, Quản trị hay Tính sẵn sàng của CSDL *(Zero Impact)*
SecureSphere mang lại giám sát và bảo mật chuyên sâu mà không ảnh hưởng hiệu năng, quản trị hay tính sẵn sàng của CSDL. Các SecureSphere Gateway không tiêu thụ tài nguyên của máy chủ CSDL, trong khi host agent chỉ giám sát hoạt động cục bộ nên tiêu thụ tài nguyên không đáng kể. Công nghệ **Transparent Inspection** hỗ trợ thông lượng đa gigabit với **độ trễ dưới một phần nghìn giây (*sub-millisecond latency*)**. Ngoài ra, việc triển khai có thể tách biệt hoàn toàn khỏi quản trị CSDL. Các tùy chọn sẵn sàng cao bao gồm: **IMPVHA** chuyển đổi dưới 1 giây (*active/active, active/passive*), giao diện **fail-open**, **VRRP, STP, RSTP**, và giám sát ngoại tuyến (*offline monitoring*).

#### 4. Quản trị Tập trung *(Centralized Management)*
Có thể triển khai dạng thiết bị độc lập (*standalone*) hoặc phân tán trên nhiều trung tâm dữ liệu lớn. Trong môi trường lớn, **SecureSphere Management Server** cung cấp cấu hình, giám sát và báo cáo tập trung; hỗ trợ phân nhóm tổ chức phân cấp (khách hàng, đơn vị kinh doanh, vị trí...), phân quyền quản trị theo vai trò (*RBAC*) chi tiết và luồng công việc hướng tác vụ.

#### 5. Phân tách Trách nhiệm *(Separation of Duties)*
SecureSphere trình bày thông tin CSDL theo cách dễ hiểu đối với cả những người **không phải DBA**. Nhờ đó, SecureSphere có thể do bộ phận bảo mật hoặc tuân thủ vận hành để duy trì sự phân tách trách nhiệm giữa **bảo mật, kiểm toán và quản trị CSDL**.

#### 6. Báo cáo Gắn liền Nghiệp vụ *(Business Relevant Reporting)*
Cung cấp bộ báo cáo tuân thủ dựng sẵn (*out-of-the-box*) đầy đủ nhất thị trường cho các quy định và khung chuẩn như **SOX, HIPAA, PCI...**, không chỉ tập trung vào tiêu chí pháp lý chung mà còn gắn với tiêu chí của các ứng dụng nghiệp vụ cụ thể như **SAP** và **Oracle EBS**. Ngoài ra còn có framework báo cáo linh hoạt để tạo mẫu báo cáo tùy chỉnh.

#### 7. Dịch vụ ADC Insight Services — Tri thức Gắn liền Nghiệp vụ *(ADC Insight Services)*
Ngoài SecureSphere Database Gateways, Imperva cung cấp dịch vụ **ADC Insight Services** — nội dung kiểm toán, tuân thủ và bảo mật dựng sẵn, liên tục cập nhật kiến thức chuyên sâu mới nhất về các ứng dụng cụ thể như **SAP, Oracle EBS**, rủi ro của chúng và các quy định như **SOX, HIPAA**, kèm các mẫu chuẩn theo thông lệ ngành.

#### 8. Mở rộng SecureSphere sang Ứng dụng Nghiệp vụ Web *(Extending SecureSphere to Web-based Business Applications)*
SecureSphere có thể mở rộng để bảo vệ ứng dụng web bằng **SecureSphere Web Application Firewall (WAF)**. Database Gateway và WAF phối hợp cùng nhau để phòng vệ nâng cao trước mối đe dọa bên ngoài: ví dụ, **tương quan vi phạm CSDL với vi phạm Web theo thời gian thực** để triệt tiêu SQL injection, giả mạo tham số (*parameter tampering*) và các tấn công web khác với độ chính xác vượt trội. **SecureSphere Management Server** hợp nhất quản trị cho cả triển khai Web và CSDL.

### Bảng: Các Thành phần trong Mô hình Dynamic Profiling *(Dynamic Profiling Models Database Usage)*

| Thành phần Hồ sơ *(Profile Element)* | Mô tả *(Description)* |
| :--- | :--- |
| **Đối tượng CSDL** *(Database Objects)* | Toàn bộ đối tượng CSDL — câu truy vấn (*queries*), thủ tục lưu trữ (*stored procedures*), thao tác SQL, bảng (*tables*), đối tượng hệ thống (*system objects*). |
| **Người dùng** *(Users)* | Dấu vết có thể kiểm toán của hoạt động người dùng cuối (*end-user*), ứng dụng (*application*) và quản trị viên (*administrative*). |
| **Hoạt động & Giao dịch Nghiệp vụ Bình thường** *(Normal Business Activities and Transactions)* | Ngăn chặn việc sử dụng đặc quyền hợp pháp cho mục đích bất hợp pháp. |
| **Thời gian trong ngày và Vị trí** *(Time of Day and Location)* | Giới hạn người dùng chỉ hoạt động trong giờ làm việc và vị trí bình thường. |
| **Ứng dụng / Phương thức Truy cập** *(Application/Access Method)* | Ngăn chặn việc sử dụng thông tin đăng nhập bị đánh cắp hoặc bị lạm dụng. |

---

## Trang 4: Thông số Thiết bị SecureSphere *(SecureSphere Appliance Specifications — Thế hệ 2007)*

> **Lưu ý:** Thông số dưới đây thuộc thế hệ thiết bị năm 2007 (`G4`, `G8`, `G16 FTL`, `MX` đời cũ). Khi thiết kế dự án hiện nay, sử dụng bảng thông số 2024 (`X2530`, `X4530`, `X6530`, `M180`) trong [Imperva-Hardware-DSF-Appliances-Notes.md](file:///d:/Engify/docs/security_db/Imperva-Hardware-DSF-Appliances-Notes.md).

### Bảng 1: Gateway (`SecureSphere G4`, `G8`, `G16 FTL`)

| Thông số *(Specification)* | SecureSphere G4 | SecureSphere G8 | SecureSphere G16 FTL |
| :--- | :--- | :--- | :--- |
| **Thông lượng** *(Throughput)* | 500 Mbps | 1000 Mbps | 2000 Mbps |
| **Giao dịch SQL / giây** *(SQL Transactions/Sec)* | 50,000 | 100,000 | 200,000 |
| **Độ trễ** *(Latency)* | Dưới 1 mili-giây (*Sub-millisecond*) | Dưới 1 mili-giây | Dưới 1 mili-giây |
| **Giao diện mạng** *(Interfaces)* | 6 × 10/100/1000 Mbps (tối đa 4 cổng quang) | 6 × 10/100/1000 Mbps (tối đa 4 cổng quang) | 6 × 10/100/1000 Mbps (tối đa 4 cổng quang) |
| **Loại giao diện** *(Interface Types)* | Đồng / Quang SX / Quang LX | Đồng / Quang SX / Quang LX | Đồng / Quang SX / Quang LX |
| **Số phân đoạn mạng tối đa** *(Max Network Segments)* | (2) Bridge; (5) Router, Non-inline | (2) Bridge; (5) Router, Non-inline | (2) Bridge; (5) Router, Non-inline |
| **Kích cỡ rack** *(Form Factor)* | 1U; Bản FTL: 2U | 1U; Bản FTL: 2U | 2U |
| **Ổ cứng** *(Hard Drive)* | 250GB SATA; Bản FTL: (2) 250GB SATA thay nóng | 250GB SATA; Bản FTL: (2) 250GB SATA thay nóng | (2) 250GB SATA thay nóng |
| **Ổ đĩa ngoài** *(External Drive)* | CD-ROM | CD-ROM | CD-ROM |
| **Tủ rack** *(Enclosure)* | Tủ rack 19 inch | Tủ rack 19 inch | Tủ rack 19 inch |
| **Khối lượng** *(Weight)* | 25 lbs; Bản FTL: 65 lbs | 25 lbs; Bản FTL: 65 lbs | 65 lbs |
| **Nguồn điện** *(Power Supply)* | 350W; Bản FTL: (2) thay nóng tổng 750W | 350W; Bản FTL: (2) thay nóng tổng 750W | (2) thay nóng tổng 750W |
| **Điện xoay chiều** *(AC Power)* | 100–240V, 50–60 Hz | 100–240V, 50–60 Hz | 100–240V, 50–60 Hz |
| **Kích thước** *(Dimensions)* | 16.93" × 25.51" × 1.67"<br>Bản FTL: 16.93" × 27.75" × 3.44" | 16.93" × 25.51" × 1.67"<br>Bản FTL: 16.93" × 27.75" × 3.44" | 16.93" × 27.75" × 3.44" |
| **Môi trường vận hành** *(Operating)* | 10°C (50°F) đến 35°C (95°F) | 10°C (50°F) đến 35°C (95°F) | 10°C (50°F) đến 35°C (95°F) |
| **Môi trường không vận hành** *(Non-Operating)* | -40°C đến 70°C, độ ẩm 90% không ngưng tụ ở 35°C | -40°C đến 70°C, độ ẩm 90% không ngưng tụ ở 35°C | -40°C đến 70°C, độ ẩm 90% không ngưng tụ ở 35°C |
| **Chứng nhận EMC** | FCC, CISPR 22, CE, VCCI | FCC, CISPR 22, CE, VCCI | FCC, CISPR 22, CE, VCCI |

### Bảng 2: Máy chủ Quản trị (`MX Management Server` — Thế hệ 2007)

| Thông số *(Specification)* | MX Management Server |
| :--- | :--- |
| **Kích cỡ rack** *(Form Factor)* | 1U; Bản Chịu lỗi (Fault Tolerant Model): 2U |
| **Giao diện mạng** *(Interfaces)* | 2 × 10/100/1000 Mbps Đồng |
| **Ổ cứng** *(Hard Drive)* | 250GB SATA; Bản Chịu lỗi: (2) 250GB SATA thay nóng |
| **Ổ đĩa ngoài** *(External Drive)* | CD-ROM |
| **Tủ rack** *(Enclosure)* | Tủ rack 19 inch |
| **Khối lượng** *(Weight)* | 25 lbs; Bản FTL: 65 lbs |
| **Nguồn điện** *(Power Supply)* | 350W; Bản Chịu lỗi: (2) thay nóng tổng 750W |
| **Điện xoay chiều** *(AC Power)* | 100–240V, 50–60 Hz |
| **Kích thước** *(Dimensions)* | 16.93" × 25.51" × 1.67"; Bản FTL: 16.93" × 27.75" × 3.44" |
| **Môi trường vận hành** | 10°C (50°F) đến 35°C (95°F) |
| **Môi trường không vận hành** | -40°C đến 70°C, độ ẩm 90% không ngưng tụ ở 35°C |
| **Chứng nhận EMC** | FCC, CISPR 22, CE, VCCI |

*Thông tin liên hệ trên tài liệu (2007): Imperva Inc. — Trụ sở Mỹ (Foster City, CA) & Trụ sở Quốc tế (Tel-Aviv, Israel) — Đối tác của IBM, Oracle, Sybase.*
