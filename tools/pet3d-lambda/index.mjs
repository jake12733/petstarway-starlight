// petstarway-pet3d (2027-01-01 대표 '모든 손님의 아이 3D'): 자리 등록 사진 → 도미니언 오브젝트(RunPod) → 아이 3D GLB 를 S3 에 두고 DB 에 기록.
// 결제 · 로그인 Lambda(petstarway-api)와 따로 돎. 그쪽 기록 · 사진은 읽기만 하고, 이 함수는 PET3D 줄과 pet3d-production/ 파일만 씀.
// 사진 · 키 · 결과 주소는 로그에 남기지 않음. 같은 사진은 한 번만, 실패하면 딱 한 번만 다시, 하루 만드는 수에 상한.
import { createHash, createPublicKey, verify as rsaVerify } from 'node:crypto';
import { DynamoDBClient, GetItemCommand, PutItemCommand, DeleteItemCommand, QueryCommand, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { S3Client, GetObjectCommand, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

const R = 'ap-northeast-2', E = process.env;
const TABLE = E.TABLE_NAME, BUCKET = E.MEDIA_BUCKET, ORIGINS = JSON.parse(E.ALLOWED_ORIGINS || '[]'), CAP = Number(E.DAILY_CAP || 60);
const ISS = 'https://cognito-idp.ap-northeast-2.amazonaws.com/ap-northeast-2_YTNVTu44K', CLIENT = '7vv82b1n9vs7782i0te7f3fe0e';
const MEM_PK = 'THEME2#PRODUCTION#MEMORIALS', PHOTO_PREFIX = 'theme2-production/v1/', PK = 'PET3D#PRODUCTION', DIR = 'pet3d-production/v1/';
const db = new DynamoDBClient({ region: R, maxAttempts: 2 }), s3 = new S3Client({ region: R, maxAttempts: 2 }), sm = new SecretsManagerClient({ region: R });
const fail = (status, message) => { throw Object.assign(Error(message), { status }); };
const S = (v) => ({ S: String(v) }), N = (v) => ({ N: String(v) });
const un = (it) => it && Object.fromEntries(Object.entries(it).map(([k, v]) => [k, 'S' in v ? v.S : 'N' in v ? Number(v.N) : 'BOOL' in v ? v.BOOL : null]));
const mar = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => [k, typeof v === 'number' ? N(v) : typeof v === 'boolean' ? { BOOL: v } : S(v)]));

// 로그인 확인: petstarway-api 와 같은 Cognito access token 규칙 (RS256, iss · client_id · token_use · exp · openid)
let jwks = [], jwksUntil = 0;
async function subject(headers) {
  try {
    const t = String(headers.authorization || '').match(/^Bearer (\S{20,16000})$/i)?.[1]; if (!t) throw 0;
    const [h, p, sig] = t.split('.'), hd = JSON.parse(Buffer.from(h, 'base64url')), pl = JSON.parse(Buffer.from(p, 'base64url')), now = Date.now();
    if (hd.alg !== 'RS256' || typeof hd.kid !== 'string') throw 0;
    if (now > jwksUntil || !jwks.some((k) => k.kid === hd.kid)) { const r = await fetch(ISS + '/.well-known/jwks.json', { signal: AbortSignal.timeout(5000) }); if (!r.ok) throw 0; jwks = (await r.json()).keys; jwksUntil = now + 36e5; }
    const k = jwks.find((x) => x.kid === hd.kid && x.kty === 'RSA' && x.alg === 'RS256');
    if (!k || !rsaVerify('RSA-SHA256', Buffer.from(h + '.' + p), createPublicKey({ key: k, format: 'jwk' }), Buffer.from(sig, 'base64url'))) throw 0;
    if (pl.iss !== ISS || pl.client_id !== CLIENT || pl.token_use !== 'access' || !(pl.exp > now / 1e3) || !(pl.iat <= now / 1e3 + 60) || typeof pl.sub !== 'string' || !pl.sub || !String(pl.scope || '').split(' ').includes('openid')) throw 0;
    return pl.sub;
  } catch { fail(401, '로그인이 만료되었어요. 다시 로그인해 주세요.'); }
}

