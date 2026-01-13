-- CreateEnum
CREATE TYPE "TokenStatus" AS ENUM ('AVAILABLE', 'ACTIVE');

-- CreateTable
CREATE TABLE "tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "status" "TokenStatus" NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "token_usage" (
    "id" BIGSERIAL NOT NULL,
    "tokenId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "activatedAt" TIMESTAMP(3) NOT NULL,
    "releasedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "token_usage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_tokens_status" ON "tokens"("status");

-- CreateIndex
CREATE INDEX "idx_tokens_updatedAt" ON "tokens"("updatedAt");

-- CreateIndex
CREATE INDEX "idx_token_usage_tokenId" ON "token_usage"("tokenId");

-- CreateIndex
CREATE INDEX "idx_token_usage_userId" ON "token_usage"("userId");

-- CreateIndex
CREATE INDEX "idx_token_usage_activatedAt" ON "token_usage"("activatedAt" DESC);

-- CreateIndex
CREATE INDEX "idx_token_usage_tokenId_activatedAt" ON "token_usage"("tokenId", "activatedAt" DESC);

-- AddForeignKey
ALTER TABLE "token_usage" ADD CONSTRAINT "token_usage_tokenId_fkey" FOREIGN KEY ("tokenId") REFERENCES "tokens"("id") ON DELETE CASCADE ON UPDATE CASCADE;
