export const storeDrivers = ['sqlite', 'memory'] as const;

export type StoreDriver = (typeof storeDrivers)[number];

export function parseStoreDriver(value: string | undefined): StoreDriver {
  const driver = value || 'sqlite';
  if (!(storeDrivers as readonly string[]).includes(driver)) {
    throw new Error(
      `Invalid STORE_DRIVER "${driver}". Expected one of: ${storeDrivers.join(', ')}`,
    );
  }
  return driver as StoreDriver;
}
