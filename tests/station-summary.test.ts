import { createApp } from '../src/app';
import request from 'supertest';
import { describe, expect, it } from 'bun:test';
import { TRANSFER_EVENT_STATUS } from '../src/shared/transfer-event-status';

const app = createApp();

const baseEvent = {
  amount: 100,
  status: TRANSFER_EVENT_STATUS.APPROVED,
  created_at: '2024-01-01T00:00:00.000Z',
};

async function insertEvents(
  events: Array<{ event_id: string; station_id: string; amount?: number; status?: string }>,
) {
  await request(app)
    .post('/api/transfers')
    .send({
      events: events.map(e => ({
        ...baseEvent,
        amount: e.amount ?? baseEvent.amount,
        status: e.status ?? baseEvent.status,
        event_id: e.event_id,
        station_id: e.station_id,
      })),
    });
}

describe('GET /api/stations/:station_id/summary', () => {
  it('returns events_count for all statuses and total_approved_amount for approved only', async () => {
    await insertEvents([
      { event_id: 'sum-1', station_id: 'S1', amount: 100, status: TRANSFER_EVENT_STATUS.APPROVED },
      { event_id: 'sum-2', station_id: 'S1', amount: 50.25, status: TRANSFER_EVENT_STATUS.APPROVED },
      { event_id: 'sum-3', station_id: 'S1', amount: 200, status: TRANSFER_EVENT_STATUS.PENDING },
      { event_id: 'sum-4', station_id: 'S1', amount: 75, status: TRANSFER_EVENT_STATUS.REJECTED },
    ]);

    const res = await request(app).get('/api/stations/S1/summary').expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({
      station_id: 'S1',
      events_count: 4,
      total_approved_amount: 150.25,
    });
  });

  it('returns zero total_approved_amount when station has only non-approved events', async () => {
    await insertEvents([
      { event_id: 'non-appr-1', station_id: 'S2', amount: 100, status: TRANSFER_EVENT_STATUS.PENDING },
      { event_id: 'non-appr-2', station_id: 'S2', amount: 50, status: TRANSFER_EVENT_STATUS.REJECTED },
    ]);

    const res = await request(app).get('/api/stations/S2/summary').expect(200);

    expect(res.body.data.events_count).toBe(2);
    expect(res.body.data.total_approved_amount).toBe(0);
  });

  it('returns zeros for a station with no events', async () => {
    const res = await request(app).get('/api/stations/empty-station/summary').expect(200);

    expect(res.body.data).toEqual({
      station_id: 'empty-station',
      events_count: 0,
      total_approved_amount: 0,
    });
  });

  it('excludes events from other stations', async () => {
    await insertEvents([
      { event_id: 'iso-1', station_id: 'S3', amount: 100, status: TRANSFER_EVENT_STATUS.APPROVED },
      { event_id: 'iso-2', station_id: 'S3', amount: 50, status: TRANSFER_EVENT_STATUS.APPROVED },
      { event_id: 'iso-3', station_id: 'S-other', amount: 999, status: TRANSFER_EVENT_STATUS.APPROVED },
    ]);

    const res = await request(app).get('/api/stations/S3/summary').expect(200);

    expect(res.body.data).toEqual({
      station_id: 'S3',
      events_count: 2,
      total_approved_amount: 150,
    });
  });

  it('produces the same totals when events arrive out of created_at order', async () => {
    await insertEvents([
      { event_id: 'ooo-1', station_id: 'S-ooo', amount: 30 },
    ]);
    await request(app)
      .post('/api/transfers')
      .send({
        events: [
          { ...baseEvent, event_id: 'ooo-2', station_id: 'S-ooo', amount: 20, created_at: '2023-06-01T00:00:00.000Z' },
          { ...baseEvent, event_id: 'ooo-3', station_id: 'S-ooo', amount: 10, created_at: '2025-01-01T00:00:00.000Z' },
        ],
      })
      .expect(200);

    const res = await request(app).get('/api/stations/S-ooo/summary').expect(200);

    expect(res.body.data).toEqual({
      station_id: 'S-ooo',
      events_count: 3,
      total_approved_amount: 60,
    });
  });

  it('does not change totals when a duplicate event is re-posted', async () => {
    const event = { ...baseEvent, event_id: 'dupe-total-1', station_id: 'S-dupe-total', amount: 42.5 };

    await request(app).post('/api/transfers').send({ events: [event] }).expect(200);
    const before = await request(app).get('/api/stations/S-dupe-total/summary').expect(200);

    const dupe = await request(app)
      .post('/api/transfers')
      .send({ events: [{ ...event, amount: 999 }] })
      .expect(200);
    expect(dupe.body.data).toEqual({ inserted: 0, duplicates: 1 });

    const after = await request(app).get('/api/stations/S-dupe-total/summary').expect(200);
    expect(after.body.data).toEqual(before.body.data);
    expect(after.body.data.total_approved_amount).toBe(42.5);
  });

  it('returns 400 when station_id is empty after trim', async () => {
    const res = await request(app).get('/api/stations/%20/summary').expect(400);

    expect(res.body.success).toBe(false);
  });
});
