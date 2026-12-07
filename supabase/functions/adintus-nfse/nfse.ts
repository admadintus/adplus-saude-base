// Adintus Saúde · NFS-e Nacional: DPS, assinatura XMLDSig, certificado A1 (puro, sem rede).
// O montador da DPS segue o leiaute usado em gabrielbuzziv/emissor-nfse-nacional (MIT).
export const NS = "http://www.sped.fazenda.gov.br/nfse";
export const DSIG = "http://www.w3.org/2000/09/xmldsig#";
export const HOSTS = {
  production: { sefin: "sefin.nfse.gov.br", adn: "adn.nfse.gov.br" },
  restricted: { sefin: "sefin.producaorestrita.nfse.gov.br", adn: "adn.producaorestrita.nfse.gov.br" },
};
const X = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const el = (n: string, c: string | string[]) => `<${n}>${typeof c === "string" ? X(c) : c.join("")}</${n}>`;
const opt = (n: string, c?: string) => (c ? el(n, c) : "");
export const digits = (s: any) => String(s ?? "").replace(/\D/g, "");
export const brDT = (d: Date) => `${new Date(d.getTime() - 3 * 3600000).toISOString().slice(0, 19)}-03:00`;
export const brD = (d: Date) => brDT(d).slice(0, 10);

export function cpfValido(v: string) {
  const s = digits(v); if (s.length !== 11 || /^(\d)\1+$/.test(s)) return false;
  for (let t = 9; t < 11; t++) { let sum = 0; for (let i = 0; i < t; i++) sum += +s[i] * (t + 1 - i); const d = ((sum * 10) % 11) % 10; if (d !== +s[t]) return false; }
  return true;
}
export function cnpjValido(v: string) {
  const s = digits(v); if (s.length !== 14 || /^(\d)\1+$/.test(s)) return false;
  const calc = (n: number) => { let sum = 0, p = n - 7; for (let i = 0; i < n; i++) { sum += +s[i] * p--; if (p < 2) p = 9; } const r = sum % 11; return r < 2 ? 0 : 11 - r; };
  return calc(12) === +s[12] && calc(13) === +s[13];
}

export interface Emissor { cnpj: string; cityCode: string; im?: string; opSimpNac: string; regApTribSN?: string; pTotTribSN?: string; }
export interface DpsIn { amb: "production" | "restricted"; emissor: Emissor; serie: string; n: number; at: Date; competencia: string; tomador?: { doc: string; nome: string; email?: string }; cod: string; descricao: string; cents: number; }
export const dpsId = (e: Emissor, serie: string, n: number) => `DPS${e.cityCode}2${digits(e.cnpj)}${serie.padStart(5, "0")}${String(n).padStart(15, "0")}`;

export function buildDps(i: DpsIn): { id: string; xml: string } {
  const e = i.emissor, id = dpsId(e, i.serie, i.n), me = e.opSimpNac === "3", r = i.amb === "restricted";
  const t = i.tomador && digits(i.tomador.doc) ? i.tomador : null;
  const body = [
    el("tpAmb", r ? "2" : "1"), el("dhEmi", brDT(i.at)), el("verAplic", "adintus-1"), el("serie", i.serie.padStart(5, "0")), el("nDPS", String(i.n)),
    el("dCompet", i.competencia), el("tpEmit", "1"), r ? el("finNFSe", "0") : "", el("cLocEmi", e.cityCode),
    el("prest", [el("CNPJ", digits(e.cnpj)), opt("IM", e.im), el("regTrib", [el("opSimpNac", e.opSimpNac), me ? el("regApTribSN", e.regApTribSN || "1") : "", el("regEspTrib", "0")])]),
    t ? el("toma", [el(digits(t.doc).length === 14 ? "CNPJ" : "CPF", digits(t.doc)), el("xNome", t.nome.trim().slice(0, 300)), opt("email", t.email && t.email.trim().slice(0, 80))]) : "",
    el("serv", [el("locPrest", [el("cLocPrestacao", e.cityCode)]), el("cServ", [el("cTribNac", i.cod), el("xDescServ", i.descricao.trim().slice(0, 2000))])]),
    el("valores", [el("vServPrest", [el("vServ", (i.cents / 100).toFixed(2))]), el("trib", [el("tribMun", [el("tribISSQN", "1"), el("tpRetISSQN", "1")]), me ? el("totTrib", [el("pTotTribSN", e.pTotTribSN || "0")]) : el("totTrib", [el("indTotTrib", "0")])])]),
  ].join("");
  return { id, xml: `<?xml version="1.0" encoding="UTF-8"?><DPS xmlns="${NS}" versao="1.01"><infDPS Id="${id}">${body}</infDPS></DPS>` };
}

