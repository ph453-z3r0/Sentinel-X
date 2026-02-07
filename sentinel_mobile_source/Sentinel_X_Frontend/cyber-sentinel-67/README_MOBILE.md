# Mobile App Build Guide (Android)

## Prerequisite
To build the APK, you need a machine with:
1.  **Node.js v22+** (LTS Recommended)
2.  **Android Studio** (with Android SDK and Command Line Tools)
3.  **Java JDK 17+**

## Step 1: Prepare the Project
Copy the `Sentinel_X_Frontend/cyber-sentinel-67` folder to your local machine.

## Step 2: Initialize Mobile Engine
Run the included helper script (or these commands manually):

```bash
# Install dependencies
npm install

# Build the web app
npm run build

# Add Android Platform
npx cap add android
```

## Step 3: Build APK
Once the `android` folder is created:

### Option A: Via Android Studio (Recommended)
1.  Run `npx cap open android`.
2.  Wait for Gradle sync to finish.
3.  Go to **Build > Build Bundle(s) / APK(s) > Build APK**.
4.  The APK will be generated in `android/app/build/outputs/apk/debug/app-debug.apk`.

### Option B: Via Command Line
```bash
cd android
./gradlew assembleDebug
```

## Troubleshooting
- **Node Version Error**: If `npx cap` complains about Node version, update Node using `nvm install 22`.
- **SDK Missing**: Ensure `ANDROID_HOME` environment variable is set.
