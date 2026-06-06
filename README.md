# CryptoTrack Pro 🚀

A professional, high-fidelity cryptocurrency trading dashboard and portfolio simulator built with React, TypeScript, and Tailwind CSS.

[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react&logoColor=black&style=flat-square)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white&style=flat-square)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square)](https://tailwindcss.com)
[![Recharts](https://img.shields.io/badge/Recharts-Graphs-22C55E?style=flat-square)](https://recharts.org)

---

## 🎯 Project Overview

**CryptoTrack Pro** is a modern, responsive fintech-grade dashboard that enables users to browse top cryptocurrencies using live CoinGecko API data, analyze historical charts, manage a simulated personal watchlist, and execute mock trades to track portfolio valuation and Profit & Loss (P&L).

> [!WARNING]
> **Educational Sandbox**: This application is for educational purposes only. No real money or actual trades are processed. All transaction calculations and currency tracking are fully simulated.

---

## ✨ Features

- **Live Market Data**: Fetches prices, changes, volumes, and market cap for the top 15 coins from CoinGecko API with a robust offline fallback if rate limits are reached.
- **Fintech Area Chart**: Visualizes 7D, 14D, and 30D historical pricing using `Recharts` with a dynamic gradient (emerald green for gains, red for losses).
- **Simulated Trading**: Place mock `BUY` and `SELL` transactions with instant calculation of cost/proceeds, balance checks, and average cost-basis tracking.
- **Portfolio Analytics**: Track total portfolio value and P&L percentages with an allocation breakdown using `Recharts BarChart`.
- **Interactive Watchlist**: Star/unstar favorite assets to monitor them in a dedicated Watchlist view.
- **Dual-Theme Support**: Flawless dark-by-default and light-mode themes with glassmorphism effects and clean typography.
- **Highly Responsive**: Seamlessly scales from compact mobile viewports (375px) to ultra-wide desktop monitors (1440px+).

---

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v4 + PostCSS
- **Charts**: Recharts (AreaChart, BarChart)
- **API Client**: Axios
- **Icons**: Lucide React

---

## ⚙️ Running Locally

Follow these steps to run the project on your machine:

1. **Clone or navigate** to the project directory:
   ```bash
   cd C:\Users\mahak\.gemini\antigravity-ide\scratch\cryptotrack-pro
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
4. **Open the browser**:
   Click on the local development link (typically `http://localhost:5173`) displayed in the terminal.

---

## 📦 Building for Production

To create an optimized, compiled production build:
```bash
npm run build
```
This generates a static single-page application inside the `dist/` directory ready for deployment to Vercel, Netlify, or GH Pages.

---

## 🔒 Disclaimer

*This project is for educational purposes only. None of the statistics, market trends, or trades reflect real-world money or official financial guidance. Crypto investments are subject to high volatility and risk. Do not use this tool for actual financial operations.*
