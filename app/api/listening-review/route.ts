import { createHash } from 'node:crypto';
import { getRedis } from '@/lib/redis';
import { readSmallJson, sameOrigin, rateLimit, visitorKey } from '@/lib/request-guards';
import { validReview } from '@/lib/listening-review';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: 'Submit from the listening page.' }, { status: 403 });
  let body: unknown;
  try { body = await readSmallJson(request); } catch { return Response.json({ error: 'Invalid review.' }, { status: 400 }); }
  if (!validReview(body)) return Response.json({ error: 'Complete all six ratings.' }, { status: 400 });
  const redis = getRedis();
  if (!redis) return Response.json({ error: 'Saving is unavailable. Download your review and retry later.' }, { status: 503 });
  const prefix = `openspeech:${process.env.VERCEL_ENV === 'production' ? 'production' : 'development'}:listening:`;
  // Copy only allowed fields; never store arbitrary text, contact details or raw IPs.
  const record = { version: body.version, id: body.id, listener: body.listener, script: body.script, relationship: body.relationship, english: body.english, device: body.device,
    ratings: body.ratings.map(r => ({ engine: r.engine, naturalness: r.naturalness, pronunciation: r.pronunciation, missingWords: r.missingWords, unwantedSounds: r.unwantedSounds, usable: r.usable })) };
  const fingerprint = createHash('sha256').update(JSON.stringify(record)).digest('hex');
  try {
    if (!await rateLimit(`${prefix}rate:${visitorKey(request)}`, 20, 86400)) return Response.json({ error: 'Daily review limit reached.' }, { status: 429 });
    // One version/script per browser participant. Exact retries succeed without adding votes.
    const key = `${prefix}review:${body.version}:${body.listener}:${body.script}`;
    const saved = await redis.eval(`local old=redis.call('GET',KEYS[1]); if old then if cjson.decode(old).fingerprint==ARGV[1] then return 2 else return 0 end end; redis.call('SET',KEYS[1],ARGV[2],'EX',31536000); return 1`, [key], [fingerprint, JSON.stringify({ ...record, fingerprint, receivedAt: Date.now(), verification: 'self-reported, not independently authenticated' })]);
    if (!saved) return Response.json({ error: 'A review for this script was already submitted from this browser.' }, { status: 409 });
    return Response.json({ ok: true, replayed: saved === 2 });
  } catch { return Response.json({ error: 'Could not confirm saving. Download the review; retrying is safe.' }, { status: 503 }); }
}
