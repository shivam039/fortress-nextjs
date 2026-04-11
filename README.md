# Fortress Terminal v2.0 - Frontend

A modern Next.js frontend for institutional-grade stock analysis. This is the frontend-only repository for Fortress Terminal v2.0.

> 📌 **Backend Repository**: [shivam039/fortress-engine](https://github.com/shivam039/fortress-engine) runs on [Hugging Face Spaces](https://huggingface.co/spaces/shivam039-dev/fortress-engine)

## 🏗️ Stack

- **Framework**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS + Framer Motion
- **UI Components**: Custom React components
- **Real-time Updates**: Dynamic data fetching from backend API
- **Deployment**: Vercel

## 🛡️ Key Features

### Core Functionality
- **Dynamic Columns Terminal**: 50+ customizable data columns with real-time toggling
- **Institutional Scoring Algorithm**:
  - **Technical**: EMA200, RSI, SuperTrend, ATR, Volume Analysis
  - **Fundamental**: Analyst consensus, EPS growth, P/E ratios
  - **Sentiment**: News analysis, social sentiment, market regime detection
  - **Context**: RS rankings, sector rotation, market breadth
- **Advanced Risk Management**: ATR-based position sizing and stop-loss calculation
- **Sector Intelligence**: Real-time sector velocity, breadth analysis, and rotation signals

### UI/UX Enhancements
- **Configuration Sidebar**: Live portfolio & risk sliders, dynamic weight adjustments
- **Strategic Picks**: Momentum and Long-Term filtered sub-tables
- **Search & Filter**: Real-time symbol and sector filtering
- **Broker Integration**: Direct trading links for Zerodha and Dhan
- **Export Capabilities**: CSV export with full dataset
- **Responsive Design**: Mobile-optimized interface

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/shivam039/fortress-nextjs.git
   cd fortress-nextjs
   ```

2. **Install dependencies:**
   ```bash
   npm install --prefix dashboard
   ```

3. **Configure backend API URL** (if running locally):
   - Edit `dashboard/src/lib/api.ts` if needed
   - Default expects backend at `http://localhost:8000`

## 🚀 Development

### Start Development Server
```bash
npm run dev --prefix dashboard
```
Frontend available at `http://localhost:3000`

### Build for Production
```bash
npm run build --prefix dashboard
npm run start --prefix dashboard
```

### Lint & Format
```bash
npm run lint --prefix dashboard
```

## 🔗 Backend Integration

The frontend communicates with the backend API at:
- **Local Development**: `http://localhost:8000`
- **Production**: Backend runs on [Hugging Face Spaces](https://huggingface.co/spaces/shivam039-dev/fortress-engine)

### API Routes Used
- `/api/health` - Health check
- `/api/universes` - Available stock universes
- `/api/scan` - Run stock scan
- `/api/sector-pulse` - Sector intelligence
- `/api/mf-analysis` - Mutual fund analysis
- `/api/commodities` - Commodities data
- `/api/options/chain` - Options chain data
- `/api/options/expiries` - Options expiry dates

See [Backend Repository](https://github.com/shivam039/fortress-engine) for complete API documentation.

## ⚙️ Configuration

### Frontend Configuration
- **API Endpoints**: Defined in `dashboard/src/lib/api.ts`
- **UI Customization**: Components in `dashboard/src/components/`
- **Styling**: Tailwind CSS classes in component files
- **Layout**: Main layout in `dashboard/src/app/layout.tsx`

### Environment Variables
Create `.env.local` in the `dashboard/` folder:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## � Project Structure

```
fortress-nextjs/
├── dashboard/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/              # App router pages & API routes
│   │   │   ├── api/          # Backend proxy routes
│   │   │   ├── globals.css   # Global styles
│   │   │   ├── layout.tsx    # Root layout
│   │   │   └── page.tsx      # Home page
│   │   ├── components/       # React components
│   │   │   ├── CommoditiesTerminal.tsx
│   │   │   ├── LiveScanner.tsx
│   │   │   ├── MFTerminal.tsx
│   │   │   └── OptionsAlgoTerminal.tsx
│   │   └── lib/
│   │       └── api.ts        # API client
│   ├── public/               # Static assets
│   ├── eslint.config.mjs     # ESLint configuration
│   ├── next.config.ts        # Next.js configuration
│   ├── tsconfig.json         # TypeScript configuration
│   ├── postcss.config.mjs    # PostCSS configuration
│   ├── tailwind.config.ts    # Tailwind CSS configuration
│   └── package.json
├── node_modules/
├── package.json              # Root package.json (workspace config)
├── package-lock.json
└── README.md
```

## 📈 Performance

- **Real-time Processing**: Async data fetching with caching
- **Optimized Queries**: Batch stock data downloads via backend API
- **UI Responsiveness**: Virtualized tables for large datasets

## 🚀 Deployment

### Deploy to Vercel
1. Connect your GitHub repository to Vercel
2. Set root directory to `dashboard/`
3. Deploy

```bash
vercel --cwd dashboard
```

### Environment Variables (Vercel)
Set `NEXT_PUBLIC_API_URL` to your backend URL on Vercel.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is proprietary software. See LICENSE file for details.

## 🔗 Related Repositories

- **Backend**: [shivam039/fortress-engine](https://github.com/shivam039/fortress-engine)
- **API Documentation**: Available in backend repository

## 🆘 Support

For frontend-specific issues:
- Check dashboard code in `src/components/`
- Review Next.js configuration in `next.config.ts`
- Check browser developer console for errors

For backend/API issues:
- Visit [fortress-engine repository](https://github.com/shivam039/fortress-engine)
- Check [Hugging Face Space](https://huggingface.co/spaces/shivam039-dev/fortress-engine)

---

**Version**: 2.0.0  
**Frontend Only**: Yes (Backend in separate repository)  
**Compatibility**: Node.js 18+, TypeScript 5+
