# ✈️ BagitUp — AI-Powered Gen-Z Travel Platform

<div align="center">

![BagItUp](https://img.shields.io/badge/BagitUp-Travel%20Smarter-016B61?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Active-brightgreen?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=for-the-badge&logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?style=for-the-badge&logo=mongodb)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**Plan smarter, pack lighter, travel better.** ✈️

[Features](#-features) · [Quick Start](#-quick-start) · [Tech Stack](#-tech-stack) · [API Docs](#-api-documentation) · [Contributing](#-contributing)

</div>

---

## ✨ Features

- 🤖 **AI-Powered Itineraries** — Groq LLM generates personalised day-by-day plans in under 10 seconds
- 🌍 **City Guide** — Hero photo gallery (Pexels), attractions, local food, safety & transport tips
- 🎒 **Smart Packing Lists** — Gear recommendations tailored to your destination
- 📅 **Local Intelligence** — Etiquette, safety, phrasebooks and insider knowledge
- 🏨 **Bookings & Deals** — Hotels and flights via affiliate partners
- 📱 **Progressive Web App** — Install on any device, offline-capable
- 🔒 **Firebase Auth** — Email/password + Google sign-in
- 💳 **Stripe-ready** — Payment infrastructure in place
- 🌓 **Dark Mode** — Polished light and dark themes
- 🎨 **Framer Motion** — Page transitions, staggered reveals, scroll animations

---

## 🎨 Design System

### Colour Palette

| Token | Hex | Usage |
|-------|-----|-------|
| Primary (teal) | `#016B61` | Buttons, links, active states |
| Secondary | `#70B2B2` | Accents, borders |
| Lavender | `#8B5CF6` | Gen-Z tertiary accent, badges |
| Sky Blue | `#4FC3F7` | Hero CTA gradient start |
| Deep Blue | `#0288D1` | Hero CTA gradient end |
| Mint Green | `#81C784` | Success, feature accents |

### Typography

- **Font Family**: Poppins (via Google Fonts)
- **Weights**: 300 · 400 · 500 · 600 · 700 · 800

### Design Principles

- **Glassmorphism** — Frosted glass cards on video/image backgrounds
- **Smooth Animations** — Framer Motion, 200–500 ms, ease-out, respects `prefers-reduced-motion`
- **Mobile-First** — Responsive at 320 px → 1920 px
- **Accessible** — WCAG 2.1 AA contrast, focus rings, aria labels

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local or Atlas)
- Git

Optional (for full functionality):
- Groq API key — [console.groq.com](https://console.groq.com) (free)
- Gemini API key — [aistudio.google.com](https://aistudio.google.com) (free, fallback LLM)
- Pexels API key — [pexels.com/api](https://www.pexels.com/api/) (free, city photos)
- Firebase project — [console.firebase.google.com](https://console.firebase.google.com)

### Installation

```bash
# 1. Clone
git clone https://github.com/IqbalHere/BagitUp.git
cd BagitUp

# 2. Install all dependencies
npm install          # root (concurrently)
cd frontend && npm install
cd ../backend && npm install
cd ..
```

### Environment Setup

**Backend** (`backend/.env` — copy from `backend/.env.example`):

```env
PORT=4000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string

# Firebase Admin
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json

# LLM (at least one required)
GROQ_API_KEY=gsk_...
GEMINI_API_KEY=AIza...     # optional fallback
LLM_PROVIDER=groq          # "groq" | "gemini"

# Photos (city guide)
PEXELS_API_KEY=your-pexels-key

# Stripe (optional)
STRIPE_SECRET_KEY=sk_test_...
USE_STRIPE=false
```

**Frontend** (`frontend/.env.local` — copy from `frontend/.env.example`):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

### Start Development

```bash
# Run both servers concurrently (from root)
npm run dev

# Or separately:
cd backend  && npm run dev   # → http://localhost:4000
cd frontend && npm run dev   # → http://localhost:3000
```

### Seed Database (optional)

```bash
cd backend
npx ts-node scripts/seedProducts.ts
```

---

## 📹 Hero Video (Landing Page)

The landing page uses a full-screen looping background video with parallax scroll.

To add the video:
1. Download a free travel clip from [Pexels Videos](https://www.pexels.com/videos/) or [Coverr](https://coverr.co)
2. Compress with ffmpeg (see `frontend/public/videos/README.md` for exact commands)
3. Place files at:
   - `frontend/public/videos/hero.mp4`
   - `frontend/public/videos/hero.webm`
   - `frontend/public/videos/hero-poster.jpg` *(fallback image)*

The component automatically shows the poster image when:
- `prefers-reduced-motion` is enabled
- The video hasn't loaded yet
- The browser can't play video

---

## 📁 Project Structure

```
BagitUp/
├── frontend/                     # Next.js 14 (App Router)
│   ├── app/
│   │   ├── api/
│   │   │   ├── city-info/        # Pexels + LLM proxy → backend
│   │   │   ├── gemini/about/     # City text info (direct Groq)
│   │   │   └── gemini/itinerary/ # Day planner (direct Groq)
│   │   ├── auth/                 # Login / signup
│   │   ├── dashboard/
│   │   │   ├── about/            # City Guide (photos + info)
│   │   │   ├── planner/          # AI itinerary
│   │   │   ├── bookings/         # Hotel & flight deals
│   │   │   └── gear/             # Packing recommendations
│   │   ├── trip/                 # Trip creation form
│   │   └── loading-trip/         # Animated transition
│   ├── components/ui/            # Design system components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Skeleton.tsx
│   │   └── Toast.tsx
│   ├── lib/
│   │   ├── context/              # AuthContext, TripContext
│   │   └── firebase/             # Firebase config
│   └── public/
│       ├── videos/               # Hero video files (see README inside)
│       └── hero-background.jpg   # Poster fallback
│
├── backend/                      # Express + TypeScript
│   └── src/
│       ├── config/
│       │   ├── database.ts       # MongoDB
│       │   └── firebase.ts       # Admin SDK
│       ├── controllers/
│       │   ├── cityInfoController.ts  # Pexels + LLM city guide
│       │   ├── tripController.ts
│       │   ├── productController.ts
│       │   └── ...
│       ├── routes/
│       │   ├── cityInfoRoutes.ts      # GET /api/city-info
│       │   └── ...
│       └── services/
│           ├── llmService.ts          # Groq + Gemini abstraction
│           ├── pexelsService.ts       # Pexels API wrapper
│           ├── groqService.ts         # Legacy (kept for compat)
│           └── recommendationService.ts
│
└── shared/                       # Shared TypeScript types
```

---

## 🏗️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router, Server Components)
- **Language**: TypeScript 5.3
- **Styling**: Tailwind CSS + custom design system
- **Font**: Poppins (Google Fonts, weights 300–800)
- **Animation**: Framer Motion 10
- **Auth**: Firebase (email/password + Google)
- **HTTP**: Axios / native fetch
- **UI Primitives**: Radix UI, HeroIcons

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express 4
- **Language**: TypeScript
- **Database**: MongoDB (Mongoose)
- **Auth**: Firebase Admin SDK
- **AI (Primary)**: Groq SDK — llama-3.3-70b-versatile
- **AI (Fallback)**: Google Gemini — gemini-1.5-flash
- **Photos**: Pexels API
- **Payments**: Stripe (ready)
- **Security**: Helmet, CORS

### DevOps
- **Containerisation**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **Frontend Deployment**: Vercel
- **Backend Deployment**: Render / Railway
- **Database**: MongoDB Atlas

---

## 🔌 API Documentation

### Base URL
```
http://localhost:4000/api
```

### City Info *(new)*
```
GET /api/city-info?city=Tokyo&groupType=couple&startDate=2025-04-01&endDate=2025-04-07
```
Returns: city text (LLM) and Pexels photo gallery.

### Trips
```
GET    /api/trips          List user trips
POST   /api/trips          Create trip
GET    /api/trips/:id      Get trip details
PUT    /api/trips/:id      Update trip
DELETE /api/trips/:id      Delete trip
```

### Recommendations
```
POST /api/recommendations/generate   Generate AI packing list
GET  /api/recommendations/:tripId    Get trip recommendations
```

### Products
```
GET /api/products                   List products (with filters)
GET /api/products/:id               Get product details
GET /api/products/category/:cat     Products by category
```

### Stripe
```
POST /api/stripe/create-payment-intent   Create payment intent
POST /api/stripe/webhook                 Handle webhooks
```

---

## 🚢 Deployment

### Frontend — Vercel

```bash
cd frontend
vercel --prod
```

Set all `NEXT_PUBLIC_*` env vars in the Vercel dashboard.

### Backend — Render / Railway

```bash
cd backend
npm run build
# Start: node dist/index.js
```

Set all server env vars in your hosting dashboard.

### Docker (full stack)

```bash
# Start all services
npm run docker:up

# Stop
npm run docker:down
```

Services: frontend (3000), backend (4000), MongoDB (27017).

---

## 🧪 Testing

```bash
# Lint
cd frontend && npm run lint
cd backend  && npm run lint

# Build check
cd frontend && npm run build
cd backend  && npm run build
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m 'feat: add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

### Guidelines
- Follow TypeScript best practices
- Use conventional commits (`feat:`, `fix:`, `chore:`)
- Keep components focused and reusable
- No secrets in code — use env vars

---

## 🗺️ Roadmap

- [ ] Social trip sharing
- [ ] Collaborative planning
- [ ] React Native mobile app
- [ ] Multi-language support
- [ ] Budget tracker
- [ ] Calendar sync (Google / Apple)
- [ ] Community marketplace for tips

---

## 📝 License

MIT — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgements

- [Next.js](https://nextjs.org/) — React framework
- [Groq](https://groq.com/) — Fast LLM inference
- [Pexels](https://www.pexels.com/) — Free travel photography
- [Firebase](https://firebase.google.com/) — Authentication
- [MongoDB](https://www.mongodb.com/) — Database
- [Stripe](https://stripe.com/) — Payments
- [Vercel](https://vercel.com/) — Hosting
- [Framer Motion](https://www.framer.com/motion/) — Animations

---

<div align="center">

**Made with ❤️ for Gen-Z travelers**

⭐ Star this repo if you find it helpful!

</div>
