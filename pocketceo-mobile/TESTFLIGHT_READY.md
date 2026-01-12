# PocketCEO TestFlight - Ready to Build 🚀

## ✅ All Automated Prep Complete

### What's Been Configured

1. **Vercel AI Server (Production)**
   - URL: `https://server-theos-projects-465811d6.vercel.app`
   - API Health: ✓ Working
   - Anthropic API Key: ✓ Configured
   - Privacy Policy: https://server-theos-projects-465811d6.vercel.app/privacy

2. **Mobile App Configuration**
   - Production API URL: ✓ Updated
   - iOS Privacy Manifests: ✓ Added
   - Build dependencies: ✓ Fixed (npm ci works)
   - EAS Project: ✓ Linked (@theorichardson/pocketceo)
   - Bundle ID: `com.pocketceo.app`
   - Build Number: Remote versioning enabled

3. **Dependencies Fixed**
   - Removed react-native-web (iOS-only build)
   - Removed react-dom (not needed)
   - Added `.npmrc` with `legacy-peer-deps=true`
   - Verified `npm ci` works ✓

---

## 🎯 Next Steps (Interactive - Run These Commands)

### Step 1: Build for TestFlight

Open your terminal and run:

```bash
cd /Users/theorichardson/pocketceo/pocketceo-mobile
eas build --platform ios --profile production
```

**What will happen:**
- Prompt: "Do you want to log in to your Apple account?" → **Yes**
- Enter your Apple ID email and password
- Complete 2FA verification on your device
- EAS will automatically generate:
  - Distribution certificate
  - Provisioning profile
  - Push notification keys

Build time: **15-30 minutes**

### Step 2: Submit to TestFlight

After the build completes successfully:

```bash
eas submit --platform ios --latest
```

This uploads the build to App Store Connect.

### Step 3: Configure TestFlight in App Store Connect

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Navigate to **TestFlight** tab
3. Click on your build when it appears (processing takes ~5-10 min)
4. Complete **Beta App Information**:
   - **Privacy Policy URL**: `https://server-theos-projects-465811d6.vercel.app/privacy`
   - **Contact Email**: Your email address
   - **Feedback Email**: Your email address

5. **Add Testers**:
   - **Internal Testing**: Add yourself and trusted testers (instant access, max 100)
   - **External Testing**: Create a group for your 25-100 beta testers
     - First build requires Apple review (~24-48 hours)
     - Subsequent builds are instant

---

## 📋 App Store Connect Checklist

### Beta App Information
- [ ] Privacy Policy URL added
- [ ] Contact/Feedback email added
- [ ] Beta App Description written
- [ ] What to Test notes for this build

### App Information (One-time Setup)
Go to **App Information** tab:
- [ ] App Name: "PocketCEO"
- [ ] Subtitle: (optional) e.g., "CEO Simulation Game"
- [ ] Primary Language: English
- [ ] Category: Games → Simulation
- [ ] Age Rating: Complete questionnaire

### Testers
- [ ] Internal testers added (for immediate testing)
- [ ] External testing group created
- [ ] Test instructions provided

---

## 🔍 What to Tell Testers

When inviting testers, include:

**Subject**: PocketCEO Beta - TestFlight Invitation

**Message**:
```
Welcome to the PocketCEO beta!

You're testing a CEO simulation game where every decision matters. Build your company from startup to unicorn through strategic choices.

KEY FEATURES TO TEST:
- Core gameplay loop (making decisions)
- AI-powered deliberation tools (Learn More, Simulate Paths, Consult Team)
- Save/load functionality
- UI/UX smoothness
- Any bugs or crashes

IMPORTANT:
- Game saves locally on your device only
- If you delete the app, you'll lose your progress
- No account required

FEEDBACK WANTED:
- Is the game engaging?
- Are the AI insights helpful?
- Any confusing moments?
- Performance issues?

Report issues via TestFlight or email: [your email]

Thank you for testing! 🚀
```

---

## 🐛 Troubleshooting

### Build Fails with "Apple authentication failed"
- Make sure you have an active Apple Developer Program membership ($99/year)
- Check that 2FA is enabled on your Apple ID
- Try: `eas credentials` to manually configure

### Build Succeeds but Submit Fails
- Verify your bundle ID `com.pocketceo.app` is registered in Apple Developer Portal
- Make sure the app exists in App Store Connect
- Check: `eas submit --platform ios --latest --verbose`

### TestFlight Build Shows "Missing Compliance"
- This is normal for first builds
- In App Store Connect: Build → Export Compliance → "None of the algorithms mentioned above"

### Need to Update Privacy Policy
- Edit: `/Users/theorichardson/pocketceo/server/privacy.html`
- Deploy: `cd /Users/theorichardson/pocketceo/server && vercel --prod`

---

## 📱 Privacy Policy URL

**Production URL**: https://server-theos-projects-465811d6.vercel.app/privacy

This covers:
- Local data storage (AsyncStorage)
- AI features (minimal data sent, not stored)
- No personal information collection
- Anthropic Claude API usage

---

## 🔄 Future Builds

After the first build, subsequent builds are easier:

```bash
# Build and submit in one command
cd /Users/theorichardson/pocketceo/pocketceo-mobile
eas build --platform ios --profile production --auto-submit
```

Credentials will be cached, so you won't need to log in again.

---

## ✨ You're Ready!

Everything is configured. Just run:

```bash
cd /Users/theorichardson/pocketceo/pocketceo-mobile
eas build --platform ios --profile production
```

And follow the prompts to authenticate with Apple. Good luck with your launch! 🎉



