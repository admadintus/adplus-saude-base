// Servidor intermediário do Adintus Saúde para a NFS-e Nacional.
// O governo pede o certificado do cliente por renegociação TLS, que as funções do Supabase não fazem.
// Aqui não se guarda nada: a função do Supabase manda o certificado em cada chamada (HTTPS + senha de acesso)
// e este servidor só repassa a requisição ao governo. Variável de ambiente: NFSE_KEY (a mesma frase do Supabase).
import http from 'node:http'
import https from 'node:https'
import { createHash, timingSafeEqual } from 'node:crypto'

const PORT = Number(process.env.PORT || 8080)
const TOKEN = createHash('sha256').update('relay:' + (process.env.NFSE_KEY || '')).digest('hex')
const HOST_OK = /^(sefin|adn)(\.producaorestrita)?\.nfse\.gov\.br$/
const PATH_OK = /^\/(SefinNacional|parametrizacao|contribuintes|danfse)[\w\-./?=&]*$/i
const TIMEOUT_MS = 45000

const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(TOKEN); return x.length === y.length && timingSafeEqual(x, y) }
const lerCorpo = (req) => new Promise((ok, erro) => { const c = []; let n = 0; req.on('data', (d) => { n += d.length; if (n > 2e6) { req.destroy(); erro(new Error('grande')) } else c.push(d) }); req.on('end', () => { try { ok(c.length ? JSON.parse(Buffer.concat(c).toString('utf8')) : {}) } catch (e) { erro(e) } }); req.on('error', erro) })
const gov = ({ host, path, method, body, key, cert }) => new Promise((ok, erro) => {
  const payload = body === undefined ? undefined : JSON.stringify(body)
  const r = https.request({ host, path, method, key, cert, timeout: TIMEOUT_MS, headers: { accept: 'application/json', ...(payload ? { 'content-type': 'application/json' } : {}) } }, (res) => {
    const c = []; res.on('data', (d) => c.push(d)); res.on('end', () => ok({ status: res.statusCode || 0, text: Buffer.concat(c).toString('utf8') }))
  })
  r.on('timeout', () => r.destroy(new Error('tempo esgotado')))
  r.on('error', erro)
  if (payload) r.write(payload)
  r.end()
})

http.createServer(async (req, res) => {
  const send = (st, o) => res.writeHead(st, { 'content-type': 'application/json' }).end(JSON.stringify(o))
  try {
    const u = new URL(req.url || '/', 'http://x')
    if (req.method === 'GET' && u.pathname === '/health') return send(200, { ok: true, chave: !!process.env.NFSE_KEY })
    if (req.method !== 'POST' || u.pathname !== '/sefin') return send(404, { erro: 'nao encontrado' })
    if (!process.env.NFSE_KEY || !igual(req.headers['x-relay-token'] || '')) return send(401, { erro: 'acesso negado' })
    const b = await lerCorpo(req)
    if (!HOST_OK.test(String(b.host || '')) || !PATH_OK.test(String(b.path || '')) || !b.key || !b.cert) return send(400, { erro: 'pedido invalido' })
    const r = await gov({ host: b.host, path: b.path, method: b.method === 'GET' ? 'GET' : 'POST', body: b.body, key: b.key, cert: b.cert })
    send(200, r)
  } catch (e) { send(502, { erro: String(e.message || e) }) }
}).listen(PORT)