let secret = null;
async function runpod(path, body) {
  secret ??= JSON.parse((await sm.send(new GetSecretValueCommand({ SecretId: E.DOMINION_OBJECT_SECRET_ARN }))).SecretString);
  const ep = secret.petEndpoint || secret.endpoint; if (!/^[a-z0-9]{8,32}$/.test(ep)) fail(503, '3D 서버 설정을 확인해 주세요.');
  const r = await fetch('https://api.runpod.ai/v2/' + ep + path, { method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(25000), headers: { Authorization: 'Bearer ' + (secret.petApiKey || secret.apiKey), 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const j = await r.json().catch(() => null); if (!r.ok || !j) throw Object.assign(Error('RUNPOD_' + r.status), { runpod: r.status }); return j;
}
const s3get = async (Key) => { try { const r = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key })); return Buffer.from(await r.Body.transformToByteArray()); } catch (e) { if (e.name === 'NoSuchKey' || e.$metadata?.httpStatusCode === 404) return null; throw e; } };
const s3put = (Key, Body, ContentType) => s3.send(new PutObjectCommand({ Bucket: BUCKET, Key, Body, ContentType, CacheControl: 'private, no-store' }));
const s3del = (Key) => s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key })).catch(() => {});
const glbKey = (id, rev) => DIR + id + '/' + createHash('sha256').update(rev).digest('hex').slice(0, 24) + '.glb';
const tmp = (job) => DIR + 'tmp/' + job + '/';

const getMem = async (id) => un((await db.send(new GetItemCommand({ TableName: TABLE, Key: { pk: S(MEM_PK), sk: S(id) }, ConsistentRead: true }))).Item);
const getRow = async (id) => un((await db.send(new GetItemCommand({ TableName: TABLE, Key: { pk: S(PK), sk: S(id) }, ConsistentRead: true }))).Item);
async function putRow(row, prevV) {   // 두 창이 같이 눌러도 한 번만 맡기게 판 번호로 막음
  const v = (prevV || 0) + 1;
  await db.send(new PutItemCommand({ TableName: TABLE, Item: mar({ ...row, pk: PK, sk: row.id, v, updatedAt: Date.now() }), ...(prevV ? { ConditionExpression: 'v = :v', ExpressionAttributeValues: { ':v': N(prevV) } } : { ConditionExpression: 'attribute_not_exists(pk)' }) }));
  return { ...row, v };
}
async function spendToday() {   // 하루 만드는 수 상한(헛돈 · 남용 막기)
  const day = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  try { await db.send(new UpdateItemCommand({ TableName: TABLE, Key: { pk: S(PK), sk: S('#cap#' + day) }, UpdateExpression: 'ADD #n :one', ConditionExpression: 'attribute_not_exists(#n) OR #n < :cap', ExpressionAttributeNames: { '#n': 'n' }, ExpressionAttributeValues: { ':one': N(1), ':cap': N(CAP) } })); }
  catch (e) { if (e.name === 'ConditionalCheckFailedException') fail(429, '오늘은 3D 만들기가 많아 내일 이어서 만들어요.'); throw e; }
}
async function submit(mem, fill) {
  const photo = await s3get(PHOTO_PREFIX + mem.photoKey); if (!photo) fail(404, '등록 사진을 찾지 못했어요.');
  await spendToday();
  const input = { mode: 'model', image: photo.toString('base64'), views: [], quality: 'fast', faces: 100000, pack: 'meshopt', tune: { engine: 'trellis' }, ...(fill ? { fill: { bottom: 0.8 }, fill_pet: 'pet' } : {}) };
  const r = await runpod('/run', { input, policy: { ttl: 3 * 60 * 60 * 1000 } });
  if (typeof r.id !== 'string' || !/^[\w-]{1,128}$/.test(r.id)) fail(502, '3D 서버가 작업 번호를 주지 않았어요.');
  return r.id;
}
// RunPod /stream 은 가져간 조각을 다시 주지 않아서 받는 대로 S3 에 모음
async function poll(job) {
  let s;
  try { s = await runpod('/stream/' + job); } catch (e) { if (e.runpod === 404) return { status: 'failed' }; throw e; }
  let progress = null, error = false;
  for (const it of s.stream || []) {
    const o = it?.output; if (!o) continue;
    if (o.type === 'error') error = String(o.message || 'error').replace(/[A-Za-z0-9+/=]{40,}/g, '').slice(0, 160) || 'error';
    if (o.type === 'stage' && Number.isFinite(o.p)) progress = Math.round(o.p * 95);
    if (o.type === 'info' && Number.isInteger(o.parts) && o.parts > 0 && o.parts <= 20) await s3put(tmp(job) + 'info', JSON.stringify({ parts: o.parts }), 'application/json');
    if (o.type === 'glb' && Number.isInteger(o.i) && o.i >= 0 && o.i < 20 && typeof o.data === 'string') await s3put(tmp(job) + 'part_' + o.i, o.data, 'text/plain');
  }
  if (error || ['FAILED', 'CANCELLED', 'TIMED_OUT'].includes(s.status)) { console.warn('Pet3dJob', { reason: error ? 'worker-error' : s.status, msg: String(error || '').slice(0, 120) }); return { status: 'failed' }; }
  if (s.status !== 'COMPLETED') return { status: 'running', progress };
  const info = await s3get(tmp(job) + 'info'); if (!info) return { status: 'running', progress: 99 };
  const { parts } = JSON.parse(info), b64 = [];
  for (let i = 0; i < parts; i++) { const p = await s3get(tmp(job) + 'part_' + i); if (!p) return { status: 'running', progress: 99 }; b64.push(p.toString('ascii')); }
  const glb = Buffer.from(b64.join(''), 'base64');
  if (glb.length > 4.3 * 1024 * 1024 || glb.toString('ascii', 0, 4) !== 'glTF') { console.warn('Pet3dJob', { reason: 'size-or-type', bytes: glb.length }); return { status: 'failed' }; }
  return { status: 'done', glb, clean: ['info', ...Array.from({ length: parts }, (_, i) => 'part_' + i)].map((k) => tmp(job) + k) };
}
const view = (r) => ({ state: r.state, filled: !!r.filled, fillTried: !!r.fillTried, rev: r.rev, doneAt: r.doneAt || null, progress: r.progress ?? null });

