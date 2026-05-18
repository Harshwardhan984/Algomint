# Algomint Technologies — Dataflow & Workflow Reference

**Prepared for internal team use.**

---

## 1. Project Overview

Algomint Technologies is a coding training and internship platform. The product is a single-page marketing + enrollment website with an integrated payment flow.

**Live stack:**
- Frontend: React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion
- Backend: Node.js + Express (CommonJS)
- Database: MongoDB (Mongoose ODM) + CSV backup
- Auth: JWT (JSON Web Token) stored in `localStorage`

---

## 2. Repository Structure

```
D:\Algomint\
├── algomint-ui\          ← Frontend (Vite + React)
│   ├── src\
│   │   ├── App.tsx       ← All page sections + PaymentPage + SignupNudge
│   │   ├── AuthPage.tsx  ← Sign In / Create Account modal
│   │   ├── index.css     ← Tailwind base + component classes
│   │   └── main.tsx      ← React root
│   ├── tailwind.config.cjs
│   ├── index.html
│   ├── logo.png
│   ├── picture.png       ← Trainer photo (Rajvardhan Mane)
│   └── pay.jpeg          ← UPI QR code image
│
└── backend\
    ├── server.cjs        ← Express API server (port 5000)
    ├── enrollments.csv   ← CSV backup of all submissions
    └── package.json
```

---

## 3. Frontend Component Tree

```
App                          ← Root. Owns: isLoggedIn, authOpen, paymentData
│
├── [if paymentData set]
│   └── PaymentPage          ← Full-page checkout (replaces everything below)
│
└── [otherwise]
    ├── MainApp
    │   ├── Navbar           ← Sign In / Logout button (auth-aware)
    │   ├── Hero             ← Headline + trainer credential card
    │   ├── Courses          ← 3 course cards
    │   │   └── CourseDetailsModal   ← Overlay with full curriculum
    │   ├── WhyUs            ← 6 feature cards (specific facts)
    │   ├── DailyFormat      ← 5-step numbered daily schedule
    │   ├── Pricing          ← 3 pricing tiers (₹999 / ₹1,999 / ₹2,999)
    │   ├── Trainer          ← Rajvardhan Mane profile
    │   ├── Enroll           ← Registration form → triggers PaymentPage
    │   └── ContactFooter    ← Contact info + social links
    │
    ├── AuthPage             ← Modal overlay (Sign In / Create Account)
    └── SignupNudge          ← Timed popup (210 sec, once per visitor)
```

---

## 4. Page Sections (in order)

| Section | ID | Purpose |
|---|---|---|
| Hero | `#home` | Headline, CTAs, trainer card |
| Courses | `#courses` | 3 course cards with modal details |
| Why Us | `#why-us` | 6 specific program benefits |
| Daily Format | `#format` | 5-step daily learning structure |
| Pricing | `#pricing` | Flat pricing tiers |
| Trainer | `#trainer` | Instructor profile |
| Enroll | `#enroll` | Registration form |
| Footer | `#contact` | Contact details and links |

---

## 5. Authentication Flow

### Sign Up (Create Account)

```
User fills name / email / password
        ↓
POST http://localhost:5000/signup
        ↓
Backend hashes password with bcrypt (salt rounds: 10)
        ↓
Saves User document to MongoDB { name, email, hashedPassword }
        ↓
Returns { message: "User registered" }
        ↓
AuthPage switches to Sign In tab automatically
```

### Sign In

```
User fills email / password
        ↓
POST http://localhost:5000/login
        ↓
Backend finds user by email
If not found → 400 "User not found"
        ↓
bcrypt.compareSync(password, storedHash)
If mismatch → 400 "Wrong password"
        ↓
jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" })
        ↓
Returns { token, email }
        ↓
Frontend stores token in localStorage ("token")
        ↓
setIsLoggedIn(true) → AuthModal closes → Navbar shows Logout button
```

### Auth State on Page Load

```
App mounts
        ↓
useState(!!localStorage.getItem("token"))
        ↓
true  → MainApp renders (user sees home page)
false → MainApp still renders, Sign In button shown in Navbar
```

### Logout

```
User clicks Logout
        ↓
localStorage.removeItem("token")
        ↓
setIsLoggedIn(false)
        ↓
Navbar reverts to Sign In button
```

---

## 6. Enrollment & Payment Flow

### Step 1 — Fill Enroll Form

```
User fills: Full Name, Email, Phone, Course(s), Message
Optional: Ability Support Program checkbox
        ↓
Client-side validation (all fields validated on submit):
  - Name: non-empty
  - Email: regex /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  - Phone: regex /^(\+91[\-\s]?)?[6-9]\d{9}$/ (Indian mobile)
  - Course: at least one selected
  - If Ability Support checked → acknowledgment checkbox required
        ↓
If not logged in → Auth modal opens (user must sign in first)
        ↓
On validation pass → onProceedToPayment(formData) called
        ↓
App sets paymentData state → PaymentPage renders (nothing saved to DB yet)
```

### Step 2 — Payment Page

```
PaymentPage receives: { name, email, phone, courses[], message,
                        abilitySupport, acknowledged }

Total calculated:
  1 course  → ₹999
  2 courses → ₹1,999
  3 courses → ₹2,999

Page sections:
  1. Order Summary   — course names + total amount
  2. Pay via UPI     — blurred QR, Show QR button starts 5-min timer
  3. Confirm via Form — mandatory Google Form link (opens in new tab)
  4. Screenshot Upload — mandatory image < 1MB
  5. Note + Contact  — verification info, phone, WhatsApp
  6. Confirm Payment button
```

