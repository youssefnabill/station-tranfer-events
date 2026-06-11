import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { env } from '../config/env';
import { registerStationsPaths } from '../modules/stations/stations.openapi';
import { registerTransferEventsPaths } from '../modules/transfer-events/transfer-events.openapi';

const registry = new OpenAPIRegistry();

registerTransferEventsPaths(registry);
registerStationsPaths(registry);

export function createOpenApiDocument() {
  const generator = new OpenApiGeneratorV3(registry.definitions);

  return generator.generateDocument({
    openapi: '3.0.3',
    info: {
      title: 'Station Transfare Events API',
      version: '1.0.0',
      description: 'HTTP API for managing transfer events.',
    },
    servers: [{ url: `http://localhost:${env.port}` }],
  });
}
