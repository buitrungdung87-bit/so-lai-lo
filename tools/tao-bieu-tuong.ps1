# Tạo biểu tượng "Sổ Lãi Lỗ" ngoài màn hình Desktop.
# Nhấp đúp biểu tượng: phần mềm mở trong cửa sổ riêng như một ứng dụng.
# Lưu ý: công cụ tạo biểu tượng của Windows (WScript.Shell) không ghi được nhiều chữ tiếng Việt có dấu,
# nên tạo với tên tạm không dấu rồi mới đổi sang tên tiếng Việt; hình biểu tượng được chép sang thư mục không dấu.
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

$name = 'Sổ Lãi Lỗ'

# Chép hình biểu tượng sang thư mục không dấu của máy
$iconDir = Join-Path $env:LOCALAPPDATA 'SoLaiLo'
New-Item -ItemType Directory -Force -Path $iconDir | Out-Null
$icon = Join-Path $iconDir 'app.ico'
Copy-Item -LiteralPath (Join-Path $root 'app.ico') -Destination $icon -Force

# Tạo biểu tượng với tên tạm không dấu
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) 'SoLaiLo.lnk'
if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
$shell = New-Object -ComObject WScript.Shell
$lnk = $shell.CreateShortcut($tmp)
if ($browser) {
  $lnk.TargetPath = $browser
  $lnk.Arguments = "--app=$url"
} else {
  $lnk.TargetPath = 'explorer.exe'
  $lnk.Arguments = $url
}
$lnk.IconLocation = "$icon,0"
$lnk.Description = 'So Lai Lo'
$lnk.Save()

# Đưa ra Desktop và đổi sang tên tiếng Việt (lệnh này ghi được chữ có dấu)
$desktop = [Environment]::GetFolderPath('Desktop')
$dest = Join-Path $desktop "$name.lnk"
Move-Item -LiteralPath $tmp -Destination $dest -Force

Write-Host ''
Write-Host 'DA TAO XONG bieu tuong ngoai man hinh Desktop.'
Write-Host 'Nhap dup bieu tuong de mo phan mem.'
Write-Host 'Neu sau nay ban chuyen thu muc phan mem sang cho khac, hay chay lai file nay.'
Write-Host ''
