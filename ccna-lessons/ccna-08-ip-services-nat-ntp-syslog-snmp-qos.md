# CHƯƠNG 8 (CCNA VOL 2 · PART III): IP Services Doanh nghiệp — NAT/PAT, NTP, Syslog, SNMP, HSRP & QoS

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 2* — Part III (Chapters 9–13)
- **Mục tiêu:** Nắm vững 4 thuật ngữ NAT/PAT, cơ chế dự phòng Default Gateway (HSRP VIP), đồng bộ giờ NTP, chuẩn Syslog/SNMPv3 và phân loại ưu tiên băng thông QoS.

---

## 1. NAT & PAT (Network / Port Address Translation)

NAT chuyển đổi địa chỉ Private nội bộ sang Public IP để đi ra Internet (và bảo vệ cấu trúc IP thật bên trong):
- **Static NAT (1–1):** Ánh xạ cố định 1 Private IP ↔ 1 Public IP (dùng cho Web Server/DMZ).
- **Dynamic NAT (Nhiều–Nhiều):** Mượn IP từ một Pool Public IP (hết Pool là máy sau không ra được mạng).
- **PAT / NAT Overload (Nhiều–1 — Phổ biến nhất):** Hàng nghìn máy nội bộ dùng chung **1 Public IP duy nhất**, phân biệt nhau bằng **Source Port TCP/UDP**!

### 4 Khái niệm NAT hay bẫy nhất trong CCNA:
- **Inside Local:** IP thật (Private) của máy nội bộ (vd `10.10.20.15`).
- **Inside Global:** IP sau khi dịch (Public) đại diện cho máy nội bộ ngoài Internet (vd `203.113.10.5`).
- **Outside Global:** IP Public thật của máy chủ ngoài Internet (vd `8.8.8.8`).
- **Outside Local:** Địa chỉ đại diện máy ngoài nhìn từ bên trong (thường giống Outside Global).

```ios
! Cau hinh PAT (NAT Overload) cho mang 10.10.20.0/24 ra ngoai qua cong gi0/1
R1(config)# access-list 1 permit 10.10.20.0 0.0.0.255
R1(config)# interface gi0/0
R1(config-if)# ip nat inside
R1(config)# interface gi0/1
R1(config-if)# ip nat outside
R1(config)# ip nat inside source list 1 interface gi0/1 overload
R1# show ip nat translations
```

---

## 2. FHRP — HSRP (Dự phòng Default Gateway bằng Địa chỉ Ảo VIP)

Nếu chỉ có 1 Router làm Default Gateway, Router chết là cả VLAN mất kết nối! **HSRP (Hot Standby Router Protocol)** gộp 2 Router thành 1 cặp **Active / Standby** chia sẻ chung **1 Virtual IP (VIP)** và **1 Virtual MAC (`0000.0c07.acXX` với v1, `0000.0c9f.fXXX` với v2)**:
- Router có **Priority cao hơn** (mặc định `100`) làm **Active**; gõ `preempt` để Router chính tự đòi lại quyền Active sau khi sống lại.
- *(Liên hệ thực tế Imperva: Cơ chế **MX HA VIP `10.10.99.10`** ở Bài 7 dùng tư duy Virtual IP tương tự!)*

---

## 3. Bộ công cụ Vận hành: NTP, Syslog, SNMP, CDP/LLDP & QoS

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155;">Dịch vụ</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Port &amp; Giao thức</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Điểm cốt lõi cần nhớ (Thi CCNA &amp; Đi làm Bank)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>NTP</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>UDP 123</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Đồng bộ giờ theo tầng <strong>Stratum 0 → 15</strong> (Stratum 16 = mất đồng bộ). Sống còn để khớp log SIEM/Imperva!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Syslog</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>UDP 514</code> / <code>TLS 6514</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;">8 mức Severity từ nặng → nhẹ (<strong>0–7</strong>): <em>0-Emerg, 1-Alert, 2-Crit, 3-Err, 4-Warn, 5-Notice, 6-Info, 7-Debug</em>. Mẹo nhớ: <strong>"Every Awesome Cisco Engineer Will Need Icecream Daily"</strong>!</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>SNMPv3</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>UDP 161</code> (Poll)<br/><code>UDP 162</code> (Trap)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Giám sát CPU/RAM/Interface. Luôn dùng <strong>SNMPv3 AuthPriv</strong> (có xác thực SHA + mã hóa AES) thay v1/v2c!</td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>CDP &amp; LLDP</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">Layer 2 (không cần IP)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Khám phá thiết bị láng giềng cắm trực tiếp (CDP: độc quyền Cisco; LLDP: chuẩn mở IEEE 802.1AB). Tắt trên cổng ra ngoài/User để chống lộ topology!</td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>QoS</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;">L2 CoS (3-bit) &amp; L3 DSCP (6-bit)</td>
      <td style="padding:8px 12px; border:1px solid #334155;">Ưu tiên gói thoại/video (<strong>EF = DSCP 46</strong> — Low Latency Queuing) trước tải file thường. <strong>Policing</strong> = cắt thẳng tay (Drop); <strong>Shaping</strong> = đưa vào hàng đợi làm mượt tốc độ.</td>
    </tr>
  </tbody>
</table>

---

## 4. Bài tập Ôn thi CCNA 200-301

<details>
<summary><strong>Câu 1: Nếu cấu hình <code>logging trap warnings</code> trên Router, các mức Syslog Severity nào sẽ được gửi về SIEM?</strong></summary>

- **Đáp án đúng:** Các mức từ **0 đến 4** (`Emergencies`, `Alerts`, `Critical`, `Errors`, `Warnings`).
- **Giải thích:** Lệnh `logging trap <level>` luôn gửi mức được chọn **cùng tất cả các mức nghiêm trọng hơn (số nhỏ hơn)**.

</details>

<details>
<summary><strong>Câu 2: Từ khóa nào trong lệnh NAT biến Dynamic NAT thành PAT (chia sẻ 1 Public IP cho nhiều máy)?</strong></summary>

- **Đáp án đúng:** Từ khóa **`overload`** ở cuối lệnh `ip nat inside source list ... overload`.

</details>

---

## 5. Checklist Tự đánh giá Chương 8
- [ ] Phân biệt chuẩn xác Inside Local / Inside Global / Outside Global và viết được cấu hình PAT.
- [ ] Thuộc 8 mức Syslog Severity (`0` → `7`), cổng NTP (`UDP 123`) và SNMP (`UDP 161/162`).
- [ ] Hiểu HSRP Active/Standby VIP và sự khác nhau giữa QoS Policing vs Shaping.
