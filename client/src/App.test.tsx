import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

// A fake fetch that answers like our server would.
function fakeServer(body: unknown, status = 200) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(body, { status })))
}

describe('App', () => {
  it('shows the server and database status', async () => {
    fakeServer({ data: { server: 'ok', database: 'connected', uptime: 5 } })
    render(<App />)

    expect(screen.getByText('Checking...')).toBeInTheDocument()
    expect(await screen.findByText('connected')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith('/api/v1/health')
  })

  it('still shows the status when the server answers 503 (database down)', async () => {
    fakeServer({ data: { server: 'ok', database: 'disconnected', uptime: 5 } }, 503)
    render(<App />)

    expect(await screen.findByText('disconnected')).toBeInTheDocument()
  })

  it('shows an error when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    render(<App />)

    expect(await screen.findByText('Cannot reach the server. Is it running?')).toBeInTheDocument()
  })
})
