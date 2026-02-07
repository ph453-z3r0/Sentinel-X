#!/bin/bash

echo "🚀 Setting up Sentinel X Mobile Environment..."

# 1. Install Dependencies
echo "📦 Installing Dependencies..."
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Build Web App
echo "🏗️ Building Web Assets..."
npm run build

# 3. Initialize Capacitor
echo "📱 Initializing Mobile Engine..."
npx cap init SentinelX io.sentinelx.app --web-dir dist

# 4. Add Android
echo "🤖 Adding Android Platform..."
npx cap add android

echo "✅ Setup Complete!"
echo "👉 Now open Android Studio: npx cap open android"
echo "👉 Or build APK directly: cd android && ./gradlew assembleDebug"
