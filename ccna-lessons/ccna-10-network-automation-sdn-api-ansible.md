# CHƯƠNG 10 (CCNA VOL 2 · PART V): Network Automation, SDN, REST API, JSON & Ansible

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 2* — Part V (Chapters 17–20)
- **Mục tiêu:** Hiểu kiến trúc mạng điều khiển tập trung (SDN / Cisco DNA Center), đọc hiểu cấu trúc JSON & REST API và phân biệt 3 công cụ tự động hóa Ansible, Puppet, Chef.

---

## 1. Kiến trúc Truyền thống vs SDN (Controller-Based Networking)

Mỗi thiết bị mạng có **3 Mặt phẳng (Planes)**:
- **Data Plane (Forwarding Plane):** Xử lý chuyển gói tin thực tế siêu tốc qua phần cứng ASIC (dựa vào MAC table, Routing table/CEF, ACL).
- **Control Plane:** "Bộ não" tính toán đường đi (OSPF, STP, ARP) để tạo ra bảng cho Data Plane.
- **Management Plane:** Giao diện quản trị thiết bị (SSH, SNMP, Syslog, RESTCONF/NETCONF).

**Bước nhảy của SDN (Software-Defined Networking):** Gom **Control Plane** từ hàng trăm thiết bị lẻ lên **1 Bộ điều khiển trung tâm (SDN Controller — vd Cisco DNA Center / ACI)**:
- **Southbound Interface (SBI):** Giao tiếp từ Controller xuống các Switch/Router (`OpenFlow`, `NETCONF`, `RESTCONF`, `SSH`).
- **Northbound Interface (NBI):** Cung cấp **REST API** cho ứng dụng bên ngoài (ITSM ServiceNow, hệ thống bảo mật, Script Python) ra lệnh cấu hình toàn mạng theo ý định (*Intent-Based Networking*).

---

## 2. REST API & Định dạng Dữ liệu JSON (Cực hay ra thi CCNA!)

**REST API** chạy trên HTTPS sử dụng 4 động từ **CRUD** chuẩn:
- **`GET`** = Đọc/Lấy dữ liệu (Read)
- **`POST`** = Tạo mới tài nguyên (Create)
- **`PUT` / `PATCH`** = Cập nhật/Thay thế (Update)
- **`DELETE`** = Xóa tài nguyên (Delete)

### Quy tắc đọc hiểu nhanh JSON (JavaScript Object Notation):
- **`{ ... }` (Object):** Chứa các cặp `"key": value` (Key luôn nằm trong dấu ngoặc kép `"`!).
- **`[ ... ]` (Array / List):** Danh sách các phần tử phân cách bằng dấu phẩy `,`.
- **Kiểu dữ liệu hợp lệ:** String (`"10.10.50.10"`), Number (`1521`), Boolean (`true`/`false`), `null`, Object, Array.

```json
{
  "device": "CORE-SW-01",
  "mgmtIp": "10.10.99.1",
  "haEnabled": true,
  "vlans": [
    { "id": 20, "name": "APP_ZONE" },
    { "id": 50, "name": "DB_ZONE" }
  ]
}
```

---

## 3. So sánh Ansible vs Puppet vs Chef (Bảng Vàng Đề thi CCNA 200-301)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155;">Tiêu chí</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Ansible (Phổ biến nhất)</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Puppet</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Chef</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Kiến trúc Agent</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Agentless</strong> (Không cần cài Agent lên Switch/Router!)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Agent-based (cần Agent trên thiết bị)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Agent-based (cần Chef Client)</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Mô hình đẩy/kéo</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Push</strong> (Qua SSH / NETCONF / REST)</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Pull</strong> (Agent tự kéo về mỗi 30 phút)</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Pull</strong> (Agent tự kéo về)</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Ngôn ngữ / File</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Python · <strong>YAML Playbooks</strong> + Inventory</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ruby · <strong>Manifests</strong> (.pp)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ruby · <strong>Recipes &amp; Cookbooks</strong></td>
    </tr>
  </tbody>
</table>

### Ví dụ Ansible Playbook cấu hình NTP hàng loạt cho 50 Switch Cisco:

```yaml
---
- name: Dong bo NTP cho toan bo Switch Ngan hang
  hosts: bank_switches
  gather_facts: false
  tasks:
    - name: Cau hinh NTP Server noi bo
      cisco.ios.ios_config:
        lines:
          - ntp server 10.10.99.100 prefer
          - logging host 10.10.99.200
```

---

## 4. Bài tập Ôn thi CCNA 200-301

<details>
<summary><strong>Câu 1: Công cụ nào hoạt động theo mô hình Agentless (Push qua SSH) và sử dụng file cấu hình YAML Playbooks?</strong></summary>

- **Đáp án đúng:** **Ansible!** Đây là câu hỏi kinh điển gần như luôn xuất hiện trong đề thi CCNA 200-301.

</details>

<details>
<summary><strong>Câu 2: Trong kiến trúc SDN, ứng dụng tự động hóa bên ngoài gọi vào SDN Controller qua giao diện nào?</strong></summary>

- **Đáp án đúng:** **Northbound Interface (NBI)** (thường dùng **REST API** trả về **JSON**). Còn từ Controller đẩy lệnh xuống các Switch/Router là **Southbound Interface (SBI)**.

</details>

---

## 5. Checklist Hoàn thành Cuốn CCNA 200-301
- [ ] Phân biệt 3 mặt phẳng Data Plane, Control Plane, Management Plane và NBI/SBI của SDN.
- [ ] Đọc hiểu chuẩn xác cấu trúc JSON (Object vs Array) và 4 phương thức REST CRUD.
- [ ] Thuộc bảng so sánh **Ansible vs Puppet vs Chef** (Agentless/Push/YAML vs Agent/Pull/Ruby).
- [ ] Mở lại **PDF Reader (Vol 1 & Vol 2)** để luyện thêm các câu hỏi *"Do I Know This Already?"* cuối mỗi chương!
