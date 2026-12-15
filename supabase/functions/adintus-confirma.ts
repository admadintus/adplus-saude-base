// Adintus Saúde · e-mails de preparação e confirmação de consulta (Supabase Edge Function "adintus-confirma") · versão 2.0
// - acao "enviar": chamada agendada (cabeçalho x-cron-secret), uma vez por dia. Faz duas coisas:
//   1) CONFIRMAÇÃO: para cada consulta de amanhã ainda "não confirmada", com e-mail na ficha do paciente, envia o pedido de
//      confirmação (botão Confirmar + botão Remarcar). Envia uma vez só.
//   2) PREPARAÇÃO: na metade do caminho entre o dia em que a consulta foi marcada (ou remarcada) e a consulta. Ex.: marcada
//      para daqui a 8 dias, sai no 4º dia; para daqui a 4 dias, no 2º. Só quando falta pelo menos 2 dias (nunca no dia da
//      confirmação). Pula sessões de pacote, profissional com a preparação desligada e quem não tem e-mail.
//   Os dois levam data, horário, local, foto do profissional e o texto de preparação que o profissional cadastrou.
//   "simular": true só lista quem receberia, sem enviar nada.
// - acao "info" / "confirmar": usadas pela página pública /c.html (sem login; o endereço tem um código aleatório de uso individual).
//   Confirmar muda o status para "Confirmado" e registra "Paciente (e-mail)". Remarcou o dia/horário: o código antigo deixa de valer.
// - GET ?foto=<id do profissional>: devolve a foto cadastrada, para aparecer no e-mail.
// - Só vai nome, data, horário, profissional e local. Nunca prontuário, valores ou CPF.
// Segredos: RESEND_API_KEY, AGENDA_CRON_SECRET (os mesmos do e-mail da agenda). Opcionais: CONFIRMA_FROM, CONFIRMA_REPLY (e-mail da recepção, para respostas), CONFIRMA_BASE,
//   CONFIRMA_REMARCAR (site padrão do botão Remarcar), CONFIRMA_ENDERECO (endereço da clínica nos e-mails).
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-cron-secret, content-type, apikey, x-client-info", "access-control-allow-methods": "POST, GET, OPTIONS" };
const TZ = "America/Sao_Paulo";
const OFF: Record<number, number> = { 11: 1, 22: 1, 15: 1 };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json; charset=utf-8" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const hm = (m: number) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const todayBR = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const diffDays = (a: string, b: string) => Math.round((Date.parse(a + "T12:00:00Z") - Date.parse(b + "T12:00:00Z")) / 864e5);
const longDate = (s: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "long", day: "2-digit", month: "long" }).format(new Date(s + "T12:00:00Z"));
const shortDate = (s: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", day: "2-digit", month: "short" }).format(new Date(s + "T12:00:00Z")).replace(".", "");
const weekday = (s: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "long" }).format(new Date(s + "T12:00:00Z"));
const stampBR = () => new Date().toLocaleString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const validMail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const novoToken = () => Array.from(crypto.getRandomValues(new Uint8Array(24))).map((b) => b.toString(16).padStart(2, "0")).join("");
const first = (n: string) => { const w = String(n || "").trim().split(/\s+/)[0] || ""; return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); };
const initials = (n: string) => String(n || "").replace(/^(dra?\.?|dr)\s+/i, "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "AD";
const httpsOnly = (u: unknown) => { const s = String(u || "").trim(); return /^https:\/\/[^\s<>"]+$/i.test(s) ? s : ""; };
const DEFAULT_PREP = "Traga um documento pessoal com foto e a carteirinha do plano, se tiver. Não precisa chegar com muita antecedência: o horário é agendado e o atendimento acontece no seu tempo.";

type Prof = { name: string; spec?: string; fotoUrl?: string; bookUrl?: string; prep?: string };
const tipoDe = (proc: string) => (/sess/i.test(proc || "") ? "sessão" : "consulta");

// foto redonda (ou iniciais, quando o profissional não tem foto)
function avatar(p: Prof, px: number, borda = "") {
  const css = `width:${px}px;height:${px}px;border-radius:50%;display:block;${borda}`;
  if (p.fotoUrl) return `<img src="${esc(p.fotoUrl)}" width="${px}" height="${px}" alt="${esc(p.name)}" style="${css}object-fit:cover;background:#2a8f86">`;
  return `<div style="${css}background:#2a8f86;color:#fff;font:600 ${Math.round(px * 0.36)}px Georgia,serif;line-height:${px}px;text-align:center">${esc(initials(p.name))}</div>`;
}
const SANS = "system-ui,-apple-system,Segoe UI,Roboto,sans-serif";
const rodape = (extra = "") => `<div style="padding:14px 18px;background:#f2f7f5;color:#5d7471;font-size:12px">${extra}Adintus Saúde · <a href="https://adintus.com.br" style="color:#2f7f8f">adintus.com.br</a></div>`;

// E-mail de preparação (modelo B): destaque ao profissional, dia, hora e local, orientações
export function buildPrep(pac: string, p: Prof, date: string, start: number, local: string, endereco: string, dias: number, tipo: string, remarcar: string) {
  const subject = `Sua ${tipo} é ${dias === 1 ? "amanhã" : `daqui a ${dias} dias`}: veja como se preparar`;
  const cel = (k: string, v: string) => `<td style="width:33%;padding:4px"><div style="background:#f2f7f5;border-radius:10px;padding:10px 4px;text-align:center"><div style="font:500 17px Georgia,serif;color:#0b3b39">${v}</div><div style="font-size:12px;color:#5d7471">${k}</div></div></td>`;
  const html = `<div style="font-family:${SANS};max-width:480px;margin:0 auto;color:#17302d;background:#fff;border:1px solid #dbe5e6;border-radius:14px;overflow:hidden">
<div style="background:#0b3b39;color:#fff;padding:24px 18px;text-align:center">
<div style="display:inline-block;line-height:0">${avatar(p, 74, "border:3px solid #7fd1c4;")}</div>
<div style="font:500 22px Georgia,serif;margin-top:8px">${esc(p.name)}</div>
<div style="color:#c4e6df;font-size:13px">${esc(p.spec || "")}${p.spec ? " · " : ""}vai atender você</div></div>
<div style="padding:18px">
<p style="margin:0 0 4px;color:#5d7471;font-size:14px">Olá, ${esc(first(pac))}!</p>
<h2 style="font:500 20px/1.25 Georgia,serif;margin:0 0 10px">Sua ${tipo} é ${dias === 1 ? "amanhã" : `daqui a ${dias} dias`}</h2>
<table width="100%" cellpadding="0" cellspacing="0" style="margin:10px 0"><tr>${cel("dia", esc(shortDate(date)) + " · " + esc(weekday(date).split("-")[0]!))}${cel("horário", esc(hm(start)))}${cel("local", esc(local || "Clínica"))}</tr></table>
<div style="background:#fff6ef;border-left:3px solid #e0705a;padding:10px 12px;border-radius:0 8px 8px 0;margin:12px 0;font-size:14px"><b>Para a ${tipo}</b><br>${esc(p.prep || DEFAULT_PREP).replace(/\n/g, "<br>")}</div>
${endereco ? `<p style="margin:0 0 10px;font-size:13px;color:#5d7471">${esc(endereco)}</p>` : ""}
<p style="margin:0 0 6px;font-size:13px;color:#5d7471">Um dia antes você recebe um link para confirmar com um toque.</p>
${remarcar ? `<p style="margin:0;font-size:13px;color:#5d7471">Precisa mudar o horário? <a href="${esc(remarcar)}" style="color:#2f7f8f;font-weight:600">Remarque aqui</a>.</p>` : ""}
</div>${rodape()}</div>`;
  const text = `Olá, ${first(pac)}! Sua ${tipo} com ${p.name} é ${longDate(date)} às ${hm(start)}${local ? " (" + local + ")" : ""}.\n${p.prep || DEFAULT_PREP}\nUm dia antes você recebe o link para confirmar.${remarcar ? "\nPara remarcar: " + remarcar : ""}\nAdintus Saúde · https://adintus.com.br`;
  return { subject, html, text };
}

// E-mail de 24 h antes (modelo A): confirmar com um toque e botão de remarcar
export function buildMail(pac: string, p: Prof, date: string, start: number, local: string, url: string, remarcar: string, tipo = "consulta") {
  const subject = `Confirme sua ${tipo} de ${longDate(date)} às ${hm(start)}`;
  const linha = `${longDate(date)} às ${hm(start)}${local ? " · " + local : ""}`;
  const html = `<div style="font-family:${SANS};max-width:480px;margin:0 auto;color:#17302d;background:#fff;border:1px solid #dbe5e6;border-radius:14px;overflow:hidden">
<div style="background:#0b3b39;color:#fff;padding:14px 18px;font:500 18px Georgia,serif">adintus <span style="color:#7fd1c4">saúde</span></div>
<div style="padding:18px">
<h2 style="font:500 21px/1.25 Georgia,serif;margin:0 0 6px">Confirme sua ${tipo} de amanhã</h2>
<p style="margin:0 0 12px">Olá, ${esc(first(pac))}. Toque no botão para confirmar. Leva um segundo.</p>
<table cellpadding="0" cellspacing="0" style="width:100%;background:#f2f7f5;border-radius:12px;margin:12px 0"><tr><td style="padding:12px;width:56px;line-height:0">${avatar(p, 56)}</td><td style="padding:12px 12px 12px 0"><b>${esc(p.name)}</b><br><span style="color:#5d7471;font-size:13px">${esc(linha)}</span></td></tr></table>
<p style="margin:16px 0 8px"><a href="${esc(url)}" style="display:block;text-align:center;background:#e0705a;color:#fff;font-weight:700;text-decoration:none;border-radius:10px;padding:14px">Confirmar minha presença</a></p>
${remarcar ? `<p style="margin:0 0 8px"><a href="${esc(remarcar)}" style="display:block;text-align:center;color:#0b3b39;font-weight:600;text-decoration:none;border:1.5px solid #0b3b39;border-radius:10px;padding:12px">Preciso remarcar</a></p>` : ""}
<p style="margin:10px 0 0;color:#5d7471;font-size:13px;text-align:center">O link vale só para esta ${tipo}.</p>
</div>${rodape()}</div>`;
  const text = `Olá, ${first(pac)}! Sua ${tipo} é amanhã: ${linha} com ${p.name}.\nConfirme aqui: ${url}${remarcar ? "\nPrecisa remarcar? " + remarcar : ""}\nAdintus Saúde · https://adintus.com.br`;
  return { subject, html, text };
}

// Regra do e-mail de preparação: metade do caminho entre marcar e a consulta, nunca no dia da confirmação
export function devePreparar(dataConsulta: string, criadaEm: number, hoje: string) {
  const base = todayBR(new Date(criadaEm || Date.now()));
  const total = diffDays(dataConsulta, base);
  if (total < 3) return false;
  const meio = addDays(base, Math.floor(total / 2));
  return hoje >= meio && diffDays(dataConsulta, hoje) >= 2;
}

if (typeof Deno !== "undefined" && Deno.serve) {
  // @ts-ignore (módulo remoto do Deno)
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.45.4");
  const SB_URL = Deno.env.get("SUPABASE_URL")!;
  const sb = createClient(SB_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const FROM = Deno.env.get("CONFIRMA_FROM") || "Adintus Saúde <agenda@adintus.com.br>";
  const REPLY = (Deno.env.get("CONFIRMA_REPLY") || "").trim(); // e-mail da recepção: as respostas dos pacientes chegam nele
  const BASE = Deno.env.get("CONFIRMA_BASE") || "https://prontuario.adintus.com.br/c.html#";
  const REMARCAR = httpsOnly(Deno.env.get("CONFIRMA_REMARCAR")) || "https://adintus.com.br";
  const ENDERECO = Deno.env.get("CONFIRMA_ENDERECO") || "";
  const FOTO = SB_URL + "/functions/v1/adintus-confirma?foto=";
  const send = async (to: string, subject: string, html: string, text: string) => {
    const key = Deno.env.get("RESEND_API_KEY"); if (!key) return { ok: false, erro: "RESEND_API_KEY não configurada" };
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" }, body: JSON.stringify({ from: FROM, to: [to], subject, html, text, ...(REPLY ? { reply_to: REPLY } : {}) }) });
    const j = await r.json().catch(() => ({})); return r.ok ? { ok: true } : { ok: false, erro: String(j.message || r.status) };
  };
  const byToken = async (t: string) => {
    if (!/^[0-9a-f]{48}$/.test(t)) return null;
    const { data } = await sb.from("docs").select("id,data").eq("coll", "appointments").eq("data->>confMailTok", t).maybeSingle(); return data;
  };
  // profissional + dados privados (orientações, site de remarcar), com foto só se houver
  const profCache = new Map<string, Prof & { prepOn: boolean }>();
  const getProf = async (id: string) => {
    if (profCache.has(id)) return profCache.get(id)!;
    const [{ data: pr }, { data: pd }] = await Promise.all([
      sb.from("docs").select("data").eq("coll", "professionals").eq("id", id).maybeSingle(),
      sb.from("docs").select("data").eq("coll", "profdata").eq("id", id).maybeSingle()]);
    let spec = ""; if (pr?.data?.spec) { const { data: sp } = await sb.from("docs").select("data").eq("coll", "specialties").eq("id", pr.data.spec).maybeSingle(); spec = sp?.data?.name || ""; }
    const p = { name: pr?.data?.name || "", spec, fotoUrl: pr?.data?.photo ? FOTO + encodeURIComponent(id) : (httpsOnly(pd?.data?.fotoSite) || ""), bookUrl: httpsOnly(pd?.data?.bookUrl) || REMARCAR, prep: String(pd?.data?.prepMsg || "").trim(), prepOn: pd?.data?.prepMail !== false };
    profCache.set(id, p); return p;
  };
  const mask = (m: string) => m.replace(/^(.).*(@.*)$/, "$1***$2");
  Deno.serve(async (req: Request) => {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (req.method === "GET") {
      const id = new URL(req.url).searchParams.get("foto") || "";
      if (!/^[\w-]{6,64}$/.test(id)) return new Response("Não encontrada", { status: 404 });
      const { data } = await sb.from("docs").select("data").eq("coll", "professionals").eq("id", id).maybeSingle();
      const m = /^data:(image\/(?:png|jpe?g|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(data?.data?.photo || ""));
      if (!m) return new Response("Não encontrada", { status: 404 });
      const bin = Uint8Array.from(atob(m[2]!), (c) => c.charCodeAt(0));
      return new Response(bin, { headers: { "content-type": m[1]!, "cache-control": "public, max-age=86400", "access-control-allow-origin": "*" } });
    }
    if (req.method !== "POST") return json({ erro: "Use POST." }, 405);
    try {
      const body = await req.json().catch(() => ({}));
      const acao = String(body.acao || "");
      if (acao === "info" || acao === "confirmar") {
        const a = await byToken(String(body.token || ""));
        if (!a) return json({ erro: "Este link não é mais válido. Se a consulta foi remarcada, use o link do novo e-mail ou fale com a recepção." }, 404);
        const d = a.data, st = +d.status;
        const pr = await getProf(d.prof);
        const info = { paciente: first(d.pac), data: d.date, dataLonga: longDate(d.date), hora: hm(d.start), prof: pr.name, local: d.local || "", status: st, remarcarUrl: pr.bookUrl || REMARCAR };
        const passou = d.date < todayBR();
        if (OFF[st]) return json({ ...info, erro: "Esta consulta foi cancelada ou remarcada. Fale com a recepção." }, 409);
        if (acao === "info") return json({ ...info, confirmada: st === 7 || st >= 2 && st !== 6 ? true : false, passou });
        if (passou) return json({ ...info, erro: "Esta consulta já passou." }, 409);
        if (st === 1) {
          const log = (d.log || []).concat([{ s: 7, t: stampBR(), by: "pac" }]);
          const { error } = await sb.from("docs").update({ data: { ...d, status: 7, log, confBy: "Paciente (e-mail)", confAt: Date.now() } }).eq("coll", "appointments").eq("id", a.id);
          if (error) return json({ erro: "Não foi possível confirmar agora. Tente de novo em instantes." }, 500);
        }
        return json({ ...info, confirmada: true, ok: true });
      }
      if (acao === "enviar") {
        const secret = Deno.env.get("AGENDA_CRON_SECRET");
        if (!secret || req.headers.get("x-cron-secret") !== secret) return json({ erro: "Não autorizado." }, 401);
        const hoje = /^\d{4}-\d{2}-\d{2}$/.test(body.hoje || "") ? body.hoje : todayBR();
        const amanha = addDays(hoje, 1), ate = addDays(hoje, 90), simular = body.simular === true;
        const { data: rows } = await sb.from("docs").select("id,data").eq("coll", "appointments").gte("data->>date", amanha).lte("data->>date", ate).in("data->>status", ["1", "7"]);
        const lista = (rows || []).sort((x: any, y: any) => String(x.data.date + x.data.start).localeCompare(String(y.data.date + y.data.start)));
        const out: any[] = [], prepPid = new Set<string>(), ptCache = new Map<string, string>();
        const emailDe = async (pid: string) => { if (!ptCache.has(pid)) { const { data: pt } = await sb.from("docs").select("data").eq("coll", "patients").eq("id", pid).maybeSingle(); ptCache.set(pid, String(pt?.data?.email || "").trim().toLowerCase()); } return ptCache.get(pid)!; };
        for (const a of lista) {
          const d = a.data; if (d.pkgPend || d.rqPend) continue;
          const dia24 = d.date === amanha;
          if (dia24 && +d.status === 1 && !d.confMailAt) {
            const to = await emailDe(d.pid);
            if (!validMail(to)) { out.push({ pac: first(d.pac), tipo: "confirmação", enviado: false, motivo: "sem e-mail" }); continue; }
            if (simular) { out.push({ pac: first(d.pac), tipo: "confirmação", enviado: false, motivo: "simulação", para: mask(to) }); continue; }
            const pr = await getProf(d.prof), tok = novoToken(), m = buildMail(d.pac, pr, d.date, d.start, d.local || "", BASE + tok, pr.bookUrl || REMARCAR, tipoDe(d.proc));
            const r = await send(to, m.subject, m.html, m.text);
            if (r.ok) await sb.from("docs").update({ data: { ...d, confMailAt: Date.now(), confMailTok: tok } }).eq("coll", "appointments").eq("id", a.id);
            out.push({ pac: first(d.pac), tipo: "confirmação", enviado: r.ok, ...(r.ok ? {} : { erro: r.erro }) });
            continue;
          }
          if (!dia24 && !d.prepMailAt && !d.pkg && !d.retOf && devePreparar(d.date, d.movedAt || d.at, hoje) && !prepPid.has(d.pid)) {
            const pr = await getProf(d.prof); if (!pr.prepOn) continue;
            const to = await emailDe(d.pid);
            if (!validMail(to)) { out.push({ pac: first(d.pac), tipo: "preparação", enviado: false, motivo: "sem e-mail" }); continue; }
            prepPid.add(d.pid);
            const dias = diffDays(d.date, hoje);
            if (simular) { out.push({ pac: first(d.pac), tipo: "preparação", enviado: false, motivo: "simulação", para: mask(to), consulta: d.date, dias }); continue; }
            const m = buildPrep(d.pac, pr, d.date, d.start, d.local || "", ENDERECO, dias, tipoDe(d.proc), pr.bookUrl || REMARCAR);
            const r = await send(to, m.subject, m.html, m.text);
            if (r.ok) await sb.from("docs").update({ data: { ...d, prepMailAt: Date.now() } }).eq("coll", "appointments").eq("id", a.id);
            out.push({ pac: first(d.pac), tipo: "preparação", enviado: r.ok, ...(r.ok ? {} : { erro: r.erro }) });
          }
        }
        return json({ hoje, enviados: out.filter((x) => x.enviado).length, resultado: out });
      }
      return json({ erro: "Ação inválida." }, 400);
    } catch (e) { console.error(e); return json({ erro: "Erro inesperado." }, 500); }
  });
}
