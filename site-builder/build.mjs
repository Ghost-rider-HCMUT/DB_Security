import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const LESSONS_DIR = path.join(ROOT_DIR, 'lessons');
const CCNA_LESSONS_DIR = path.join(ROOT_DIR, 'ccna-lessons');
const CCNA_PDF_SRC = path.join(ROOT_DIR, 'CCNA');
const ASSETS_SRC = path.join(LESSONS_DIR, 'assets');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const GITHUB_REPO_BLOB = 'https://github.com/Ghost-rider-HCMUT/DB_Security/blob/master/';

const CCNA_VOLUMES = [
  {
    id: 'ccna-vol-1',
    tag: 'VOLUME 1 · TẬP 1',
    title: 'Nền tảng Mạng, Switching, VLAN/STP, IPv4/IPv6 & OSPF',
    desc: 'Toàn bộ cốt lõi CCNA 200-301 Official Cert Guide Volume 1 (Wendell Odom): TCP/IP, Ethernet, Cisco IOS CLI, VLAN 802.1Q, RSTP, EtherChannel, Subnetting/VLSM, OSPF, IPv6 và Wireless LAN.',
    pdfFile: 'CCNA-200-301-Official-Cert-Guide-Volume-1.pdf',
    chapters: [1, 2, 3, 4, 5],
  },
  {
    id: 'ccna-vol-2',
    tag: 'VOLUME 2 · TẬP 2',
    title: 'ACL, Bảo mật Layer 2, IP Services, Kiến trúc & Automation',
    desc: 'Toàn bộ cốt lõi CCNA 200-301 Official Cert Guide Volume 2: Standard/Extended ACLs, SSH/AAA, Port Security, DHCP Snooping, DAI, NAT/PAT, HSRP, NTP/Syslog/SNMP/QoS, Spine–Leaf & SDN/Ansible.',
    pdfFile: 'CCNA-200-301-Official-Cert-Guide-Volume-2.pdf',
    chapters: [6, 7, 8, 9, 10],
  },
];

const CCNA_META = [
  {
    num: 1,
    id: 'ccna-01',
    vol: 1,
    file: 'ccna-01-nen-tang-mang-ethernet-cli.md',
    shortTitle: 'TCP/IP, Ethernet LAN & Cisco IOS CLI',
    summary: 'Encapsulation 5/7 tầng, cáp đồng/quang SR–LR, Switch Learning/Flooding/Forwarding và bộ lệnh cấu hình Cisco IOS cơ bản.',
  },
  {
    num: 2,
    id: 'ccna-02',
    vol: 1,
    file: 'ccna-02-vlan-trunk-stp-etherchannel.md',
    shortTitle: 'VLAN 802.1Q, Trunk, STP/RSTP & LACP',
    summary: 'Phân tách Broadcast Domain, Native VLAN, 3 bước bầu chọn Root Bridge STP/RSTP, PortFast/BPDU Guard và EtherChannel LACP.',
  },
  {
    num: 3,
    id: 'ccna-03',
    vol: 1,
    file: 'ccna-03-ipv4-subnetting-vlsm.md',
    shortTitle: 'IPv4 Subnetting (Magic Number) & VLSM',
    summary: 'Dải Private RFC 1918, chia subnet nhẩm trong 15 giây từ /24 đến /30 và thiết kế VLSM tối ưu không trùng lặp IP.',
  },
  {
    num: 4,
    id: 'ccna-04',
    vol: 1,
    file: 'ccna-04-ipv4-routing-intervlan-ospf.md',
    shortTitle: 'IPv4 Routing, Inter-VLAN SVI & OSPF',
    summary: 'Longest Prefix Match vs Administrative Distance, Core Switch L3 SVI, Floating Static Route và OSPFv2 Single-Area (DR/BDR, Cost).',
  },
  {
    num: 5,
    id: 'ccna-05',
    vol: 1,
    file: 'ccna-05-ipv6-va-wireless-lan.md',
    shortTitle: 'IPv6 Addressing/NDP & Wireless (WLC)',
    summary: 'Rút gọn IPv6 128-bit, GUA/ULA/Link-Local, SLAAC/EUI-64, kiến trúc Wi-Fi Split-MAC CAPWAP (5246/5247) & WPA3-Enterprise.',
  },
  {
    num: 6,
    id: 'ccna-06',
    vol: 2,
    file: 'ccna-06-ipv4-access-control-lists.md',
    shortTitle: 'IPv4 Access Control Lists (ACLs)',
    summary: 'Wildcard Mask, cơ chế duyệt Top-Down & Implicit Deny Any, vị trí đặt Standard vs Extended ACL và lọc truy cập DB Zone.',
  },
  {
    num: 7,
    id: 'ccna-07',
    vol: 2,
    file: 'ccna-07-device-hardening-va-l2-security.md',
    shortTitle: 'SSHv2/AAA & L2 Security (Snooping/DAI)',
    summary: 'Gia cố thiết bị SSHv2, TACACS+ vs RADIUS, Switch Port Security (Shutdown/Restrict/Protect), DHCP Snooping & DAI chống MITM.',
  },
  {
    num: 8,
    id: 'ccna-08',
    vol: 2,
    file: 'ccna-08-ip-services-nat-ntp-syslog-snmp-qos.md',
    shortTitle: 'NAT/PAT, HSRP, NTP, Syslog, SNMP & QoS',
    summary: '4 địa chỉ NAT, PAT Overload, HSRP Active–Standby VIP, NTP Stratum, 8 mức Syslog Severity, SNMPv3 AuthPriv & QoS DSCP/EF.',
  },
  {
    num: 9,
    id: 'ccna-09',
    vol: 2,
    file: 'ccna-09-kien-truc-mang-wan-cloud.md',
    shortTitle: 'Kiến trúc 3-Tier, Spine–Leaf, WAN & Cloud',
    summary: 'Campus 3-Tier vs Collapsed Core, Data Center Spine–Leaf 2-Hop ECMP, MPLS/IPsec VPN và mô hình Cloud IaaS/PaaS/SaaS.',
  },
  {
    num: 10,
    id: 'ccna-10',
    vol: 2,
    file: 'ccna-10-network-automation-sdn-api-ansible.md',
    shortTitle: 'SDN, REST API, JSON & Ansible',
    summary: 'Data/Control/Management Plane, Cisco DNA Center (NBI/SBI), đọc JSON & REST CRUD, so sánh Ansible vs Puppet vs Chef.',
  },
];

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
  ['01-LO-TRINH-HOC-FULL.md', 'imperva.html'],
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

