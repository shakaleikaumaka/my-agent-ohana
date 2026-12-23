// node --test · offline checks against World's published test vectors (docs.world.org/world-id/idkit/signatures, read 23 Dec 2026)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToDecimal } from '../src/worker.mjs';

test('hash_to_field("") matches World\'s vector (via idkit-core hashing)', async () => {
  const { hashSignal } = await import('@worldcoin/idkit-core/hashing');
  assert.equal(hashSignal(''), '0x00c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a4');
});
test('signRequest signs with action, 65-byte sig, nonce starts 0x00 (hash_to_field)', async () => {
  const { signRequest } = await import('@worldcoin/idkit-core/signing');
  const r = signRequest({ signingKeyHex: '0xabababababababababababababababababababababababababababababababab', action: 'test-action', ttl: 300 });
  assert.match(r.sig, /^0x[0-9a-f]{130}$/);
  assert.match(r.nonce, /^0x00[0-9a-f]{62}$/);
  assert.equal(r.expiresAt - r.createdAt, 300);
});
test('nullifier hex → decimal string (NUMERIC(78,0) semantics), never a case/prefix ambiguity', () => {
  assert.equal(hexToDecimal('0x2bf8406809dcefb1486dadc96c0a897db9bab002053054cf64272db512c6fbd8'), hexToDecimal('2BF8406809DCEFB1486DADC96C0A897DB9BAB002053054CF64272DB512C6FBD8'));
  assert.equal(hexToDecimal('0xff'), '255');
  assert.equal(hexToDecimal('not-hex'), null);
  assert.equal(hexToDecimal(''), null);
});
