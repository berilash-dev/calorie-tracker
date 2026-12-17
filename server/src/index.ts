import { DurableObject } from 'cloudflare:workers';
import { ACTIVE, askModel } from './models.ts';
import { handle } from './scan.ts';

/** Counts scans per day. Yesterday's counts are deleted. */
export class Usage extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS uses (day TEXT, key TEXT, n INTEGER, PRIMARY KEY (day, key))');
  }
  take(limits: { key: string; max: number }[]): string | null {
    const sql = this.ctx.storage.sql;
    const day = new Date().toISOString().slice(0, 10); // the free amount also resets at 00:00 UTC
    sql.exec('DELETE FROM uses WHERE day <> ?', day);
    for (const { key, max } of limits) {
      const row = sql.exec<{ n: number }>('SELECT n FROM uses WHERE day = ? AND key = ?', day, key).toArray()[0];
      if (row && row.n >= max) return key;
    }
    for (const { key } of limits) {
      sql.exec('INSERT INTO uses VALUES (?, ?, 1) ON CONFLICT (day, key) DO UPDATE SET n = n + 1', day, key);
    }
    return null;
  }
}

export default {
  fetch(request, env) {
    return handle(request, {
      take: (limits) => env.USAGE.getByName('all').take(limits),
      askAI: async (prompt, url) => (await askModel((id, input) => env.AI.run(id as never, input as never), ACTIVE, prompt, url)).text,
    });
  },
} satisfies ExportedHandler<Env>;
