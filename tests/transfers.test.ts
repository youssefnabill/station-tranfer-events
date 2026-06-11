import { createApp } from '../src/app';
import request from 'supertest';
import { describe, expect, it } from 'bun:test';
import { TRANSFER_EVENT_STATUS } from '../src/shared/transfer-event-status';

const app = createApp();

const baseEvent = {
  station_id: 's1',
  amount: 100,
  status: TRANSFER_EVENT_STATUS.APPROVED,
  created_at: '2024-01-01T00:00:00.000Z',
};

describe('POST /api/transfers', () => {
  it('inserts new events and returns 200 with counts', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({ events: [{ ...baseEvent, event_id: 'happy-1' }] })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.inserted).toBe(1);
    expect(res.body.data.duplicates).toBe(0);
  });

  it('reports duplicates for existing event_ids (cross-request)', async () => {
    const id = 'cross-dupe-1';

    await request(app)
      .post('/api/transfers')
      .send({ events: [{ ...baseEvent, event_id: id }] });

    const res = await request(app)
      .post('/api/transfers')
      .send({ events: [{ ...baseEvent, event_id: id }] })
      .expect(200);

    expect(res.body.data.inserted).toBe(0);
    expect(res.body.data.duplicates).toBe(1);
  });

  it('reports intra-request duplicates (same event_id in one payload)', async () => {
    const id = 'intra-dupe-1';

    const res = await request(app)
      .post('/api/transfers')
      .send({
        events: [
          { ...baseEvent, event_id: id },
          { ...baseEvent, event_id: id },
        ],
      })
      .expect(200);

    expect(res.body.data.inserted).toBe(1);
    expect(res.body.data.duplicates).toBe(1);
  });

  it('normalizes status casing/whitespace before storing', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({ events: [{ ...baseEvent, event_id: 'status-norm-1', status: ' APPROVED ' }] })
      .expect(200);

    expect(res.body.data.inserted).toBe(1);

    const summary = await request(app)
      .get(`/api/stations/${baseEvent.station_id}/summary`)
      .expect(200);

    expect(summary.body.data.total_approved_amount).toBeGreaterThanOrEqual(baseEvent.amount);
  });

  it('accepts unknown statuses but excludes them from approved totals', async () => {
    const stationId = 'status-unknown-station';
    const res = await request(app)
      .post('/api/transfers')
      .send({
        events: [{ ...baseEvent, station_id: stationId, event_id: 'status-unknown-1', status: 'CustomStatus' }],
      })
      .expect(200);

    expect(res.body.data.inserted).toBe(1);

    const summary = await request(app)
      .get(`/api/stations/${stationId}/summary`)
      .expect(200);

    expect(summary.body.data.events_count).toBe(1);
    expect(summary.body.data.total_approved_amount).toBe(0);
  });

  it('returns 400 when status is blank after trim', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({ events: [{ ...baseEvent, event_id: 'status-blank-1', status: '   ' }] })
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.errors.some((e: { path: (string | number)[] }) =>
      e.path.join('.').includes('status'),
    )).toBe(true);
  });

  it('returns 400 for missing events field', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({})
      .expect(400);

    expect(res.body.success).toBe(false);
  });

  it('returns 400 for empty events array', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({ events: [] })
      .expect(400);

    expect(res.body.success).toBe(false);
  });

  it('returns 400 for events exceeding 1000', async () => {
    const events = Array.from({ length: 1001 }, (_, i) => ({
      ...baseEvent,
      event_id: `exceed-${i}`,
    }));

    const res = await request(app)
      .post('/api/transfers')
      .send({ events })
      .expect(400);

    expect(res.body.success).toBe(false);
  });

  it('returns 400 when batch contains invalid events — nothing inserted', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({
        events: [
          { ...baseEvent, event_id: 'partial-ok' },
          { ...baseEvent, event_id: 'partial-bad1', amount: -5 },
          { ...baseEvent, event_id: 'partial-bad2', created_at: 'not-a-date' },
        ],
      })
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.errors.some((e: { path: (string | number)[] }) =>
      e.path.join('.').includes('amount'),
    )).toBe(true);
  });

  it('returns 200 when zero events inserted (all duplicates)', async () => {
    const id = 'all-dupe-1';

    await request(app)
      .post('/api/transfers')
      .send({ events: [{ ...baseEvent, event_id: id }] });

    const res = await request(app)
      .post('/api/transfers')
      .send({ events: [{ ...baseEvent, event_id: id }] })
      .expect(200);

    expect(res.body.data.inserted).toBe(0);
    expect(res.body.data.duplicates).toBe(1);
  });

  it('returns 400 when amount is negative', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({
        events: [{ ...baseEvent, event_id: 'neg-amount', amount: -1 }],
      })
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.errors.some((e: { path: (string | number)[] }) =>
      e.path.join('.').includes('amount'),
    )).toBe(true);
  });

  it('accepts ISO8601 created_at with a timezone offset', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({
        events: [{ ...baseEvent, event_id: 'tz-offset-1', created_at: '2026-02-19T10:00:00+02:00' }],
      })
      .expect(200);

    expect(res.body.data.inserted).toBe(1);
  });

  it('returns 400 when created_at lacks a timezone', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({
        events: [{ ...baseEvent, event_id: 'tz-missing-1', created_at: '2026-02-19T10:00:00' }],
      })
      .expect(400);

    expect(res.body.success).toBe(false);
  });

  it('returns 400 when created_at is not ISO8601', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({
        events: [{ ...baseEvent, event_id: 'bad-date', created_at: 'yesterday' }],
      })
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.errors.some((e: { path: (string | number)[] }) =>
      e.path.join('.').includes('created_at'),
    )).toBe(true);
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({
        events: [{ amount: 100, created_at: '2024-01-01T00:00:00.000Z' }],
      })
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('returns 400 when all events are invalid', async () => {
    const res = await request(app)
      .post('/api/transfers')
      .send({
        events: [
          { event_id: '', station_id: '', amount: -1, status: '', created_at: 'bad' },
          { event_id: '', station_id: '', amount: -5, status: '', created_at: 'also-bad' },
        ],
      })
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });
});
