// İngilizce seslendirme: metin.mjs + ../timeline.json -> build/<sahne>.<parça>.wav + .json (karakter süreleri).
// node ses.mjs [--only sahne,..] [--dry]    Anahtar ortamdan ya da vekil sunucudan gelir.
import fs from 'node:fs'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import M from './metin.mjs';
export const VOICES = { N: 'JBFqnCBsd6RMkjVDRZzb', W: 'pqHfZKP75CvOlQylNhV4', V: 'pNInz6obpgDQGcFmaJgB', T: 'XrExE9yKIg1WjnnlVkGX', R: 'cgSgspJ2msm6clMCkdW9', A: 'bIHbv24MWmeRgasZH58o', L: 'cjVigY5qzO86Huf0OWal' };
const D = import.meta.dirname + '/build'; fs.mkdirSync(D, { recursive: true });
export const parca = () => Object.entries(M).flatMap(([id, s]) => { const o = []; let v = 'N'; for (const x of s.split(/(\|\w\|)/)) { const m = x.match(/^\|(\w)\|$/); if (m) v = m[1]; else if (x.trim()) { const seg = []; let a = null; for (const y of x.trim().split(/(\{[^}]*\})/)) { const q = y.match(/^\{(.*)\}$/); if (q) a = q[1]; else if (y.trim()) { seg.push({ a, t: y.trim() }); a = null; } } o.push({ v, seg, text: seg.map(q => q.t).join(' ') }); } } return o.map((p, k) => ({ id: `${id}.${k}`, sc: id, k, ...p })); });
if (process.argv[1]?.endsWith('ses.mjs')) {
  const i = process.argv.indexOf('--only'), only = i > 0 ? process.argv[i + 1].split(',') : null, P = parca(), hash = p => crypto.createHash('sha1').update(JSON.stringify([p.text, VOICES[p.v]])).digest('hex').slice(0, 12);
  const todo = P.filter(p => (!only || only.includes(p.sc)) && !(fs.existsSync(`${D}/${p.id}.json`) && JSON.parse(fs.readFileSync(`${D}/${p.id}.json`)).hash === hash(p)));
  console.log(todo.length, 'parça,', todo.reduce((a, p) => a + p.text.length, 0), 'karakter'); if (process.argv.includes('--dry')) process.exit();
  for (const p of todo) { const body = // eleven_v4 speed ayarını uygulamıyor; süre metinle ve yerlesim.mjs içinde ayarlanır
      JSON.stringify({ text: p.text.replace(/["“”]/g, ''), model_id: 'eleven_v4', language_code: 'en', seed: 4242 });
    let r; for (let q = 0; !r; q++) try { r = JSON.parse(execFileSync('curl', ['-sS', '-m', '120', '--fail-with-body', '-X', 'POST', '-K', '-', '-H', 'content-type: application/json', '-d', body, `https://api.elevenlabs.io/v1/text-to-speech/${VOICES[p.v]}/with-timestamps?output_format=mp3_44100_192`], { input: `header = "xi-api-key: ${process.env.ELEVENLABS_API_KEY ?? 'proxy'}"\n`, maxBuffer: 1 << 28, encoding: 'utf8' })); } catch (e) { const m = String(e.stdout || e.message); if (q < 5 && /429|concurren|too_many|busy|timed out|50\d/i.test(m + e.message)) { execFileSync('sleep', ['6']); continue; } console.error('HATA', p.id, m.slice(0, 500)); process.exit(1); }
    const mp3 = `${D}/_${process.pid}.mp3`; fs.writeFileSync(mp3, Buffer.from(r.audio_base64, 'base64')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp3, '-ar', '48000', '-ac', '1', '-af', 'highpass=f=70', `${D}/${p.id}.wav`]); fs.rmSync(mp3);
    const A = r.alignment; fs.writeFileSync(`${D}/${p.id}.json`, JSON.stringify({ hash: hash(p), c: A.characters.join(''), s: A.character_start_times_seconds, e: A.character_end_times_seconds })); console.log(p.id, A.character_end_times_seconds.at(-1).toFixed(2)); }
}
