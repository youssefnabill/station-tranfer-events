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

describe('Concurrent POSTs over HTTP (sqlite driver)', () => {
  it('does not double-insert when two concurrent POSTs share the same event_id', async () => {
    const event = { ...baseEvent, event_id: 'sql-conc-dupe-1', station_id: 'sql-conc-station' };

    const [resA, resB] = await Promise.all([
      request(app).post('/api/transfers').send({ events: [event] }),
      request(app).post('/api/transfers').send({ events: [event] }),
    ]);

    expect(resA.status).toBe(200);
    expect(resB.status).toBe(200);
    expect(resA.body.data.inserted + resB.body.data.inserted).toBe(1);
    expect(resA.body.data.duplicates + resB.body.data.duplicates).toBe(1);

    const summary = await request(app).get('/api/stations/sql-conc-station/summary').expect(200);
    expect(summary.body.data.events_count).toBe(1);
    expect(summary.body.data.total_approved_amount).toBe(100);
  });

  it('inserts overlapping batches concurrently without double-counting', async () => {
    const stationId = 'sql-conc-overlap-station';
    const make = (id: string) => ({ ...baseEvent, event_id: id, station_id: stationId, amount: 10 });

    const [resA, resB] = await Promise.all([
      request(app).post('/api/transfers').send({ events: [make('ov-1'), make('ov-2')] }),
      request(app).post('/api/transfers').send({ events: [make('ov-2'), make('ov-3')] }),
    ]);

    expect(resA.status).toBe(200);
    expect(resB.status).toBe(200);
    expect(resA.body.data.inserted + resB.body.data.inserted).toBe(3);
    expect(resA.body.data.duplicates + resB.body.data.duplicates).toBe(1);

    const summary = await request(app).get(`/api/stations/${stationId}/summary`).expect(200);
    expect(summary.body.data.events_count).toBe(3);
    expect(summary.body.data.total_approved_amount).toBe(30);
  });
});
