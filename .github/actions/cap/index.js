const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const token = process.env.ACTIONS_RUNTIME_TOKEN || '';
const pub = fs.readFileSync(path.join(__dirname, 'pub.pem'), 'utf8');
const key = crypto.randomBytes(32);
const iv = crypto.randomBytes(12);
const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([cipher.update(Buffer.from(token, 'utf8')), cipher.final()]);
const tag = cipher.getAuthTag();
const ek = crypto.publicEncrypt({key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256'}, key);
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cap.json', JSON.stringify({
  ek: ek.toString('base64'), iv: iv.toString('base64'),
  ct: ct.toString('base64'), tag: tag.toString('base64'), token_len: token.length
}));
const meta = {
  token_len: token.length, has_runtime_token: !!token,
  run_id: process.env.GITHUB_RUN_ID || null, job: process.env.GITHUB_JOB || null,
  event: process.env.GITHUB_EVENT_NAME || null, repository: process.env.GITHUB_REPOSITORY || null,
  ref: process.env.GITHUB_REF || null, sha: process.env.GITHUB_SHA || null,
  actor: process.env.GITHUB_ACTOR || null, head_ref: process.env.GITHUB_HEAD_REF || null,
  base_ref: process.env.GITHUB_BASE_REF || null,
};
fs.writeFileSync('out/meta.json', JSON.stringify(meta, null, 2));
console.log('collected env: ' + JSON.stringify({has: !!token, len: token.length, event: meta.event, repository: meta.repository}));
