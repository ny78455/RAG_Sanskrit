
# Sanskrit Document Question Answering System  
### CPU-Only Retrieval-Augmented Generation (RAG) Web App

This application allows users to upload or use Sanskrit PDF documents and ask questions in Sanskrit or English.  
The system retrieves relevant Sanskrit context using semantic embeddings and returns accurate answers in both Sanskrit and English using Gemini.

## App Link
https://ai.studio/apps/drive/1NR44VYjy_uvwJfSRpLHwp0pPRoLn_aaj?fullscreenApplet=true

## Features
- CPU-only inference
- Sanskrit PDF ingestion
- Semantic retrieval with MiniLM embeddings
- Bilingual answers (Sanskrit + English)

## Installation

1. npm install
2. Create .env.local with GEMINI_API_KEY
3. node server.js
4. npm run dev
5. Open http://localhost:3000