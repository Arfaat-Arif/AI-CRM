# Database (MongoDB)

All collections use Mongoose with `timestamps: true` (`createdAt`, `updatedAt`).
**Tenant collections** (everything except `organizations`) have `orgId: ObjectId` (required), and their indexes start with `orgId`.

Update this file whenever a model changes.

## organizations

| Field             | Type             | Notes                  |
| ----------------- | ---------------- | ---------------------- |
| name              | string           | required               |
| slug              | string           | unique, from name      |
| logoUrl           | string           | optional               |
| settings.currency | string           | default `PKR`          |
| settings.timezone | string           | default `Asia/Karachi` |
| ownerId           | ObjectId → users |                        |

Indexes: `{ slug: 1 }` unique.

## users

| Field           | Type                           | Notes                            |
| --------------- | ------------------------------ | -------------------------------- |
| orgId           | ObjectId                       |                                  |
| name            | string                         | required                         |
| email           | string                         | lowercase, trimmed               |
| passwordHash    | string                         | `select: false`, never returned  |
| role            | `owner` \| `admin` \| `member` |                                  |
| avatarUrl       | string                         | optional                         |
| emailVerifiedAt | Date                           | null until verified              |
| lastLoginAt     | Date                           |                                  |
| isActive        | boolean                        | false when removed from the team |

Indexes: `{ email: 1 }` unique (one user belongs to one organization), `{ orgId: 1, role: 1 }`.

Added in task 6.3: `twoFactor: { enabled, secretEncrypted, backupCodeHashes[], enabledAt }` and `googleId` (unique, sparse).

## sessions

| Field         | Type     | Notes                              |
| ------------- | -------- | ---------------------------------- |
| userId, orgId | ObjectId |                                    |
| tokenHash     | string   | SHA-256 of the refresh token       |
| userAgent, ip | string   |                                    |
| expiresAt     | Date     | TTL index removes expired sessions |
| revokedAt     | Date     | set on logout / rotation           |
| replacedBy    | ObjectId | the next session after rotation    |

Indexes: `{ tokenHash: 1 }` unique, `{ userId: 1 }`, `{ expiresAt: 1 }` TTL (`expireAfterSeconds: 0`).

## invitations

`orgId`, `email`, `role`, `tokenHash`, `invitedBy`, `expiresAt` (TTL), `acceptedAt`.
Indexes: `{ tokenHash: 1 }` unique, `{ orgId: 1, email: 1 }`, `{ expiresAt: 1 }` TTL.

## contacts

| Field               | Type                                | Notes                                        |
| ------------------- | ----------------------------------- | -------------------------------------------- |
| firstName, lastName | string                              | firstName required                           |
| email, phone        | string                              | optional                                     |
| company, jobTitle   | string                              |                                              |
| city, country       | string                              |                                              |
| tags                | string[]                            | lowercase                                    |
| ownerId             | ObjectId → users                    |                                              |
| source              | string                              | website, referral, ads, social, event, other |
| lastActivityAt      | Date                                | updated by activities                        |
| aiSummary           | `{ text, nextAction, generatedAt }` | task 5.2                                     |
| createdBy           | ObjectId → users                    |                                              |

Indexes: `{ orgId: 1, email: 1 }` unique + partial (only when email exists), `{ orgId: 1, ownerId: 1, createdAt: -1 }`, `{ orgId: 1, tags: 1 }`, text index on `firstName, lastName, email, company`.

## leads

| Field                                            | Type                                                                | Notes                          |
| ------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------ |
| name, email, phone, company                      | string                                                              | name required                  |
| source                                           | string                                                              | same list as contacts          |
| status                                           | `new` \| `contacted` \| `qualified` \| `unqualified` \| `converted` |                                |
| estimatedValue                                   | number                                                              | in the organization's currency |
| assignedTo                                       | ObjectId → users                                                    |                                |
| score                                            | `{ value: 0–100, reason, scoredAt }`                                | task 5.3                       |
| convertedAt, convertedContactId, convertedDealId |                                                                     | set by conversion              |
| tags                                             | string[]                                                            |                                |

Indexes: `{ orgId: 1, status: 1, createdAt: -1 }`, `{ orgId: 1, assignedTo: 1, status: 1 }`, `{ orgId: 1, 'score.value': -1 }`, text index on `name, email, company`.

Allowed status changes: `new → contacted → qualified | unqualified`, `qualified → converted`. `converted` is final.

## pipelines

`orgId`, `name`, `isDefault`, `stages: [{ _id, name, order, probability (0–100), type: open | won | lost, color }]`.
A default pipeline (Lead In, Contacted, Proposal, Negotiation, Won, Lost) is created at sign-up.
Indexes: `{ orgId: 1, isDefault: 1 }`.

## deals

| Field                       | Type                       | Notes                                                        |
| --------------------------- | -------------------------- | ------------------------------------------------------------ |
| title                       | string                     | required                                                     |
| value                       | number                     |                                                              |
| pipelineId, stageId         | ObjectId                   | stageId is a stage inside the pipeline                       |
| position                    | number                     | order inside a column (fractional: new = between neighbours) |
| contactId                   | ObjectId → contacts        |                                                              |
| leadId                      | ObjectId → leads           | if converted from a lead                                     |
| ownerId                     | ObjectId → users           |                                                              |
| status                      | `open` \| `won` \| `lost`  |                                                              |
| expectedCloseDate, closedAt | Date                       |                                                              |
| lostReason                  | string                     |                                                              |
| stageHistory                | `[{ stageId, enteredAt }]` | for "time in stage"                                          |

