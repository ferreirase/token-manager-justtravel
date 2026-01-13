import { ClaimTokenForm } from '@/components/ClaimTokenForm';
import { TokenList } from '@/components/TokenList';
import { Coins } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary">
              <Coins className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Token Management System</h1>
              <p className="text-sm text-muted-foreground">
                Allocate, monitor, and manage tokens efficiently
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Claim Form */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-6">
              <ClaimTokenForm />
            </div>
          </div>

          {/* Token List */}
          <div className="lg:col-span-2">
            <TokenList />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
