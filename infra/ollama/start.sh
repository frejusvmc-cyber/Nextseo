#!/bin/bash
set -e

# Lance Ollama en arrière-plan
ollama serve &
SERVE_PID=$!

# Attend que le serveur soit prêt
echo "Attente du démarrage d'Ollama..."
sleep 20

# Pull le modèle (ignoré si déjà présent)
echo "Pull du modèle ${OLLAMA_MODEL:-qwen2:0.5b}..."
ollama pull "${OLLAMA_MODEL:-qwen2:0.5b}"

echo "Ollama prêt sur le port 11434"

# Attend la fin du processus principal
wait $SERVE_PID
