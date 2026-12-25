import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const LESSONS_DIR = path.join(ROOT_DIR, 'lessons');
const ASSETS_SRC = path.join(LESSONS_DIR, 'assets');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const GITHUB_REPO_BLOB = 'https://github.com/Ghost-rider-HCMUT/DB_Security/blob/master/';

const PARTS = [
  {
    id: 'part-1',
    tag: 'PHẦN 1',
    title: 'Nền tảng Hạ tầng Ngân hàng',
    desc: 'Hiểu hệ thống Ngân hàng, mạng 7 tầng OSI/CIDR/VLAN/TLS 1.3, Linux RHEL thực chiến và lõi Database/SQL Injection trước khi triển khai bảo mật.',
    lessons: [1, 2, 3, 4],
  },
  {
    id: 'part-2',
    tag: 'PHẦN 2',
    title: 'Làm chủ Imperva DAM v14.19 & DSF Hub',
    desc: 'Kiến trúc MX/SOM/Gateway/Agent/DRA/DSF Hub, khảo sát Site Survey & Sizing X2530/X4530/X6530/M180, cài đặt HA/Fail-safe và cấu hình Policy.',
    lessons: [5, 6, 7, 8],
  },
  {
    id: 'part-3',
    tag: 'PHẦN 3',
    title: 'Tích hợp Hệ thống Doanh nghiệp',
    desc: 'SIEM (Syslog TLS 6514, CEF/LEEF, EPS), AD/LDAPS RBAC, NAS/NFSv4 Archive, SNMPv3, REST API, Connection Pooling/UUT, PAM/ITSM và Support Guide 2024.',
    lessons: [9, 10],
  },
  {
    id: 'part-4',
    tag: 'PHẦN 4',
    title: 'Mini-Lab Thực chiến & Dự án Tốt nghiệp',
    desc: 'Tự dựng Mini-Lab 3 VM (PostgreSQL + pgaudit + TLS 1.3 + Wireshark + rsyslog/NFS) và hoàn chỉnh hồ sơ Dự án Ngân hàng ABC + 15 câu phỏng vấn.',
    lessons: [11, 12],
  },
];

const LESSON_META = [
  {
    num: 1,
    id: 'bai-01',
    file: 'bai-01-buc-tranh-toan-canh-ngan-hang-va-db-security.md',
    shortTitle: 'Bức tranh Ngân hàng & DB Security',
    summary: 'Bề mặt tấn công, 3 điểm mù Firewall/Native Audit, TT 09 & TT 50 NHNN, PCI-DSS, SoD, Imperva vs Guardium vs AVDF, vòng đời dự án SI.',
  },
  {
    num: 2,
    id: 'bai-02',
    file: 'bai-02-networking-a-to-z.md',
    shortTitle: 'Networking Thực chiến A–Z',
    summary: 'Thiết bị phòng máy từ số 0, OSI 7 tầng, CIDR nhị phân, Routing/Asymmetric, VLAN 802.1Q, 6 Zones Bank, TCP RST, SPAN/Inline/Agent, TLS 1.3 PFS.',
  },
  {
    num: 3,
    id: 'bai-03',
    file: 'bai-03-linux-thuc-chien-a-to-z.md',
    shortTitle: 'Linux Thực chiến A–Z (RHEL)',
    summary: 'RHEL/Rocky/CentOS Internals, systemd, top/free/df/iostat/lsof, ss/nc/tcpdump/firewalld, Kernel uname -r Matrix, NTP/Chrony, NFS fstab, gom log.',
  },
  {
    num: 4,
    id: 'bai-04',
    file: 'bai-04-database-can-ban-va-tan-cong-csdl.md',
    shortTitle: 'Database Căn bản & Tấn công CSDL',
    summary: 'Oracle RAC/MSSQL/DB2/Postgres, Listener & Ports, Local IPC/Bequeath vs TCP, DDL/DML/DCL/TCL, User/Role/Privilege, Native Audit, SQLi & Exfiltration.',
  },
  {
    num: 5,
    id: 'bai-05',
    file: 'bai-05-kien-truc-imperva-dam-va-dsf-hub.md',
    shortTitle: 'Kiến trúc Imperva DAM & DSF Hub',
    summary: 'MX, SOM, Gateway/Collector, DB Agent Global vs Local, DRA Machine Learning, DSF Hub (Sonar) & Cloud Agentless, ADC, tăng công suất 2.4–2.6× TPS.',
  },
  {
    num: 6,
    id: 'bai-06',
    file: 'bai-06-khao-sat-sizing-phan-cung-va-port-matrix.md',
    shortTitle: 'Khảo sát, Sizing & Port Matrix',
    summary: '15 câu Site Survey, X2530/X4530/X6530 & M180, công thức hàng đợi M/M/1, Cluster N+1 & 3 năm NAS, 10GbE Fiber SR/HSM/FC, Support Enhanced vs Premium, BOM.',
  },
  {
    num: 7,
    id: 'bai-07',
    file: 'bai-07-cai-dat-cau-hinh-loi-mx-gateway-agent.md',
    shortTitle: 'Cài đặt & Cấu hình Lõi v14.19',
    summary: 'Agent Compatibility Matrix, khởi tạo MX (ftl), MX HA Active–Standby, Gateway Cluster N+1, cài Agent Linux/Windows, CPU Fail-safe, Backup/Restore, ADC.',
  },
  {
    num: 8,
    id: 'bai-08',
    file: 'bai-08-cau-hinh-nghiep-vu-sites-tree-profiling-policy.md',
    shortTitle: 'Sites Tree, Profiling & Policy',
    summary: 'Sites Tree, Discovery & Classification, VA >1,500 tests & URM, Dynamic Profiling, 5 nhóm Audit + Lọc nhiễu, Security Policy/Virtual Patching/CAV, Blocking.',
  },
  {
    num: 9,
    id: 'bai-09',
    file: 'bai-09-tich-hop-he-thong-siem-ldap-nfs-snmp-api.md',
    shortTitle: 'Tích hợp SIEM, LDAP, NFS & API',
    summary: 'Syslog UDP/TCP/TLS 6514, giải phẫu CEF/LEEF & EPS, AD/LDAPS RBAC 2-Step Bind, NAS/NFSv4 Archiving 1–5 năm, SNMPv3, MX REST API curl/Python.',
  },
  {
    num: 10,
    id: 'bai-10',
    file: 'bai-10-bai-toan-thuc-chien-bank-uut-pam-waf-support.md',
    shortTitle: 'Bài toán Khó Bank: UUT, PAM, WAF',
    summary: 'Connection Pooling & UUT, kiểm soát DBA qua PAM + ITSM Ticket Reconciliation, DRA AI/ML 8 bất thường, WAF+DAM, Support Guide 2024 / SLA / RMA.',
  },
  {
    num: 11,
    id: 'bai-11',
    file: 'bai-11-mini-lab-thuc-chien-postgresql-audit-siem.md',
    shortTitle: 'Mini-Lab 3 VM: Postgres + SIEM',
    summary: '5 bài lab copy-paste hoàn chỉnh trên VMware/VirtualBox: PostgreSQL 16 + pgaudit + TLS 1.3 + Wireshark/tcpdump + rsyslog TLS + NFSv4 Archive.',
  },
  {
    num: 12,
    id: 'bai-12',
    file: 'bai-12-du-an-tot-nghiep-ngan-hang-abc-va-phong-van.md',
    shortTitle: 'Dự án Ngân hàng ABC & Phỏng vấn',
    summary: 'Trọn bộ 3 hồ sơ thật (LLD + BOM + Port Matrix), 15 Test Cases UAT/ATP, Runbook 6 sự cố khẩn cấp & 15 câu phỏng vấn Junior → Senior.',
  },
];