async function step(id, sub, { fill = false } = {}) {
  const mem = await getMem(id);
  if (!mem || mem.owner !== sub) fail(404, '등록 기록을 찾지 못했어요.');
  if (!mem.photoKey) fail(404, '등록 사진이 없어요.');
  const rev = mem.photoKey;
  let row = await getRow(id);
  if (row && row.rev !== rev) { if (row.glb) await s3del(row.glb); await db.send(new DeleteItemCommand({ TableName: TABLE, Key: { pk: S(PK), sk: S(id) } })); row = null; }   // 사진을 바꾸면 새로
  if (!row) return view(await putRow({ id, rev, state: 'making', job: await submit(mem, false), tries: 1 }, 0));
  if (row.state === 'done') {
    if (fill && !row.fillTried) return view(await putRow({ ...row, state: 'making', job: await submit(mem, true), fillTried: true }, row.v));   // 잘린 사진이면 아래를 이어 그려 한 번 더(처음 것은 그대로 둠)
    return view(row);
  }
  if (row.state === 'failed') return view(row);
  const r = await poll(row.job);
  if (r.status === 'running') return { ...view(row), progress: r.progress };
  if (r.status === 'done') {
    const key = glbKey(id, rev); await s3put(key, r.glb, 'model/gltf-binary'); for (const k of r.clean) await s3del(k);
    return view(await putRow({ ...row, state: 'done', glb: key, job: undefined, filled: row.fillTried ? true : row.filled, doneAt: Date.now() }, row.v));
  }
  if (row.fillTried && row.glb) return view(await putRow({ ...row, state: 'done', job: undefined }, row.v));   // 이어 그리기가 실패하면 처음 것을 씀
  if ((row.tries || 1) < 2) return view(await putRow({ ...row, job: await submit(mem, false), tries: 2 }, row.v));   // 실패하면 딱 한 번만 다시
  return view(await putRow({ ...row, state: 'failed', job: undefined }, row.v));
}

