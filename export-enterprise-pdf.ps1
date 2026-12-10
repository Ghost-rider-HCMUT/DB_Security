<#
.SYNOPSIS
    Zero-dependency Enterprise PDF Compiler for Imperva DB Security Handbook.
    Runs natively on Windows PowerShell 5.1 + Microsoft Edge (pre-installed on Windows).
    No Python, Node.js, or Pandoc required.
#>

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$LessonsDir = Join-Path $RootDir "lessons"
$AssetsDir = Join-Path $LessonsDir "assets"
$TemplatePath = Join-Path $RootDir "pdf-builder\enterprise-template.html"
$OutHtmlPath = Join-Path $RootDir "Imperva-DB-Security-Enterprise-Handbook.html"
$OutPdfPath = Join-Path $RootDir "Imperva-DB-Security-Enterprise-Handbook.pdf"

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$Utf8Read = [System.Text.Encoding]::UTF8

function Escape-Html([string]$text) {
    if ($null -eq $text) { return "" }
    $t = $text -replace '&', '&amp;'
    $t = $t -replace '<', '&lt;'
    $t = $t -replace '>', '&gt;'
    return $t
}

function Convert-LatexToHtml([string]$tex) {
    $s = $tex.Trim()
    # Fractions: \frac{a}{b} -> (a) / (b)
    $s = [regex]::Replace($s, '\\frac\{([^{}]+)\}\{([^{}]+)\}', '($1) / ($2)')
    $s = [regex]::Replace($s, '\\text\{([^{}]+)\}', '$1')
    $s = [regex]::Replace($s, '\\mathbf\{([^{}]+)\}', '<strong>$1</strong>')
    $s = $s -replace '\\left\\lceil', ([char]0x2308)
    $s = $s -replace '\\right\\rceil', ([char]0x2309)
    $s = $s -replace '\\lceil', ([char]0x2308)
    $s = $s -replace '\\rceil', ([char]0x2309)
    $s = $s -replace '\\left\(', '('
    $s = $s -replace '\\right\)', ')'
    $s = $s -replace '\\max', 'max'
    $s = $s -replace '\\times', ([char]0x00D7)
    $s = $s -replace '\\cdot', ([char]0x00B7)
    $s = $s -replace '\\approx', ([char]0x2248)
    $s = $s -replace '\\ge', ([char]0x2265)
    $s = $s -replace '\\le', ([char]0x2264)
    $s = $s -replace '\\neq', ([char]0x2260)
    $s = $s -replace '\\infty', ([char]0x221E)
    $s = $s -replace '\\rho', ([char]0x03C1)
    $s = $s -replace '\\mu', ([char]0x03BC)
    $s = $s -replace '\\sigma', ([char]0x03C3)
    $s = $s -replace '\\ ', ' '
    $s = [regex]::Replace($s, '_\{([^{}]+)\}', '<sub>$1</sub>')
    $s = [regex]::Replace($s, '\^\{([^{}]+)\}', '<sup>$1</sup>')
    $s = [regex]::Replace($s, '_([A-Za-z0-9])', '<sub>$1</sub>')
    $s = [regex]::Replace($s, '\^([A-Za-z0-9])', '<sup>$1</sup>')
    return $s
}

# Cache Base64 data URIs for all SVGs so each SVG renders isolated with zero ID/CSS collisions
$SvgCache = @{}
function Get-SvgDataUri([string]$relPath) {
    $fileName = [System.IO.Path]::GetFileName($relPath)
    if ($SvgCache.ContainsKey($fileName)) { return $SvgCache[$fileName] }
    $fullPath = Join-Path $AssetsDir $fileName
    if (-not (Test-Path $fullPath)) {
        Write-Warning "Missing SVG asset: $fullPath"
        return ""
    }
    $bytes = [System.IO.File]::ReadAllBytes($fullPath)
    $b64 = [Convert]::ToBase64String($bytes)
    $uri = "data:image/svg+xml;base64,$b64"
    $SvgCache[$fileName] = $uri
    return $uri
}