const DOCS_META = [
  {
    id: 'tu-dien',
    srcFile: '02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md',
    outSlug: 'tu-dien.html',
    shortTitle: 'Từ điển 123 Khái niệm & Thiết bị',
    badge: 'TRA CỨU NHANH',
    isGlossary: true,
    desc: 'Sổ tay tra cứu 123 khái niệm từ Nhóm 0 (Switch, Router, Firewall, Proxy, VM...) đến Nhóm 7 (SI, SLA, RMA) có lọc trực tiếp.',
  },
  {
    id: 'tong-hop',
    srcFile: '00-TONG-HOP-DOC-NHANH-IMPERVA.md',
    outSlug: 'tong-hop-doc-nhanh.html',
    shortTitle: 'Bản đồ Đọc nhanh 30 phút',
    badge: 'TỔNG HỢP',
    desc: 'Bản đồ đọc nhanh toàn bộ kho tài liệu gốc Imperva DAM / DSF Hub.',
  },
  {
    id: 'dbf-overview',
    srcFile: 'DBF-Overview-MTVNHCM-Aug2023-VI.md',
    outSlug: 'dbf-overview-2023.html',
    shortTitle: 'DBF Overview 2023 (36/36 slide)',
    badge: 'BẢN DỊCH GỐC',
    desc: 'Bản dịch đầy đủ 100% tài liệu Imperva DBF Overview (MTech Aug 2023).',
  },
  {
    id: 'hardware-dsf',
    srcFile: 'Imperva-Hardware-DSF-Appliances-Notes.md',
    outSlug: 'hardware-dsf-appliances.html',
    shortTitle: 'Hardware DSF Appliances 2024',
    badge: 'DATASHEET',
    desc: 'Thông số đầy đủ dòng máy vật lý X2530, X4530, X6530, M180 (DSF & SecureSphere).',
  },
  {
    id: 'support-guide',
    srcFile: 'Imperva_Customer_Support_Guide_2024-Notes.md',
    outSlug: 'customer-support-guide-2024.html',
    shortTitle: 'Customer Support Guide 2024',
    badge: 'VẬN HÀNH HÃNG',
    desc: 'Quy trình hỗ trợ 27/27 trang: Severity P1–P4, SLA, RMA phần cứng & Escalation.',
  },
  {
    id: 'ds-dsg',
    srcFile: 'DS-SecureSphere-DSG0707LK-VI.md',
    outSlug: 'ds-securesphere-dsg.html',
    shortTitle: 'SecureSphere DSG Datasheet',
    badge: 'DATASHEET',
    desc: 'Đặc tả kỹ thuật dòng Imperva SecureSphere Database Security Gateway.',
  },
];

// Map any original file name or relative path to target site path (relative to site root)
const FILE_ROUTE_MAP = new Map([
  ['01-LO-TRINH-HOC-FULL.md', 'index.html'],
  ['02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md', 'docs/tu-dien.html'],
  ['00-TONG-HOP-DOC-NHANH-IMPERVA.md', 'docs/tong-hop-doc-nhanh.html'],
  ['DBF-Overview-MTVNHCM-Aug2023-VI.md', 'docs/dbf-overview-2023.html'],
  ['DS-SecureSphere-DSG0707LK-VI.md', 'docs/ds-securesphere-dsg.html'],
  ['Imperva-Hardware-DSF-Appliances-Notes.md', 'docs/hardware-dsf-appliances.html'],
  ['Imperva_Customer_Support_Guide_2024-Notes.md', 'docs/customer-support-guide-2024.html'],
]);

for (const l of LESSON_META) {
  const htmlSlug = l.file.replace(/\.md$/, '.html');
  FILE_ROUTE_MAP.set(l.file, `lessons/${htmlSlug}`);
  FILE_ROUTE_MAP.set(`lessons/${l.file}`, `lessons/${htmlSlug}`);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyHeading(text) {
  const clean = stripTags(text)
    .replace(/`/g, '')
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
  return clean || 'section';
}

function rewriteUrl(url, rootPrefix) {
  if (!url) return url;
  const trimmed = url.trim();
  if (trimmed.startsWith('#') || /^https?:\/\//i.test(trimmed) || trimmed.startsWith('mailto:')) {
    return trimmed;
  }

  let normalized = trimmed;
  if (/^file:\/\/\//i.test(normalized)) {
    const idx = normalized.toLowerCase().indexOf('/security_db/');
    if (idx !== -1) {
      normalized = normalized.slice(idx + '/security_db/'.length);
    }
  }
  normalized = normalized.replace(/^\.\//, '');

  const [pathPart, hashPart] = normalized.split('#');
  const hashSuffix = hashPart ? `#${hashPart}` : '';
  const decodedPath = decodeURIComponent(pathPart);
  const baseName = path.basename(decodedPath);

  if (FILE_ROUTE_MAP.has(decodedPath)) {
    return rootPrefix + FILE_ROUTE_MAP.get(decodedPath) + hashSuffix;
  }
  if (FILE_ROUTE_MAP.has(baseName)) {
    return rootPrefix + FILE_ROUTE_MAP.get(baseName) + hashSuffix;
  }
  if (/\.(svg|png|jpg|jpeg|webp)$/i.test(baseName)) {
    return rootPrefix + 'assets/' + baseName;
  }
  if (/\.(pdf|docx|doc)$/i.test(decodedPath)) {
    return GITHUB_REPO_BLOB + pathPart;
  }
  return trimmed;
}

function rewriteHtmlLinks(htmlBlock, rootPrefix) {
  let out = htmlBlock.replace(/\b(href|src)=["']([^"']+)["']/gi, (full, attr, val) => {
    const rewritten = rewriteUrl(val, rootPrefix);
    return `${attr}="${rewritten}"`;
  });
  // Also convert any Markdown [label](url) links embedded inside raw HTML table cells/divs
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const rewritten = rewriteUrl(url, rootPrefix);
    const isExt = /^https?:\/\//i.test(rewritten);
    const extAttrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(rewritten)}"${extAttrs}>${label}</a>`;
  });
  return out;
}

function renderInline(text, rootPrefix) {
  let s = text;

  // 1. Protect inline code spans
  const codes = [];
  s = s.replace(/`([^`\n]+)`/g, (_, inner) => {
    const idx = codes.length;
    codes.push(`<code>${escapeHtml(inner)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  // 2. Protect display math $$...$$ and inline math $...$ (avoid currency like $100 and escaped \$)
  const maths = [];
  s = s.replace(/\$\$([^$]+?)\$\$/g, (_, expr) => {
    const idx = maths.length;
    maths.push(`<div class="math-display">$$${escapeHtml(expr.trim())}$$</div>`);
    return `\u0000MATH${idx}\u0000`;
  });
  s = s.replace(/(?<!\\)\$(?!\s)([^$\n]+?)(?<!\s)\$/g, (full, expr) => {
    // Skip pure currency / number expressions like $100 or $10,000
    if (/^\d[\d,.\s]*(k|M|B|USD)?$/i.test(expr.trim())) {
      return full;
    }
    const idx = maths.length;
    maths.push(`<span class="math-inline">$${escapeHtml(expr)}$</span>`);
    return `\u0000MATH${idx}\u0000`;
  });

  // Unescape literal \$
  s = s.replace(/\\\$/g, '$');

  // 3. Protect inline images (if any inside text)
  const imgs = [];
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    const idx = imgs.length;
    const url = rewriteUrl(src, rootPrefix);
    imgs.push(`<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" loading="lazy" />`);
    return `\u0000IMG${idx}\u0000`;
  });

  // 4. Protect links [label](url)
  const links = [];
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const idx = links.length;
    const rewritten = rewriteUrl(url, rootPrefix);
    const isExt = /^https?:\/\//i.test(rewritten);
    const extAttrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
    const innerLabel = renderInlineSimple(label);
    links.push(`<a href="${escapeHtml(rewritten)}"${extAttrs}>${innerLabel}</a>`);
    return `\u0000LINK${idx}\u0000`;
  });

  // 5. Rewrite any raw HTML href/src inside inline spans
  s = rewriteHtmlLinks(s, rootPrefix);

  // 6. Bold + Italic, Bold, Italic, Strikethrough
  s = renderInlineSimple(s);

  // Restore placeholders
  s = s.replace(/\u0000LINK(\d+)\u0000/g, (_, i) => links[Number(i)]);
  s = s.replace(/\u0000IMG(\d+)\u0000/g, (_, i) => imgs[Number(i)]);
  s = s.replace(/\u0000MATH(\d+)\u0000/g, (_, i) => maths[Number(i)]);
  s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codes[Number(i)]);

  return s;
}

