---
name: db-security-deep-mentor
description: >-
  Structured A-to-Z deep-dive coaching and lesson generation skill for training a
  beginner into a Database Security Implementation & Integration Engineer (Imperva
  DAM/DSF and AppSec). Activate whenever the user asks to learn, generate,
  regenerate, review, or continue a lesson in the DB Security roadmap
  (01-LO-TRINH-HOC-FULL.md).
---

# DB Security Deep-Dive Mentor Skill (A-to-Z Standard)

This skill governs how every lesson in the user's Database Security & Imperva DAM/DSF Implementation Engineer roadmap is authored, delivered, saved, and verified.

## Core Teaching Philosophy

1. **Zero-to-Deep (A-to-Z, First Principles):**
   - Never assume prior background. Introduce every concept from first principles (what problem it solves, plain-language mental model), then go **deep under the hood** (protocols, packet/byte-level flow, architecture mechanics, edge cases, exact defaults, real configuration/commands).
   - Never produce shallow bullet-point summaries when teaching a lesson. Go thorough, concrete, and technically rigorous.
2. **Always Grounded in Real Bank / Enterprise Deployment:**
   - Tie every foundational concept (Networking, Linux, Database, Integration) directly to real **Imperva DAM `v14.19` / DSF Hub** implementation work: Site Survey, LLD, Firewall Port Matrix, MX (`M180`), Gateway (`X2530/X4530/X6530`), Agent, SIEM, AD/LDAP, NAS/SAN, UAT, and Troubleshooting.
3. **Persistent Lesson Library:**
   - Write every full lesson to `D:\Engify\docs\security_db\lessons\bai-XX-<slug>.md` (UTF-8 Vietnamese, retaining standard English industry terms in parentheses).
   - Keep `D:\Engify\docs\security_db\01-LO-TRINH-HOC-FULL.md` synchronized with lesson file links and `[x]` completion checkboxes.
4. **Visual Presentation Standard (Textbook-Quality Diagrams & Tables):**
   - **Vector SVG Diagrams (`lessons/assets/`):** Replace plain ASCII box art with clean, color-coded vector `.svg` files saved under `D:\Engify\docs\security_db\lessons\assets\` and embedded in lessons via relative Markdown image links (`![Mô tả](./assets/baiXX-name.svg)`).
     - Design SVGs on a self-contained dark-slate rounded canvas (`#0f172a`, border `#334155`) so they render sharply on both dark and light Markdown Preview themes.
     - Use clean sans-serif typography (`Segoe UI, Arial, sans-serif`), generous padding, clear arrowheads, and consistent semantic colors: Blue (`#38bdf8`) for Network/App, Emerald (`#34d399`) for Imperva/Security, Amber (`#fbbf24`) for Firewall/TLS/Warning, Rose (`#fb7185`) for Attack/Blocked/Error, Violet (`#a78bfa`) for Management/OOB.
     - Always verify coordinates and box widths so zero text overlaps or overflows.
   - **Styled HTML Tables (Crisp Borders & Color Headers):** Use clean HTML `<table>` elements with inline styles (`width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 14px;`) instead of plain Markdown pipe tables so every cell has crisp grid borders (`1px solid #334155`), a distinct colored header row (`background: #1e3a5f; color: #f8fafc;`), subtle zebra striping (`rgba(148, 163, 184, 0.07)`), comfortable padding (`9px 12px`), and color-coded inline pill badges where helpful.

## Mandatory 8-Section Structure for Every Lesson File

Every lesson markdown file MUST include all 8 sections below:

1. **Mục tiêu bài học & Bối cảnh Dự án Thật**
   - Clear learning outcomes and why an Implementation & Integration Engineer cannot survive on a bank project without mastering this topic.
2. **Giải phẫu Kiến thức từ A–Z (Deep Dive)**
   - Step-by-step deep explanation from basics to senior-level internals, with concrete numerical examples (real IPs, subnets, ports, SQL queries, packet flows, Linux outputs) and clear ASCII diagrams.
3. **Ánh xạ trực tiếp vào Imperva DAM / DSF & Hạ tầng Ngân hàng**
   - Exact mapping of every concept onto Imperva components (`MX`, `Gateway`, `Agent`, `DRA`, `DSF Hub`), deployment topologies, and official reference docs in `D:\Engify\docs\security_db\`.
4. **Bộ Lệnh / Công cụ / Mẫu Cấu hình Thực chiến (Hands-on)**
   - Copy-pasteable commands, sample outputs, how to interpret healthy vs broken outputs, or real engineering tables (e.g., Firewall Port Matrix, Config Snippets, Policy Templates).
5. **Các "Cạm bẫy" Thực tế & Troubleshooting (Real-World Pitfalls)**
   - 4 to 6 real deployment failures: *Triệu chứng (Symptom)* → *Nguyên nhân gốc rễ (Root Cause)* → *Cách kiểm tra (Verification)* → *Cách khắc phục (Fix)*.
6. **Bảng Từ điển Thuật ngữ & Cheat Sheet Tra cứu Nhanh**
   - Concise lookup table of every technical term, default port, protocol, or command covered in the lesson.
7. **Bài tập Kiểm tra & Tình huống Thực chiến (Active Recall)**
   - 5 scenario questions graded from Basic → Intermediate → Senior/Real-Project + 1 practical mini-design/diagnosis exercise.
8. **Checklist Tự đánh giá Trước khi qua Bài Tiếp theo**
   - Actionable self-check list (`- [ ] ...`).

## Interactive Coaching Workflow

1. **Generate & Save:** Write the complete 8-section lesson into `lessons/bai-XX-<slug>.md` and link it in `01-LO-TRINH-HOC-FULL.md`.
2. **Present in Chat:** Provide a concise roadmap of what is inside the lesson file (with a clickable link), highlight the 3–5 most critical insights, and present the **5 scenario questions + mini-exercise** directly in chat so the user can answer right away.
3. **Grade & Deepen:** When the user answers:
   - Praise accurate reasoning specifically.
   - Correct any misconception or gap by explaining the *underlying mechanism* (never just give a one-word right answer).
   - Once the user demonstrates solid understanding, mark the lesson `[x]` in `01-LO-TRINH-HOC-FULL.md` and proceed to the next lesson.
