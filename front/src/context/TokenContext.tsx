import React, { createContext, useReducer, useCallback, ReactNode } from 'react';
import { Token, TokenFilter, TokenHistory, ApiError } from '@/lib/types';
import { tokenApi } from '@/lib/api/tokenApi';

// State interface
interface TokenState {
  tokens: Token[];
  selectedToken: Token | null;
  tokenHistory: TokenHistory[];
  filter: TokenFilter;
  isLoading: boolean;
  error: string | null;
  successMessage: string | null;
  page: number;
  pageSize: number;
}

// Action types
type TokenAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_TOKENS'; payload: Token[] }
  | { type: 'SET_SELECTED_TOKEN'; payload: Token | null }
  | { type: 'SET_TOKEN_HISTORY'; payload: TokenHistory[] }
  | { type: 'SET_FILTER'; payload: TokenFilter }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_SUCCESS'; payload: string | null }
  | { type: 'UPDATE_TOKEN'; payload: Token }
  | { type: 'CLEAR_MESSAGES' }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'SET_PAGE_SIZE'; payload: number };

// Initial state
const initialState: TokenState = {
  tokens: [],
  selectedToken: null,
  tokenHistory: [],
  filter: 'ALL',
  isLoading: false,
  error: null,
  successMessage: null,
  page: 1,
  pageSize: 5,
};

// Reducer
function tokenReducer(state: TokenState, action: TokenAction): TokenState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_TOKENS':
      return { ...state, tokens: Array.isArray(action.payload) ? action.payload : [], isLoading: false };
    case 'SET_SELECTED_TOKEN':
      return { ...state, selectedToken: action.payload };
    case 'SET_TOKEN_HISTORY':
      return { ...state, tokenHistory: Array.isArray(action.payload) ? action.payload : [] };
    case 'SET_FILTER':
      return { ...state, filter: action.payload, page: 1 }; // Reset page on filter change
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'SET_SUCCESS':
      return { ...state, successMessage: action.payload };
    case 'UPDATE_TOKEN':
      return {
        ...state,
        tokens: state.tokens.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
        selectedToken:
          state.selectedToken?.id === action.payload.id
            ? action.payload
            : state.selectedToken,
      };
    case 'CLEAR_MESSAGES':
      return { ...state, error: null, successMessage: null };
    case 'SET_PAGE':
      return { ...state, page: action.payload };
    case 'SET_PAGE_SIZE':
      return { ...state, pageSize: action.payload, page: 1 }; // Reset page on size change
    default:
      return state;
  }
}

// Context interface
interface TokenContextValue extends TokenState {
  fetchTokens: (filter?: TokenFilter) => Promise<void>;
  claimToken: (userId: string) => Promise<Token | null>;
  getTokenDetail: (tokenId: string) => Promise<void>;
  getTokenHistory: (tokenId: string) => Promise<void>;
  clearActiveTokens: () => Promise<void>;
  setFilter: (filter: TokenFilter) => void;
  clearMessages: () => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
}

// Create context
export const TokenContext = createContext<TokenContextValue | null>(null);

// Provider component
interface TokenProviderProps {
  children: ReactNode;
}

export function TokenProvider({ children }: TokenProviderProps) {
  const [state, dispatch] = useReducer(tokenReducer, initialState);

  const fetchTokens = useCallback(async (filter: TokenFilter = state.filter) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_MESSAGES' });

    try {
      const tokens = await tokenApi.listTokens(filter);
      dispatch({ type: 'SET_TOKENS', payload: tokens });
    } catch (err) {
      const error = err as ApiError;
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, [state.filter]);

  const claimToken = useCallback(async (userId: string): Promise<Token | null> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_MESSAGES' });

    try {
      const response = await tokenApi.claimToken({ userId });
      dispatch({ type: 'UPDATE_TOKEN', payload: response.token });
      dispatch({
        type: 'SET_SUCCESS',
        payload: `Token claimed successfully! ID: ${response.token.id}`,
      });
      dispatch({ type: 'SET_LOADING', payload: false });
      await fetchTokens();
      return response.token;
    } catch (err) {
      const error = err as ApiError;
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return null;
    }
  }, [fetchTokens]);

  const getTokenDetail = useCallback(async (tokenId: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_MESSAGES' });

    try {
      const token = await tokenApi.getToken(tokenId);
      dispatch({ type: 'SET_SELECTED_TOKEN', payload: token });
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (err) {
      const error = err as ApiError;
      dispatch({ type: 'SET_ERROR', payload: error.message });
      dispatch({ type: 'SET_SELECTED_TOKEN', payload: null });
    }
  }, []);

  const getTokenHistory = useCallback(async (tokenId: string) => {
    try {
      const history = await tokenApi.getTokenHistory(tokenId);
      dispatch({ type: 'SET_TOKEN_HISTORY', payload: history });
    } catch (err) {
      const error = err as ApiError;
      dispatch({ type: 'SET_ERROR', payload: error.message });
      dispatch({ type: 'SET_TOKEN_HISTORY', payload: [] });
    }
  }, []);

  const clearActiveTokens = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_MESSAGES' });

    try {
      const response = await tokenApi.clearActiveTokens();
      dispatch({
        type: 'SET_SUCCESS',
        payload: `${response.clearedCount} active token(s) released successfully.`,
      });
      await fetchTokens();
    } catch (err) {
      const error = err as ApiError;
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, [fetchTokens]);

  const setFilter = useCallback((filter: TokenFilter) => {
    dispatch({ type: 'SET_FILTER', payload: filter });
  }, []);

  const clearMessages = useCallback(() => {
    dispatch({ type: 'CLEAR_MESSAGES' });
  }, []);

  const setPage = useCallback((page: number) => {
    dispatch({ type: 'SET_PAGE', payload: page });
  }, []);

  const setPageSize = useCallback((pageSize: number) => {
    dispatch({ type: 'SET_PAGE_SIZE', payload: pageSize });
  }, []);

  const value: TokenContextValue = {
    ...state,
    fetchTokens,
    claimToken,
    getTokenDetail,
    getTokenHistory,
    clearActiveTokens,
    setFilter,
    clearMessages,
    setPage,
    setPageSize,
  };

  return (
    <TokenContext.Provider value={value}>{children}</TokenContext.Provider>
  );
}