function Format-Inline([string]$line) {
    $s = $line

    # 1. Protect inline code spans
    $codeStore = New-Object System.Collections.Generic.List[string]
    $s = [regex]::Replace($s, '`([^`]+)`', {
        param($m)
        $idx = $codeStore.Count
        $escaped = Escape-Html $m.Groups[1].Value
        $codeStore.Add("<code>$escaped</code>")
        return "@@CODE$idx@@"
    })

    # 2. Inline math $...$ (avoid matching currency like $100)
    $s = [regex]::Replace($s, '(?<!\\)\$([^\$]+?)\$', {
        param($m)
        $inner = $m.Groups[1].Value
        if ($inner -match '^\d') { return $m.Value }
        $converted = Convert-LatexToHtml $inner
        return "<span style=`"font-family:'Cambria Math',Georgia,serif; font-weight:600;`">$converted</span>"
    })

    # 3. Markdown links [text](url)
    $s = [regex]::Replace($s, '\[([^\]]+)\]\(([^)]+)\)', {
        param($m)
        $lbl = $m.Groups[1].Value
        $href = $m.Groups[2].Value
        if ($href -match '^#') {
            return "<a href=`"$href`">$lbl</a>"
        }
        return "<span style=`"color:#0284c7; font-weight:600;`">$lbl</span>"
    })

    # 4. Bold + Italic, Bold, Italic
    $s = [regex]::Replace($s, '\*\*\*([^\*]+?)\*\*\*', '<strong><em>$1</em></strong>')
    $s = [regex]::Replace($s, '\*\*([^\*]+?)\*\*', '<strong>$1</strong>')
    $s = [regex]::Replace($s, '(?<!\*)\*([^\*\s][^\*]*?)\*(?!\*)', '<em>$1</em>')

    # 5. Restore inline code spans
    for ($i = 0; $i -lt $codeStore.Count; $i++) {
        $s = $s.Replace("@@CODE$i@@", $codeStore[$i])
    }
    return $s
}