Indexes: `{ orgId: 1, pipelineId: 1, stageId: 1, position: 1 }`, `{ orgId: 1, ownerId: 1, status: 1 }`, `{ orgId: 1, expectedCloseDate: 1 }`.

## activities

| Field         | Type                                                 | Notes                             |
| ------------- | ---------------------------------------------------- | --------------------------------- |
| type          | `note` \| `call` \| `email` \| `meeting` \| `system` |                                   |
| subject, body | string                                               | body is markdown                  |
| related       | `{ kind: contact \| lead \| deal, id }`              |                                   |
| actorId       | ObjectId → users                                     | null for system                   |
| occurredAt    | Date                                                 | default now                       |
| meta          | object                                               | e.g. call duration, old/new stage |

Indexes: `{ orgId: 1, 'related.kind': 1, 'related.id': 1, occurredAt: -1 }`.

## tasks

`title`, `description`, `dueAt`, `priority` (low/medium/high), `status` (todo/done), `assigneeId`, `related { kind, id }` (optional), `completedAt`, `reminderAt`.
Indexes: `{ orgId: 1, assigneeId: 1, status: 1, dueAt: 1 }`, `{ orgId: 1, 'related.kind': 1, 'related.id': 1 }`.

## notifications

`orgId`, `userId`, `type`, `title`, `body`, `link`, `readAt`, `createdAt`.
Indexes: `{ userId: 1, readAt: 1, createdAt: -1 }`, TTL on `createdAt` (90 days).

## auditLogs

`orgId`, `actorId`, `action` (create/update/delete/login/...), `entity { kind, id }`, `changes [{ field, from, to }]`, `ip`, `createdAt`.
Append-only (no updates, no deletes from the app). Indexes: `{ orgId: 1, createdAt: -1 }`, `{ orgId: 1, 'entity.kind': 1, 'entity.id': 1 }`.

## files

`orgId`, `related { kind, id }`, `name`, `url`, `publicId` (Cloudinary), `size`, `mimeType`, `uploadedBy`.
Indexes: `{ orgId: 1, 'related.kind': 1, 'related.id': 1 }`.

## apiKeys

`orgId`, `name`, `prefix` (first 8 chars, shown in UI), `keyHash`, `scopes` (`read`, `write`), `lastUsedAt`, `createdBy`, `revokedAt`.
Indexes: `{ keyHash: 1 }` unique, `{ orgId: 1 }`.

## importJobs

`orgId`, `entity` (contacts/leads), `status` (queued/running/done/failed), `total`, `processed`, `failed`, `rowErrors [{ row, message }]` (first 100), `fileName`, `createdBy`.

## aiUsage

`orgId`, `userId`, `feature`, `provider`, `model`, `inputTokens`, `outputTokens`, `createdAt`.
Indexes: `{ orgId: 1, createdAt: -1 }`.

## customFieldDefinitions (task 3.6)

`orgId`, `entity` (contact / lead / deal), `key` (slug, unique per organization + entity), `label`, `type` (text / number / date / select / checkbox / url), `options[]` (for select), `required`, `order`, `isActive`.
Values are stored on the record itself: `customFields: { budget: 250000, region: 'north' }`.
Indexes: `{ orgId: 1, entity: 1, key: 1 }` unique. On contacts, leads and deals: compound wildcard index `{ orgId: 1, 'customFields.$**': 1 }` (MongoDB 7+).

## webhookEndpoints (task 4.5)

`orgId`, `url`, `events[]`, `secretEncrypted` (needed to sign, so encrypted, not hashed), `isActive`, `consecutiveFailures`, `disabledAt`, `createdBy`.
Indexes: `{ orgId: 1, events: 1, isActive: 1 }`.

## webhookDeliveries (task 4.5)

`orgId`, `endpointId`, `eventId`, `event`, `payload`, `status` (pending / succeeded / failed), `attempts`, `responseStatus`, `durationMs`, `lastError`, `nextAttemptAt`, `createdAt`.
Indexes: `{ orgId: 1, endpointId: 1, createdAt: -1 }`, TTL on `createdAt` (30 days).

## automations (task 4.6)

`orgId`, `name`, `isActive`, `trigger { event, entity, field? }`, `conditions [{ field, operator, value }]`, `actions [{ type, params }]`, `runCount`, `lastRunAt`, `createdBy`.
Indexes: `{ orgId: 1, isActive: 1, 'trigger.event': 1 }`.

## automationRuns (task 4.6)

`orgId`, `automationId`, `eventId`, `record { kind, id }`, `status` (succeeded / failed / skipped), `actionResults [{ type, ok, error? }]`, `createdAt`.
Unique `{ automationId: 1, eventId: 1 }` (the same event never runs a rule twice). TTL on `createdAt` (90 days).

## Notes

- **Transactions** (lead conversion, stage delete with reassignment) need a replica set. Atlas is one. In tests use `MongoMemoryReplSet`.
- **Money:** store as a number in the organization's currency; format with `Intl.NumberFormat` on the client.
- **Dates:** store UTC; show in the organization's time zone.
