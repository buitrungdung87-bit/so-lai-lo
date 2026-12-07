# Mở phần mềm "Sổ Lãi Lỗ" trong cửa sổ riêng (không thanh địa chỉ, không tab).
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$index = Join-Path $root 'index.html'

# Đổi đường dẫn thành địa chỉ file:/// chỉ gồm chữ không dấu (VD: "Công việc" -> "C%C3%B4ng%20vi%E1%BB%87c"),
# vì một số công cụ của Windows làm hỏng chữ tiếng Việt có dấu.
function ConvertTo-FileUrl([string]$path) {
  $parts = $path -split '\\'
  $rest = @()
  for ($i = 1; $i -lt $parts.Length; $i++) { $rest += [Uri]::EscapeDataString($parts[$i]) }
  return 'file:///' + $parts[0] + '/' + ($rest -join '/')
}
$url = ConvertTo-FileUrl $index

# Ưu tiên Edge (có sẵn trên Windows), sau đó đến Chrome
$candidates = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
)
$browser = $candidates | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1

if ($browser) {
  Start-Process -FilePath $browser -ArgumentList "--app=$url"
} else {
  Start-Process -FilePath $index
}