### Step 3 — QR Timer Logic

```
User clicks "Show QR"
        ↓
setShowQR(true), setTimeLeft(300), setTimerActive(true)
        ↓
useEffect runs setInterval every 1 second: timeLeft - 1
        ↓
At timeLeft === 0:
  setShowQR(false)  ← QR blurs again
  setTimerActive(false)
  "Show QR" button reappears
```

### Step 4 — Confirm Payment

```
User clicks "Confirm Payment"
        ↓
Check 1: formClicked === false?
  → setFormError(true), highlight "Confirm via Form" section red, stop
        ↓
Check 2: screenshot === null?
  → show "Please attach your payment screenshot", stop
        ↓
Convert screenshot File → base64 string (FileReader.readAsDataURL)
        ↓
POST http://localhost:5000/payment-confirm
Headers: { Authorization: localStorage.getItem("token") }
Body: { name, email, phone, course[], message, abilitySupport,
        acknowledged, amount, paymentScreenshot (base64) }
        ↓
authMiddleware validates JWT token
        ↓
Backend saves Enrollment document to MongoDB
Backend appends row to enrollments.csv
        ↓
Response: { message: "Payment confirmation received" }
        ↓
setSubmitted(true) → Success screen shown
```

---

## 7. Backend API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/signup` | None | Create account |
| POST | `/login` | None | Authenticate, return JWT + email |
| POST | `/enroll` | JWT | Legacy enrollment (no payment) |
| POST | `/payment-confirm` | JWT | Enrollment + screenshot upload |
| GET | `/enrollments` | None | List all enrollments (JSON) |
| GET | `/enrollments.csv` | None | Download CSV of all enrollments |

**Auth Middleware:**
```
Request headers.authorization
        ↓
jwt.verify(token, JWT_SECRET)
        ↓
Valid   → req.user = decoded, next()
Invalid → 401 "Invalid token"
Missing → 401 "No token"
```

---

## 8. Database Schemas (MongoDB)

### User

```js
{
  name:     String,
  email:    String (unique),
  password: String (bcrypt hash)
}
```

### Enrollment

```js
{
  name:              String,
  email:             String,
  phone:             String,
  course:            [String],          // array: ["python", "dsa-cpp", ...]
  message:           String,
  abilitySupport:    Boolean,
  acknowledged:      Boolean,           // Ability Support terms accepted
  amount:            Number,            // 999 / 1999 / 2999
  paymentScreenshot: String,            // base64 data-URL of the screenshot
  paymentStatus:     String,            // "pending" → "verified" manually
  createdAt:         Date (default: now)
}
```

**paymentStatus lifecycle:**
```
"pending"  → submission received, not yet verified
"verified" → admin has confirmed the UPI payment manually
```

---

## 9. CSV Backup (enrollments.csv)

Every enrollment is also appended to `backend/enrollments.csv` as a fallback.

**Columns:**
```
Date, Time, Name, Email, Phone, Course, Message,
AbilitySupport, Acknowledged, Amount, PaymentStatus
```

View via browser while backend is running:
```
http://localhost:5000/enrollments.csv
```

Or query MongoDB directly:
```
mongosh enrollmentsDB --eval "db.enrollments.find().toArray()"
```

---

## 10. Signup Nudge (Timed Popup)

```
Visitor arrives at the site
        ↓
localStorage["algomint_first_visit"] set to Date.now() (once, persists)
        ↓
useEffect calculates remaining = max(0, 210000 - (now - firstVisit))
        ↓
setTimeout(showPopup, remaining)
        ↓
After 210 seconds total wall-clock time (survives reloads):
  Popup shown → "Sign in or create an account..."
        ↓
User clicks "Sign In / Register" → opens AuthModal, sets nudge shown flag
User clicks "OK"                → dismissed, sets nudge shown flag
        ↓
localStorage["algomint_nudge_shown"] = "1"
        ↓
Popup never shown again on this browser

Suppressed entirely if: user is already logged in at any point
```

---

## 11. Pricing Logic

| Courses selected | Total |
|---|---|
| 1 | ₹999 |
| 2 | ₹1,999 |
| 3 | ₹2,999 |

Calculated client-side in `calcTotal(courses: string[])` and sent as `amount` to the backend. The backend stores it but does not re-calculate (trust the client since it's auth-gated).

---

## 12. Ability Support Program

- Student checks "Apply for Ability Support Program"
- Terms expand: pay 100% upfront, receive 50% refund on course completion
- Student must tick acknowledgment checkbox to proceed
- `abilitySupport: true` and `acknowledged: true` are saved to the enrollment document
- No automatic discount is applied — verification and refund are handled manually

---

## 13. Environment Setup (local dev)

**Backend:**
```bash
cd backend
node server.cjs         # runs on http://localhost:5000
# Requires MongoDB service running on 127.0.0.1:27017
# Start MongoDB: net start MongoDB  (admin terminal)
```

**Frontend:**
```bash
cd algomint-ui
npm run dev             # runs on http://localhost:5173 (or similar)
```

---

## 14. Key localStorage Keys

| Key | Value | Purpose |
|---|---|---|
| `token` | JWT string | Auth token — presence means logged in |
| `algomint_first_visit` | Unix timestamp (ms) | Tracks when visitor first landed |
| `algomint_nudge_shown` | `"1"` | Prevents nudge popup from showing again |

---

*Last updated: May 2026*
