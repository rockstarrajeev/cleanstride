# CleanStride

An open-source walk tracking app built with React Native (Expo) and Supabase.

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
To make the Google SSO and Database work, you need to connect the app to your Supabase project.

Create a `.env` file in the root of the project with the following:
```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Google SSO Configuration
Since we are using **Expo AuthSession** with Google, you need to configure OAuth credentials in both Google Cloud Console and Supabase:

1. **Google Cloud Console**:
   - Create Web, iOS, and Android OAuth client IDs.
2. **Supabase Dashboard**:
   - Go to Authentication -> Providers -> Google.
   - Enter your Web Client ID and Secret.
3. **App Code**:
   - Open `src/screens/AuthScreen.js`.
   - Replace the `webClientId`, `iosClientId`, and `androidClientId` placeholders with your actual Client IDs from Google.

### 4. Running the App
Start the Expo development server:
```bash
npx expo start
```
You can scan the QR code with the **Expo Go** app on your Android or iOS device to test the app in realtime.
