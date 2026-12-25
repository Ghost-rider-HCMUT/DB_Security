# CHƯƠNG 6 (CCNA VOL 2 · PART I): IPv4 Access Control Lists (Standard & Extended ACLs)

- **Sách gốc đối chiếu:** *CCNA 200-301 Official Cert Guide, Volume 2* — Part I (Chapters 1–3)
- **Mục tiêu:** Thành thạo tính Wildcard Mask, cơ chế lọc gói tin Top-Down, phân biệt vị trí đặt Standard vs Extended ACL và viết ACL kiểm soát truy cập vào DB Zone chuẩn thực tế.

---

## 1. Bản chất ACL & 3 Quy tắc Sống còn

**ACL (Access Control List)** là danh sách các câu lệnh `permit` / `deny` gắn lên cổng Router/Switch theo chiều **`in`** (trước khi định tuyến) hoặc **`out`** (sau khi định tuyến):
1. **Duyệt tuần tự từ trên xuống dưới (Top-Down — First Match Wins):** Khớp dòng nào là áp dụng ngay dòng đó và dừng kiểm tra các dòng dưới → luôn đặt rule **cụ thể nhất lên trên**, rule tổng quát xuống dưới.
2. **Luật ẩn cuối cùng (`Implicit Deny Any`):** Cuối mọi ACL luôn tồn tại một dòng tàng hình chặn sạch mọi gói tin không khớp dòng nào ở trên! Nếu ACL chỉ có toàn lệnh `deny` mà quên thêm `permit ip any any` ở cuối → **chặn sập toàn bộ mạng!**
3. **1 chiều / 1 giao thức / 1 cổng:** Trên 1 Interface chỉ gắn tối đa 1 IPv4 ACL chiều `in` và 1 chiều `out`.

---

## 2. Standard ACL vs Extended ACL & Wildcard Mask

### Công thức tính Wildcard Mask siêu nhanh:
$$\text{Wildcard Mask} = \text{255.255.255.255} - \text{Subnet Mask}$$
- Bit **`0`** = Phải khớp **chính xác** | Bit **`1`** = Bỏ qua (**Don't care**).
- Ví dụ: `/24` (`255.255.255.0`) → Wildcard **`0.0.0.255`**; `/26` (`255.255.255.192`) → Wildcard **`0.0.0.63`**.
- Từ khóa tắt: `host 10.10.20.15` = `10.10.20.15 0.0.0.0`; `any` = `0.0.0.0 255.255.255.255`.

<table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:13.5px; border:1px solid #334155;">
  <thead>
    <tr style="background-color:#1e3a5f; color:#f8fafc;">
      <th style="padding:9px 12px; border:1px solid #334155;">Tiêu chí</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Standard ACL</th>
      <th style="padding:9px 12px; border:1px solid #334155;">Extended ACL</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Dải số (Numbered)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>1–99</code> và <code>1300–1999</code></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><code>100–199</code> và <code>2000–2699</code></td>
    </tr>
    <tr style="background-color:rgba(148,163,184,0.07);">
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Tiêu chí lọc</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Chỉ lọc Source IP</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Protocol (TCP/UDP/ICMP) + Src IP + Dst IP + Src/Dst Port</strong></td>
    </tr>
    <tr>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Vị trí đặt chuẩn (Best Practice)</strong></td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Đặt GẦN ĐÍCH (Destination)</strong> để không chặn oan người dùng đi tới các đích hợp lệ khác</td>
      <td style="padding:8px 12px; border:1px solid #334155;"><strong>Đặt GẦN NGUỒN (Source)</strong> để loại bỏ gói tin rác ngay từ đầu, tiết kiệm băng thông</td>
    </tr>
  </tbody>
</table>

### Ví dụ Named Extended ACL bảo vệ DB Zone Ngân hàng (Ánh xạ trực tiếp sang Bài 2 & Bài 6 Imperva):

```ios
! Chi cho phep App Zone (10.10.20.0/24) goi Oracle DB (10.10.50.10) cong 1521
! va Security Zone (10.10.99.0/24) goi SSH/Agent, chan toan bo luu luong con lai
R1(config)# ip access-list extended DB-ZONE-GUARD
R1(config-ext-nacl)# 10 permit tcp 10.10.20.0 0.0.0.255 host 10.10.50.10 eq 1521
R1(config-ext-nacl)# 20 permit tcp 10.10.99.0 0.0.0.255 10.10.50.0 0.0.0.255 eq 22
R1(config-ext-nacl)# 30 deny ip any 10.10.50.0 0.0.0.255 log
R1(config-ext-nacl)# 40 permit ip any any
R1(config-ext-nacl)# exit

! Gan vao cong huong vao tu App Zone
R1(config)# interface gi0/0
R1(config-if)# ip access-group DB-ZONE-GUARD in

! Kiem tra so lan khop (hit count)
R1# show access-lists DB-ZONE-GUARD
```

---

## 3. Bài tập Ôn thi CCNA 200-301

<details>
<summary><strong>Câu 1: Bạn viết Named Extended ACL có dòng 10 là <code>permit tcp any any</code> và dòng 20 là <code>deny tcp host 10.1.1.5 host 10.2.2.5 eq 23</code>. Gói Telnet từ 10.1.1.5 có bị chặn không?</strong></summary>

- **Đáp án đúng:** **KHÔNG bị chặn!**
- **Giải thích:** Do quy tắc **Top-Down (First Match Wins)**, gói Telnet đã khớp ngay dòng 10 (`permit tcp any any`) nên được cho qua luôn, dòng 20 bên dưới không bao giờ được xét tới! Phải chèn dòng `deny` ở số thứ tự nhỏ hơn (vd sequence `5`).

</details>

<details>
<summary><strong>Câu 2: Wildcard Mask tương ứng với Subnet <code>10.10.50.0/27</code> là gì?</strong></summary>

- **Đáp án đúng:** **`0.0.0.31`** (vì `/27` = `255.255.255.224` → `255 - 224 = 31`).

</details>

---

## 4. Checklist Tự đánh giá Chương 6
- [ ] Tính nhẩm chính xác Wildcard Mask cho mọi Subnet Mask `/16`–`/30`.
- [ ] Thuộc vị trí đặt chuẩn: **Standard ACL gần Đích**, **Extended ACL gần Nguồn**.
- [ ] Biết dùng Named Extended ACL với số thứ tự (`sequence number`) để dễ chèn/xóa rule mà không làm mất cả ACL.
