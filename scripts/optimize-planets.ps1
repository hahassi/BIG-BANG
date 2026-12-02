# 천체 원본 이미지(public/assets/planets/*.png)를 웹용 512px 사본으로 변환한다.
# 원본은 건드리지 않고 public/assets/planets/web/ 에 같은 파일명으로 저장한다.
# 사용법: npm run optimize   (Windows PowerShell 7)
param([int]$Size = 512)

Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'public/assets/planets'
$dst = Join-Path $src 'web'
New-Item -ItemType Directory -Force $dst | Out-Null

Get-ChildItem $src -Filter *.png | ForEach-Object {
    $img = [System.Drawing.Image]::FromFile($_.FullName)
    try {
        $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        $g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
        $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $attr = New-Object System.Drawing.Imaging.ImageAttributes
        $attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
        $rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
        $g.DrawImage($img, $rect, 0, 0, $img.Width, $img.Height, [System.Drawing.GraphicsUnit]::Pixel, $attr)
        $g.Dispose()
        $out = Join-Path $dst $_.Name
        $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
        $bmp.Dispose()
        '{0,-15} {1,7:N0} KB -> {2,6:N0} KB' -f $_.Name, ($_.Length / 1KB), ((Get-Item $out).Length / 1KB)
    } finally {
        $img.Dispose()
    }
}
