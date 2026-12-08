/**
 * GET /api/health — health check
 */

import { type Env, jsonResponse } from '../index';

export async function handleHealth(env: Env): Promise<Response> {
  return jsonResponse({
    status: 'ok',
    environment: env.ENVIRONMENT,
    timestamp: new Date().toISOString(),
  });
}
