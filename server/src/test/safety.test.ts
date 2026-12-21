import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, inject, it, vi } from 'vitest'
import { assertLocalMongoUri } from './localMongo'

describe('test database safety', () => {
  it('keeps the in-memory MONGO_URI even when a .env file points to Atlas', async () => {
    // A fake server/.env with an Atlas address, in a temporary folder.
    const dir = mkdtempSync(join(tmpdir(), 'ai-crm-env-'))
    writeFileSync(join(dir, '.env'), 'MONGO_URI=mongodb+srv://user:pass@cluster0.example.net/crm\n')

    // Load env.ts again, as if the server were started from that folder.
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(dir)
    vi.resetModules()
    const { env } = await import('../config/env')
    cwd.mockRestore()
    rmSync(dir, { recursive: true })

    expect(env.MONGO_URI).toBe(inject('mongoUri'))
  })

  it.each(['mongodb://127.0.0.1:51234/?replicaSet=testset', 'mongodb://localhost:27017/crm'])(
    'accepts the local address %s',
    (uri) => {
      expect(() => assertLocalMongoUri(uri)).not.toThrow()
    },
  )

  it.each([
    'mongodb+srv://user:pass@cluster0.example.net/crm',
    'mongodb://db.example.com:27017/crm',
    'mongodb://127.0.0.1.example.com:27017/crm',
    'mongodb://localhost:27017,db.example.com:27017/crm',
    'mongodb://user:pass@127.0.0.1:27017/crm',
  ])('rejects %s', (uri) => {
    expect(() => assertLocalMongoUri(uri)).toThrow('not a local database')
  })
})