function Convert-MarkdownToHtml([string]$mdText) {
    $lines = $mdText -split "`r?`n"
    $out = New-Object System.Text.StringBuilder
    $inCode = $false
    $codeLang = ""
    $codeBuf = New-Object System.Text.StringBuilder
    $inMathBlock = $false
    $mathBuf = New-Object System.Text.StringBuilder
    $inHtmlBlock = $false
    $htmlEndTag = ""
    $listStack = New-Object System.Collections.Generic.List[string]

    function Close-Lists {
        while ($listStack.Count -gt 0) {
            $top = $listStack[$listStack.Count - 1]
            $listStack.RemoveAt($listStack.Count - 1)
            [void]$out.AppendLine("</$top>")
        }
    }

    for ($idx = 0; $idx -lt $lines.Length; $idx++) {
        $line = $lines[$idx]
        $trim = $line.Trim()

        # --- Fenced code blocks ---
        if ($inCode) {
            if ($trim -match '^```') {
                $escapedCode = Escape-Html ($codeBuf.ToString().TrimEnd("`r", "`n"))
                $langHeader = if ($codeLang) { "<div class=`"code-lang`">$codeLang</div>" } else { "" }
                [void]$out.AppendLine("<pre class=`"code-block`">$langHeader<code>$escapedCode</code></pre>")
                $codeBuf.Clear() | Out-Null
                $inCode = $false
                $codeLang = ""
            } else {
                [void]$codeBuf.AppendLine($line)
            }
            continue
        }
        if ($trim -match '^```(.*)$') {
            Close-Lists
            $inCode = $true
            $codeLang = $matches[1].Trim()
            continue
        }

        # --- Display Math $$ ... $$ ---
        if ($inMathBlock) {
            if ($trim -match '^\$\$') {
                $rendered = Convert-LatexToHtml ($mathBuf.ToString())
                [void]$out.AppendLine("<div class=`"math-block`">$rendered</div>")
                $mathBuf.Clear() | Out-Null
                $inMathBlock = $false
            } else {
                [void]$mathBuf.AppendLine($trim)
            }
            continue
        }
        if ($trim -match '^\$\$(.+)\$\$$') {
            Close-Lists
            $rendered = Convert-LatexToHtml $matches[1]
            [void]$out.AppendLine("<div class=`"math-block`">$rendered</div>")
            continue
        }
        if ($trim -eq '$$') {
            Close-Lists
            $inMathBlock = $true
            continue
        }

        # --- Raw multi-line HTML blocks (<table...>, <div...>) ---
        if ($inHtmlBlock) {
            [void]$out.AppendLine($line)
            if ($htmlEndTag -eq 'table' -and $trim -match '</table\s*>') {
                $inHtmlBlock = $false
                $htmlEndTag = ""
            } elseif ($htmlEndTag -eq 'div') {
                $script:divDepth += ([regex]::Matches($line, '<div\b')).Count
                $script:divDepth -= ([regex]::Matches($line, '</div\s*>')).Count
                if ($script:divDepth -le 0) {
                    $inHtmlBlock = $false
                    $htmlEndTag = ""
                }
            }
            continue
        }

        if ($trim -match '^<table\b') {
            Close-Lists
            [void]$out.AppendLine($line)
            if ($trim -notmatch '</table\s*>') {
                $inHtmlBlock = $true
                $htmlEndTag = "table"
            }
            continue
        }

        if ($trim -match '^<div\b') {
            Close-Lists
            [void]$out.AppendLine($line)
            $opens = ([regex]::Matches($line, '<div\b')).Count
            $closes = ([regex]::Matches($line, '</div\s*>')).Count
            if ($opens -gt $closes) {
                $inHtmlBlock = $true
                $htmlEndTag = "div"
                $script:divDepth = $opens - $closes
            }
            continue
        }

        # --- Collapsible <details> -> ALWAYS OPEN in PDF! ---
        if ($trim -match '^<details\b') {
            Close-Lists
            [void]$out.AppendLine('<details open="open">')
            continue
        }
        if ($trim -match '^</details\s*>$') {
            Close-Lists
            [void]$out.AppendLine('</details>')
            continue
        }
        if ($trim -match '^<summary\b') {
            Close-Lists
            [void]$out.AppendLine($line)
            continue
        }

        # --- Blank line ---
        if ($trim -eq "") {
            Close-Lists
            continue
        }

        # --- Horizontal rule ---
        if ($trim -match '^---+$') {
            Close-Lists
            [void]$out.AppendLine('<hr />')
            continue
        }

        # --- Image ![alt](./assets/xxx.svg) ---
        if ($trim -match '^!\[([^\]]*)\]\(([^)]+)\)$') {
            Close-Lists
            $alt = Escape-Html $matches[1]
            $src = $matches[2]
            if ($src -match '\.svg$') {
                $dataUri = Get-SvgDataUri $src
                if ($dataUri) {
                    [void]$out.AppendLine("<figure class=`"svg-figure`"><img src=`"$dataUri`" alt=`"$alt`" /><figcaption>$alt</figcaption></figure>")
                }
            }
            continue
        }

        # --- Headings # / ## / ### / #### ---
        if ($trim -match '^(#{1,4})\s+(.+)$') {
            Close-Lists
            $lvl = $matches[1].Length
            $htxt = Format-Inline $matches[2]
            [void]$out.AppendLine("<h$lvl>$htxt</h$lvl>")
            continue
        }

        # --- Blockquote > ---
        if ($trim -match '^>\s?(.*)$') {
            Close-Lists
            $bqLines = New-Object System.Collections.Generic.List[string]
            $bqLines.Add((Format-Inline $matches[1]))
            while (($idx + 1) -lt $lines.Length -and $lines[$idx + 1].Trim() -match '^>\s?(.*)$') {
                $idx++
                $bqLines.Add((Format-Inline $matches[1]))
            }
            [void]$out.AppendLine("<blockquote class=`"callout`">$($bqLines -join '<br />')</blockquote>")
            continue
        }

        # --- Unordered list (- or *) ---
        if ($line -match '^(\s*)[-*]\s+(.+)$') {
            $itemTxt = $matches[2]
            if ($itemTxt -match '^\[ \]\s*(.+)$') {
                $itemTxt = "&#9744; " + (Format-Inline $matches[1])
            } elseif ($itemTxt -match '^\[[xX]\]\s*(.+)$') {
                $itemTxt = "<span style=`"color:#10b981; font-weight:700;`">&#9745;</span> " + (Format-Inline $matches[1])
            } else {
                $itemTxt = Format-Inline $itemTxt
            }
            if ($listStack.Count -eq 0 -or $listStack[$listStack.Count - 1] -ne 'ul') {
                Close-Lists
                $listStack.Add('ul')
                [void]$out.AppendLine('<ul>')
            }
            [void]$out.AppendLine("<li>$itemTxt</li>")
            continue
        }

        # --- Ordered list (1. 2. ...) ---
        if ($line -match '^(\s*)\d+\.\s+(.+)$') {
            $itemTxt = Format-Inline $matches[2]
            if ($listStack.Count -eq 0 -or $listStack[$listStack.Count - 1] -ne 'ol') {
                Close-Lists
                $listStack.Add('ol')
                [void]$out.AppendLine('<ol>')
            }
            [void]$out.AppendLine("<li>$itemTxt</li>")
            continue
        }

        # --- Regular paragraph ---
        Close-Lists
        [void]$out.AppendLine("<p>$(Format-Inline $trim)</p>")
    }

    Close-Lists
    return $out.ToString()
}

function New-PartDivider([string]$tag, [string]$title, [string]$desc) {
    return @"
<section class="part-divider">
  <div class="part-tag">$tag</div>
  <h1 class="part-title">$title</h1>
  <p class="part-desc">$desc</p>
</section>
"@
}

Write-Host "=== Imperva DB Security Enterprise PDF Builder ===" -ForegroundColor Cyan

$PartsJsonPath = Join-Path $RootDir "pdf-builder\parts-vi.json"
$PartsData = ([System.IO.File]::ReadAllText($PartsJsonPath, $Utf8Read) | ConvertFrom-Json)
$PartMap = @{}
foreach ($p in $PartsData) { $PartMap[$p.id] = $p }

$sections = @(
    @{ Type="Part"; Key="part-1" },
    @{ Type="Lesson"; Id="bai-01"; Path=(Join-Path $LessonsDir "bai-01-buc-tranh-toan-canh-ngan-hang-va-db-security.md") },
    @{ Type="Lesson"; Id="bai-02"; Path=(Join-Path $LessonsDir "bai-02-networking-a-to-z.md") },
    @{ Type="Lesson"; Id="bai-03"; Path=(Join-Path $LessonsDir "bai-03-linux-thuc-chien-a-to-z.md") },
    @{ Type="Lesson"; Id="bai-04"; Path=(Join-Path $LessonsDir "bai-04-database-can-ban-va-tan-cong-csdl.md") },

    @{ Type="Part"; Key="part-2" },
    @{ Type="Lesson"; Id="bai-05"; Path=(Join-Path $LessonsDir "bai-05-kien-truc-imperva-dam-va-dsf-hub.md") },
    @{ Type="Lesson"; Id="bai-06"; Path=(Join-Path $LessonsDir "bai-06-khao-sat-sizing-phan-cung-va-port-matrix.md") },
    @{ Type="Lesson"; Id="bai-07"; Path=(Join-Path $LessonsDir "bai-07-cai-dat-cau-hinh-loi-mx-gateway-agent.md") },
    @{ Type="Lesson"; Id="bai-08"; Path=(Join-Path $LessonsDir "bai-08-cau-hinh-nghiep-vu-sites-tree-profiling-policy.md") },

    @{ Type="Part"; Key="part-3" },
    @{ Type="Lesson"; Id="bai-09"; Path=(Join-Path $LessonsDir "bai-09-tich-hop-he-thong-siem-ldap-nfs-snmp-api.md") },
    @{ Type="Lesson"; Id="bai-10"; Path=(Join-Path $LessonsDir "bai-10-bai-toan-thuc-chien-bank-uut-pam-waf-support.md") },

    @{ Type="Part"; Key="part-4" },
    @{ Type="Lesson"; Id="bai-11"; Path=(Join-Path $LessonsDir "bai-11-mini-lab-thuc-chien-postgresql-audit-siem.md") },
    @{ Type="Lesson"; Id="bai-12"; Path=(Join-Path $LessonsDir "bai-12-du-an-tot-nghiep-ngan-hang-abc-va-phong-van.md") },

    @{ Type="Part"; Key="part-5" },
    @{ Type="Lesson"; Id="phu-luc-tu-dien"; Path=(Join-Path $RootDir "02-TU-DIEN-KHAI-NIEM-THUONG-GAP.md") }
)

$bodyBuilder = New-Object System.Text.StringBuilder
foreach ($item in $sections) {
    if ($item.Type -eq "Part") {
        $pm = $PartMap[$item.Key]
        [void]$bodyBuilder.AppendLine((New-PartDivider (Escape-Html $pm.tag) (Escape-Html $pm.title) (Escape-Html $pm.desc)))
    } else {
        Write-Host "  [+] Rendering $($item.Id) ..." -ForegroundColor Gray
        $md = [System.IO.File]::ReadAllText($item.Path, $Utf8Read)
        $html = Convert-MarkdownToHtml $md
        [void]$bodyBuilder.AppendLine("<section id=`"$($item.Id)`" class=`"lesson-section`"><article class=`"lesson-content`">$html</article></section>")
    }
}

$template = [System.IO.File]::ReadAllText($TemplatePath, $Utf8Read)
$finalHtml = $template.Replace("{{BOOK_BODY}}", $bodyBuilder.ToString())
[System.IO.File]::WriteAllText($OutHtmlPath, $finalHtml, $Utf8NoBom)
Write-Host "[OK] Built self-contained Enterprise HTML ($($SvgCache.Count) vector SVGs embedded): $OutHtmlPath" -ForegroundColor Green

# Find Microsoft Edge or Google Chrome for headless vector PDF export
$browserPaths = @(
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
)
$browser = $browserPaths | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $browser) {
    Write-Warning "Edge/Chrome not found automatically. Open $OutHtmlPath in your browser and press Ctrl+P -> Save as PDF (enable Background graphics)."
    exit 0
}

Write-Host "[*] Compiling Enterprise PDF via headless browser: $browser" -ForegroundColor Cyan
$fileUri = "file:///" + ($OutHtmlPath -replace '\\', '/')
$argsList = @(
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--allow-file-access-from-files",
    "--print-to-pdf=`"$OutPdfPath`"",
    "`"$fileUri`""
)
$proc = Start-Process -FilePath $browser -ArgumentList $argsList -Wait -PassThru -NoNewWindow
if ((Test-Path $OutPdfPath) -and ((Get-Item $OutPdfPath).Length -gt 50000)) {
    $sizeMB = [math]::Round((Get-Item $OutPdfPath).Length / 1MB, 2)
    Write-Host "[SUCCESS] Enterprise PDF created: $OutPdfPath ($sizeMB MB)" -ForegroundColor Green
} else {
    Write-Warning "Headless export exited with code $($proc.ExitCode). You can open $OutHtmlPath in Edge/Chrome and press Ctrl+P -> Save as PDF."
}
