# Makes small PNG copies of pictures, for the Wallpaper window's thumbnails on Windows.
#
#   powershell -File shrink.ps1 <height> <picture> <small copy> [<picture> <small copy> ...]
#
# A picture that can't be read is skipped, and main.js copies it whole instead.
param([int]$Height, [Parameter(ValueFromRemainingArguments = $true)][string[]]$Files)

Add-Type -AssemblyName PresentationCore

for ($i = 0; $i + 1 -lt $Files.Count; $i += 2) {
  $stream = $null
  try {
    $stream = [IO.File]::OpenRead($Files[$i])
    $picture = New-Object Windows.Media.Imaging.BitmapImage
    $picture.BeginInit()
    $picture.CacheOption = 'OnLoad'
    $picture.DecodePixelHeight = $Height # the width follows, so the shape stays the same
    $picture.StreamSource = $stream
    $picture.EndInit()

    $png = New-Object Windows.Media.Imaging.PngBitmapEncoder
    $png.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($picture))
    # Built in memory first, so a picture that fails halfway leaves no broken file behind.
    $bytes = New-Object IO.MemoryStream
    $png.Save($bytes)
    [IO.File]::WriteAllBytes($Files[$i + 1], $bytes.ToArray())
  } catch {
    [Console]::Error.WriteLine("$($Files[$i]): $($_.Exception.Message)")
  } finally {
    if ($stream) { $stream.Dispose() }
  }
}
