# Token Manager UI

A robust, modern frontend application for managing, monitoring, and interacting with a token-based system. Built with React, TypeScript, and Tailwind CSS, this dashboard provides real-time visibility into token states, usage history, and lifecycle management.

## 🚀 Features

- **Dashboard Overview**: 
  - Real-time list of all tokens with status indicators (Available, Active).
  - Client-side pagination for efficient navigation (5, 10, 20, 50 rows per page).
  - Auto-refresh mechanism (every 30 seconds) to keep data in sync.
  - Quick summary counts for All, Available, and Active tokens.

- **Token Management**:
  - **Filtering**: Seamlessly filter tokens by status.
  - **Details View**: Deep dive into individual token metrics, including activation time, expiration, and associated user ID.
  - **Usage History**: Timeline view of token claim and release history.

- **Actions**:
  - **Claim Token**: Simulate user token claiming with immediate UI updates.
  - **Release Tokens**: functionality to clear/release active tokens.

## 🛠️ Tech Stack

- **Core**: [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/) (built on Radix UI)
- **State Management**: React Context API + Hooks
- **Data Fetching**: Axios
- **Routing**: React Router DOM

## 📦 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd token-manager-ui
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   Create a `.env` file in the root directory:
   ```env
   VITE_API_URL=http://localhost:3000
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:8080`.

## 🏗️ Project Structure

```
src/
├── components/         # Reusable UI components (TokenCard, TokenList, etc.)
├── context/           # Global state management (TokenContext)
├── hooks/             # Custom hooks (useTokens)
├── lib/               # Utilities, API client, and Type definitions
├── pages/             # Route pages (Index, TokenDetail)
└── App.tsx            # Main application entry
```

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request