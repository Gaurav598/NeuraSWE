# Pull the Ollama chat + embedding models for NeuraSWE on Windows.
param(
    [string]$ChatModel = $(if ($env:OLLAMA_CHAT_MODEL) { $env:OLLAMA_CHAT_MODEL } else { "qwen2.5-coder:7b" }),
    [string]$EmbedModel = $(if ($env:OLLAMA_EMBED_MODEL) { $env:OLLAMA_EMBED_MODEL } else { "nomic-embed-text" })
)

$ErrorActionPreference = "Stop"
Write-Host "Pulling embedding model: $EmbedModel"
ollama pull $EmbedModel
if ($LASTEXITCODE -ne 0) {
    throw "Failed to pull $EmbedModel"
}

Write-Host "Pulling chat model: $ChatModel"
ollama pull $ChatModel
if ($LASTEXITCODE -ne 0) {
    throw "Failed to pull $ChatModel"
}

Write-Host "Done." -ForegroundColor Green
