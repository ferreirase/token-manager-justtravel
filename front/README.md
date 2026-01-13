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

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or bun

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd token-manager-ui
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   bun install
   ```

3. **Configure Environment**
   Create a `.env` file in the root directory:
   ```env
   VITE_API_URL=http://localhost:3000
   ```

### Running the Frontend

To start the development server:
```bash
npm run dev
```
The application will be available at `http://localhost:8080` (or the port specified by Vite).

### Executing Tests

Currently, the project does not have automated tests configured. To maintain code quality, we recommend adding **Vitest** for unit testing and **Playwright** for E2E testing. 

Once configured, you would typically run:
```bash
npm test
```

## 🔌 API Usage Examples

The frontend communicates with the backend via a centralized `tokenApi` client. Below are examples of how to interact with the system's endpoints:

### Claim a Token
Claims an available token for a specific user ID.
```typescript
import { tokenApi } from '@/lib/api/tokenApi';

const response = await tokenApi.claimToken({ userId: 'user-123' });
console.log(response.token.id, response.message);
```

### List Tokens with Filter
Fetches tokens, optionally filtered by status (`AVAILABLE` or `ACTIVE`).
```typescript
const tokens = await tokenApi.listTokens('AVAILABLE');
```

### Release All Active Tokens
Resets all currently active tokens back to available status.
```typescript
const result = await tokenApi.clearActiveTokens();
console.log(`Cleared ${result.clearedCount} tokens`);
```

## 🧠 Technical Decisions

### 1. State Management: React Context API vs. Redux
We chose the **React Context API** combined with `useReducer` for state management. Given the application's focused scope (managing a single entity: tokens), Context API provides a lightweight, native solution without the boilerplate and bundle size overhead of Redux. It effectively handles global loading states, error messaging, and token synchronization across components.

### 2. Real-time Synchronization: Auto-Refresh
To ensure the dashboard reflects the current state of the system (especially when multiple users might be claiming tokens), we implemented an **Auto-Refresh mechanism**. The `TokenList` component polls the `listTokens` endpoint every 30 seconds. This provides a balance between data freshness and server load.

### 3. Component Architecture: shadcn/ui
We utilized **shadcn/ui** for the component layer. This decision was based on the need for highly accessible, customizable, and professionally styled components (based on Radix UI and Tailwind CSS) that can be easily modified if requirements evolve, rather than being locked into a rigid UI library.

### 4. Client-side Pagination
For the current scale of tokens, **client-side pagination** was chosen for its instant response time and reduced server complexity. The UI supports 5, 10, 20, or 50 rows per page, managed within the global state to persist across navigations.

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