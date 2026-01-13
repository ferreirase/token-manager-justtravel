import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useTokens } from '@/hooks/useTokens';
import { isValidUUID } from '@/lib/utils/validation';
import { Key, Loader2, CheckCircle, AlertCircle, Copy } from 'lucide-react';

export function ClaimTokenForm() {
  const { claimToken, isLoading, error, successMessage, clearMessages } = useTokens();
  const [userId, setUserId] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const validateInput = useCallback((value: string) => {
    if (!value.trim()) {
      setValidationError('User ID is required');
      return false;
    }
    if (!isValidUUID(value)) {
      setValidationError('Please enter a valid UUID format');
      return false;
    }
    setValidationError(null);
    return true;
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUserId(value);
    clearMessages();
    if (value.trim()) {
      validateInput(value);
    } else {
      setValidationError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInput(userId)) return;
    await claimToken(userId);
  };

  const generateRandomUUID = () => {
    const uuid = crypto.randomUUID();
    setUserId(uuid);
    setValidationError(null);
    clearMessages();
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(userId);
  };

  const hasError = validationError || error;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          Claim Token
        </CardTitle>
        <CardDescription>
          Enter a valid UUID to claim an available token
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="userId">User ID (UUID)</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="userId"
                  type="text"
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  value={userId}
                  onChange={handleInputChange}
                  className={`font-mono text-sm pr-10 ${hasError ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                />
                {userId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                    onClick={copyToClipboard}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={generateRandomUUID}
                className="shrink-0"
              >
                Generate
              </Button>
            </div>
            {validationError && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {validationError}
              </p>
            )}
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {successMessage && (
            <Alert className="border-success bg-success/10">
              <CheckCircle className="h-4 w-4 text-success" />
              <AlertDescription className="text-success">{successMessage}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !userId.trim() || !!validationError}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Claiming...
              </>
            ) : (
              <>
                <Key className="h-4 w-4 mr-2" />
                Claim Token
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