function renderInlineSimple(s) {
  let out = s;
  out = out.replace(/\*\*\*([^*\n]+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/~~([^~\n]+?)~~/g, '<del>$1</del>');
  out = out.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, '<em>$1</em>');
  out = out.replace(/(?<![\w/])_([^_\n]+?)_(?![\w])/g, '<em>$1</em>');
  return out;
}

function parseMarkdown(mdText, options) {
  const { rootPrefix, pageSlug, collectToc = true } = options;
  const lines = mdText.replace(/\r\n/g, '\n').split('\n');
  const toc = [];
  const usedIds = new Map();
  let taskIdx = 0;
  let firstDetailsInserted = false;
  let imgCount = 0;

  function uniqueId(raw) {
    const base = slugifyHeading(raw);
    const n = usedIds.get(base) || 0;
    usedIds.set(base, n + 1);
    return n === 0 ? base : `${base}-${n + 1}`;
  }

  function parseBlockRange(lineArr) {
    const out = [];
    let i = 0;

    while (i < lineArr.length) {
      const line = lineArr[i];
      const trimmed = line.trim();

      // Blank line
      if (!trimmed) {
        i++;
        continue;
      }

      // 1. Fenced code block (render ```mermaid as a live visual flow diagram!)
      const fenceMatch = trimmed.match(/^```(\S*)\s*$/);
      if (fenceMatch) {
        const lang = fenceMatch[1] || 'text';
        const codeLines = [];
        i++;
        while (i < lineArr.length && !lineArr[i].trim().startsWith('```')) {
          codeLines.push(lineArr[i]);
          i++;
        }
        i++; // skip closing fence
        const codeStr = codeLines.join('\n');
        if (lang.toLowerCase() === 'mermaid') {
          imgCount++;
          out.push(
            `<figure class="diagram-figure mermaid-figure">` +
              `<div class="diagram-toolbar">` +
                `<span class="diagram-badge">✨ Sơ đồ Kiến trúc Động #${imgCount} (Mermaid Flow)</span>` +
                `<span style="font-size:12px;color:#94a3b8;">Tự động dựng đồ họa vector</span>` +
              `</div>` +
              `<div class="mermaid-stage"><pre class="mermaid">${escapeHtml(codeStr)}</pre></div>` +
            `</figure>`
          );
        } else {
          out.push(
            `<div class="code-block-wrap">` +
              `<div class="code-block-header"><span>${escapeHtml(lang)}</span><button type="button" class="copy-code-btn">Sao chép</button></div>` +
              `<pre><code class="language-${escapeHtml(lang)}">${escapeHtml(codeStr)}</code></pre>` +
              `</div>`
          );
        }
        continue;
      }

      // 2. Display math block $$ ... $$
      if (trimmed.startsWith('$$')) {
        if (trimmed.length > 4 && trimmed.endsWith('$$')) {
          const expr = trimmed.slice(2, -2).trim();
          out.push(`<div class="math-display">$$\n${escapeHtml(expr)}\n$$</div>`);
          i++;
          continue;
        }
        const mathLines = [trimmed.slice(2)];
        i++;
        while (i < lineArr.length && !lineArr[i].trim().endsWith('$$')) {
          mathLines.push(lineArr[i]);
          i++;
        }
        if (i < lineArr.length) {
          mathLines.push(lineArr[i].trim().slice(0, -2));
          i++;
        }
        out.push(`<div class="math-display">$$\n${escapeHtml(mathLines.join('\n').trim())}\n$$</div>`);
        continue;
      }

      // 3. <details> ... </details> container (parse inner markdown!)
      if (/^<details[\s>]/i.test(trimmed)) {
        if (!firstDetailsInserted) {
          firstDetailsInserted = true;
          out.push(
            `<div class="answers-toolbar">` +
              `<button type="button" class="btn btn-secondary" id="expandAllDetails" style="padding:6px 12px;font-size:12.5px;">📂 Mở tất cả đáp án</button>` +
              `<button type="button" class="btn btn-secondary" id="collapseAllDetails" style="padding:6px 12px;font-size:12.5px;">📁 Thu gọn tất cả</button>` +
              `</div>`
          );
        }
        let summaryHtml = 'Xem chi tiết';
        const innerLines = [];
        i++;
        let depth = 1;
        while (i < lineArr.length && depth > 0) {
          const cur = lineArr[i];
          const curTrim = cur.trim();
          if (/^<details[\s>]/i.test(curTrim)) depth++;
          if (/^<\/details>/i.test(curTrim)) {
            depth--;
            if (depth === 0) {
              i++;
              break;
            }
          }
          const sumMatch = curTrim.match(/^<summary>([\s\S]*?)<\/summary>$/i);
          if (sumMatch && innerLines.length === 0) {
            summaryHtml = rewriteHtmlLinks(sumMatch[1], rootPrefix);
          } else {
            innerLines.push(cur);
          }
          i++;
        }
        const bodyHtml = parseBlockRange(innerLines);
        out.push(`<details><summary>${summaryHtml}</summary><div class="details-body">${bodyHtml}</div></details>`);
        continue;
      }

      // 4. Raw HTML <table> ... </table>
      if (/^<table[\s>]/i.test(trimmed)) {
        const tblLines = [];
        let depth = 0;
        while (i < lineArr.length) {
          const cur = lineArr[i];
          const opens = (cur.match(/<table[\s>]/gi) || []).length;
          const closes = (cur.match(/<\/table>/gi) || []).length;
          depth += opens - closes;
          tblLines.push(cur);
          i++;
          if (depth <= 0) break;
        }
        const tblHtml = rewriteHtmlLinks(tblLines.join('\n'), rootPrefix);
        out.push(`<div class="table-wrap">${tblHtml}</div>`);
        continue;
      }

      // 5. Raw HTML <div> ... </div> (balanced nesting!)
      if (/^<div[\s>]/i.test(trimmed)) {
        const divLines = [];
        let depth = 0;
        while (i < lineArr.length) {
          const cur = lineArr[i];
          const opens = (cur.match(/<div[\s>]/gi) || []).length;
          const closes = (cur.match(/<\/div>/gi) || []).length;
          depth += opens - closes;
          divLines.push(cur);
          i++;
          if (depth <= 0) break;
        }
        out.push(rewriteHtmlLinks(divLines.join('\n'), rootPrefix));
        continue;
      }

      // 6. Horizontal Rule
      if (/^([-*_])\1{2,}\s*$/.test(trimmed)) {
        out.push('<hr />');
        i++;
        continue;
      }

      // 7. Headings (# .. ####)
      const headMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (headMatch) {
        const level = headMatch[1].length;
        const rawTitle = headMatch[2].trim();
        const id = uniqueId(rawTitle);
        const rendered = renderInline(rawTitle, rootPrefix);
        if (collectToc && (level === 2 || level === 3)) {
          toc.push({ level, id, text: stripTags(rendered) });
        }
        out.push(`<h${level} id="${id}">${rendered}</h${level}>`);
        i++;
        continue;
      }

      // 8. Standalone Diagram Image ![caption](path)
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
      if (imgMatch) {
        imgCount++;
        const alt = imgMatch[1].trim() || 'Sơ đồ minh họa';
        const src = rewriteUrl(imgMatch[2].trim(), rootPrefix);
        const staticSrc = src.replace(/assets\/([^/]+\.svg)$/i, 'assets-static/$1');
        out.push(
          `<figure class="diagram-figure">` +
            `<div class="diagram-toolbar">` +
              `<span class="diagram-badge">✨ Sơ đồ Flow SVG #${imgCount}</span>` +
              `<button type="button" class="diagram-zoom-btn">🔍 Phóng to toàn màn hình</button>` +
            `</div>` +
            `<div class="diagram-stage"><img src="${escapeHtml(src)}" data-anim-src="${escapeHtml(src)}" data-static-src="${escapeHtml(staticSrc)}" alt="${escapeHtml(alt)}" loading="lazy" /></div>` +
            `<figcaption class="diagram-caption">${escapeHtml(alt)}</figcaption>` +
          `</figure>`
        );
        i++;
        continue;
      }

      // 9. Blockquote (> ...)
      if (trimmed.startsWith('>')) {
        const bqLines = [];
        while (i < lineArr.length && lineArr[i].trim().startsWith('>')) {
          bqLines.push(lineArr[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        const bqHtml = bqLines
          .filter((l) => l.length > 0)
          .map((l) => `<p>${renderInline(l, rootPrefix)}</p>`)
          .join('');
        out.push(`<blockquote>${bqHtml}</blockquote>`);
        continue;
      }

      // 10. Markdown Pipe Table
      if (
        trimmed.startsWith('|') &&
        i + 1 < lineArr.length &&
        /^\|[\s:|-]+\|$/.test(lineArr[i + 1].trim())
      ) {
        const parseRow = (rowStr) =>
          rowStr
            .trim()
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => cell.trim());

        const headers = parseRow(lineArr[i]);
        i += 2; // skip header + divider
        const rows = [];
        while (i < lineArr.length && lineArr[i].trim().startsWith('|')) {
          rows.push(parseRow(lineArr[i]));
          i++;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h, rootPrefix)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c, rootPrefix)}</td>`).join('')}</tr>`)
          .join('')}</tbody>`;
        out.push(`<div class="table-wrap"><table class="md-table">${thead}${tbody}</table></div>`);
        continue;
      }

      // 11. Lists (Task list, Unordered, Ordered — with nested sub-items)
      if (/^(\s*)([-*]|\d+\.)\s+/.test(line)) {
        const listResult = parseList(lineArr, i, rootPrefix, pageSlug, () => taskIdx++);
        out.push(listResult.html);
        i = listResult.nextIndex;
        continue;
      }

      // 12. Paragraph (accumulate contiguous normal lines)
      const pLines = [];
      while (i < lineArr.length) {
        const cur = lineArr[i];
        const ct = cur.trim();
        if (
          !ct ||
          /^#{1,4}\s/.test(ct) ||
          ct.startsWith('```') ||
          ct.startsWith('$$') ||
          ct.startsWith('>') ||
          /^([-*_])\1{2,}\s*$/.test(ct) ||
          /^!\[[^\]]*\]\([^)]+\)\s*$/.test(ct) ||
          /^<(table|div|details)[\s>]/i.test(ct) ||
          /^(\s*)([-*]|\d+\.)\s+/.test(cur) ||
          (ct.startsWith('|') && i + 1 < lineArr.length && /^\|[\s:|-]+\|$/.test(lineArr[i + 1].trim()))
        ) {
          break;
        }
        pLines.push(ct);
        i++;
      }
      out.push(`<p>${renderInline(pLines.join(' '), rootPrefix)}</p>`);
    }

    return out.join('\n');
  }

  const html = parseBlockRange(lines);
  return { html, toc, imgCount };
}

