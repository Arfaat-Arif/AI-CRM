// mongodb://127.0.0.1:<port>/... or mongodb://localhost:<port>/... with exactly one host.
const LOCAL_MONGO_URI = /^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/

// Tests empty collections, so they may only ever talk to a MongoDB on this computer.
// The URI is not put in the message: a real one contains a password.
export function assertLocalMongoUri(uri: string): void {
  if (!LOCAL_MONGO_URI.test(uri)) {
    throw new Error(
      'Refusing to run tests: MONGO_URI is not a local database (127.0.0.1 or localhost). ' +
        'Tests delete data and must never reach MongoDB Atlas.',
    )
  }
}
