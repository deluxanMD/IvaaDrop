import { healthSchema, type Health } from '@ivaadrop/contracts';

export interface ApiClientOptions {
  baseUrl: string;
  fetch?: typeof fetch;
}

export function createApiClient({ baseUrl, fetch: request = fetch }: ApiClientOptions) {
  return {
    async health(): Promise<Health> {
      const response = await request(`${baseUrl}/health`);
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      return healthSchema.parse(await response.json());
    },
  };
}