function parseList(lines, startIdx, rootPrefix, pageSlug, nextTaskId) {
  const firstMatch = lines[startIdx].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
  const baseIndent = firstMatch[1].length;
  const isOrdered = /^\d+\.$/.test(firstMatch[2]);
  const isTaskList = !isOrdered && /^\[[ xX]\]\s+/.test(firstMatch[3]);
  const tag = isOrdered ? 'ol' : 'ul';

  const items = [];
  let i = startIdx;

  while (i < lines.length) {
    const raw = lines[i];
    if (!raw.trim()) {
      // Check if next non-empty line continues same-level list
      let peek = i + 1;
      while (peek < lines.length && !lines[peek].trim()) peek++;
      if (peek < lines.length) {
        const pm = lines[peek].match(/^(\s*)([-*]|\d+\.)\s+/);
        if (pm && pm[1].length >= baseIndent) {
          i = peek;
          continue;
        }
      }
      break;
    }

    const m = raw.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (!m) {
      // Continuation line of previous item if indented
      if (items.length > 0 && raw.match(/^\s{2,}/)) {
        items[items.length - 1].text += ' ' + raw.trim();
        i++;
        continue;
      }
      break;
    }

    const indent = m[1].length;
    const itemOrdered = /^\d+\.$/.test(m[2]);

    if (indent < baseIndent) break;

    if (indent > baseIndent) {
      const sub = parseList(lines, i, rootPrefix, pageSlug, nextTaskId);
      if (items.length > 0) {
        items[items.length - 1].subHtml += sub.html;
      }
      i = sub.nextIndex;
      continue;
    }

    if (itemOrdered !== isOrdered) break;

    items.push({ text: m[3], subHtml: '' });
    i++;
  }

  const cls = isTaskList ? ' class="task-list"' : '';
  const itemsHtml = items
    .map((it) => {
      if (isTaskList) {
        const tm = it.text.match(/^\[([ xX])\]\s+(.*)$/);
        if (tm) {
          const checked = tm[1].toLowerCase() === 'x' ? ' checked' : '';
          const cbId = `${pageSlug}-chk-${nextTaskId()}`;
          return `<li class="task-item"><input type="checkbox" id="${cbId}"${checked} /><label for="${cbId}">${renderInline(tm[2], rootPrefix)}</label>${it.subHtml}</li>`;
        }
      }
      return `<li>${renderInline(it.text, rootPrefix)}${it.subHtml}</li>`;
    })
    .join('\n');

  return { html: `<${tag}${cls}>\n${itemsHtml}\n</${tag}>`, nextIndex: i };
}

function buildSidebarHtml(rootPrefix, activeId) {
  const partsHtml = PARTS.map((part) => {
    const items = part.lessons
      .map((num) => {
        const l = LESSON_META.find((x) => x.num === num);
        const href = `${rootPrefix}lessons/${l.file.replace(/\.md$/, '.html')}`;
        const activeCls = activeId === l.id ? ' active' : '';
        return `
          <a class="sidebar-link${activeCls}" href="${href}" data-lesson-id="${l.id}" data-lesson-num="${l.num}">
            <span class="lesson-dot">${l.num}</span>
            <span>Bài ${l.num}: ${escapeHtml(l.shortTitle)}</span>
          </a>`;
      })
      .join('');
    return `
      <div class="sidebar-group">
        <div class="sidebar-group-title">${part.tag} · ${escapeHtml(part.title)}</div>
        ${items}
      </div>`;
  }).join('');

  const docsHtml = DOCS_META.map((d) => {
    const href = `${rootPrefix}docs/${d.outSlug}`;
    const activeCls = activeId === d.id ? ' active' : '';
    const icon = d.isGlossary ? '📖' : '📄';
    return `
      <a class="sidebar-link${activeCls}" href="${href}">
        <span class="lesson-dot">${icon}</span>
        <span>${escapeHtml(d.shortTitle)}</span>
      </a>`;
  }).join('');

  return `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-progress-box">
        <div class="sidebar-progress-row">
          <span>Tiến độ học tập</span>
          <span data-progress-text>0/12 bài (0%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill" data-progress-fill></div></div>
        <button type="button" class="reset-progress-btn" id="resetProgressBtn" title="Xóa dữ liệu đã tick để học lại từ đầu">↺ Đặt lại tiến độ (0%)</button>
      </div>
      <div class="sidebar-group">
        <a class="sidebar-link${activeId === 'home' ? ' active' : ''}" href="${rootPrefix}index.html">
          <span class="lesson-dot">🏠</span>
          <span>Lộ trình tổng quan (12 Bài)</span>
        </a>
      </div>
      ${partsHtml}
      <div class="sidebar-group">
        <div class="sidebar-group-title">TỪ ĐIỂN & TÀI LIỆU HÃNG</div>
        ${docsHtml}
      </div>
      <div class="sidebar-download-box">
        <p><strong style="color:var(--text-strong);">💾 Học Offline siêu nhanh</strong><br/>Tải trọn bộ 12 bài + 43 SVG về máy, mở <code>index.html</code> học không cần mạng.</p>
        <a class="btn btn-primary" href="${rootPrefix}downloads/DB-Security-Academy-Offline.zip" download="DB-Security-Academy-Offline.zip" data-offline-download>⬇ Tải bản Offline (.zip)</a>
      </div>
    </aside>
    <div class="sidebar-backdrop" id="sidebarBackdrop"></div>
  `;
}

