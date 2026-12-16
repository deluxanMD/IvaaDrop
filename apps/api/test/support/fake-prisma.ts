import { randomUUID } from 'node:crypto';

type Row = Record<string, unknown>;
type Where = Record<string, unknown>;

const isOperator = (value: unknown): value is Record<string, number | Date> =>
  typeof value === 'object' && value !== null && !(value instanceof Date);

function matchesValue(actual: unknown, expected: unknown): boolean {
  if (!isOperator(expected)) {
    return actual instanceof Date && expected instanceof Date
      ? actual.getTime() === expected.getTime()
      : actual === expected;
  }
  const comparable = (value: unknown) => (value instanceof Date ? value.getTime() : Number(value));
  const left = comparable(actual);
  return Object.entries(expected).every(([operator, bound]) => {
    const right = comparable(bound);
    if (operator === 'gt') return left > right;
    if (operator === 'gte') return left >= right;
    if (operator === 'lt') return left < right;
    return false;
  });
}

const matches = (row: Row, where: Where) =>
  Object.entries(where).every(([key, expected]) => matchesValue(row[key], expected));

/** A small in-memory table covering the Prisma calls the auth module makes. */
class FakeTable {
  readonly rows: Row[] = [];

  constructor(private readonly defaults: () => Row) {}

  create({ data }: { data: Row }): Promise<Row> {
    const row = { id: randomUUID(), createdAt: new Date(), ...this.defaults(), ...data };
    this.rows.push(row);
    return Promise.resolve(row);
  }

  count({ where }: { where: Where }): Promise<number> {
    return Promise.resolve(this.rows.filter((row) => matches(row, where)).length);
  }

  findFirst({ where }: { where: Where; orderBy?: unknown }): Promise<Row | null> {
    const found = this.rows.filter((row) => matches(row, where));
    found.sort((a, b) => Number(b['createdAt']) - Number(a['createdAt']));
    return Promise.resolve(found[0] ?? null);
  }

  updateMany({ where, data }: { where: Where; data: Row }): Promise<{ count: number }> {
    const targets = this.rows.filter((row) => matches(row, where));
    for (const row of targets) {
      for (const [key, value] of Object.entries(data)) {
        if (isOperator(value) && 'increment' in value) {
          row[key] = Number(row[key]) + Number(value['increment']);
        } else {
          row[key] = value;
        }
      }
    }
    return Promise.resolve({ count: targets.length });
  }
}

/**
 * Stands in for `PrismaService` in tests that must not need a database. Only the calls made by
 * the auth and users modules are implemented, with the matching rules those calls use.
 */
export class FakePrisma {
  readonly otpChallenge = new FakeTable(() => ({ attempts: 0, consumedAt: null }));
  private readonly refreshTokens = new FakeTable(() => ({ revokedAt: null }));
  private readonly users = new FakeTable(() => ({ firstName: null, lastName: null, email: null }));

  readonly refreshToken = {
    create: (args: { data: Row }) => this.refreshTokens.create(args),
    updateMany: (args: { where: Where; data: Row }) => this.refreshTokens.updateMany(args),
    findUnique: ({ where }: { where: Where; include?: unknown }) => {
      const row = this.refreshTokens.rows.find((candidate) => matches(candidate, where));
      if (!row) return Promise.resolve(null);
      const user = this.users.rows.find((candidate) => candidate['id'] === row['userId']);
      return Promise.resolve({ ...row, user });
    },
  };

  readonly user = {
    upsert: async ({ where, create }: { where: Where; update: Row; create: Row }) =>
      this.users.rows.find((row) => matches(row, where)) ??
      (await this.users.create({ data: create })),
    update: async ({ where, data }: { where: Where; data: Row }) => {
      await this.users.updateMany({ where, data });
      const row = this.users.rows.find((candidate) => matches(candidate, where));
      if (!row) throw new Error('No such user');
      return row;
    },
  };
}
