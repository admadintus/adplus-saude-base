// Adintus Saúde · confirmação de consulta por e-mail (Supabase Edge Function "adintus-confirma") · versão 1.0
// - acao "enviar": chamada agendada (cabeçalho x-cron-secret) na MANHÃ DO DIA ANTERIOR. Para cada consulta de amanhã
//   ainda "não confirmada", com e-mail na ficha do paciente, envia um pedido de confirmação com botão. Envia uma vez só.
// - acao "info" / "confirmar": usadas pela página pública /c.html (sem login; o endereço tem um código aleatório de uso individual).
//   Confirmar muda o status para "Confirmado" e registra "Paciente (e-mail)". Remarcou o dia/horário: o código antigo deixa de valer.
// - Só vai nome, data, horário, profissional e local. Nunca prontuário, valores ou CPF.
// Segredos: RESEND_API_KEY, AGENDA_CRON_SECRET (os mesmos do e-mail da agenda). Opcionais: CONFIRMA_FROM, CONFIRMA_BASE.
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-cron-secret, content-type, apikey, x-client-info", "access-control-allow-methods": "POST, OPTIONS" };
const TZ = "America/Sao_Paulo";
const OFF: Record<number, number> = { 11: 1, 22: 1, 15: 1 };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json; charset=utf-8" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const hm = (m: number) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const todayBR = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const longDate = (s: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "long", day: "2-digit", month: "long" }).format(new Date(s + "T12:00:00Z"));
const stampBR = () => new Date().toLocaleString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const validMail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const novoToken = () => Array.from(crypto.getRandomValues(new Uint8Array(24))).map((b) => b.toString(16).padStart(2, "0")).join("");
const first = (n: string) => String(n || "").trim().split(/\s+/)[0] || "";

export function buildMail(pac: string, prof: string, date: string, start: number, local: string, url: string) {
  const subject = `Confirme sua consulta de ${longDate(date)} às ${hm(start)}`;
  const linha = `${longDate(date)} às ${hm(start)} · ${prof}${local ? " · " + local : ""}`;
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:520px;margin:0 auto;color:#194246">
<p style="font-weight:700;color:#2f7f8f;margin:0 0 12px">Adintus Saúde</p>
<h2 style="margin:0 0 8px;font-size:20px">Olá, ${esc(first(pac))}!</h2>
<p style="margin:0 0 12px">Sua consulta é amanhã. Confirme com um toque para garantir seu horário:</p>
<p style="margin:0 0 16px;padding:12px;border:1px solid #dbe5e6;border-radius:10px"><b>${esc(linha)}</b></p>
<p style="margin:0 0 18px"><a href="${esc(url)}" style="background:#2f7f8f;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;display:inline-block">Confirmar minha consulta</a></p>
<p style="margin:0 0 6px;color:#5d7d82;font-size:14px">Não poderá comparecer? Abra o link acima e avise, ou fale com a recepção.</p>
<p style="margin:14px 0 0;color:#5d7d82;font-size:13px">Adintus Saúde · <a href="https://adintus.com.br" style="color:#2f7f8f">adintus.com.br</a></p></div>`;
  const text = `Olá, ${first(pac)}! Sua consulta é amanhã: ${linha}.\nConfirme aqui: ${url}\nAdintus Saúde · https://adintus.com.br`;
  return { subject, html, text };
}

if (typeof Deno !== "undefined" && Deno.serve) {
  // @ts-ignore (módulo remoto do Deno)
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.45.4");
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const FROM = Deno.env.get("CONFIRMA_FROM") || "Adintus Saúde <agenda@adintus.com.br>";
  const BASE = Deno.env.get("CONFIRMA_BASE") || "https://prontuario.adintus.com.br/c.html#";
  const send = async (to: string, subject: string, html: string, text: string) => {
    const key = Deno.env.get("RESEND_API_KEY"); if (!key) return { ok: false, erro: "RESEND_API_KEY não configurada" };
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" }, body: JSON.stringify({ from: FROM, to: [to], subject, html, text }) });
    const j = await r.json().catch(() => ({})); return r.ok ? { ok: true } : { ok: false, erro: String(j.message || r.status) };
  };
  const byToken = async (t: string) => {
    if (!/^[0-9a-f]{48}$/.test(t)) return null;
    const { data } = await sb.from("docs").select("id,data").eq("coll", "appointments").eq("data->>confMailTok", t).maybeSingle(); return data;
  };
  Deno.serve(async (req: Request) => {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (req.method !== "POST") return json({ erro: "Use POST." }, 405);
    try {
      const body = await req.json().catch(() => ({}));
      const acao = String(body.acao || "");
      if (acao === "info" || acao === "confirmar") {
        const a = await byToken(String(body.token || ""));
        if (!a) return json({ erro: "Este link não é mais válido. Se a consulta foi remarcada, use o link do novo e-mail ou fale com a recepção." }, 404);
        const d = a.data, st = +d.status;
        const { data: pr } = await sb.from("docs").select("data").eq("coll", "professionals").eq("id", d.prof).maybeSingle();
        const info = { paciente: first(d.pac), data: d.date, dataLonga: longDate(d.date), hora: hm(d.start), prof: pr?.data?.name || "", local: d.local || "", status: st };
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
        const date = /^\d{4}-\d{2}-\d{2}$/.test(body.data || "") ? body.data : addDays(todayBR(), 1);
        const { data: rows } = await sb.from("docs").select("id,data").eq("coll", "appointments").eq("data->>date", date);
        const out: any[] = [];
        for (const a of rows || []) {
          const d = a.data; if (+d.status !== 1 || d.confMailAt || d.pkgPend || d.rqPend) continue;
          const { data: pt } = await sb.from("docs").select("data").eq("coll", "patients").eq("id", d.pid).maybeSingle();
          const to = String(pt?.data?.email || "").trim().toLowerCase();
          if (!validMail(to)) { out.push({ pac: first(d.pac), enviado: false, motivo: "sem e-mail" }); continue; }
          if (body.simular === true) { out.push({ pac: first(d.pac), enviado: false, motivo: "simulação", para: to }); continue; }
          const { data: pr } = await sb.from("docs").select("data").eq("coll", "professionals").eq("id", d.prof).maybeSingle();
          const tok = novoToken(), m = buildMail(d.pac, pr?.data?.name || "", d.date, d.start, d.local || "", BASE + tok);
          const r = await send(to, m.subject, m.html, m.text);
          if (r.ok) await sb.from("docs").update({ data: { ...d, confMailAt: Date.now(), confMailTok: tok } }).eq("coll", "appointments").eq("id", a.id);
          out.push({ pac: first(d.pac), enviado: r.ok, ...(r.ok ? {} : { erro: r.erro }) });
        }
        return json({ data: date, enviados: out.filter((x) => x.enviado).length, resultado: out });
      }
      return json({ erro: "Ação inválida." }, 400);
    } catch (e) { console.error(e); return json({ erro: "Erro inesperado." }, 500); }
  });
}