// ---- certificado A1 ----
export function lerPfx(forge: any, b64: string, senha: string) {
  const der = forge.util.decode64(b64);
  const p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(der), senha);
  const kb: any[] = [...(p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag] || []), ...(p12.getBags({ bagType: forge.pki.oids.keyBag })[forge.pki.oids.keyBag] || [])];
  const cb = (p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag] || []) as any[];
  if (!kb.length || !cb.length) throw new Error("O arquivo não tem chave privada e certificado.");
  const key = kb[0].key, pub = forge.pki.publicKeyToPem(key);
  const leaf = cb.map((b) => b.cert).find((c: any) => forge.pki.publicKeyToPem(c.publicKey) === pub) || cb[0].cert;
  const cn = String((leaf.subject.getField("CN") || {}).value || "");
  const m = cn.match(/(\d{14})\s*$/) || cn.match(/:(\d{14})/);
  let cnpj = m ? m[1] : "";
  if (!cnpj) { try { const san = leaf.getExtension("subjectAltName"); const o = (san?.altNames || []).find((a: any) => a.type === 0); const mm = String(o?.value || "").match(/\d{14}/); if (mm) cnpj = mm[0]; } catch (_) {} }
  return { keyPem: forge.pki.privateKeyToPem(key), certPem: forge.pki.certificateToPem(leaf), chain: cb.map((b) => forge.pki.certificateToPem(b.cert)), notAfter: leaf.validity.notAfter as Date, notBefore: leaf.validity.notBefore as Date, nome: cn, cnpj };
}

// ---- assinatura (XMLDSig enveloped, c14n 1.0, RSA-SHA256). O XML nasce em forma canônica. ----
export function assinar(forge: any, xml: string, id: string, keyPem: string, certPem: string): string {
  const a = xml.indexOf("<infDPS "), b = xml.indexOf("</infDPS>") + 9;
  const inf = xml.slice(a, b);
  const canonInf = inf.replace("<infDPS ", `<infDPS xmlns="${NS}" `);
  const sha = (s: string) => { const md = forge.md.sha256.create(); md.update(forge.util.encodeUtf8(s)); return md; };
  const digest = forge.util.encode64(sha(canonInf).digest().getBytes());
  const si = `<CanonicalizationMethod Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"></CanonicalizationMethod><SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha256"></SignatureMethod><Reference URI="#${id}"><Transforms><Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"></Transform><Transform Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"></Transform></Transforms><DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"></DigestMethod><DigestValue>${digest}</DigestValue></Reference>`;
  const canonSI = `<SignedInfo xmlns="${DSIG}">${si}</SignedInfo>`;
  const key = forge.pki.privateKeyFromPem(keyPem);
  const sig = forge.util.encode64(key.sign(sha(canonSI)));
  const cert = certPem.replace(/-----[A-Z ]+-----/g, "").replace(/\s+/g, "");
  const sigXml = `<Signature xmlns="${DSIG}"><SignedInfo>${si}</SignedInfo><SignatureValue>${sig}</SignatureValue><KeyInfo><X509Data><X509Certificate>${cert}</X509Certificate></X509Data></KeyInfo></Signature>`;
  return xml.replace("</DPS>", sigXml + "</DPS>");
}

// ---- gzip + base64 ----
export async function gzipB64(s: string): Promise<string> {
  const cs = new Blob([new TextEncoder().encode(s)]).stream().pipeThrough(new CompressionStream("gzip"));
  const buf = new Uint8Array(await new Response(cs).arrayBuffer());
  let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}
export async function gunzipB64(b64: string): Promise<string> {
  const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const ds = new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(ds).text();
}

// ---- cifra do certificado em repouso (AES-GCM, chave no segredo NFSE_KEY) ----
async function aes(frase: string) { const raw = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(frase))); return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]); }
export async function cifrar(keyB64: string, texto: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), k = await aes(keyB64);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(texto)));
  const b = (u: Uint8Array) => { let s = ""; u.forEach((x) => (s += String.fromCharCode(x))); return btoa(s); };
  return { iv: b(iv), ct: b(ct) };
}
export async function decifrar(keyB64: string, o: { iv: string; ct: string }) {
  const u = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), k = await aes(keyB64);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u(o.iv) }, k, u(o.ct)));
}

export function xmlVal(xml: string, tag: string) { const m = xml.match(new RegExp(`<${tag}>([^<]*)</${tag}>`)); return m ? m[1] : undefined; }
