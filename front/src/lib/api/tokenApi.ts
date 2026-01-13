import apiClient from './client';
import {
  Token,
  TokenHistory,
  ClaimTokenRequest,
  ClaimTokenResponse,
  TokenFilter,
  ClearActiveResponse,
} from '../types';

// Helper to map API token to app Token interface
const mapToken = (data: any): Token => ({
  id: data.tokenId || data.id,
  status: data.status,
  activatedAt: data.activatedAt,
  expiresAt: data.expiresAt,
  userId: data.activeUserId || data.userId,
});

export const tokenApi = {
  /**
   * Claim a token for a specific user
   */
  claimToken: async (request: ClaimTokenRequest): Promise<ClaimTokenResponse> => {
    const response = await apiClient.post<any>('/tokens/claim', request);
    // Handle potential wrapper
    const data = response.data;
    const tokenData = data.token || data; // Adjust based on actual response structure
    
    return {
      token: mapToken(tokenData),
      message: data.message || 'Token claimed successfully'
    };
  },

  /**
   * List all tokens with optional status filter
   */
  listTokens: async (filter: TokenFilter = 'ALL'): Promise<Token[]> => {
    const params = filter !== 'ALL' ? { status: filter } : {};
    const response = await apiClient.get<any>('/tokens', { params });
    
    let rawTokens: any[] = [];
    
    if (Array.isArray(response.data)) {
      rawTokens = response.data;
    } else if (response.data && Array.isArray(response.data.data)) {
      // Handle { data: [...] } wrapper seen in tokens.json
      rawTokens = response.data.data;
    } else if (response.data && Array.isArray(response.data.tokens)) {
      // Handle { tokens: [...] } wrapper
      rawTokens = response.data.tokens;
    }
    
    return rawTokens.map(mapToken);
  },

  /**
   * Get token details by ID
   */
  getToken: async (tokenId: string): Promise<Token> => {
    const response = await apiClient.get<any>(`/tokens/${tokenId}`);
    return mapToken(response.data);
  },

  /**
   * Get token usage history
   */
  getTokenHistory: async (tokenId: string): Promise<TokenHistory[]> => {
    const response = await apiClient.get<any>(`/tokens/${tokenId}/history`);
    
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else if (response.data && Array.isArray(response.data.history)) {
      return response.data.history;
    }
    
    return [];
  },

  /**
   * Clear all active tokens
   */
  clearActiveTokens: async (): Promise<ClearActiveResponse> => {
    const response = await apiClient.post<ClearActiveResponse>('/tokens/clear-active');
    return response.data;
  },
};