function buildSidebarHtml(rootPrefix, activeId, book = 'imperva') {
  if (book === 'library') return '';

  let navBodyHtml = '';
  let progressLabel = 'Tiến độ môn này';
  let progressInit = '0/12 bài (0%)';
  const showFlowToggle = book === 'imperva';

  if (book === 'ccna') {
    progressLabel = 'Tiến độ CCNA 200-301';
    progressInit = '0/10 chương (0%)';
    const volHtml = CCNA_VOLUMES.map((vol) => {
      const items = vol.chapters
        .map((num) => {
          const c = CCNA_META.find((x) => x.num === num);
          const href = `${rootPrefix}ccna/${c.file.replace(/\.md$/, '.html')}`;
          const activeCls = activeId === c.id ? ' active' : '';
          return `
            <a class="sidebar-link${activeCls}" href="${href}" data-lesson-id="${c.id}" data-lesson-num="${c.num}">
              <span class="lesson-dot">${c.num}</span>
              <span>Chương ${c.num}: ${escapeHtml(c.shortTitle)}</span>
            </a>`;
        })
        .join('');
      return `
        <div class="sidebar-group">
          <div class="sidebar-group-title">${vol.tag}</div>
          ${items}
        </div>`;
    }).join('');

    navBodyHtml = `
      <div class="sidebar-group">
        <a class="sidebar-link${activeId === 'ccna-home' ? ' active' : ''}" href="${rootPrefix}ccna/index.html">
          <span class="lesson-dot">🌐</span>
          <span>Tổng quan CCNA (10 Chương)</span>
        </a>
        <a class="sidebar-link${activeId === 'ccna-reader' ? ' active' : ''}" href="${rootPrefix}ccna/reader.html">
          <span class="lesson-dot">📕</span>
          <span>Đọc sách PDF gốc (Vol 1 &amp; 2)</span>
        </a>
      </div>
      ${volHtml}
      <div class="sidebar-group">
        <div class="sidebar-group-title">TẢI SÁCH GỐC PDF</div>
        <a class="sidebar-link" href="${rootPrefix}ccna/pdf/CCNA-200-301-Official-Cert-Guide-Volume-1.pdf" download>
          <span class="lesson-dot">⬇</span>
          <span>CCNA Vol 1 PDF (19.2 MB)</span>
        </a>
        <a class="sidebar-link" href="${rootPrefix}ccna/pdf/CCNA-200-301-Official-Cert-Guide-Volume-2.pdf" download>
          <span class="lesson-dot">⬇</span>
          <span>CCNA Vol 2 PDF (22.5 MB)</span>
        </a>
      </div>
    `;
  } else {
    progressLabel = 'Tiến độ Imperva DB';
    progressInit = '0/12 bài (0%)';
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

    navBodyHtml = `
      <div class="sidebar-group">
        <a class="sidebar-link${activeId === 'imperva-home' ? ' active' : ''}" href="${rootPrefix}imperva.html">
          <span class="lesson-dot">🛡️</span>
          <span>Tổng quan Imperva (12 Bài)</span>
        </a>
      </div>
      ${partsHtml}
      <div class="sidebar-group">
        <div class="sidebar-group-title">TỪ ĐIỂN &amp; TÀI LIỆU HÃNG</div>
        ${docsHtml}
      </div>
    `;
  }

  return `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-progress-box">
        <div class="sidebar-progress-row">
          <span>${progressLabel}</span>
          <span data-progress-text>${progressInit}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" data-progress-fill></div></div>
        <button type="button" class="reset-progress-btn" id="resetProgressBtn" title="Chỉ đặt lại tiến độ của riêng môn đang mở">↺ Đặt lại tiến độ môn này</button>
      </div>
      ${navBodyHtml}
      <div class="sidebar-tools-card">
        <div class="sidebar-tools-label">Công cụ đọc &amp; Offline</div>
        <div class="sidebar-tools-row">
          <button type="button" class="icon-btn" id="fontDecBtn" title="Thu nhỏ cỡ chữ" aria-label="Thu nhỏ cỡ chữ">A−</button>
          <button type="button" class="icon-btn" id="fontIncBtn" title="Phóng to cỡ chữ" aria-label="Phóng to cỡ chữ">A+</button>
          ${showFlowToggle ? '<button type="button" class="icon-btn" id="flowToggleBtn" title="Bật/Tắt hiệu ứng Flow SVG" aria-label="Bật hoặc tắt hiệu ứng Flow trên sơ đồ SVG" aria-pressed="true">✨</button>' : ''}
        </div>
        <a class="btn btn-secondary" href="${rootPrefix}downloads/DB-Security-Academy-Offline.zip" download="DB-Security-Academy-Offline.zip" data-offline-download>⬇ Tải bản Offline (.zip)</a>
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
  book = 'imperva',
  lessonId = '',
  toc = [],
  contentHtml,
  wide = false,
  studyBar = null,
}) {
  const isLibrary = book === 'library';
  const hasToc = !isLibrary && toc.length > 0;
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

  const mobileTocHtml = hasToc
    ? `
      <details class="mobile-toc">
        <summary><span>📑 Mục lục nhanh (${toc.length} phần)</span><span style="color:var(--accent);font-size:12px;">Bấm để mở ▾</span></summary>
        <ul class="mobile-toc-list">
          ${toc
            .map(
              (item) =>
                `<li class="level-${item.level}"><a href="#${item.id}">${escapeHtml(item.text)}</a></li>`
            )
            .join('\n')}
        </ul>
      </details>`
    : '';

  const studyBarHtml = studyBar
    ? `
      <nav class="mobile-study-bar" aria-label="Điều hướng nhanh bài học">
        <a class="msb-btn" href="${studyBar.prevHref}">← ${escapeHtml(studyBar.prevLabel)}</a>
        <button type="button" class="msb-btn msb-done" data-complete-toggle>○ Hoàn thành</button>
        <a class="msb-btn" href="${studyBar.nextHref}">${escapeHtml(studyBar.nextLabel)} →</a>
      </nav>`
    : '';

  // Clean, focused Topbar tailored to the current view
  let topbarLeftHtml = '';
  let topbarRightExtra = '';
  let searchPlaceholder = 'Tìm nhanh...';

  if (isLibrary) {
    topbarLeftHtml = `
      <a class="brand" href="${rootPrefix}index.html">
        <span class="brand-mark">AC</span>
        <span>Security &amp; Net Academy</span>
      </a>
    `;
    searchPlaceholder = 'Tìm trong cả 2 môn (OSPF, ACL, TLS 1.3, UUT...)';
  } else if (book === 'ccna') {
    topbarLeftHtml = `
      <button type="button" class="icon-btn menu-btn" id="menuToggle" aria-label="Mở menu môn học">☰</button>
      <a class="back-subjects-pill" href="${rootPrefix}index.html" title="Quay về danh sách chọn môn">←<span class="back-label"> Đổi môn</span></a>
      <span class="topbar-divider"></span>
      <a class="brand" href="${rootPrefix}ccna/index.html">
        <span class="brand-mark" style="background:linear-gradient(135deg,#0284c7,#6366f1);">CC</span>
        <span>Cisco CCNA 200-301</span>
      </a>
      <nav class="topbar-nav">
        <a href="${rootPrefix}ccna/index.html" class="${activeId === 'ccna-home' || activeId.startsWith('ccna-0') || activeId === 'ccna-10' ? 'active' : ''}">10 Chương</a>
        <a href="${rootPrefix}ccna/reader.html" class="${activeId === 'ccna-reader' ? 'active' : ''}">📕 Sách PDF gốc</a>
      </nav>
    `;
    topbarRightExtra = `<span class="progress-pill" data-progress-pill>✓ 0/10 chương</span>`;
    searchPlaceholder = 'Tìm trong CCNA (OSPF, VLAN, VLSM, ACL...)';
  } else {
    topbarLeftHtml = `
      <button type="button" class="icon-btn menu-btn" id="menuToggle" aria-label="Mở menu môn học">☰</button>
      <a class="back-subjects-pill" href="${rootPrefix}index.html" title="Quay về danh sách chọn môn">←<span class="back-label"> Đổi môn</span></a>
      <span class="topbar-divider"></span>
      <a class="brand" href="${rootPrefix}imperva.html">
        <span class="brand-mark" style="background:linear-gradient(135deg,#059669,#0284c7);">DB</span>
        <span>Imperva DB Security</span>
      </a>
      <nav class="topbar-nav">
        <a href="${rootPrefix}imperva.html" class="${activeNav === 'imperva' && !DOCS_META.some((d) => d.id === activeId) ? 'active' : ''}">12 Bài học</a>
        <a href="${rootPrefix}docs/tu-dien.html" class="${activeNav === 'glossary' ? 'active' : ''}">Từ điển 123 từ</a>
        <a href="${rootPrefix}docs/tong-hop-doc-nhanh.html" class="${DOCS_META.some((d) => d.id === activeId && !d.isGlossary) ? 'active' : ''}">Tài liệu hãng</a>
      </nav>
    `;
    topbarRightExtra = `<span class="progress-pill" data-progress-pill>✓ 0/12 bài</span>`;
    searchPlaceholder = 'Tìm trong Imperva (TLS 1.3, UUT, X6530...)';
  }

  const mainClass = isLibrary ? 'main-wrap no-sidebar' : `main-wrap${hasToc ? '' : ' no-toc'}`;
  const containerClass = isLibrary ? 'content-container portal-narrow' : `content-container${wide ? ' wide' : ''}`;

  const searchScopeBar = isLibrary
    ? ''
    : `
      <div class="search-scope-bar">
        <button type="button" class="search-scope-btn active" data-search-scope="${book}">Chỉ trong ${book === 'ccna' ? 'CCNA 200-301' : 'Imperva DB Security'}</button>
        <button type="button" class="search-scope-btn" data-search-scope="all">Tất cả 2 môn</button>
      </div>`;

  return `<!DOCTYPE html>
<html lang="vi" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — Security &amp; Net Academy</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
  <link rel="icon" type="image/svg+xml" href="${rootPrefix}assets/app-icon.svg" />
  <link rel="manifest" href="${rootPrefix}manifest.webmanifest" />
  <meta name="theme-color" content="#0b1120" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" crossorigin="anonymous" />
  <link rel="stylesheet" href="${rootPrefix}static/styles.css" />
</head>
<body data-root="${rootPrefix}" data-lesson-id="${lessonId}" data-book="${book}" class="${studyBar ? 'has-study-bar' : ''}">
  <a class="skip-link" href="#main-content">Chuyển tới nội dung chính</a>
  <div class="read-progress" id="readProgress"></div>

  <header class="topbar">
    <div class="topbar-left">
      ${topbarLeftHtml}
    </div>
    <div class="topbar-right">
      <button type="button" class="search-trigger" id="searchTrigger" aria-label="Tìm kiếm">
        <span>🔍 <span class="search-label">${isLibrary ? 'Tìm bài học...' : 'Tìm trong môn...'}</span></span>
        <span class="kbd">Ctrl K</span>
      </button>
      ${topbarRightExtra}
      <button type="button" class="icon-btn" id="themeToggle" aria-label="Đổi giao diện Sáng/Tối">☀️</button>
    </div>
  </header>

  <div class="app-shell">
    ${buildSidebarHtml(rootPrefix, activeId, book)}

    <main id="main-content" class="${mainClass}">
      <div class="${containerClass}">
        ${mobileTocHtml}
        ${contentHtml}
      </div>
    </main>

    ${tocHtml}
  </div>

  ${studyBarHtml}

  <!-- Global Search Modal -->
  <div class="modal-overlay" id="searchModal" role="dialog" aria-modal="true" aria-label="Tìm kiếm">
    <div class="search-modal">
      <div class="search-input-row">
        <span>🔍</span>
        <input type="text" id="globalSearchInput" placeholder="${searchPlaceholder}" autocomplete="off" />
        <span class="kbd">ESC</span>
      </div>
      ${searchScopeBar}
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

function extractSearchEntries(mdText, urlBase, category, pageTitle, toc, book = 'imperva') {
  const entries = [];
  const plainFull = stripTags(mdText);
  entries.push({
    book,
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
      book,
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
  fs.mkdirSync(path.join(DIST_DIR, 'ccna', 'pdf'), { recursive: true });

  // Copy static assets
  fs.copyFileSync(path.join(__dirname, 'styles.css'), path.join(DIST_DIR, 'static', 'styles.css'));
  fs.copyFileSync(path.join(__dirname, 'app.js'), path.join(DIST_DIR, 'static', 'app.js'));
  fs.copyFileSync(path.join(__dirname, 'flow-labs.js'), path.join(DIST_DIR, 'static', 'flow-labs.js'));

  // Copy CCNA PDF Books (Vol 1 & Vol 2) for built-in PDF Reader & 1-click download
  let copiedPdfs = 0;
  if (fs.existsSync(CCNA_PDF_SRC)) {
    for (const f of fs.readdirSync(CCNA_PDF_SRC)) {
      if (f.toLowerCase().endsWith('.pdf')) {
        fs.copyFileSync(path.join(CCNA_PDF_SRC, f), path.join(DIST_DIR, 'ccna', 'pdf', f));
        copiedPdfs++;
      }
    }
  }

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
  return { copiedSvgs: svgFiles.length, animatedCount, copiedPdfs };
}

function build() {
  const startMs = Date.now();
  const { copiedSvgs, animatedCount, copiedPdfs } = cleanAndPrepareDist();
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
            <a href="../index.html">Thư viện</a>
            <span>›</span>
            <a href="../imperva.html">Imperva DB Security</a>
            <span>›</span>
            <span>${part.tag}</span>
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
      activeNav: 'imperva',
      book: 'imperva',
      lessonId: meta.id,
      toc,
      contentHtml: lessonHtml,
      studyBar: {
        prevHref: prev ? `./${prev.file.replace(/\.md$/, '.html')}` : '../imperva.html',
        prevLabel: prev ? `Bài ${prev.num}` : 'Tổng quan',
        nextHref: next ? `./${next.file.replace(/\.md$/, '.html')}` : '../docs/tu-dien.html',
        nextLabel: next ? `Bài ${next.num}` : 'Từ điển',
      },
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
      activeNav: doc.isGlossary ? 'glossary' : 'imperva',
      book: 'imperva',
      toc,
      contentHtml: docHtml,
    });

    fs.writeFileSync(path.join(DIST_DIR, 'docs', doc.outSlug), pageHtml, 'utf8');
    searchIndex.push(
      ...extractSearchEntries(mdText, `docs/${doc.outSlug}`, doc.badge, doc.shortTitle, toc)
    );
  }

  // 2b. Build 10 CCNA 200-301 Chapters (Volume 1 & Volume 2)
  const enrichedCcna = [];
  for (let idx = 0; idx < CCNA_META.length; idx++) {
    const meta = CCNA_META[idx];
    const mdPath = path.join(CCNA_LESSONS_DIR, meta.file);
    const mdText = fs.readFileSync(mdPath, 'utf8');
    const h1Match = mdText.match(/^#\s+(.+)$/m);
    const fullTitle = h1Match ? h1Match[1].replace(/`/g, '').trim() : meta.shortTitle;
    const readMin = estimateReadMinutes(mdText);
    const volObj = CCNA_VOLUMES.find((v) => v.chapters.includes(meta.num));

    const { html, toc } = parseMarkdown(mdText, {
      rootPrefix: '../',
      pageSlug: meta.id,
      collectToc: true,
    });

    const prev = idx > 0 ? CCNA_META[idx - 1] : null;
    const next = idx < CCNA_META.length - 1 ? CCNA_META[idx + 1] : null;
    const volHash = meta.vol === 2 ? '#vol2' : '#vol1';

    const chapterHtml = `
      <section class="lesson-hero">
        <div class="lesson-hero-top">
          <div class="breadcrumb">
            <a href="../index.html">Thư viện</a>
            <span>›</span>
            <a href="./index.html">CCNA 200-301</a>
            <span>›</span>
            <span>${volObj.tag}</span>
          </div>
          <button type="button" class="btn btn-success" data-complete-toggle>○ Đánh dấu hoàn thành chương này</button>
        </div>
        <h1>${escapeHtml(fullTitle)}</h1>
        <div class="lesson-meta-row">
          <span class="meta-chip">🌐 Chương ${meta.num} / 10</span>
          <span class="meta-chip">⏱ ~${readMin} phút đọc</span>
          <span class="meta-chip">🎬 Có Mô phỏng Flow tương tác</span>
          <a class="meta-chip" href="./reader.html${volHash}" style="border-color:var(--accent);color:var(--accent);">📕 Mở sách gốc PDF Vol ${meta.vol}</a>
        </div>
      </section>

      <section id="interactiveFlowLab" class="flow-lab-host" aria-label="Mô phỏng luồng mạng CCNA"></section>

      <article class="article-body">
        ${html}
      </article>

      <footer class="lesson-footer-nav">
        <div class="complete-banner">
          <div>
            <strong style="display:block;color:var(--text-strong);font-size:15.5px;">Bạn đã nắm chắc Chương ${meta.num} CCNA 200-301?</strong>
            <span style="font-size:13.5px;color:var(--text-muted);">Đánh dấu hoàn thành để lưu tiến độ riêng của cuốn CCNA 200-301.</span>
          </div>
          <button type="button" class="btn btn-success" data-complete-toggle>○ Đánh dấu hoàn thành chương này</button>
        </div>
        <div class="prev-next-grid">
          ${
            prev
              ? `<a class="nav-card prev" href="./${prev.file.replace(/\.md$/, '.html')}">
                  <span class="nav-card-dir">← Chương trước</span>
                  <span class="nav-card-title">Chương ${prev.num}: ${escapeHtml(prev.shortTitle)}</span>
                </a>`
              : `<a class="nav-card prev" href="./index.html">
                  <span class="nav-card-dir">← Tổng quan</span>
                  <span class="nav-card-title">Quay lại Lộ trình CCNA 200-301</span>
                </a>`
          }
          ${
            next
              ? `<a class="nav-card next" href="./${next.file.replace(/\.md$/, '.html')}">
                  <span class="nav-card-dir">Chương tiếp theo →</span>
                  <span class="nav-card-title">Chương ${next.num}: ${escapeHtml(next.shortTitle)}</span>
                </a>`
              : `<a class="nav-card next" href="./reader.html">
                  <span class="nav-card-dir">Sách gốc →</span>
                  <span class="nav-card-title">Mở Trình đọc PDF Vol 1 &amp; Vol 2</span>
                </a>`
          }
        </div>
      </footer>
    `;

    const outHtmlName = meta.file.replace(/\.md$/, '.html');
    const pageHtml = buildPageShell({
      title: `CCNA Chương ${meta.num}: ${meta.shortTitle}`,
      rootPrefix: '../',
      activeId: meta.id,
      activeNav: 'ccna',
      book: 'ccna',
      lessonId: meta.id,
      toc,
      contentHtml: chapterHtml,
      studyBar: {
        prevHref: prev ? `./${prev.file.replace(/\.md$/, '.html')}` : './index.html',
        prevLabel: prev ? `Ch. ${prev.num}` : 'Tổng quan',
        nextHref: next ? `./${next.file.replace(/\.md$/, '.html')}` : './reader.html',
        nextLabel: next ? `Ch. ${next.num}` : 'Đọc PDF',
      },
    });

    fs.writeFileSync(path.join(DIST_DIR, 'ccna', outHtmlName), pageHtml, 'utf8');
    enrichedCcna.push({ ...meta, outHtmlName, readMin, fullTitle });
    searchIndex.push(
      ...extractSearchEntries(mdText, `ccna/${outHtmlName}`, `CCNA 200-301 · Vol ${meta.vol}`, `CCNA Chương ${meta.num}: ${meta.shortTitle}`, toc, 'ccna')
    );
  }

  // 2c. Build CCNA Built-in Dual-Volume PDF Reader (ccna/reader.html)
  const ccnaReaderHtml = `
    <section class="lesson-hero">
      <div class="lesson-hero-top">
        <div class="breadcrumb">
          <a href="../index.html">Thư viện</a>
          <span>›</span>
          <a href="./index.html">CCNA 200-301</a>
          <span>›</span>
          <span>Trình đọc Sách gốc PDF</span>
        </div>
        <a class="btn btn-secondary" href="./index.html">← Quay lại 10 Chương tóm tắt</a>
      </div>
      <h1>📕 Sách gốc CCNA 200-301 Official Cert Guide (Volume 1 &amp; Volume 2)</h1>
      <p style="margin:0;color:var(--text-muted);font-size:14.5px;">Đọc trực tiếp bản PDF chính thức của Wendell Odom (Cisco Press) ngay trên web, hoặc tải thẳng file PDF về máy để đọc offline song song với 10 chương tiếng Việt.</p>
    </section>

    <div class="pdf-reader-shell">
      <div class="pdf-reader-toolbar">
        <div class="pdf-vol-tabs">
          <button type="button" class="pdf-vol-btn active" data-pdf-vol="vol1">📘 Volume 1 (19.2 MB — Switching, VLAN, Subnet, OSPF, IPv6, Wi-Fi)</button>
          <button type="button" class="pdf-vol-btn" data-pdf-vol="vol2">📙 Volume 2 (22.5 MB — ACL, L2 Security, NAT/HSRP, Architecture, SDN)</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a id="ccnaPdfOpenTab" class="btn btn-secondary" href="./pdf/CCNA-200-301-Official-Cert-Guide-Volume-1.pdf" target="_blank" rel="noopener noreferrer" style="padding:7px 12px;font-size:12.8px;">↗ Mở toàn màn hình</a>
          <a id="ccnaPdfDownload" class="btn btn-primary" href="./pdf/CCNA-200-301-Official-Cert-Guide-Volume-1.pdf" download="CCNA-200-301-Official-Cert-Guide-Volume-1.pdf" style="padding:7px 12px;font-size:12.8px;">⬇ Tải PDF này</a>
        </div>
      </div>
      <div class="pdf-mobile-notice">
        <span>📱 <strong>Đang dùng điện thoại?</strong> Trình duyệt mobile mở PDF mượt nhất khi bật toàn màn hình:</span>
        <a id="ccnaPdfMobileOpen" class="btn btn-primary" href="./pdf/CCNA-200-301-Official-Cert-Guide-Volume-1.pdf" target="_blank" rel="noopener noreferrer" style="padding:7px 12px;font-size:12.5px;">↗ Mở PDF bằng app máy</a>
      </div>
      <div class="pdf-frame-wrap">
        <iframe id="ccnaPdfFrame" src="./pdf/CCNA-200-301-Official-Cert-Guide-Volume-1.pdf" title="CCNA 200-301 Official Cert Guide PDF Reader"></iframe>
      </div>
    </div>
  `;

  fs.writeFileSync(
    path.join(DIST_DIR, 'ccna', 'reader.html'),
    buildPageShell({
      title: 'Đọc Sách PDF CCNA 200-301 (Vol 1 & Vol 2)',
      rootPrefix: '../',
      activeId: 'ccna-reader',
      activeNav: 'ccna',
      book: 'ccna',
      toc: [],
      contentHtml: ccnaReaderHtml,
      wide: true,
    }),
    'utf8'
  );

  // 2d. Build CCNA Hub Dashboard (ccna/index.html)
  const ccnaVolumesGridHtml = CCNA_VOLUMES.map((vol) => {
    const cards = vol.chapters
      .map((num) => {
        const c = enrichedCcna.find((x) => x.num === num);
        return `
          <a class="lesson-card" href="./${c.outHtmlName}" data-lesson-id="${c.id}" data-lesson-num="${c.num}">
            <div>
              <div class="lesson-card-top">
                <span class="lesson-num-pill">CHƯƠNG ${String(c.num).padStart(2, '0')} · VOL ${c.vol}</span>
                <span class="lesson-status-pill">Chưa học</span>
              </div>
              <h3>${escapeHtml(c.shortTitle)}</h3>
              <p>${escapeHtml(c.summary)}</p>
            </div>
            <div class="lesson-card-meta">
              <span>⏱ ~${c.readMin} phút</span>
              <span>🎬 Live Flow Lab</span>
              <span>💻 Cisco IOS CLI + Quiz</span>
            </div>
          </a>`;
      })
      .join('');

    const volNum = vol.id.endsWith('1') ? '1' : '2';
    return `
      <section class="part-section" id="${vol.id}">
        <div class="part-header">
          <div>
            <span class="part-tag">${vol.tag}</span>
            <h2>${escapeHtml(vol.title)}</h2>
            <p class="part-desc">${escapeHtml(vol.desc)}</p>
          </div>
          <a class="btn btn-secondary" href="./reader.html#vol${volNum}" style="padding:7px 13px;font-size:12.8px;">📕 Đọc PDF Tập ${volNum}</a>
        </div>
        <div class="cards-grid">${cards}</div>
      </section>`;
  }).join('');

  const ccnaHubHtml = `
    <section class="hero-card">
      <div class="hero-badge">🌐 CUỐN 2 · CISCO CCNA 200-301 OFFICIAL CERT GUIDE (VOLUME 1 + VOLUME 2)</div>
      <h1>Lộ trình Làm chủ Mạng Cisco CCNA 200-301</h1>
      <p class="hero-lead">
        Trọn bộ <strong>10 chương học tiếng Việt cô đọng, thực chiến A–Z</strong> bao phủ 100% nội dung <strong>Volume 1 &amp; Volume 2 (Wendell Odom)</strong>, đi kèm <strong>10 bộ mô phỏng luồng mạng động (Live Flow Labs)</strong>, lệnh Cisco IOS CLI copy-paste và <strong>Trình đọc trực tiếp 2 cuốn PDF gốc</strong>.
      </p>
      <div class="hero-stats">
        <div class="stat-box">
          <div class="stat-num">10 Chương</div>
          <div class="stat-label">Phủ trọn Volume 1 &amp; Volume 2</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">10 Flow Labs</div>
          <div class="stat-label">Mô phỏng Switching, OSPF, ACL, DAI, SDN</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">2 Sách PDF</div>
          <div class="stat-label">Đọc trực tiếp &amp; tải về máy (41.8 MB)</div>
        </div>
        <div class="stat-box">
          <div class="stat-num">CLI + Quiz</div>
          <div class="stat-label">Lệnh Cisco IOS &amp; câu hỏi chuẩn đề thi</div>
        </div>
      </div>
      <div class="hero-actions">
        <a class="btn btn-primary" id="continueLearningBtn" href="./${enrichedCcna[0].outHtmlName}">▶ Bắt đầu học Chương 1</a>
        <a class="btn btn-secondary" href="./reader.html">📕 Mở Trình đọc PDF (Vol 1 &amp; 2)</a>
        <a class="btn btn-secondary" href="./pdf/CCNA-200-301-Official-Cert-Guide-Volume-1.pdf" download>⬇ Tải PDF Vol 1</a>
        <a class="btn btn-secondary" href="./pdf/CCNA-200-301-Official-Cert-Guide-Volume-2.pdf" download>⬇ Tải PDF Vol 2</a>
      </div>
    </section>

    ${ccnaVolumesGridHtml}
  `;

  fs.writeFileSync(
    path.join(DIST_DIR, 'ccna', 'index.html'),
    buildPageShell({
      title: 'CCNA 200-301 (Volume 1 & Volume 2)',
      rootPrefix: '../',
      activeId: 'ccna-home',
      activeNav: 'ccna',
      book: 'ccna',
      toc: [],
      contentHtml: ccnaHubHtml,
      wide: true,
    }),
    'utf8'
  );

  // 3. Build Imperva Book Dashboard (imperva.html) & Unified 2-Book Library Home (index.html)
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

  const impervaPage = buildPageShell({
    title: 'Imperva DB Security A–Z (DAM v14.19 & DSF Hub)',
    rootPrefix: './',
    activeId: 'imperva-home',
    activeNav: 'imperva',
    book: 'imperva',
    toc: [],
    contentHtml: homeHtml,
    wide: true,
  });
  fs.writeFileSync(path.join(DIST_DIR, 'imperva.html'), impervaPage, 'utf8');

  // 3b. Minimalist 2-Subject Picker Home (index.html — NO sidebar, clean & direct!)
  const libraryHtml = `
    <header class="portal-header">
      <div class="portal-eyebrow">🎓 2 MÔN HỌC HIỆN CÓ</div>
      <h1>Chọn môn học để bắt đầu</h1>
      <p>Mỗi môn có không gian học tập, mục lục, tìm kiếm và tiến độ quản lý tách biệt hoàn toàn.</p>
    </header>

    <section class="books-showcase-grid" aria-label="Danh sách môn học">
      <article class="book-card imperva-theme">
        <div>
          <div class="book-card-header">
            <span class="book-icon-badge">🛡️</span>
            <span class="lesson-num-pill" style="background:var(--emerald-dim);color:var(--emerald);">MÔN 01 · DB SECURITY</span>
          </div>
          <h2>Imperva DB Security</h2>
          <p class="book-card-desc">
            Lộ trình A–Z triển khai &amp; tích hợp Imperva DAM v14.19 / DSF Hub cho hệ thống Ngân hàng: kiến trúc, sizing phần cứng, Linux, SIEM/AD/NAS, Mini-Lab 3 VM &amp; Dự án tốt nghiệp.
          </p>
          <div class="book-highlights">
            <span class="meta-chip">📘 12 Bài học</span>
            <span class="meta-chip">✨ 43 SVG Flow</span>
            <span class="meta-chip">🎬 12 Flow Labs</span>
            <span class="meta-chip">📖 Từ điển 123 từ</span>
          </div>
          <div class="book-progress-wrap">
            <div class="sidebar-progress-row" style="margin-bottom:6px;">
              <span>Tiến độ môn học</span>
              <span data-book-progress-text="imperva">0/12 bài (0%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" data-book-progress-fill="imperva"></div></div>
          </div>
        </div>
        <div class="book-card-actions">
          <a class="btn btn-primary" style="flex:1;justify-content:center;" href="./imperva.html">Vào học Imperva →</a>
        </div>
      </article>

      <article class="book-card ccna-theme">
        <div>
          <div class="book-card-header">
            <span class="book-icon-badge">🌐</span>
            <span class="lesson-num-pill">MÔN 02 · NETWORKING</span>
          </div>
          <h2>Cisco CCNA 200-301</h2>
          <p class="book-card-desc">
            Trọn bộ 2 tập <em>Official Cert Guide Volume 1 &amp; Volume 2</em> (Wendell Odom): Switching, VLAN, STP, Subnetting/VLSM, OSPF, IPv6, Wi-Fi, ACL, L2 Security, NAT/HSRP, Spine–Leaf &amp; SDN.
          </p>
          <div class="book-highlights">
            <span class="meta-chip">🌐 10 Chương Vol 1–2</span>
            <span class="meta-chip">🎬 10 Flow Labs</span>
            <span class="meta-chip">📕 2 Sách PDF gốc</span>
            <span class="meta-chip">💻 Cisco IOS CLI</span>
          </div>
          <div class="book-progress-wrap">
            <div class="sidebar-progress-row" style="margin-bottom:6px;">
              <span>Tiến độ môn học</span>
              <span data-book-progress-text="ccna">0/10 chương (0%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" data-book-progress-fill="ccna"></div></div>
          </div>
        </div>
        <div class="book-card-actions">
          <a class="btn btn-primary" style="flex:1;justify-content:center;" href="./ccna/index.html">Vào học CCNA →</a>
        </div>
      </article>
    </section>

    <div class="portal-footer-bar">
      <span>💾 Muốn mở nhanh không cần mạng? Tải bản Web Offline (1.2 MB) về máy giải nén và mở <code>index.html</code>.</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn btn-secondary" style="padding:7px 13px;font-size:13px;" href="./downloads/DB-Security-Academy-Offline.zip" download="DB-Security-Academy-Offline.zip" data-offline-download>⬇ Tải bản Offline (.zip)</a>
        <button type="button" class="btn btn-secondary" style="display:none;padding:7px 13px;font-size:13px;" data-pwa-install>📌 Cài App Desktop</button>
      </div>
    </div>
  `;

  const indexPage = buildPageShell({
    title: 'Chọn Môn học — Imperva DB Security & CCNA 200-301',
    rootPrefix: './',
    activeId: 'home',
    activeNav: 'library',
    book: 'library',
    toc: [],
    contentHtml: libraryHtml,
    wide: false,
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
  if (url.pathname.endsWith('.zip') || url.pathname.endsWith('.pdf')) return;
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

  // 4c. Build Self-Contained Offline ZIP Bundle (excludes 42MB CCNA PDFs so HTML bundle stays ~1.1MB; PDFs download individually!)
  const zipFiles = collectFilesRecursive(DIST_DIR, DIST_DIR).filter(
    (rel) => !rel.startsWith('downloads/') && !rel.startsWith('ccna/pdf/') && rel !== '.nojekyll' && rel !== 'sw.js'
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
    path.join(DIST_DIR, 'imperva.html'),
    ...fs.readdirSync(path.join(DIST_DIR, 'lessons')).map((f) => path.join(DIST_DIR, 'lessons', f)),
    ...fs.readdirSync(path.join(DIST_DIR, 'docs')).map((f) => path.join(DIST_DIR, 'docs', f)),
    ...fs.readdirSync(path.join(DIST_DIR, 'ccna')).filter((f) => f.endsWith('.html')).map((f) => path.join(DIST_DIR, 'ccna', f)),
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
  console.log(`✅ Built 2-Book Academy (Imperva + CCNA 200-301) into dist/ in ${elapsed}ms`);
  console.log(`   Pages: ${htmlFiles.length} HTML files (Library + Imperva Hub/12 Lessons/6 Docs + CCNA Hub/10 Chapters/PDF Reader)`);
  console.log(`   Assets: ${copiedSvgs} SVG files (${animatedCount} animated flow) + ${copiedPdfs} CCNA PDFs copied`);
  console.log(`   Search Index: ${searchIndex.length} searchable sections across both books`);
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
