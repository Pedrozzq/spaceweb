/**
 * Saturno NFC — Google Analytics (GA4) dentro da CRM (crm-saturno, menu Google Analytics).
 * A CRM fica no GitHub Pages (www.saturnonfc.com.br); esta função roda na Vercel (projeto saturno-nfc).
 *
 * GET /api/ga-relatorio?dias=7|28|90
 *   Header Authorization: Bearer <token do login do CRM (Supabase)>
 * Só quem está logado no CRM consegue ler. Os dados vêm da Google Analytics Data API
 * com uma conta de serviço (sem biblioteca extra: o token do Google é assinado aqui).
 *
 * Configuração (Vercel → Project Settings → Environment Variables):
 *   GA_PROPERTY_ID    número da propriedade GA4 (Admin → Detalhes da propriedade), ex.: 471234567
 *   GA_CREDENTIALS    o JSON inteiro da chave da conta de serviço (Google Cloud → IAM → Contas de serviço → Chaves)
 *     ou, no lugar dele:  GA_CLIENT_EMAIL + GA_PRIVATE_KEY
 * E no GA4: Admin → Gerenciamento de acesso à propriedade → adicionar o e-mail da conta de serviço como "Leitor".
 */
const crypto = require('node:crypto');

const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://lrthxbchqafcjbvjwcne.supabase.co').replace(/\/+$/, '');
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_iprhqxL36BQb7psuTS1wSQ_UAYlhbmi';
const PROPRIEDADE = String(process.env.GA_PROPERTY_ID || '').replace(/^properties\//, '').trim();

function credenciais() {
    try {
        if (process.env.GA_CREDENTIALS) {
            const c = JSON.parse(process.env.GA_CREDENTIALS);
            return { email: c.client_email, chave: c.private_key };
        }
    } catch (e) { /* JSON inválido: tenta as variáveis separadas */ }
    if (process.env.GA_CLIENT_EMAIL && process.env.GA_PRIVATE_KEY) {
        return { email: process.env.GA_CLIENT_EMAIL, chave: process.env.GA_PRIVATE_KEY.replace(/\\n/g, '\n') };
    }
    return null;
}

// ---------- token do Google (JWT da conta de serviço, RS256) ----------
let tokenCache = null;
const b64url = b => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
async function tokenGoogle(cred) {
    if (tokenCache && tokenCache.exp > Date.now() + 60e3) return tokenCache.token;
    const agora = Math.floor(Date.now() / 1000);
    const cab = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const corpo = b64url(JSON.stringify({
        iss: cred.email, scope: 'https://www.googleapis.com/auth/analytics.readonly',
        aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3600
    }));
    const assinatura = b64url(crypto.createSign('RSA-SHA256').update(cab + '.' + corpo).sign(cred.chave));
    const r = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: cab + '.' + corpo + '.' + assinatura })
    });
    const d = await r.json();
    if (!r.ok || !d.access_token) throw new Error('Google recusou a conta de serviço: ' + (d.error_description || d.error || r.status));
    tokenCache = { token: d.access_token, exp: Date.now() + (d.expires_in || 3600) * 1000 };
    return tokenCache.token;
}

async function ga(token, metodo, corpo) {
    const r = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + PROPRIEDADE + ':' + metodo, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout(12000)
    });
    const d = await r.json();
    if (!r.ok) throw new Error((d.error && d.error.message) || ('Analytics HTTP ' + r.status));
    return d;
}

// login do CRM válido?
async function usuarioCrm(req) {
    const m = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || '');
    if (!m) return null;
    try {
        const r = await fetch(SUPABASE_URL + '/auth/v1/user', {
            headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + m[1] },
            signal: AbortSignal.timeout(5000)
        });
        if (!r.ok) return null;
        const u = await r.json();
        return u && u.id ? u : null;
    } catch (e) { return null; }
}

// linhas do GA → [{d:[...dimensões], m:[...métricas]}]
const linhas = rep => (rep && rep.rows || []).map(r => ({
    d: (r.dimensionValues || []).map(x => x.value),
    m: (r.metricValues || []).map(x => Number(x.value) || 0)
}));

const cache = new Map();   // dias → {em, dados}
const CACHE_MS = 5 * 60 * 1000;

