# Mobile App Testing - Quick Start Guide

## 🚀 Current Status
✅ **Backend Running**: http://localhost:5000  
✅ **Mobile App Running**: Expo Metro Bundler Active  
✅ **Date**: November 6, 2025

---

## 📱 How to Test

### Option 1: iOS Simulator (Recommended for Mac)
```bash
# The app is already running, press 'i' in the terminal
# Or run:
cd mobile
npm start
# Then press 'i' to open iOS simulator
```

### Option 2: Physical Device (Android/iOS)
1. Install **Expo Go** app from App Store/Play Store
2. Scan the QR code shown in terminal
3. App will load on your device

### Option 3: Web Browser
```bash
# Press 'w' in the terminal or run:
cd mobile
npm start
# Then press 'w' to open in browser
```

---

## 🧪 Quick Test Flow (5 Minutes)

### 1. Registration Test (2 min)
```
1. Launch app → Should see Welcome screen
2. Tap "Create Account"
3. Fill in:
   - Full Name: Test User
   - Email: testuser@example.com
   - Phone: +2348123456789
   - Password: Test@123456
   - Confirm Password: Test@123456
4. Check "I agree to terms"
5. Tap "Create Account"
6. Should see verification screen
```

### 2. Login Test (1 min)
```
1. Navigate back to Welcome
2. Tap "Sign In"
3. Enter:
   - Email: admin@farminvest.com
   - Password: Admin@123456
4. Tap "Sign In"
5. Should navigate to Home screen
```

### 3. Browse Products (1 min)
```
1. Tap "Invest" tab (2nd icon)
2. Should see list of products
3. Tap any product
4. View product details
5. Check investment calculator works
```

### 4. Wallet Test (1 min)
```
1. Tap "Wallet" tab (3rd icon)
2. Should see wallet balance
3. Tap "Fund Wallet"
4. Enter amount: 10000
5. View payment options
```

---

## 🔑 Test Credentials

### Admin Account (Full Access)
```
Email: admin@farminvest.com
Password: Admin@123456
```

### Regular User Account (Create New)
```
Email: testuser@example.com
Password: Test@123456
Phone: +2348123456789
```

### Test Payment Card (Paystack)
```
Card Number: 4084 0840 8408 4081
CVV: 408
Expiry: 12/25
PIN: 0000
OTP: 123456
```

---

## 🐛 Common Issues & Fixes

### Issue: App won't load
**Fix:**
```bash
# Clear cache and restart
cd mobile
npm start -- --clear
```

### Issue: Can't connect to backend
**Check:**
```bash
# Verify backend is running
lsof -i :5000

# If not running, start it:
cd backend
npm start
```

### Issue: "Network Error" on device
**Fix:**
```bash
# Update .env in mobile folder with your local IP:
EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:5000/api

# Find your IP:
ifconfig | grep "inet " | grep -v 127.0.0.1
```

### Issue: Dependencies warning
**Fix:**
```bash
cd mobile
npx expo install --fix
```

---

## 📊 What to Test

### ✅ Critical Features (Must Work)
- [x] App launches successfully
- [ ] User registration
- [ ] User login
- [ ] Browse products
- [ ] View product details
- [ ] Create investment
- [ ] View wallet
- [ ] Fund wallet
- [ ] Transaction history

### 🔄 Real-time Features
- [ ] Notifications
- [ ] Wallet balance updates
- [ ] Investment status changes

### 🎨 UI/UX Check
- [ ] Smooth navigation
- [ ] Loading states
- [ ] Error messages
- [ ] Form validations
- [ ] Responsive layouts

---

## 🎯 Test Scenarios

### Scenario 1: Complete Investment Flow (Happy Path)
```
1. Login as user
2. Browse marketplace
3. Select product
4. Calculate investment
5. Create investment
6. View investment in portfolio
7. Check wallet balance deducted
8. Receive notification
```

### Scenario 2: Wallet Management
```
1. View current balance
2. Fund wallet (₦10,000)
3. Complete payment
4. Verify balance updated
5. View transaction history
6. Add bank account
7. Request withdrawal
8. Check pending status
```

### Scenario 3: Profile & KYC
```
1. View profile
2. Edit profile details
3. Upload profile picture
4. Start KYC verification
5. Upload documents
6. Check verification status
7. Update notification settings
8. Change password
```

---

## 📸 Screenshot Checklist

Take screenshots of:
- [ ] Welcome screen
- [ ] Registration screen
- [ ] Login screen
- [ ] Home dashboard
- [ ] Marketplace listing
- [ ] Product details
- [ ] Investment creation
- [ ] Wallet screen
- [ ] Transaction history
- [ ] Profile screen

---

## 📝 Bug Report Template

```markdown
**Bug Title**: [Brief description]

**Severity**: Critical / High / Medium / Low

**Steps to Reproduce**:
1. 
2. 
3. 

**Expected Result**: 
What should happen

**Actual Result**: 
What actually happened

**Screenshots**: 
Attach if available

**Device Info**:
- Device: iPhone 16 Pro / Android / Web
- OS: iOS 17.0 / Android 14 / Browser
- App Version: 1.0.0

**Additional Notes**: 
Any other relevant information
```

---

## 🎮 Interactive Testing Commands

While the Expo dev server is running, you can press:

```
› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web
› Press r │ reload app
› Press m │ toggle menu
› Press j │ open debugger
› Press ? │ show all commands
```

---

## 🔍 Monitoring

### Watch Backend Logs
```bash
# In a new terminal
cd backend
tail -f logs/combined.log
```

### Watch Mobile Logs
- Metro bundler console (where you ran `npm start`)
- Device/Simulator console
- Expo Dev Tools (opens automatically)

---

## ✅ Testing Completion

### Quick Test Complete When:
- [ ] Can register new user
- [ ] Can login successfully
- [ ] Can browse products
- [ ] Can view product details
- [ ] Can navigate all tabs
- [ ] No crash bugs found
- [ ] UI looks good

### Full Test Complete When:
- [ ] All 150+ test cases passed (see MOBILE_APP_TESTING_GUIDE.md)
- [ ] All critical bugs fixed
- [ ] Documentation updated
- [ ] Screenshots captured

---

## 📚 Resources

- **Full Testing Guide**: `/MOBILE_APP_TESTING_GUIDE.md`
- **Backend API Docs**: `/backend/API_DOCUMENTATION.md`
- **Screens Documentation**: `/mobile/SCREENS_IMPLEMENTATION.md`
- **Enhancement Features**: `/mobile/ENHANCEMENT_FEATURES.md`

---

## 🆘 Need Help?

1. Check Metro bundler logs in terminal
2. Check backend logs in `/backend/logs/`
3. Use React Native Debugger (press 'j')
4. Check Expo Dev Tools in browser
5. Review this guide's troubleshooting section

---

**Pro Tip**: Start with the 5-minute quick test flow to verify basic functionality, then move to comprehensive testing using the full guide.

**Last Updated**: November 6, 2025  
**Status**: Ready for Testing ✅
