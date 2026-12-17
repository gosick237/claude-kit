# claude-kit 설치: 이 저장소의 agents·skills·rules·CLAUDE.md 절을 ~/.claude 로 맞춘다.
# 사용: powershell -ExecutionPolicy Bypass -File .\install.ps1 [-DryRun]
# - 바뀌는 파일은 먼저 ~/.claude/backups/claude-kit-<시각>/ 에 백업한다
# - ~/.claude/CLAUDE.md 는 <!-- claude-kit:start --> ~ <!-- claude-kit:end --> 사이만 바꾼다(그 밖의 내용은 그대로)
# - 외부 스킬 archify 는 고정한 판을 GitHub 에서 받아 해시를 확인하고 설치한다(이미 그 판이면 안 받음)
# - 킷에서 없애거나 이름을 바꾼 파일은 ~/.claude 에서 백업 폴더로 옮긴다. 킷이 설치한 그대로일 때만
#   (git 이력에 같은 내용이 있음) 옮기고, 직접 고쳤거나 따로 넣은 것은 두고 이름만 알려 준다
param([switch]$DryRun)

$ErrorActionPreference = 'Stop'
$kit = $PSScriptRoot
$home2 = Join-Path $env:USERPROFILE '.claude'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backup = Join-Path $home2 "backups\claude-kit-$stamp"
$utf8 = New-Object System.Text.UTF8Encoding($false)
$changed = @()