async function montar(dias) {
    const cred = credenciais();
    const token = await tokenGoogle(cred);
    const atual = { startDate: dias + 'daysAgo', endDate: 'today' };
    const anterior = { startDate: (2 * dias) + 'daysAgo', endDate: (dias + 1) + 'daysAgo' };
    const top = (dim, metricas, limite) => ({
        dateRanges: [atual], dimensions: [{ name: dim }], metrics: metricas.map(n => ({ name: n })),
        orderBys: [{ metric: { metricName: metricas[0] }, desc: true }], limit: limite || 8
    });
    const MET = ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagementRate', 'averageSessionDuration', 'bounceRate', 'userEngagementDuration'];
    const soEventos = nomes => ({ filter: { fieldName: 'eventName', inListFilter: { values: nomes } } });

    const [lote1, lote2, lote3, tempoReal, recentes] = await Promise.all([
        ga(token, 'batchRunReports', { requests: [
            { dateRanges: [atual, anterior], metrics: MET.map(n => ({ name: n })) },
            { dateRanges: [atual], dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }],
              orderBys: [{ dimension: { dimensionName: 'date' } }], limit: 400 },
            top('sessionDefaultChannelGroup', ['sessions', 'activeUsers']),
            top('sessionSourceMedium', ['sessions', 'activeUsers'], 10),
            top('deviceCategory', ['activeUsers', 'sessions'], 5)
        ] }),
        ga(token, 'batchRunReports', { requests: [
            top('city', ['activeUsers', 'sessions'], 10),
            top('pagePath', ['screenPageViews', 'activeUsers'], 10),
            top('eventName', ['eventCount', 'totalUsers'], 12),
            top('landingPage', ['sessions', 'engagementRate'], 8),
            { dateRanges: [atual], dimensions: [{ name: 'dayOfWeek' }, { name: 'hour' }], metrics: [{ name: 'sessions' }], limit: 200 }
        ] }),
        ga(token, 'batchRunReports', { requests: [
            // botões mais clicados: evento clique_botao (js/cliques-ga.js) + cliques em links externos do GA
            { dateRanges: [atual], dimensions: [{ name: 'linkText' }, { name: 'linkUrl' }], metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }],
              dimensionFilter: soEventos(['clique_botao', 'click']), orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 15 },
            // últimas visitas (o GA processa com algumas horas de atraso)
            { dateRanges: [{ startDate: Math.min(dias, 7) + 'daysAgo', endDate: 'today' }],
              dimensions: [{ name: 'dateHourMinute' }, { name: 'city' }, { name: 'deviceCategory' }, { name: 'sessionSource' }, { name: 'landingPage' }],
              metrics: [{ name: 'sessions' }, { name: 'userEngagementDuration' }, { name: 'screenPageViews' }],
              orderBys: [{ dimension: { dimensionName: 'dateHourMinute' }, desc: true }], limit: 20 },
            // tempo médio por visitante, dia a dia
            { dateRanges: [atual], dimensions: [{ name: 'newVsReturning' }], metrics: [{ name: 'activeUsers' }, { name: 'userEngagementDuration' }, { name: 'sessions' }] }
        ] }).catch(e => { console.error('Analytics (cliques/visitas):', e.message); return null; }),
        ga(token, 'runRealtimeReport', {
            dimensions: [{ name: 'city' }], metrics: [{ name: 'activeUsers' }],
            orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }], limit: 6
        }).catch(() => null),
        // quem está no site agora (últimos 30 min), minuto a minuto
        ga(token, 'runRealtimeReport', {
            dimensions: [{ name: 'minutesAgo' }, { name: 'city' }, { name: 'deviceCategory' }, { name: 'unifiedScreenName' }],
            metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }],
            orderBys: [{ dimension: { dimensionName: 'minutesAgo' } }], limit: 15
        }).catch(() => null)
    ]);
    const [botoes, ultimas, tipos] = lote3 ? lote3.reports : [];

    const [tot, serie, canais, origens, aparelhos] = lote1.reports;
    const [cidades, paginas, eventos, entradas, horarios] = lote2.reports;
    // totais: com 2 períodos o GA devolve uma linha por período (dimensão dateRange)
    const t = linhas(tot);
    const totais = { atual: {}, anterior: {} };
    t.forEach((r, i) => {
        const qual = (r.d[0] || (i === 0 ? 'date_range_0' : 'date_range_1')) === 'date_range_1' ? 'anterior' : 'atual';
        MET.forEach((n, k) => { totais[qual][n] = r.m[k]; });
    });
    const rt = linhas(tempoReal);
    return {
        dias, gerado_em: new Date().toISOString(), propriedade: PROPRIEDADE,
        totais,
        serie: linhas(serie).map(r => ({ dia: r.d[0].replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3'), usuarios: r.m[0], sessoes: r.m[1], views: r.m[2] })),
        canais: linhas(canais).map(r => ({ nome: r.d[0], sessoes: r.m[0], usuarios: r.m[1] })),
        origens: linhas(origens).map(r => ({ nome: r.d[0], sessoes: r.m[0], usuarios: r.m[1] })),
        aparelhos: linhas(aparelhos).map(r => ({ nome: r.d[0], usuarios: r.m[0], sessoes: r.m[1] })),
        cidades: linhas(cidades).map(r => ({ nome: r.d[0], usuarios: r.m[0], sessoes: r.m[1] })),
        paginas: linhas(paginas).map(r => ({ nome: r.d[0], views: r.m[0], usuarios: r.m[1] })),
        eventos: linhas(eventos).map(r => ({ nome: r.d[0], total: r.m[0], usuarios: r.m[1] })),
        entradas: linhas(entradas).map(r => ({ nome: r.d[0], sessoes: r.m[0], engajamento: r.m[1] })),
        horarios: linhas(horarios).map(r => ({ dia: +r.d[0], hora: +r.d[1], sessoes: r.m[0] })),
        botoes: linhas(botoes).filter(r => r.d[0] && r.d[0] !== '(not set)')
            .map(r => ({ nome: r.d[0], url: r.d[1] === '(not set)' ? '' : r.d[1], cliques: r.m[0], usuarios: r.m[1] })),
        ultimas: linhas(ultimas).map(r => ({
            quando: r.d[0].replace(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1-$2-$3T$4:$5'),
            cidade: r.d[1], aparelho: r.d[2], origem: r.d[3], entrada: r.d[4],
            sessoes: r.m[0], tempo: r.m[0] ? r.m[1] / r.m[0] : 0, paginas: r.m[2] })),
        visitantes: linhas(tipos).map(r => ({ tipo: r.d[0], usuarios: r.m[0], tempo: r.m[0] ? r.m[1] / r.m[0] : 0, sessoes: r.m[2] })),
        recentes: recentes ? linhas(recentes).map(r => ({ minutos: +r.d[0], cidade: r.d[1], aparelho: r.d[2], tela: r.d[3], usuarios: r.m[0], views: r.m[1] })) : null,
        agora: tempoReal ? { usuarios: rt.reduce((s, r) => s + r.m[0], 0), cidades: rt.map(r => ({ nome: r.d[0], usuarios: r.m[0] })) } : null
    };
}

// a CRM roda em outro endereço (GitHub Pages): libera só os endereços da Saturno
const ORIGENS = /^https:\/\/(www\.)?(saturnonfc\.com\.br|saturnoweb\.com\.br)$|^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

module.exports = async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const origem = req.headers.origin || '';
    if (ORIGENS.test(origem)) {
        res.setHeader('Access-Control-Allow-Origin', origem);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type');
        res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    }
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'GET') return res.status(405).json({ erro: 'metodo' });
    if (!(await usuarioCrm(req))) return res.status(401).json({ erro: 'login', mensagem: 'Entre na CRM para ver o Analytics.' });
    if (!PROPRIEDADE || !credenciais()) {
        return res.status(503).json({ erro: 'nao-configurado', mensagem: 'Faltam GA_PROPERTY_ID e GA_CREDENTIALS na Vercel.' });
    }
    const dias = [7, 28, 90].includes(Number(req.query && req.query.dias)) ? Number(req.query.dias) : 28;
    const c = cache.get(dias);
    if (c && Date.now() - c.em < CACHE_MS && !(req.query && req.query.atualizar)) return res.status(200).json(c.dados);
    try {
        const dados = await montar(dias);
        cache.set(dias, { em: Date.now(), dados });
        return res.status(200).json(dados);
    } catch (e) {
        console.error('Analytics:', e && e.message);
        return res.status(502).json({ erro: 'google', mensagem: e && e.message });
    }
};