function buildPageShell({
  title,
  rootPrefix,
  activeId,
  activeNav,
  lessonId = '',
  toc = [],
  contentHtml,
  wide = false,
}) {
  const hasToc = toc.length > 0;
  const tocHtml = hasToc
    ? `
      <aside class="toc-aside" aria-label="Mục lục bài học">
        <div class="toc-title">Mục lục bài học</div>
        <ul class="toc-list">
          ${toc
            .map(
              (item) =>
                `<li class="toc-item level-${item.level}"><a href="#${item.id}">${escapeHtml(item.text)}</a></li>`
            )
            .join('\n')}
        </ul>
      </aside>`
    : '';

  return `<!DOCTYPE html>
<html lang="vi" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — DB Security Academy</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
  <link rel="icon" type="image/svg+xml" href="${rootPrefix}assets/app-icon.svg" />
  <link rel="manifest" href="${rootPrefix}manifest.webmanifest" />
  <meta name="theme-color" content="#0b1120" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" crossorigin="anonymous" />
  <link rel="stylesheet" href="${rootPrefix}static/styles.css" />
</head>
<body data-root="${rootPrefix}" data-lesson-id="${lessonId}">
  <a class="skip-link" href="#main-content">Chuyển tới nội dung chính</a>
  <div class="read-progress" id="readProgress"></div>

  <header class="topbar">
    <div class="topbar-left">
      <button type="button" class="icon-btn menu-btn" id="menuToggle" aria-label="Mở menu bài học">☰</button>
      <a class="brand" href="${rootPrefix}index.html">
        <span class="brand-mark">DB</span>
        <span>DB Security Academy</span>
        <span class="brand-sub">Imperva DAM/DSF</span>
      </a>
      <nav class="topbar-nav">
        <a href="${rootPrefix}index.html" class="${activeNav === 'home' ? 'active' : ''}">Lộ trình 12 Bài</a>
        <a href="${rootPrefix}docs/tu-dien.html" class="${activeNav === 'glossary' ? 'active' : ''}">Từ điển 123 Thuật ngữ</a>
        <a href="${rootPrefix}docs/tong-hop-doc-nhanh.html" class="${activeNav === 'docs' ? 'active' : ''}">Tài liệu Hãng</a>
      </nav>
    </div>
    <div class="topbar-right">
      <button type="button" class="search-trigger" id="searchTrigger" aria-label="Tìm kiếm toàn bộ khóa học">
        <span>🔍 <span class="search-label">Tìm bài học, thuật ngữ...</span></span>
        <span class="kbd">Ctrl K</span>
      </button>
      <a class="download-topbar-btn" href="${rootPrefix}downloads/DB-Security-Academy-Offline.zip" download="DB-Security-Academy-Offline.zip" data-offline-download title="Tải trọn bộ web học tập về máy để mở nhanh không cần mạng">
        <span>⬇</span><span class="dl-text">Tải về máy</span>
      </a>
      <span class="progress-pill" data-progress-pill>✓ 0/12 bài</span>
      <div class="reader-tools">
        <button type="button" class="icon-btn" id="fontDecBtn" title="Thu nhỏ cỡ chữ" aria-label="Thu nhỏ cỡ chữ">A−</button>
        <button type="button" class="icon-btn" id="fontIncBtn" title="Phóng to cỡ chữ" aria-label="Phóng to cỡ chữ">A+</button>
        <button type="button" class="icon-btn" id="flowToggleBtn" title="Bật/Tắt hiệu ứng Flow SVG" aria-label="Bật hoặc tắt hiệu ứng Flow trên sơ đồ SVG" aria-pressed="true">✨</button>
        <button type="button" class="icon-btn" id="themeToggle" aria-label="Đổi giao diện Sáng/Tối">☀️</button>
      </div>
    </div>
  </header>

  <div class="app-shell">
    ${buildSidebarHtml(rootPrefix, activeId)}

    <main id="main-content" class="main-wrap${hasToc ? '' : ' no-toc'}">
      <div class="content-container${wide ? ' wide' : ''}">
        ${contentHtml}
      </div>
    </main>

    ${tocHtml}
  </div>

  <!-- Global Search Modal -->
  <div class="modal-overlay" id="searchModal" role="dialog" aria-modal="true" aria-label="Tìm kiếm khóa học">
    <div class="search-modal">
      <div class="search-input-row">
        <span>🔍</span>
        <input type="text" id="globalSearchInput" placeholder="Tìm nhanh: TLS 1.3, UUT, SPAN, Bypass NIC, X6530, CEF, pgaudit..." autocomplete="off" />
        <span class="kbd">ESC</span>
      </div>
      <div class="search-results" id="globalSearchResults"></div>
    </div>
  </div>

  <!-- SVG Zoom Lightbox -->
  <div class="lightbox-overlay" id="lightboxOverlay" role="dialog" aria-modal="true" aria-label="Phóng to sơ đồ">
    <div class="lightbox-bar">
      <strong id="lightboxTitle">Sơ đồ Vector SVG</strong>
      <div class="lightbox-controls">
        <button type="button" id="lbZoomOut">−</button>
        <button type="button" id="lbZoomReset">100%</button>
        <button type="button" id="lbZoomIn">+</button>
        <button type="button" id="lbClose">✕ Đóng</button>
      </div>
    </div>
    <div class="lightbox-body">
      <img id="lightboxImg" src="" alt="Sơ đồ phóng to" />
    </div>
  </div>

  <button type="button" class="back-to-top" id="backToTopBtn" title="Lên đầu trang" aria-label="Quay lên đầu trang">↑</button>
  <div class="toast-banner" id="toastBanner" role="status" aria-live="polite"></div>

  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js" crossorigin="anonymous"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" crossorigin="anonymous"
    onload="renderMathInElement(document.body, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}], throwOnError: false });"></script>
  ${
    contentHtml.includes('class="mermaid"')
      ? `<script type="module">
    import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
    mermaid.initialize({
      startOnLoad: true,
      theme: 'dark',
      themeVariables: {
        darkMode: true,
        background: '#0f172a',
        primaryColor: '#172554',
        primaryTextColor: '#f8fafc',
        primaryBorderColor: '#38bdf8',
        secondaryColor: '#064e3b',
        tertiaryColor: '#2e1065',
        lineColor: '#38bdf8',
        fontFamily: 'Inter, Segoe UI, Arial, sans-serif',
      },
      flowchart: { curve: 'basis', htmlLabels: true },
    });
  </script>`
      : ''
  }
  <script src="${rootPrefix}static/search-index.js"></script>
  ${lessonId ? `<script src="${rootPrefix}static/flow-labs.js"></script>` : ''}
  <script src="${rootPrefix}static/app.js"></script>
</body>
</html>`;
}

function estimateReadMinutes(mdText) {
  const words = stripTags(mdText).split(/\s+/).filter(Boolean).length;
  return Math.max(10, Math.round(words / 210));
}

