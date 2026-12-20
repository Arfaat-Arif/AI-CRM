import type { ErrorCode, ErrorDetail } from '@ai-crm/shared'

// An error we expect and want to show to the user, e.g.
//   throw new AppError(404, 'NOT_FOUND', 'Contact not found')
// The error handler turns it into { error: { code, message, details, requestId } }.
export class AppError extends Error {
  readonly status: number
  readonly code: ErrorCode
  readonly details?: ErrorDetail[]

  constructor(status: number, code: ErrorCode, message: string, details?: ErrorDetail[]) {
    super(message)
    this.name = 'AppError'
    this.status = status
    this.code = code
    this.details = details
  }
}
