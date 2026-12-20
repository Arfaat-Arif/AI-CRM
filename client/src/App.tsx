import { useEffect, useState } from 'react'
import { healthResponseSchema, type Health } from '@ai-crm/shared'

interface StatusRowProps {
  label: string
  ok: boolean
  text: string
}

// Small card that shows one status line (Server or Database).
function StatusRow({ label, ok, text }: StatusRowProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
      <span className="font-medium text-slate-700">{label}</span>
      <span
        className={`rounded-full px-3 py-1 text-sm font-medium ${
          ok ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
        }`}
      >
        {text}
      </span>
    </div>
  )
}

export default function App() {
  // "state" = data that can change. When it changes, React redraws the page.
  const [health, setHealth] = useState<Health | null>(null)
  const [error, setError] = useState<string | null>(null)

  // useEffect runs once when the page first loads.
  // Here we ask the backend: "are you alive?"
  useEffect(() => {
    fetch('/api/v1/health')
      // No res.ok check on purpose: a 503 (database down) still has the health body we want to show.
      .then((res) => res.json())
      // Check the response really has the shape we expect (shared zod schema)
      .then((body: unknown) => setHealth(healthResponseSchema.parse(body).data))
      .catch(() => setError('Cannot reach the server. Is it running?'))
  }, [])

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-16">
      <div className="mx-auto max-w-md">
        <h1 className="text-3xl font-bold text-slate-900">AI CRM</h1>
        <p className="mt-2 text-slate-600">
          Checking that the React app, the server and the database can talk to each other.
        </p>

        <div className="mt-8 space-y-3">
          {error && <StatusRow label="Server" ok={false} text="Not reachable" />}
          {!error && !health && <p className="text-slate-500">Checking...</p>}
          {health && (
            <>
              <StatusRow label="Server" ok={health.server === 'ok'} text={health.server} />
              <StatusRow
                label="Database"
                ok={health.database === 'connected'}
                text={health.database}
              />
            </>
          )}
        </div>

        {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}
      </div>
    </main>
  )
}