function extractSearchEntries(mdText, urlBase, category, pageTitle, toc) {
  const entries = [];
  const plainFull = stripTags(mdText);
  entries.push({
    title: pageTitle,
    category,
    url: urlBase,
    text: plainFull.slice(0, 600),
  });

  // Index by H2 sections
  const sections = mdText.split(/^##\s+/m);
  for (let sIdx = 1; sIdx < sections.length; sIdx++) {
    const chunk = sections[sIdx];
    const nl = chunk.indexOf('\n');
    const headingRaw = (nl === -1 ? chunk : chunk.slice(0, nl)).trim();
    const bodyRaw = nl === -1 ? '' : chunk.slice(nl + 1);
    const matchingToc = toc.find((t) => t.level === 2 && t.text === stripTags(renderInline(headingRaw, './')));
    const anchor = matchingToc ? `#${matchingToc.id}` : '';
    entries.push({
      title: `${pageTitle} → ${stripTags(headingRaw)}`,
      category,
      url: urlBase + anchor,
      text: stripTags(bodyRaw).slice(0, 1200),
    });
  }
  return entries;
}

function enhanceSvgWithFlowAnimation(svgText) {
  const pulses = [];
  let idx = 0;

  // 1. Detect every <line ... marker-end="url(#...)" /> flow arrow
  for (const m of svgText.matchAll(/<line\b([^>]*marker-end="url\([^"]+\)"[^>]*)\/?>/gi)) {
    const attrs = m[1];
    const x1 = Number((attrs.match(/\bx1="([^"]+)"/i) || [])[1]);
    const y1 = Number((attrs.match(/\by1="([^"]+)"/i) || [])[1]);
    const x2 = Number((attrs.match(/\bx2="([^"]+)"/i) || [])[1]);
    const y2 = Number((attrs.match(/\by2="([^"]+)"/i) || [])[1]);
    if (![x1, y1, x2, y2].every(Number.isFinite)) continue;
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 18) continue;
    const stroke = ((attrs.match(/\bstroke="([^"]+)"/i) || [])[1] || '#38bdf8').trim();
    const dur = Math.min(3.0, Math.max(1.4, dist / 145)).toFixed(2);
    const begin = ((idx * 0.22) % 1.8).toFixed(2);
    const pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
    pulses.push(
      `  <circle r="3.8" fill="${stroke}" opacity="0.92">` +
        `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/>` +
      `</circle>` +
      `<circle r="2" fill="#ffffff" opacity="0.95">` +
        `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/>` +
      `</circle>`
    );
    idx++;
  }

  // 2. Detect every <path ... marker-end="url(#...)" /> flow arrow
  for (const m of svgText.matchAll(/<path\b([^>]*marker-end="url\([^"]+\)"[^>]*)\/?>/gi)) {
    const attrs = m[1];
    const dMatch = attrs.match(/\bd="([^"]+)"/i);
    if (!dMatch) continue;
    const pathD = dMatch[1].trim();
    const stroke = ((attrs.match(/\bstroke="([^"]+)"/i) || [])[1] || '#38bdf8').trim();
    const dur = '2.20';
    const begin = ((idx * 0.24) % 1.9).toFixed(2);
    pulses.push(
      `  <circle r="3.8" fill="${stroke}" opacity="0.92">` +
        `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/>` +
      `</circle>` +
      `<circle r="2" fill="#ffffff" opacity="0.95">` +
        `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/>` +
      `</circle>`
    );
    idx++;
  }

  if (pulses.length === 0) return svgText;

  const extraCss = `
      @media (prefers-reduced-motion: reduce) {
        .flow-pulses { display: none; }
      }
  `;

  let enhanced = svgText;
  if (enhanced.includes('</style>')) {
    enhanced = enhanced.replace('</style>', `${extraCss}    </style>`);
  }
  const group = `\n  <g class="flow-pulses" pointer-events="none">\n${pulses.join('\n')}\n  </g>\n</svg>`;
  enhanced = enhanced.replace(/<\/svg>\s*$/i, group);
  return enhanced;
}

function cleanAndPrepareDist() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST_DIR, 'lessons'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'docs'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'assets-static'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'static'), { recursive: true });

  // Copy static assets
  fs.copyFileSync(path.join(__dirname, 'styles.css'), path.join(DIST_DIR, 'static', 'styles.css'));
  fs.copyFileSync(path.join(__dirname, 'app.js'), path.join(DIST_DIR, 'static', 'app.js'));
  fs.copyFileSync(path.join(__dirname, 'flow-labs.js'), path.join(DIST_DIR, 'static', 'flow-labs.js'));

  // Copy all SVG diagrams (animated flow version -> assets/, clean static copy -> assets-static/)
  const svgFiles = fs.readdirSync(ASSETS_SRC);
  let animatedCount = 0;
  for (const f of svgFiles) {
    const srcPath = path.join(ASSETS_SRC, f);
    if (f.endsWith('.svg')) {
      const rawSvg = fs.readFileSync(srcPath, 'utf8');
      fs.writeFileSync(path.join(DIST_DIR, 'assets-static', f), rawSvg, 'utf8');
      const animSvg = enhanceSvgWithFlowAnimation(rawSvg);
      if (animSvg !== rawSvg) animatedCount++;
      fs.writeFileSync(path.join(DIST_DIR, 'assets', f), animSvg, 'utf8');
    } else {
      fs.copyFileSync(srcPath, path.join(DIST_DIR, 'assets', f));
    }
  }

  // .nojekyll for GitHub Pages
  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');
  return { copiedSvgs: svgFiles.length, animatedCount };
}

function build() {
  const startMs = Date.now();
  const { copiedSvgs, animatedCount } = cleanAndPrepareDist();
  const searchIndex = [];
  const enrichedLessons = [];

  // 1. Build 12 Lessons
  for (let idx = 0; idx < LESSON_META.length; idx++) {
    const meta = LESSON_META[idx];
    const mdPath = path.join(LESSONS_DIR, meta.file);
    const mdText = fs.readFileSync(mdPath, 'utf8');
    const h1Match = mdText.match(/^#\s+(.+)$/m);
    const fullTitle = h1Match ? h1Match[1].replace(/`/g, '').trim() : meta.shortTitle;
    const readMin = estimateReadMinutes(mdText);
    const part = PARTS.find((p) => p.lessons.includes(meta.num));

    const { html, toc, imgCount } = parseMarkdown(mdText, {
      rootPrefix: '../',
      pageSlug: meta.id,
      collectToc: true,
    });

    const prev = idx > 0 ? LESSON_META[idx - 1] : null;
    const next = idx < LESSON_META.length - 1 ? LESSON_META[idx + 1] : null;

    const lessonHtml = `
      <section class="lesson-hero">
        <div class="lesson-hero-top">
          <div class="breadcrumb">
            <a href="../index.html">Lộ trình</a>
            <span>›</span>
            <span>${part.tag}: ${escapeHtml(part.title)}</span>
          </div>
          <button type="button" class="btn btn-success" data-complete-toggle>○ Đánh dấu hoàn thành bài này</button>
        </div>
        <h1>${escapeHtml(fullTitle)}</h1>
        <div class="lesson-meta-row">
          <span class="meta-chip">📘 Bài ${meta.num} / 12</span>
          <span class="meta-chip">⏱ ~${readMin} phút đọc</span>
          <span class="meta-chip">📐 ${imgCount} sơ đồ SVG (bấm để phóng to)</span>
          <span class="meta-chip">🎯 6 tình huống & đáp án tương tác</span>
        </div>
      </section>

      <section id="interactiveFlowLab" class="flow-lab-host" aria-label="Mô phỏng luồng tương tác"></section>

      <article class="article-body">
        ${html}
      </article>

      <footer class="lesson-footer-nav">
        <div class="complete-banner">
          <div>
            <strong style="display:block;color:var(--text-strong);font-size:15.5px;">Bạn đã học xong & làm hết Mục 7 của Bài ${meta.num}?</strong>
            <span style="font-size:13.5px;color:var(--text-muted);">Đánh dấu hoàn thành để tự động lưu tiến độ học tập trên trình duyệt của bạn.</span>
          </div>
          <button type="button" class="btn btn-success" data-complete-toggle>○ Đánh dấu hoàn thành bài này</button>
        </div>
        <div class="prev-next-grid">
          ${
            prev
              ? `<a class="nav-card prev" href="./${prev.file.replace(/\.md$/, '.html')}">
                  <span class="nav-card-dir">← Bài trước</span>
                  <span class="nav-card-title">Bài ${prev.num}: ${escapeHtml(prev.shortTitle)}</span>
                </a>`
              : `<a class="nav-card prev" href="../index.html">
                  <span class="nav-card-dir">← Trang chủ</span>
                  <span class="nav-card-title">Quay lại Lộ trình 12 Bài</span>
                </a>`
          }
          ${
            next
              ? `<a class="nav-card next" href="./${next.file.replace(/\.md$/, '.html')}">
                  <span class="nav-card-dir">Bài tiếp theo →</span>
                  <span class="nav-card-title">Bài ${next.num}: ${escapeHtml(next.shortTitle)}</span>
                </a>`
              : `<a class="nav-card next" href="../docs/tu-dien.html">
                  <span class="nav-card-dir">Tra cứu →</span>
                  <span class="nav-card-title">Từ điển 123 Khái niệm & Thiết bị</span>
                </a>`
          }
        </div>
      </footer>
    `;

    const outHtmlName = meta.file.replace(/\.md$/, '.html');
    const pageHtml = buildPageShell({
      title: `Bài ${meta.num}: ${meta.shortTitle}`,
      rootPrefix: '../',
      activeId: meta.id,
      activeNav: 'home',
      lessonId: meta.id,
      toc,
      contentHtml: lessonHtml,
    });

    fs.writeFileSync(path.join(DIST_DIR, 'lessons', outHtmlName), pageHtml, 'utf8');
    enrichedLessons.push({ ...meta, outHtmlName, readMin, imgCount, fullTitle });
    searchIndex.push(
      ...extractSearchEntries(mdText, `lessons/${outHtmlName}`, `Bài ${meta.num} · ${part.tag}`, `Bài ${meta.num}: ${meta.shortTitle}`, toc)
    );
  }

  // 2. Build Glossary + 5 Reference Docs
  for (const doc of DOCS_META) {
    const mdPath = path.join(ROOT_DIR, doc.srcFile);
    const mdText = fs.readFileSync(mdPath, 'utf8');
    const h1Match = mdText.match(/^#\s+(.+)$/m);
    const fullTitle = h1Match ? h1Match[1].replace(/`/g, '').trim() : doc.shortTitle;

    const { html, toc } = parseMarkdown(mdText, {
      rootPrefix: '../',
      pageSlug: doc.id,
      collectToc: true,
    });

    const glossaryBar = doc.isGlossary
      ? `
        <div class="glossary-filter-bar">
          <span>🔎</span>
          <input type="text" id="glossaryFilterInput" placeholder="Lọc nhanh trong 123 khái niệm (vd: Switch, PFS, UUT, EPS, IPMI, Bypass NIC, SoD)..." autocomplete="off" />
          <span class="glossary-count" id="glossaryFilterCount">123 mục</span>
        </div>`
      : '';

    const docHtml = `
      <section class="lesson-hero">
        <div class="lesson-hero-top">
          <div class="breadcrumb">
            <a href="../index.html">Lộ trình</a>
            <span>›</span>
            <span>${escapeHtml(doc.badge)}</span>
          </div>
          <span class="meta-chip">📚 Tài liệu tra cứu</span>
        </div>
        <h1>${escapeHtml(fullTitle)}</h1>
        <p style="margin:0;color:var(--text-muted);font-size:14.5px;">${escapeHtml(doc.desc)}</p>
      </section>
      ${glossaryBar}
      <article class="article-body">
        ${html}
      </article>
    `;

    const pageHtml = buildPageShell({
      title: doc.shortTitle,
      rootPrefix: '../',
      activeId: doc.id,
      activeNav: doc.isGlossary ? 'glossary' : 'docs',
      toc,
      contentHtml: docHtml,
    });

    fs.writeFileSync(path.join(DIST_DIR, 'docs', doc.outSlug), pageHtml, 'utf8');
    searchIndex.push(
      ...extractSearchEntries(mdText, `docs/${doc.outSlug}`, doc.badge, doc.shortTitle, toc)
    );
  }

  // 3. Build Home Dashboard (index.html)
  const totalSvgsInLessons = enrichedLessons.reduce((acc, l) => acc + l.imgCount, 0);
  const partsGridHtml = PARTS.map((part) => {
    const cards = part.lessons
      .map((num) => {
        const l = enrichedLessons.find((x) => x.num === num);
        return `
          <a class="lesson-card" href="./lessons/${l.outHtmlName}" data-lesson-id="${l.id}" data-lesson-num="${l.num}">
            <div>
              <div class="lesson-card-top">
                <span class="lesson-num-pill">BÀI ${String(l.num).padStart(2, '0')}</span>
                <span class="lesson-status-pill">Chưa học</span>
              </div>
              <h3>${escapeHtml(l.shortTitle)}</h3>
              <p>${escapeHtml(l.summary)}</p>
            </div>
            <div class="lesson-card-meta">
              <span>⏱ ~${l.readMin} phút</span>
              <span>📐 ${l.imgCount} sơ đồ SVG</span>
              <span>🎯 6 bài tập + đáp án</span>
            </div>
          </a>`;
      })
      .join('');

    return `
      <section class="part-section" id="${part.id}">
        <div class="part-header">
          <div>
            <span class="part-tag">${part.tag}</span>
            <h2>${escapeHtml(part.title)}</h2>
            <p class="part-desc">${escapeHtml(part.desc)}</p>
          </div>
        </div>
        <div class="cards-grid">${cards}</div>
      </section>`;
  }).join('');

  const docsCardsHtml = DOCS_META.map(
    (d) => `
      <a class="lesson-card" href="./docs/${d.outSlug}">
        <div>
          <div class="lesson-card-top">
            <span class="lesson-num-pill">${escapeHtml(d.badge)}</span>
            <span class="lesson-status-pill">${d.isGlossary ? 'Có bộ lọc nhanh' : 'Bản đầy đủ'}</span>
          </div>
          <h3>${escapeHtml(d.shortTitle)}</h3>
          <p>${escapeHtml(d.desc)}</p>
        </div>
      </a>`
  ).join('');

  const homeHtml = `
    <section class="hero-card">
      <div class="hero-badge">🛡️ LỘ TRÌNH THỰC CHIẾN A–Z · IMPERVA DAM v14.19 &amp; DSF HUB</div>
      <h1>Học viện Bảo mật Cơ sở Dữ liệu Ngân hàng</h1>
      <p class="hero-lead">
        Trọn bộ <strong>12 bài học chuyên sâu từ số 0 → Kỹ sư Triển khai &amp; Tích hợp DB Security</strong>, đầy đủ <strong>${copiedSvgs} sơ đồ vector SVG phóng to toàn màn hình</strong>, bài tập tình huống mở/đóng đáp án, checklist lưu tiến độ và Từ điển 123 khái niệm tra cứu tức thì.
      </p>
      <div class="hero-stats">
        <div class="stat-box">
          <div class="stat-num">12 Bài</div>
          <div class="stat-label">Giáo trình A–Z chuẩn SI Ngân hàng</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">${copiedSvgs} SVG</div>
          <div class="stat-label">Sơ đồ kiến trúc &amp; luồng gói tin</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">123 Thuật ngữ</div>
          <div class="stat-label">Từ điển lọc nhanh trực tiếp</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">72 Đáp án</div>
          <div class="stat-label">Tình huống thực chiến + sơ đồ giải</div>
        </div>
      </div>
      <div class="hero-actions">
        <a class="btn btn-primary" id="continueLearningBtn" href="./lessons/${enrichedLessons[0].outHtmlName}">▶ Bắt đầu học Bài 1</a>
        <a class="btn btn-secondary" href="./downloads/DB-Security-Academy-Offline.zip" download="DB-Security-Academy-Offline.zip" data-offline-download>⬇ Tải trọn bộ về máy (.zip)</a>
        <button type="button" class="btn btn-secondary" data-pwa-install style="display:none;">📌 Cài App ra Desktop</button>
        <a class="btn btn-secondary" href="./docs/tu-dien.html">📖 Mở Từ điển 123 Khái niệm</a>
      </div>
    </section>

    ${partsGridHtml}

    <section class="part-section" id="tai-lieu-tra-cuu">
      <div class="part-header">
        <div>
          <span class="part-tag">PHỤ LỤC &amp; BẢN DỊCH GỐC</span>
          <h2>Từ điển 123 Khái niệm &amp; Tài liệu Hãng Imperva</h2>
          <p class="part-desc">Mở song song khi học để tra cứu nhanh bất kỳ thuật ngữ viết tắt, thông số phần cứng hay quy trình Support Guide nào.</p>
        </div>
      </div>
      <div class="cards-grid">${docsCardsHtml}</div>
    </section>
  `;

  const indexPage = buildPageShell({
    title: 'Lộ trình Học DB Security A–Z (Imperva DAM/DSF)',
    rootPrefix: './',
    activeId: 'home',
    activeNav: 'home',
    toc: [],
    contentHtml: homeHtml,
    wide: true,
  });
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), indexPage, 'utf8');

  // 4. Write search index (JSON + JS for 100% file:// offline compatibility)
  const searchJson = JSON.stringify(searchIndex);
  fs.writeFileSync(path.join(DIST_DIR, 'search-index.json'), searchJson, 'utf8');
  fs.writeFileSync(
    path.join(DIST_DIR, 'static', 'search-index.js'),
    `window.DBSEC_SEARCH_INDEX = ${searchJson};\n`,
    'utf8'
  );

  // 4b. Emit PWA Icon, Manifest & Network-First Service Worker
  const appIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#10b981"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="28" fill="url(#g)"/>
  <text x="64" y="79" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="900" fill="#ffffff">DB</text>
</svg>`;
  fs.writeFileSync(path.join(DIST_DIR, 'assets', 'app-icon.svg'), appIconSvg, 'utf8');

  const manifest = {
    name: 'DB Security Academy — Imperva DAM/DSF A–Z',
    short_name: 'DB Security',
    description: '12 bài học chuyên sâu A–Z về Bảo mật Cơ sở Dữ liệu & Imperva DAM/DSF kèm 43 sơ đồ SVG và Từ điển 123 khái niệm.',
    start_url: './index.html',
    display: 'standalone',
    background_color: '#0b1120',
    theme_color: '#0b1120',
    icons: [
      {
        src: './assets/app-icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any maskable',
      },
    ],
  };
  fs.writeFileSync(path.join(DIST_DIR, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');

  const cacheVersion = `dbsec-academy-${Date.now()}`;
  const swJs = `const CACHE_NAME = '${cacheVersion}';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('.zip')) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sw.js'), swJs, 'utf8');

  // 4c. Build Self-Contained Offline ZIP Bundle (dist/downloads/DB-Security-Academy-Offline.zip)
  const zipFiles = collectFilesRecursive(DIST_DIR, DIST_DIR).filter(
    (rel) => !rel.startsWith('downloads/') && rel !== '.nojekyll' && rel !== 'sw.js'
  );
  const zipEntries = zipFiles.map((rel) => ({
    name: `DB-Security-Academy/${rel}`,
    data: fs.readFileSync(path.join(DIST_DIR, rel)),
  }));
  // Add friendly quick-start text file at root of extracted folder
  zipEntries.push({
    name: 'DB-Security-Academy/HUONG-DAN-MO-NHANH.txt',
    data: Buffer.from(
      [
        'DB SECURITY ACADEMY — BẢN HỌC OFFLINE TRÊN MÁY TÍNH',
        '====================================================',
        '1. Giải nén toàn bộ thư mục DB-Security-Academy này vào 1 chỗ cố định (vd: D:\\DB-Security-Academy).',
        '2. Nhấp đúp vào file "index.html" để mở bằng Chrome / Edge / Firefox.',
        '3. Kéo file "index.html" lên thanh Bookmark (Dấu trang) hoặc ghim tab để mở lại trong 1 giây!',
        '',
        '- Đầy đủ 12 bài học A-Z, 43 sơ đồ vector SVG phóng to toàn màn hình,',
        '  Từ điển 123 khái niệm (lọc tức thì) và Tìm kiếm toàn khóa (Ctrl + K) hoạt động 100% offline!',
        '',
      ].join('\r\n'),
      'utf8'
    ),
  });

  const downloadsDir = path.join(DIST_DIR, 'downloads');
  fs.mkdirSync(downloadsDir, { recursive: true });
  const zipPath = path.join(downloadsDir, 'DB-Security-Academy-Offline.zip');
  const zipBuf = createZipBuffer(zipEntries);
  fs.writeFileSync(zipPath, zipBuf);

  // 5. Post-build integrity verification
  const htmlFiles = [
    path.join(DIST_DIR, 'index.html'),
    ...fs.readdirSync(path.join(DIST_DIR, 'lessons')).map((f) => path.join(DIST_DIR, 'lessons', f)),
    ...fs.readdirSync(path.join(DIST_DIR, 'docs')).map((f) => path.join(DIST_DIR, 'docs', f)),
  ];

  let brokenImgs = [];
  let remainingFileLinks = [];

  for (const hf of htmlFiles) {
    const content = fs.readFileSync(hf, 'utf8');
    if (content.includes('file:///')) {
      remainingFileLinks.push(path.relative(DIST_DIR, hf));
    }
    for (const m of content.matchAll(/<img[^>]+src="([^"]+)"/gi)) {
      const src = m[1];
      if (!src || /^https?:\/\//i.test(src) || src.startsWith('data:')) continue;
      const resolved = path.resolve(path.dirname(hf), src);
      if (!fs.existsSync(resolved)) {
        brokenImgs.push({ file: path.relative(DIST_DIR, hf), src });
      }
    }
  }

  const elapsed = Date.now() - startMs;
  const zipSizeKb = (zipBuf.length / 1024).toFixed(1);
  console.log(`✅ Built DB Security Academy into dist/ in ${elapsed}ms`);
  console.log(`   Pages: ${htmlFiles.length} HTML files (1 Home + ${enrichedLessons.length} Lessons + ${DOCS_META.length} Docs)`);
  console.log(`   Assets: ${copiedSvgs} SVG files copied (${totalSvgsInLessons} diagram figures rendered)`);
  console.log(`   Search Index: ${searchIndex.length} searchable sections (JSON + offline JS)`);
  console.log(`   Offline ZIP: dist/downloads/DB-Security-Academy-Offline.zip (${zipSizeKb} KB, ${zipEntries.length} files)`);

  if (remainingFileLinks.length > 0) {
    console.error('❌ Remaining file:/// links found in:', remainingFileLinks);
    process.exit(1);
  }
  if (brokenImgs.length > 0) {
    console.error('❌ Broken image references found:', brokenImgs);
    process.exit(1);
  }
  console.log('✅ Integrity check passed: 0 broken images, 0 local file:/// links.');
}

function collectFilesRecursive(dir, baseDir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(full, baseDir));
    } else {
      results.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return results;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const raw = entry.data;
    const compressed = zlib.deflateRawSync(raw, { level: 6 });
    const checksum = crc32(raw);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x5999, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5999, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDirSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

build();
