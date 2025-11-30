# 🔍 Debug Guide - Verification Modal

## 🎯 Ano ang Problema?

Hindi lumalabas yung verification modal after clicking "Create Account"

## ✅ Ano ang Dapat Mangyari?

1. Click "Create Account" button
2. Loading spinner (sandali lang)
3. **MODAL DAPAT LUMABAS** ✨
   - May email verification form
   - 6-digit code input
   - Timer countdown (10 minutes)
   - Resend code button

---

## 🧪 Paano Mag-test?

### Step 1: Open Browser Console (F12)
Press **F12** key sa browser

### Step 2: Go to Console Tab
Click "Console" tab

### Step 3: Try Registration
1. Fill form:
   - Name: (any name)
   - Email: neilarguelles19@gmail.com
   - Role: Customer
   - Password: test123
   - Confirm: test123

2. Click "**Create Account**"

### Step 4: Check Console Logs
Dapat makita mo:
```
🚀 Starting registration process...
Name: (your name)
Email: neilarguelles19@gmail.com
Role: customer
📨 Calling sendVerificationCode...
📧 Sending verification code to: neilarguelles19@gmail.com
✅ Code sent successfully: {...}
🔓 Opening verification modal...
📱 Modal state: true
⏱️ Timer started
✅ Verification code sent, modal should be visible now
```

---

## 📋 Kung Lumabas ang Modal - PERFECT! ✅

Modal should show:
- ✉️ Email icon (purple gradient)
- "Verify Your Email" title
- Your email address
- ⏱️ Timer: 10:00 (counting down)
- 📝 6-digit code input box
- 🟢 Green success message: "Verification code sent!"
- 🔵 Big purple button: "Verify & Create Account"
- 🔄 "Resend Code" link at bottom

---

## 🎨 Modal Features

### Code Input Field:
```
┌────────────────────┐
│     000000         │  ← Type 6-digit code here
└────────────────────┘
```
- Large, centered text
- Only accepts numbers (0-9)
- Max 6 digits
- Auto-formatted

### Timer Display:
```
⏱️ Code expires in: 9:45
```
- Counts down from 10:00
- Updates every second
- When reaches 0:00 → code expires

### Resend Code Button:
```
Didn't receive the code?
[Resend Code] ← Click here
```
- Sends new code
- Resets timer to 10:00
- Shows new success message

---

## 🐛 If Modal NOT Showing

### Check Console for Errors:
Look for RED error messages

### Common Issues:

**1. Modal state is false**
```
📱 Modal state: false  ← BAD!
```
Should be:
```
📱 Modal state: true   ← GOOD!
```

**2. API Error**
```
❌ Error sending verification code: ...
```
Check backend is running

**3. No logs at all**
- Hard refresh: Ctrl + Shift + R
- Check if file is saved
- Restart dev server

---

## 🔄 After Modal Shows

### 1. Check Your Email
- Open Gmail: neilarguelles19@gmail.com
- Subject: "Email Verification Code - TechTrack"
- Find 6-digit code (e.g., 603535)

### 2. Enter Code
- Type code in modal input
- Or paste it
- Code accepts only 6 digits

### 3. Click "Verify & Create Account"
- Button becomes disabled if code not 6 digits
- Shows loading spinner while verifying
- On success: account created + auto-login!

### 4. Resend Code (if needed)
- Click "Resend Code" at bottom
- New code sent to email
- Timer resets to 10:00
- Previous code becomes invalid

---

## ✅ Expected Flow

```
Fill Form
   ↓
Click "Create Account"
   ↓
[Loading...]
   ↓
📧 Code sent to email
   ↓
✨ MODAL APPEARS ✨
   ↓
Check email for code
   ↓
Enter 6-digit code
   ↓
Click "Verify & Create Account"
   ↓
✅ Account created!
   ↓
Auto-login
   ↓
Redirect to dashboard
```

---

## 🎯 What to Test

### Test 1: Modal Appearance ✨
- [ ] Modal shows after clicking "Create Account"
- [ ] Email address displayed correctly
- [ ] Timer shows 10:00 and starts counting
- [ ] Success message is green
- [ ] Code input is large and centered

### Test 2: Code Input 📝
- [ ] Can type numbers (0-9)
- [ ] Cannot type letters
- [ ] Max 6 digits
- [ ] Verify button disabled until 6 digits entered

### Test 3: Timer ⏱️
- [ ] Starts at 10:00
- [ ] Counts down every second
- [ ] Shows format MM:SS

### Test 4: Resend Code 🔄
- [ ] "Resend Code" button visible
- [ ] Clicking sends new code
- [ ] Shows "Sending..." while loading
- [ ] Timer resets to 10:00
- [ ] Success message updates

### Test 5: Verification ✅
- [ ] Enter valid code
- [ ] Click "Verify & Create Account"
- [ ] Shows loading state
- [ ] Account created
- [ ] Auto-login works
- [ ] Redirects to correct dashboard

### Test 6: Error Handling ❌
- [ ] Wrong code shows error message
- [ ] Expired code shows error message
- [ ] Error message is red
- [ ] Can try again with correct code

---

## 🚀 Try It NOW!

1. **Hard refresh page**: Ctrl + Shift + R
2. **Open console**: F12
3. **Fill registration form**
4. **Click "Create Account"**
5. **Watch console logs**
6. **Modal should appear!** ✨

---

**Modal code is ready! Just test it! 🎉**
