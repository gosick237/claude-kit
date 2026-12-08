# claude-kit 설치: 이 저장소의 agents·skills·CLAUDE.md 절을 ~/.claude 로 맞춘다.
# 사용: powershell -ExecutionPolicy Bypass -File .\install.ps1 [-DryRun]
# - 바뀌는 파일은 먼저 ~/.claude/backups/claude-kit-<시각>/ 에 백업한다
# - ~/.claude/CLAUDE.md 는 <!-- claude-kit:start --> ~ <!-- claude-kit:end --> 사이만 바꾼다(그 밖의 내용은 그대로)
# - 킷에서 지운 항목은 ~/.claude 에서 지우지 않는다(목록만 알려 줌)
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

# 4. 보고
$mode = if ($DryRun) { '[미리보기] ' } else { '' }
if ($changed.Count -eq 0) { Write-Output "${mode}바뀐 것 없음" }
else {
    Write-Output "${mode}바뀐 파일 $($changed.Count)개:"
    $changed | ForEach-Object { Write-Output "  $_" }
    if (-not $DryRun) { Write-Output "백업: $backup" }
}
$kitSkills = Get-ChildItem $skillRoot -Directory | ForEach-Object Name
$extra = Get-ChildItem (Join-Path $home2 'skills') -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -notin $kitSkills -and $_.Name -ne 'synced' } | ForEach-Object Name
if ($extra) { Write-Output "킷에 없는 사용자 스킬(손대지 않음): $($extra -join ', ')" }
