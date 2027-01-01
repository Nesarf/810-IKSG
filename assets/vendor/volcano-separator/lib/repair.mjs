/**
 * The repair request: what the heartbeat leaves behind when the service is not healthy.
 *
 * The heartbeat runs every five minutes and exits. An agent in a running session cannot be told from
 * a scheduled task — there is no interface for an external process to spawn a subagent inside
 * somebody else's conversation — so the hand-off is a file. The heartbeat records what it found and
 * when; a session reads that record through `volcano_repair_request`, sees the evidence, and decides
 * to launch a subagent for it. The subagent does the repair and resolves the request with the outcome.
 *
 * Three properties this file keeps on purpose:
 *
 *   * **It is a request, not an order.** `attempts` is counted and nothing stops a session from
 *     declining; the record says what is wrong, not what to do about it.
 *   * **A resolved request stays.** The last outcome is kept so a session that comes back after the
 *     repair can see it was already handled, instead of starting a second one.
 *   * **A stale pending request says so.** A request older than `staleAfterMs` is reported as such,
 *     because a session that has been idle for hours cannot tell from `pending` alone whether anybody
 *     is looking at it.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

const NL = String.fromCharCode(10)

export const REPAIR_FILE = 'repair-request.json'
export const DEFAULT_STALE_MS = 30 * 60 * 1000

export function repairRequestPath(ctx = {}) {
  return ctx.repairRequestFile ?? join(ctx.stateDir ?? join(homedir(), '.volcano-separator'), REPAIR_FILE)
}

function readRaw(path) {
  if (!existsSync(path)) return null
  try {
    return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
  } catch {
    return null
  }
}

/**
 * Record that something is wrong.
 *
 * Counted rather than replaced, so a session can tell a fresh fault from one the heartbeat has been
 * reporting for an hour. The first `--require-dsh` run that sees a healthy service leaves no record
 * behind; only a failing check writes one.
 */
export function recordRepairRequest(ctx, { service = null, reason = '', detail = '', evidence = null, at = new Date().toISOString() } = {}) {
  const path = repairRequestPath(ctx)
  const now = at
  const prev = readRaw(path)
  const open = prev && prev.status === 'pending'
  const record = {
    status: 'pending',
    at: open ? prev.at : now,
    seenAt: now,
    attempts: open ? (Number(prev.attempts) || 1) + 1 : 1,
    service: service ?? (open ? prev.service : null),
    reason: reason || (open ? prev.reason : ''),
    detail: detail || (open ? prev.detail : ''),
    evidence: evidence ?? (open ? prev.evidence : null),
  }
  try {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, JSON.stringify(record, null, 2) + NL)
    return { ok: true, path, record, first: !open }
  } catch (e) {
    return { ok: false, path, why: e?.message ?? String(e) }
  }
}

/**
 * Mark the current request handled, keeping what it was.
 *
 * `by` is who resolved it — a session id, a host name, or 'human'. `outcome` is what happened, in
 * the words the resolver would want to read back.
 */
export function resolveRepairRequest(ctx, { by = 'unknown', outcome = '', at = new Date().toISOString() } = {}) {
  const path = repairRequestPath(ctx)
  const prev = readRaw(path)
  if (!prev) return { ok: true, skipped: 'no request to resolve' }
  if (prev.status !== 'pending') {
    return { ok: true, skipped: `already resolved at ${prev.resolvedAt ?? 'unknown'}`, previous: prev }
  }
  const record = { ...prev, status: 'resolved', resolvedAt: at, resolvedBy: by, outcome }
  try {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, JSON.stringify(record, null, 2) + NL)
    return { ok: true, path, record }
  } catch (e) {
    return { ok: false, path, why: e?.message ?? String(e) }
  }
}

/**
 * Read the request as a caller should see it.
 *
 * `stale` is computed rather than left for the reader to derive: a pending record whose `seenAt` is
 * older than the threshold means the heartbeat stopped repeating it, which is a different situation
 * from one the heartbeat reported a minute ago.
 */
export function readRepairRequest(ctx, { now = Date.now(), staleAfterMs = DEFAULT_STALE_MS } = {}) {
  const path = repairRequestPath(ctx)
  const record = readRaw(path)
  if (!record) {
    return { known: false, path, pending: false, stale: false, detail: 'no repair request has been recorded' }
  }
  const seen = record.seenAt ? Date.parse(record.seenAt) : NaN
  const ageMs = Number.isFinite(seen) ? now - seen : null
  const pending = record.status === 'pending'
  const stale = pending && ageMs !== null && ageMs > staleAfterMs
  return {
    known: true,
    path,
    pending,
    stale,
    ageMs,
    attempts: record.attempts ?? null,
    service: record.service ?? null,
    reason: record.reason ?? '',
    detail: record.detail ?? '',
    evidence: record.evidence ?? null,
    resolvedAt: record.resolvedAt ?? null,
    resolvedBy: record.resolvedBy ?? null,
    outcome: record.outcome ?? null,
    record,
  }
}

/** Drop the record entirely. For a caller that wants the next healthy run to start clean. */
export function clearRepairRequest(ctx) {
  const path = repairRequestPath(ctx)
  try {
    if (existsSync(path)) {
      writeFileSync(path, JSON.stringify({ status: 'cleared', clearedAt: new Date().toISOString() }, null, 2) + NL)
    }
    return { ok: true, path }
  } catch (e) {
    return { ok: false, path, why: e?.message ?? String(e) }
  }
}
