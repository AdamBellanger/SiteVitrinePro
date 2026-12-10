-- AlterTable
ALTER TABLE "Quote" ADD COLUMN "acceptedAt" DATETIME;
ALTER TABLE "Quote" ADD COLUMN "acceptedIp" TEXT;
ALTER TABLE "Quote" ADD COLUMN "acceptedName" TEXT;
ALTER TABLE "Quote" ADD COLUMN "progress" INTEGER;
ALTER TABLE "Quote" ADD COLUMN "sentAt" DATETIME;

-- CreateTable
CREATE TABLE "EmailMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "direction" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'reply',
    "quoteId" TEXT,
    "contactId" TEXT,
    "fromEmail" TEXT NOT NULL,
    "toEmail" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "attachments" JSONB,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "messageId" TEXT,
    "inReplyTo" TEXT,
    "readAt" DATETIME,
    CONSTRAINT "EmailMessage_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "EmailMessage_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "ContactMessage" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MailboxSync" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "uidValidity" TEXT NOT NULL,
    "lastUid" INTEGER NOT NULL,
    "lastSyncAt" DATETIME NOT NULL,
    "lastError" TEXT
);

-- CreateIndex
CREATE UNIQUE INDEX "EmailMessage_messageId_key" ON "EmailMessage"("messageId");

-- CreateIndex
CREATE INDEX "EmailMessage_quoteId_createdAt_idx" ON "EmailMessage"("quoteId", "createdAt");

-- CreateIndex
CREATE INDEX "EmailMessage_contactId_createdAt_idx" ON "EmailMessage"("contactId", "createdAt");

-- CreateIndex
CREATE INDEX "EmailMessage_direction_readAt_idx" ON "EmailMessage"("direction", "readAt");

