import { describe, expect, it } from 'bun:test';
import { getInMemoryTransferEventsStorage } from '../src/database/in-memory/transfer-events-storage';
import { InMemoryStationSummaryStore } from '../src/modules/stations/stores/in-memory-station-summary.store';
import { InMemoryTransferEventStore } from '../src/modules/transfer-events/stores/in-memory-transfer-event.store';
import { TRANSFER_EVENT_STATUS } from '../src/shared/transfer-event-status';

describe('InMemoryTransferEventStore concurrency', () => {
  const store = new InMemoryTransferEventStore();
  const summaryStore = new InMemoryStationSummaryStore();

  const baseEvent = {
    amount: 100,
    status: TRANSFER_EVENT_STATUS.APPROVED,
    created_at: '2024-01-01T00:00:00.000Z',
  };

  it('allows only one insert when two concurrent POSTs share the same event_id', async () => {
    const eventId = 'mem-conc-dupe-1';
    const stationId = 'mem-conc-dupe-station';

    const [resultA, resultB] = await Promise.all([
      store.createTransfers([{ ...baseEvent, station_id: stationId, event_id: eventId }]),
      store.createTransfers([{ ...baseEvent, station_id: stationId, event_id: eventId }]),
    ]);

    expect(resultA.inserted + resultB.inserted).toBe(1);
    expect(resultA.duplicates + resultB.duplicates).toBe(1);
    expect(getInMemoryTransferEventsStorage().has(eventId)).toBe(true);
    expect(getInMemoryTransferEventsStorage().get(eventId)?.station_id).toBe(stationId);
  });

  it('keeps summary totals consistent after concurrent duplicate inserts', async () => {
    const eventId = 'mem-conc-summary-1';
    const stationId = 'mem-conc-summary-station';

    await Promise.all([
      store.createTransfers([{ ...baseEvent, station_id: stationId, event_id: eventId }]),
      store.createTransfers([{ ...baseEvent, station_id: stationId, event_id: eventId }]),
    ]);

    const summary = await summaryStore.getStationSummary(stationId);

    expect(summary.events_count).toBe(1);
    expect(summary.total_approved_amount).toBe(100);
  });

  it('inserts distinct event_ids concurrently without blocking each other', async () => {
    const stationId = 'mem-conc-distinct-station';

    const [resultA, resultB] = await Promise.all([
      store.createTransfers([{ ...baseEvent, station_id: stationId, event_id: 'mem-conc-distinct-a' }]),
      store.createTransfers([{ ...baseEvent, station_id: stationId, event_id: 'mem-conc-distinct-b' }]),
    ]);

    expect(resultA.inserted).toBe(1);
    expect(resultB.inserted).toBe(1);
    expect(resultA.duplicates).toBe(0);
    expect(resultB.duplicates).toBe(0);
  });
});
