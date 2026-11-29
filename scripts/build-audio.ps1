$ErrorActionPreference = 'Stop'
Push-Location "$PSScriptRoot/.."
try {
    Add-Type -AssemblyName System.Speech
    $toeflVoice = New-Object System.Speech.Synthesis.SpeechSynthesizer
    $toeflVoice.SelectVoice('Microsoft Zira Desktop')
    $toeflVoice.Rate = -1
    $toeflAudioOutput = New-Item -ItemType Directory -Path './dist/audio' -Force
    $toeflAudioFormat = [System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(
        24000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,
        [System.Speech.AudioFormat.AudioChannel]::Mono
    )
    $toeflPrompts = node --input-type=module -e 'import { questions } from "./dist/bank.js"; console.log(JSON.stringify(questions.filter(question => question.audio)));' | ConvertFrom-Json
    foreach ($toeflPrompt in $toeflPrompts) {
        $toeflFile = Join-Path $toeflAudioOutput.FullName ($toeflPrompt.id + '.wav')
        $toeflVoice.SetOutputToWaveFile($toeflFile, $toeflAudioFormat)
        $toeflVoice.Speak($toeflPrompt.audio)
        $toeflVoice.SetOutputToNull()
    }
} finally {
    if ($toeflVoice) { $toeflVoice.Dispose() }
    Pop-Location
}
