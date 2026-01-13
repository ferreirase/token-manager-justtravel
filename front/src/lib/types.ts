export type TokenStatus = 'AVAILABLE' | 'ACTIVE';

export interface Token {
  id: string;
  status: TokenStatus;
  activatedAt: string | null;
  expiresAt: string | null;
  userId: string | null;
}

export interface TokenHistory {
  id: string;
  tokenId: string;
  userId: string;
  activatedAt: string;
  releasedAt: string | null;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}

export interface ClaimTokenRequest {
  userId: string;
}

export interface ClaimTokenResponse {
  token: Token;
  message: string;
}

export interface TokenListResponse {
  tokens: Token[];
  total: number;
}

export interface TokenDetailResponse {
  token: Token;
}

export interface TokenHistoryResponse {
  history: TokenHistory[];
}

export interface ClearActiveResponse {
  clearedCount: number;
  message: string;
}

export type TokenFilter = 'ALL' | 'AVAILABLE' | 'ACTIVE';
