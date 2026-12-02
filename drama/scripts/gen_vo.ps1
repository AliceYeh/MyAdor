$ErrorActionPreference = 'Stop'

# Load WinRT SpeechSynthesis and StorageStreams
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType=WindowsRuntime]

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function Await-WinRT($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    return $netTask.Result
}

$projectRoot = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $projectRoot 'ep01_audio'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$voices = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices

$voiceMale = $voices | Where-Object { $_.DisplayName -like '*Zhiwei*' } | Select-Object -First 1
$voiceFemale = $voices | Where-Object { $_.DisplayName -like '*Yating*' } | Select-Object -First 1
$voiceNarrator = $voices | Where-Object { $_.DisplayName -like '*Hanhan*' } | Select-Object -First 1

if (-not $voiceMale) { $voiceMale = $voices | Where-Object { $_.Language -like 'zh*' } | Select-Object -First 1 }
if (-not $voiceFemale) { $voiceFemale = $voiceMale }
if (-not $voiceNarrator) { $voiceNarrator = $voiceFemale }

$lines = @(
    @{
        file = 'vo_01_narrator.wav'
        voice = $voiceNarrator
        ssml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW"><prosody rate="+8%" pitch="-2%">大雪之夜，<break time="140ms"/>她視若珍寶的古玉佩，<break time="120ms"/>被狠狠摔進雪裡。</prosody></speak>'
    },
    @{
        file = 'vo_02_xiaolin.wav'
        voice = $voiceMale
        ssml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW"><prosody rate="-6%" pitch="-8%">誰准你們，<break time="180ms"/>讓她跪在雪裡？</prosody></speak>'
    },
    @{
        file = 'vo_03_narrator.wav'
        voice = $voiceNarrator
        ssml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW"><prosody rate="-4%" pitch="-2%">那枚玉佩，<break time="260ms"/>他苦尋了整整五年。</prosody></speak>'
    },
    @{
        file = 'vo_04_zhixia.wav'
        voice = $voiceFemale
        ssml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW"><prosody rate="-10%" pitch="+2%">先生，<break time="240ms"/>我們認識嗎？</prosody></speak>'
    },
    @{
        file = 'vo_05_xiaolin.wav'
        voice = $voiceMale
        ssml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW"><prosody rate="-10%" pitch="-10%">這一次，<break time="240ms"/>我不會再弄丟你了。</prosody></speak>'
    }
)

foreach ($item in $lines) {
    $synth.Voice = $item.voice
    $stream = Await-WinRT ($synth.SynthesizeSsmlToStreamAsync($item.ssml)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
    $size = [uint32]$stream.Size
    $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
    $null = Await-WinRT ($reader.LoadAsync($size)) ([uint32])
    $bytes = New-Object byte[] $size
    $reader.ReadBytes($bytes)
    $outPath = Join-Path $outDir $item.file
    [System.IO.File]::WriteAllBytes($outPath, $bytes)
    $reader.Dispose()
    $stream.Dispose()
    $byteRate = [BitConverter]::ToUInt32($bytes, 28)
    $durSec = if ($byteRate -gt 0) { [Math]::Round(($bytes.Length - 44) / $byteRate, 2) } else { 0 }
    Write-Output "SAVED $($item.file) | dur=${durSec}s | voice=$($item.voice.DisplayName)"
}
$synth.Dispose()
