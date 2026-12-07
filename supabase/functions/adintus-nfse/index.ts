// Adintus Saúde · função "adintus-nfse" (Supabase Edge Function): emissão de NFS-e Nacional.
// Certificado A1 fica cifrado (AES-GCM) na tabela nfse_cfg; a chave está no segredo NFSE_KEY.
// Equipe com login: admin (tudo) e recepção (emitir/listar). "Verify JWT" desligado: o papel é conferido aqui.
import forge from "npm:node-forge@1.3.1";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import * as N from "./nfse.ts";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type", "access-control-allow-methods": "POST, OPTIONS" };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...CORS, "content-type": "application/json" } });
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const KEY = () => Deno.env.get("NFSE_KEY") || "";

const SERV_PADRAO: Record<string, string> = { medicina: "040101", fisioterapia: "040802", fonoaudiologia: "040803", terapia_ocupacional: "040801", nutricao: "041001", psicologia: "041601" };
const CFG_PADRAO = { cnpj: "44707141000114", cityCode: "5300108", im: "", opSimpNac: "3", regApTribSN: "1", pTotTribSN: "", ambiente: "restricted", serie: "1", relay: "", serv: SERV_PADRAO };

async function getCfg() { const { data } = await sb.from("nfse_cfg").select("v").eq("k", "emissor").maybeSingle(); const v = (data?.v || {}) as any; return { ...CFG_PADRAO, ...v, serv: { ...SERV_PADRAO, ...(v.serv || {}) } }; }
async function getCertMeta() { const { data } = await sb.from("nfse_cfg").select("v,updated_at").eq("k", "cert").maybeSingle(); return data; }
function certPublico(d: any) { if (!d) return null; const v = d.v || {}; return { nome: v.nome, cnpj: v.cnpj, notAfter: v.notAfter, atualizado: d.updated_at, vencido: new Date(v.notAfter).getTime() < Date.now() }; }
async function carregarCert() {
  const d = await getCertMeta(); if (!d) throw new Error("Nenhum certificado enviado ainda.");
  if (!KEY()) throw new Error("Chave de proteção (NFSE_KEY) não configurada.");
  const o = JSON.parse(await N.decifrar(KEY(), (d.v as any).enc));
  const c = N.lerPfx(forge, o.pfx, o.senha);
  if (c.notAfter.getTime() < Date.now()) throw new Error("O certificado venceu em " + c.notAfter.toLocaleDateString("pt-BR") + ".");
  return c;
}
function clienteTls(c: { keyPem: string; certPem: string; chain: string[] }) {
  // @ts-ignore
  return Deno.createHttpClient({ cert: c.chain.join("\n"), key: c.keyPem, http1: true, http2: false });
}
async function tokenRelay() { const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("relay:" + KEY()))); return Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join(""); }
async function sefinPost(amb: string, dpsB64: string, c: any, relay = "") {
  const host = amb === "production" ? N.HOSTS.production.sefin : N.HOSTS.restricted.sefin;
  if (relay) {
    // servidor intermediário (o governo exige renegociação TLS, que esta função não faz)
    const r = await fetch(relay.replace(/\/+$/, "") + "/sefin", { method: "POST", headers: { "content-type": "application/json", "x-relay-token": await tokenRelay() }, body: JSON.stringify({ host, path: "/SefinNacional/nfse", method: "POST", body: { dpsXmlGZipB64: dpsB64 }, key: c.keyPem, cert: c.chain.join("\n") }), signal: AbortSignal.timeout(120000) });
    const o = await r.json().catch(() => ({} as any));
    if (!r.ok) throw new Error("servidor intermediário: " + (o.erro || r.status));
    let j: any = null; try { j = JSON.parse(o.text); } catch (_) {}
    return { st: Number(o.status) || 0, j, t: String(o.text || "").slice(0, 600) };
  }
  const client = clienteTls(c);
  try {
    // @ts-ignore
    const r = await fetch(`https://${host}/SefinNacional/nfse`, { method: "POST", client, headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ dpsXmlGZipB64: dpsB64 }) });
    const t = await r.text(); let j: any = null; try { j = JSON.parse(t); } catch (_) {}
    return { st: r.status, j, t: t.slice(0, 600) };
  } finally { try { client.close(); } catch (_) {} }
}
function erroTexto(r: { st: number; j: any; t: string }) {
  const j = r.j;
  const l = (j?.erros || j?.erro || j?.Erros || []) as any;
  const arr = Array.isArray(l) ? l : [l];
  const tx = arr.filter(Boolean).map((e: any) => (typeof e === "string" ? e : [e.codigo || e.Codigo, e.descricao || e.Descricao || e.mensagem].filter(Boolean).join(": "))).filter(Boolean).join(" | ");
  return tx || `Resposta ${r.st}: ${r.t}`;
}
const pub = (r: any) => ({ id: r.id, em: r.created_at, por: r.created_by_name, amb: r.amb, apptId: r.appt_id, pid: r.pid, pname: r.pname, doc: r.tomador_doc, nome: r.tomador_nome, cents: r.valor_cents, descricao: r.descricao, cod: r.cod_serv, n: r.n, status: r.status, chave: r.chave, erro: r.erro, canc: r.canc_status || null, cancMotivo: r.canc_motivo || null, cancPor: r.canc_por || null, cancEm: r.canc_em || null, cancDecPor: r.canc_dec_por || null, cancDecEm: r.canc_dec_em || null, cancObs: r.canc_obs || null });
const COLS = "id,created_at,created_by_name,amb,appt_id,pid,pname,tomador_doc,tomador_nome,valor_cents,descricao,cod_serv,n,status,chave,erro,canc_status,canc_motivo,canc_por,canc_em,canc_dec_por,canc_dec_em,canc_obs";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ erro: "Use POST." }, 405);
  try {
    const body = await req.json().catch(() => ({}));
    const tk = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(tk);
    if (!u?.user?.id) return json({ erro: "Entre no sistema." }, 401);
    const { data: pr } = await sb.from("profiles").select("name,role,active").eq("id", u.user.id).maybeSingle();
    const adm = (Deno.env.get("AGENDA_ADMIN_EMAILS") || "administrativo@adintus.com.br").toLowerCase().split(",").map((s: string) => s.trim());
    const role = pr?.active === false ? "none" : ((pr?.role && pr.role !== "pendente" ? pr.role : "") || (adm.includes((u.user.email || "").toLowerCase()) ? "admin" : "none"));
    const nome = String(pr?.name || u.user.email || "");
    if (role !== "admin" && role !== "recepcao") return json({ erro: "Sem permissão." }, 403);
    const acao = String(body.acao || "");
    const ehAdmin = role === "admin";

    if (acao === "estado") {
      const cfg = await getCfg();
      const { data: notas } = await sb.from("nfse_notas").select(COLS).order("created_at", { ascending: false }).limit(30);
      return json({ cert: certPublico(await getCertMeta()), chave: !!KEY(), cfg, ehAdmin, notas: (notas || []).map(pub) });
    }
    if (acao === "listar") {
      let q = sb.from("nfse_notas").select(COLS).order("created_at", { ascending: false }).limit(Math.min(Math.max(Number(body.limite) || 40, 1), 300));
      if (body.apptId) q = q.eq("appt_id", String(body.apptId)); else if (body.pid) q = q.eq("pid", String(body.pid));
      const { data } = await q; return json({ notas: (data || []).map(pub) });
    }
    if (acao === "enviarpdf") {
      const email = String(body.email || "").trim(), pdf = String(body.pdf || "");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ erro: "E-mail inválido." }, 400);
      if (pdf.length > 4_000_000) return json({ erro: "PDF inválido." }, 400);
      const { data: nt } = await sb.from("nfse_notas").select("id,status,tomador_nome,valor_cents,n,chave,amb,xml_nfse").eq("id", String(body.id || "")).maybeSingle();
      if (!nt || nt.status !== "autorizada") return json({ erro: "Só notas emitidas podem ser enviadas." }, 400);
      const key = Deno.env.get("RESEND_API_KEY"); if (!key) return json({ erro: "RESEND_API_KEY não configurada." }, 500);
      const from = "Adintus Saúde <" + (Deno.env.get("LINK_FROM") || "agenda@adintus.com.br") + ">";
      const nomeArq = String(body.arquivo || "nota-fiscal.pdf").replace(/[^\w.\-]/g, "_").slice(0, 60);
      const valor = (Number(nt.valor_cents) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
      const atts: { filename: string; content: string }[] = [];
      // 1) DANFSe oficial do governo (tentativa direta, com o certificado da clínica)
      let oficial = false;
      if (nt.chave) {
        try {
          const cfg = await getCfg(), host = nt.amb === "production" ? N.HOSTS.production.adn : N.HOSTS.restricted.adn;
          const c = await carregarCert(), client = clienteTls(c);
          try {
            // @ts-ignore
            const r = await fetch(`https://${host}/danfse/${nt.chave}`, { client, headers: { accept: "application/pdf" }, signal: AbortSignal.timeout(20000) });
            const ct = r.headers.get("content-type") || "";
            if (r.ok && /pdf/i.test(ct)) {
              const buf = new Uint8Array(await r.arrayBuffer());
              if (buf.length > 1000 && buf.length < 3_000_000) { let bin = ""; for (let k = 0; k < buf.length; k += 8192) bin += String.fromCharCode(...buf.subarray(k, k + 8192)); atts.push({ filename: "DANFSe-NFSe-" + nt.n + ".pdf", content: btoa(bin) }); oficial = true; }
            }
          } finally { try { client.close(); } catch (_) {} }
        } catch (e) { console.error("danfse", String((e as any)?.message || e)); }
      }
      // 2) XML autorizado pelo governo (documento fiscal oficial) e, se o DANFSe não veio, o PDF gerado pelo sistema
      if (nt.xml_nfse) atts.push({ filename: "NFSe-" + nt.n + ".xml", content: btoa(unescape(encodeURIComponent(String(nt.xml_nfse)))) });
      if (!oficial && pdf) atts.push({ filename: nomeArq, content: pdf });
      if (!atts.length) return json({ ok: false, erro: "Não há arquivo da nota para enviar." });
      const link = nt.chave ? `https://www.nfse.gov.br/ConsultaPublica/?tpc=1&chave=${nt.chave}` : "";
      const html = `<p>Olá${nt.tomador_nome ? ", " + String(nt.tomador_nome).split(" ")[0] : ""}!</p><p>Segue em anexo a sua nota fiscal (NFS-e nº ${nt.n}) no valor de <b>${valor}</b>.</p>${link ? `<p>Você também pode conferir a nota no portal oficial do governo: <a href="${link}">consultar NFS-e</a>.</p>` : ""}<p>Obrigado por escolher a Adintus Saúde.</p>`;
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" }, body: JSON.stringify({ from, to: [email], subject: "Sua nota fiscal · Adintus Saúde", html, attachments: atts }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return json({ ok: false, erro: "O e-mail não saiu: " + String(j.message || r.status) });
      return json({ ok: true, danfseOficial: oficial });
    }
    if (acao === "xml") {
      const { data } = await sb.from("nfse_notas").select("xml_nfse,xml_dps,chave,status").eq("id", String(body.id || "")).maybeSingle();
      if (!data) return json({ erro: "Nota não encontrada." }, 404);
      return json({ xml: data.xml_nfse || data.xml_dps || "", chave: data.chave });
    }
    if (acao === "emitir") {
      const cfg = await getCfg(), amb = cfg.ambiente === "production" ? "production" : "restricted";
      if (body.confirmo !== true) return json({ erro: "Confirme a emissão." }, 400);
      const doc = N.digits(body.doc), cents = Math.round(Number(body.cents));
      if (!(N.cpfValido(doc) || N.cnpjValido(doc))) return json({ erro: "CPF ou CNPJ do tomador inválido." }, 400);
      const nomeT = String(body.nome || "").trim(); if (nomeT.length < 3) return json({ erro: "Informe o nome do tomador." }, 400);
      if (!(cents > 0 && cents < 100000000)) return json({ erro: "Valor inválido." }, 400);
      const cod = N.digits(body.cod); if (cod.length !== 6) return json({ erro: "Código do serviço inválido (6 dígitos)." }, 400);
      const descricao = String(body.descricao || "").trim(); if (descricao.length < 5) return json({ erro: "Descreva o serviço." }, 400);
      const hoje = N.brD(new Date()); let comp = String(body.competencia || hoje); if (!/^\d{4}-\d{2}-\d{2}$/.test(comp) || comp > hoje) comp = hoje;
      if (body.apptId) {
        const { data: ja } = await sb.from("nfse_notas").select("id,chave").eq("appt_id", String(body.apptId)).eq("amb", amb).in("status", ["autorizada", "pendente"]).limit(1);
        if (ja && ja.length) return json({ erro: "Este atendimento já tem nota emitida. Para emitir outra, é preciso pedir o cancelamento da nota atual e o administrador autorizar." }, 409);
      }
      const c = await carregarCert();
      if (N.digits(c.cnpj) !== N.digits(cfg.cnpj)) return json({ erro: "O certificado não é do CNPJ configurado." }, 400);
      const { data: nn, error: en } = await sb.rpc("nfse_next", { p_amb: amb }); if (en) throw en;
      const dps = N.buildDps({ amb, emissor: { cnpj: cfg.cnpj, cityCode: cfg.cityCode, im: cfg.im || undefined, opSimpNac: cfg.opSimpNac, regApTribSN: cfg.regApTribSN, pTotTribSN: cfg.pTotTribSN || "0" }, serie: cfg.serie || "1", n: Number(nn), at: new Date(), competencia: comp, tomador: { doc, nome: nomeT, email: body.email ? String(body.email) : undefined }, cod, descricao, cents });
      const assinado = N.assinar(forge, dps.xml, dps.id, c.keyPem, c.certPem);
      const { data: row, error: ei } = await sb.from("nfse_notas").insert({ created_by: u.user.id, created_by_name: nome, amb, appt_id: body.apptId ? String(body.apptId) : null, pid: body.pid ? String(body.pid) : null, pname: String(body.pname || "").slice(0, 120), tomador_doc: doc, tomador_nome: nomeT, valor_cents: cents, descricao, cod_serv: cod, n: Number(nn), dps_id: dps.id, status: "pendente", xml_dps: assinado }).select("id").single();
      if (ei) throw ei;
      let r;
      try { r = await sefinPost(amb, await N.gzipB64(assinado), c, cfg.relay || ""); }
      catch (e) { const m = "Não foi possível falar com o governo: " + String((e as any)?.message || e); await sb.from("nfse_notas").update({ status: "erro", erro: m }).eq("id", row.id); return json({ ok: false, id: row.id, erro: m, conexao: true }); }
      const nfseB64 = r.j?.nfseXmlGZipB64;
      if (r.st >= 200 && r.st < 300 && nfseB64) {
        const xmlN = await N.gunzipB64(nfseB64);
        const chave = r.j.chaveAcesso || (xmlN.match(/Id="NFS(\d{50})"/) || [])[1] || null;
        await sb.from("nfse_notas").update({ status: "autorizada", chave, xml_nfse: xmlN, erro: null }).eq("id", row.id);
        return json({ ok: true, id: row.id, chave, amb });
      }
      const msg = erroTexto(r); await sb.from("nfse_notas").update({ status: "erro", erro: msg.slice(0, 900) }).eq("id", row.id);
      return json({ ok: false, id: row.id, erro: msg });
    }

    if (acao === "solicitarCancelamento") {
      const motivo = String(body.motivo || "").trim(); if (motivo.length < 10) return json({ erro: "Explique o motivo do cancelamento (mínimo 10 letras)." }, 400);
      const { data: n } = await sb.from("nfse_notas").select("id,status,canc_status").eq("id", String(body.id || "")).maybeSingle();
      if (!n) return json({ erro: "Nota não encontrada." }, 404);
      if (n.status !== "autorizada") return json({ erro: "Só se cancela nota emitida." }, 400);
      if (n.canc_status === "solicitado" || n.canc_status === "aprovado") return json({ erro: "Já existe um pedido de cancelamento para esta nota." }, 409);
      const agora = new Date().toISOString();
      const upd: any = { canc_status: "solicitado", canc_motivo: motivo.slice(0, 500), canc_por: nome, canc_em: agora, canc_dec_por: null, canc_dec_em: null, canc_obs: null };
      if (ehAdmin) { upd.canc_status = "aprovado"; upd.canc_dec_por = nome; upd.canc_dec_em = agora; }
      await sb.from("nfse_notas").update(upd).eq("id", n.id);
      return json({ ok: true, canc: upd.canc_status });
    }
    // ---- só administrador ----
    if (!ehAdmin) return json({ erro: "Somente o administrador." }, 403);
    if (acao === "decidirCancelamento" || acao === "confirmarCancelada") {
      const { data: n } = await sb.from("nfse_notas").select("id,canc_status").eq("id", String(body.id || "")).maybeSingle();
      if (!n) return json({ erro: "Nota não encontrada." }, 404);
      const agora = new Date().toISOString();
      if (acao === "decidirCancelamento") {
        if (n.canc_status !== "solicitado") return json({ erro: "Não há pedido aguardando decisão." }, 409);
        const ap = body.decisao === "aprovar";
        await sb.from("nfse_notas").update({ canc_status: ap ? "aprovado" : "recusado", canc_dec_por: nome, canc_dec_em: agora, canc_obs: String(body.obs || "").slice(0, 300) || null }).eq("id", n.id);
        return json({ ok: true });
      }
      if (n.canc_status !== "aprovado") return json({ erro: "O cancelamento ainda não foi autorizado." }, 409);
      await sb.from("nfse_notas").update({ status: "cancelada", canc_status: "cancelada", canc_dec_em: agora, canc_dec_por: nome }).eq("id", n.id);
      return json({ ok: true });
    }
    if (acao === "salvarConfig") {
      const o = (body.cfg || {}) as any, atual = await getCfg();
      if (!N.cnpjValido(o.cnpj)) return json({ erro: "CNPJ inválido." }, 400);
      if (!["restricted", "production"].includes(o.ambiente)) return json({ erro: "Ambiente inválido." }, 400);
      if (o.opSimpNac === "3" && !(Number(String(o.pTotTribSN).replace(",", ".")) > 0)) return json({ erro: "Informe a alíquota aproximada do Simples (%), ex.: 6.00." }, 400);
      const serv: Record<string, string> = {}; for (const k of Object.keys(SERV_PADRAO)) { const c = N.digits(o.serv?.[k]); if (c.length !== 6) return json({ erro: "Código de serviço inválido em " + k + " (6 dígitos)." }, 400); serv[k] = c; }
      const novo = { ...atual, cnpj: N.digits(o.cnpj), im: String(o.im || "").trim(), opSimpNac: String(o.opSimpNac || "3"), regApTribSN: String(o.regApTribSN || "1"), pTotTribSN: String(o.pTotTribSN || "").replace(",", "."), ambiente: o.ambiente, serv, relay: String(o.relay || "").trim() };
      if (novo.relay && !/^https:\/\/[\w.-]+(:\d+)?(\/)?$/.test(novo.relay)) return json({ erro: "Endereço do servidor intermediário inválido (precisa começar com https://)." }, 400);
      await sb.from("nfse_cfg").upsert({ k: "emissor", v: novo, updated_at: new Date().toISOString() });
      return json({ ok: true, cfg: novo });
    }
    if (acao === "certificado") {
      if (!KEY()) return json({ erro: "A chave de proteção ainda não foi criada no servidor." }, 500);
      const pfx = String(body.pfx || ""), senha = String(body.senha || "");
      if (!pfx || pfx.length > 400000) return json({ erro: "Arquivo inválido." }, 400);
      let c; try { c = N.lerPfx(forge, pfx, senha); } catch (e) { return json({ erro: "Não consegui abrir o certificado. Confira a senha e se é um arquivo A1 (.pfx ou .p12)." }, 400); }
      const cfg = await getCfg();
      if (!c.cnpj) return json({ erro: "Não achei o CNPJ dentro do certificado. Precisa ser um e-CNPJ A1." }, 400);
      if (N.digits(c.cnpj) !== N.digits(cfg.cnpj)) return json({ erro: `Este certificado é do CNPJ ${c.cnpj}, e o configurado é ${cfg.cnpj}.` }, 400);
      if (c.notAfter.getTime() < Date.now()) return json({ erro: "Este certificado já venceu em " + c.notAfter.toLocaleDateString("pt-BR") + "." }, 400);
      const enc = await N.cifrar(KEY(), JSON.stringify({ pfx, senha }));
      await sb.from("nfse_cfg").upsert({ k: "cert", v: { enc, nome: c.nome, cnpj: c.cnpj, notAfter: c.notAfter.toISOString() }, updated_at: new Date().toISOString() });
      return json({ ok: true, cert: certPublico(await getCertMeta()) });
    }
    if (acao === "removerCertificado") { await sb.from("nfse_cfg").delete().eq("k", "cert"); return json({ ok: true }); }
    if (acao === "testar") {
      const c = await carregarCert();
      const dps = await N.gzipB64('<?xml version="1.0" encoding="UTF-8"?><teste/>');
      try { const cfgT = await getCfg(); const r = await sefinPost("restricted", dps, c, cfgT.relay || ""); return json({ ok: r.st !== 403 && r.st !== 0, status: r.st, resposta: r.t.slice(0, 300), leitura: r.st === 403 ? "O governo recusou o certificado." : "O governo respondeu (recusou o XML de teste de propósito). A conexão com o certificado funciona." }); }
      catch (e) { return json({ ok: false, erro: "Falha na conexão segura: " + String((e as any)?.message || e) }); }
    }
    return json({ erro: "Ação desconhecida." }, 400);
  } catch (e) { console.error(e); return json({ erro: "Erro: " + String((e as any)?.message || e).slice(0, 200) }, 500); }
});