function Save-Backup($path) {
    if (-not (Test-Path $path)) { return }
    $rel = $path.Substring($home2.Length).TrimStart('\')
    $dst = Join-Path $backup $rel
    if (-not $DryRun) {
        New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
        Copy-Item $path $dst -Recurse -Force
    }
}

function Sync-File($src, $dst) {
    $same = (Test-Path $dst) -and ((Get-FileHash $src).Hash -eq (Get-FileHash $dst).Hash)
    if ($same) { return }
    $script:changed += $dst
    Save-Backup $dst
    if (-not $DryRun) {
        New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
        Copy-Item $src $dst -Force
    }
}

# 1. agents/*.md -> ~/.claude/agents/
Get-ChildItem (Join-Path $kit 'agents') -Filter *.md | ForEach-Object {
    Sync-File $_.FullName (Join-Path $home2 "agents\$($_.Name)")
}

# 2. skills/<이름>/** -> ~/.claude/skills/<이름>/**
$skillRoot = Join-Path $kit 'skills'
Get-ChildItem $skillRoot -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($skillRoot.Length).TrimStart('\')
    Sync-File $_.FullName (Join-Path $home2 "skills\$rel")
}

# 2-1. licenses/* -> ~/.claude/licenses/ (에이전트 출처 주석이 가리키는 라이선스)
$licRoot = Join-Path $kit 'licenses'
if (Test-Path $licRoot) {
    Get-ChildItem $licRoot -File | ForEach-Object {
        Sync-File $_.FullName (Join-Path $home2 "licenses\$($_.Name)")
    }
}

# 2-2. rules/*.md -> ~/.claude/rules/ (사용자 규칙. paths: 머리말이 있으면 그 경로 파일을 다룰 때만 읽힘)
$rulesRoot = Join-Path $kit 'rules'
if (Test-Path $rulesRoot) {
    Get-ChildItem $rulesRoot -Filter *.md | ForEach-Object {
        Sync-File $_.FullName (Join-Path $home2 "rules\$($_.Name)")
    }
}

# 2-2-1. guide.md -> ~/.claude/claude-kit/guide.md (CLAUDE.md 가 "이때 읽는다"고 가리키는 문서)
Sync-File (Join-Path $kit 'guide.md') (Join-Path $home2 'claude-kit\guide.md')

# 2-3. 킷에 있었다가 없어진 파일을 백업 폴더로 옮긴다
$retired = @(); $kept = @()
$history = @()
if (Get-Command git -ErrorAction SilentlyContinue) {
    $history = @(git -C $kit log --no-renames --diff-filter=A --name-only --format= -- agents skills rules licenses | Where-Object { $_ } | Sort-Object -Unique)
}
if (-not $history -or (git -C $kit rev-parse --is-shallow-repository) -ne 'false') {
    Write-Warning 'git 이력을 다 읽지 못해 없어진 옛 항목을 다 치우지 못할 수 있음(git clone 전체 이력에서 실행)'
}
foreach ($rel in $history) {
    if (Test-Path -LiteralPath (Join-Path $kit $rel)) { continue }
    $old = Join-Path $home2 $rel.Replace('/', '\')
    if (-not (Test-Path -LiteralPath $old -PathType Leaf)) { continue }
    # --path: 줄 끝(CRLF)만 다른 설치본도 같은 것으로 본다
    git -C $kit cat-file -e (git -C $kit hash-object --path=$rel $old)
    if ($LASTEXITCODE -ne 0) { $kept += $old; continue }
    $retired += $old
    if ($DryRun) { continue }
    $dst = Join-Path $backup $rel.Replace('/', '\')
    New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
    Move-Item -LiteralPath $old $dst
    # 비게 된 폴더만 위로 올라가며 지운다
    $dir = Split-Path $old
    while ($dir -ne $home2 -and -not (Get-ChildItem -LiteralPath $dir -Force)) {
        Remove-Item -LiteralPath $dir
        $dir = Split-Path $dir
    }
}

# 3. CLAUDE.md 절 (표시 사이만)
$start = '<!-- claude-kit:start -->'
$end = '<!-- claude-kit:end -->'
$block = $start + "`n" + ([IO.File]::ReadAllText((Join-Path $kit 'CLAUDE.md'), $utf8)).TrimEnd() + "`n" + $end
$target = Join-Path $home2 'CLAUDE.md'
$old = if (Test-Path $target) { [IO.File]::ReadAllText($target, $utf8) } else { '' }
if ($old.Contains($start) -and $old.Contains($end)) {
    $i = $old.IndexOf($start); $j = $old.IndexOf($end) + $end.Length
    $new = $old.Substring(0, $i) + $block + $old.Substring($j)
} elseif ($old.Trim() -eq '') {
    $new = $block + "`n"
} else {
    $new = $old.TrimEnd() + "`n`n" + $block + "`n"
}
if ($new -ne $old) {
    $changed += $target
    Save-Backup $target
    if (-not $DryRun) { [IO.File]::WriteAllText($target, $new, $utf8) }
}

# 3-1. 외부 스킬 archify (26MB 라 저장소에 안 넣음). 판을 올릴 땐 아래 두 줄을 같이 바꾼다
$archifyVersion = '3.3.5'
$archifySha256 = '9bd02384334090925b39bd08475b08853969c123bd8d120e85eefcc11c903277'
$archifyDir = Join-Path $home2 'skills\archify'
$archifyMark = Join-Path $archifyDir '.claude-kit-sha256'
$installed = if (Test-Path $archifyMark) { (Get-Content $archifyMark -Raw).Trim() } else { '' }
if ($installed -ne $archifySha256) {
    if ($DryRun) { $changed += "$archifyDir (v$archifyVersion 내려받기)" }
    else {
        # 이동이 한 번에 끝나게 같은 드라이브에 푼다
        $stage = Join-Path $home2 "archify-stage-$stamp"
        try {
            New-Item -ItemType Directory -Force $stage | Out-Null
            $zip = Join-Path $stage 'archify.zip'
            [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
            $ProgressPreference = 'SilentlyContinue'
            Invoke-WebRequest -UseBasicParsing -OutFile $zip "https://github.com/tt-a1i/archify/releases/download/v$archifyVersion/archify.zip"
            if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $archifySha256) { throw '내려받은 파일의 해시가 다름' }
            Expand-Archive $zip $stage
            [IO.File]::WriteAllText((Join-Path $stage 'archify\.claude-kit-sha256'), $archifySha256, $utf8)
            New-Item -ItemType Directory -Force (Split-Path $archifyDir) | Out-Null
            if (Test-Path $archifyDir) {
                New-Item -ItemType Directory -Force (Join-Path $backup 'skills') | Out-Null
                Move-Item $archifyDir (Join-Path $backup 'skills\archify')
            }
            Move-Item (Join-Path $stage 'archify') $archifyDir
            $changed += "$archifyDir (v$archifyVersion)"
        } catch {
            Write-Warning "archify 설치 실패(나머지는 설치됨): $_"
        } finally {
            Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
}

# 4. 보고
$mode = if ($DryRun) { '[미리보기] ' } else { '' }
if ($changed.Count + $retired.Count -eq 0) { Write-Output "${mode}바뀐 것 없음" }
else {
    Write-Output "${mode}바뀐 파일 $($changed.Count)개:"
    $changed | ForEach-Object { Write-Output "  $_" }
    if ($retired) {
        Write-Output "${mode}킷에서 없어져 백업으로 옮기는 옛 파일 $($retired.Count)개:"
        $retired | ForEach-Object { Write-Output "  $_" }
    }
    if (-not $DryRun) { Write-Output "백업: $backup" }
}
if ($kept) {
    Write-Output "킷에서 없어진 이름이지만 내용이 킷 것과 달라 그대로 둠(직접 확인):"
    $kept | ForEach-Object { Write-Output "  $_" }
}
$kitSkills = Get-ChildItem $skillRoot -Directory | ForEach-Object Name
$extra = Get-ChildItem (Join-Path $home2 'skills') -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -notin $kitSkills -and $_.Name -notin 'synced', 'archify' -and "$($_.FullName)\SKILL.md" -notin $retired } | ForEach-Object Name
if ($extra) { Write-Output "킷에 없는 사용자 스킬(손대지 않음): $($extra -join ', ')" }
