# CHƯƠNG 7 (CCNA VOL 2 · PART II): Bảo mật Thiết bị & Layer 2 Security (SSH, Port Security, DHCP Snooping, DAI)

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 2* — Part II (Chapters 4–8)
- **Mục tiêu:** Gia cố thiết bị Cisco chống truy cập trái phép (SSHv2/AAA) và triển khai bộ 3 lá chắn bảo vệ Switch Layer 2 chống cắm máy lạ, Rogue DHCP và tấn công nghe lén ARP Spoofing.

---

## 1. Gia cố Thiết bị Mạng (Device Hardening: SSHv2 & AAA)

Tuyệt đối **tắt Telnet** (truyền mật khẩu dạng bản rõ plaintext) và chỉ cho phép **SSHv2** kèm giới hạn Standard ACL trên cổng `vty`:

```ios
SW1(config)# ip domain-name bank.local
SW1(config)# username secadmin privilege 15 secret Str0ng#Pass2026
SW1(config)# crypto key generate rsa modulus 2048
SW1(config)# ip ssh version 2
SW1(config)# line vty 0 15
SW1(config-line)# login local
SW1(config-line)# transport input ssh
SW1(config-line)# access-class MGMT-ONLY in
SW1(config-line)# exec-timeout 5 0
```

- **AAA (Authentication, Authorization, Accounting):** Trong doanh nghiệp lớn, thay vì `login local`, thiết bị đẩy xác thực về máy chủ **TACACS+** (`TCP 49`, mã hóa toàn bộ gói tin, tách bạch 3 chữ A — chuẩn Cisco cho quản trị thiết bị) hoặc **RADIUS** (`UDP 1812/1813`, mã hóa mỗi mật khẩu — phổ biến cho Wi-Fi 802.1X).

---

## 2. Bộ 3 Lá chắn Bảo mật Switch Layer 2 (Trọng tâm Đề thi CCNA)

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#064e3b; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155;">Tính năng L2 Security</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Chống cuộc tấn công nào?</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Cơ chế hoạt động cốt lõi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>1. Switch Port Security</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">MAC Flooding (tràn bảng CAM) &amp; cắm thiết bị lạ vào cổng LAN</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Giới hạn số MAC tối đa trên cổng Access (vd <code>maximum 1</code>), học dính <code>sticky</code> và xử phạt theo 3 chế độ</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>2. DHCP Snooping</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Rogue DHCP Server (cấp Default Gateway giả để nghe lén MITM)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Mặc định mọi cổng là <strong>Untrusted</strong> (chặn DHCP Offer/Ack); chỉ cổng nối lên DHCP Server thật mới đặt <strong>Trusted</strong>. Tự tạo bảng <strong>DHCP Snooping Binding Table</strong> (MAC ↔ IP ↔ VLAN ↔ Port)</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>3. Dynamic ARP Inspection (DAI)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">ARP Spoofing / ARP Poisoning (MITM nghe lén nội bộ LAN)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Kiểm tra mọi gói ARP trên cổng Untrusted đối chiếu với bảng <strong>DHCP Snooping Binding Table</strong> — sai cặp IP–MAC là <strong>Drop ngay lập tức!</strong></td>
    </tr>
  </tbody>
</table>

### Phân biệt 3 Chế độ Xử phạt (Violation Modes) của Port Security:
- **`Shutdown` (Mặc định):** Đưa cổng vào trạng thái **`err-disabled`** (tắt cổng), tăng bộ đếm vi phạm, gửi Syslog/SNMP Trap.
- **`Restrict`:** Không tắt cổng, **Drop** gói của MAC lạ, **có tăng bộ đếm** và **có gửi Syslog**.
- **`Protect`:** Không tắt cổng, **Drop** gói của MAC lạ, **KHÔNG tăng bộ đếm**, **KHÔNG gửi Syslog** (im lặng).

```ios
! 1. Port Security tren cong Access
SW1(config)# interface gi0/5
SW1(config-if)# switchport mode access
SW1(config-if)# switchport port-security
SW1(config-if)# switchport port-security maximum 2
SW1(config-if)# switchport port-security mac-address sticky
SW1(config-if)# switchport port-security violation restrict

! 2. DHCP Snooping + Dynamic ARP Inspection (DAI) cho VLAN 20
SW1(config)# ip dhcp snooping
SW1(config)# ip dhcp snooping vlan 20
SW1(config)# no ip dhcp snooping information option
SW1(config)# ip arp inspection vlan 20
SW1(config)# interface gi0/24
SW1(config-if)# description UPLINK TO CORE / DHCP SERVER
SW1(config-if)# ip dhcp snooping trust
SW1(config-if)# ip arp inspection trust

! Kiem tra
SW1# show port-security interface gi0/5
SW1# show ip dhcp snooping binding
SW1# show ip arp inspection statistics vlan 20
```

---

## 3. Bài tập Ôn thi CCNA 200-301

<details>
<summary><strong>Câu 1: Sự khác nhau duy nhất giữa Port Security mode <code>protect</code> và <code>restrict</code> là gì?</strong></summary>

- **Đáp án đúng:** Cả 2 đều chỉ drop gói từ MAC lạ mà không tắt cổng; nhưng **`restrict` CÓ tăng biến đếm vi phạm và gửi cảnh báo Syslog/SNMP**, còn **`protect` im lặng hoàn toàn** (không log, không tăng counter).

</details>

<details>
<summary><strong>Câu 2: Để bật Dynamic ARP Inspection (DAI) cho máy trạm nhận IP động, tính năng nào BẮT BUỘC phải bật trước đó?</strong></summary>

- **Đáp án đúng:** **DHCP Snooping** — vì DAI dựa vào bảng **DHCP Snooping Binding Table** để xác thực xem cặp `(IP, MAC)` trong gói ARP có hợp lệ hay đang bị giả mạo! *(Với Server đặt IP tĩnh như DB Server, phải khai báo thêm `ARP ACL` tĩnh).*

</details>

---

## 4. Checklist Tự đánh giá Chương 7
- [ ] Cấu hình hoàn chỉnh SSHv2 (`domain-name`, `rsa 2048`, `transport input ssh`) và phân biệt TACACS+ vs RADIUS.
- [ ] Phân biệt rạch ròi 3 chế độ `shutdown`, `restrict`, `protect` của Port Security.
- [ ] Giải thích được mối quan hệ sống còn giữa **DHCP Snooping (`trust`/`untrust`)** và **DAI**.