// 매일 정리: 지워진 기록 · 바뀐 사진의 3D 와 남은 조각을 지움 (개인정보 보관 원칙)
async function sweep() {
  let cursor, removed = 0;
  do {
    const r = await db.send(new QueryCommand({ TableName: TABLE, KeyConditionExpression: 'pk = :p', ExpressionAttributeValues: { ':p': S(PK) }, ExclusiveStartKey: cursor }));
    for (const row of (r.Items || []).map(un)) {
      if (row.sk.startsWith('#')) { if (row.sk < '#cap#' + new Date(Date.now() - 3 * 86400e3).toISOString().slice(0, 10)) await db.send(new DeleteItemCommand({ TableName: TABLE, Key: { pk: S(PK), sk: S(row.sk) } })); continue; }
      const mem = await getMem(row.sk);
      if (!mem || mem.photoKey !== row.rev) { if (row.glb) await s3del(row.glb); await db.send(new DeleteItemCommand({ TableName: TABLE, Key: { pk: S(PK), sk: S(row.sk) } })); removed++; }
    }
    cursor = r.LastEvaluatedKey;
  } while (cursor);
  let token; const old = Date.now() - 86400e3;
  do {
    const l = await s3.send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: DIR + 'tmp/', ContinuationToken: token }));
    for (const o of l.Contents || []) if (+o.LastModified < old) await s3del(o.Key);
    token = l.NextContinuationToken;
  } while (token);
  return { removed };
}

export const handler = async (event) => {
  if (event?.pet3dSweep === true && !event.requestContext) return sweep();
  if (event?.pet3dCheck && !event.requestContext) { const m = await getMem(event.pet3dCheck); if (!m) return { error: 'no memorial' }; if (event.resetFill) { const r0 = await getRow(event.pet3dCheck); if (r0) await putRow({ ...r0, fillTried: false }, r0.v); } return step(event.pet3dCheck, m.owner, { fill: event.fill === true }); }   // 운영 확인(직접 호출만, IAM 권한 필요)
  const h = Object.fromEntries(Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), v])), origin = h.origin;
  const common = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };   // CORS 머리글은 함수 주소 설정이 붙임(여기서도 붙이면 두 번 붙어 브라우저가 막음)
  const json = (statusCode, b) => ({ statusCode, headers: { ...common, 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  const method = event.requestContext?.http?.method, path = event.rawPath || '/';
  try {
    if (!ORIGINS.includes(origin)) fail(403, '허용되지 않은 화면이에요.');
    if (method === 'OPTIONS') return { statusCode: 204, headers: { ...common, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Authorization,Content-Type', 'Access-Control-Max-Age': '600' }, body: '' };
    const sub = await subject(h), q = new URLSearchParams(event.rawQueryString || '');
    if (path === '/pet3d' && method === 'POST') {
      const b = JSON.parse(Buffer.from(event.body || '{}', event.isBase64Encoded ? 'base64' : 'utf8').toString() || '{}');
      if (!/^[0-9a-f-]{36}$/.test(b.memorialId || '')) fail(400, '등록 번호를 확인해 주세요.');
      return json(200, await step(b.memorialId, sub, { fill: b.fill === true }));
    }
    if (path === '/pet3d/glb' && method === 'GET') {
      const id = q.get('memorialId') || ''; if (!/^[0-9a-f-]{36}$/.test(id)) fail(400, '등록 번호를 확인해 주세요.');
      const mem = await getMem(id), row = await getRow(id);
      if (!mem || mem.owner !== sub || !row?.glb || row.rev !== mem.photoKey) fail(404, '아이 3D 가 아직 없어요.');
      const glb = await s3get(row.glb); if (!glb) fail(404, '아이 3D 가 아직 없어요.');
      return { statusCode: 200, headers: { ...common, 'Content-Type': 'model/gltf-binary' }, isBase64Encoded: true, body: glb.toString('base64') };
    }
    fail(404, '주소를 찾지 못했어요.');
  } catch (e) {
    if (e.name === 'ConditionalCheckFailedException') e.status = 409, e.message = '다른 창에서 같이 만드는 중이에요. 잠시 뒤 다시 볼게요.';
    console.warn('Pet3dError', { status: e.status || null, name: e.name, runpod: e.runpod || null });
    return json(e.status || 503, { error: e.status ? e.message : '잠시 뒤 다시 시도해 주세요.', retryable: !e.status || e.status >= 500 || e.status === 429 || e.status === 409 });
  }
};
