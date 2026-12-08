# -*- coding: utf-8 -*-
# Gera o blog estático da Saturno NFC em <site>/blog/
# Uso: python -I gerar_blog.py <pasta do site>
import json, os, sys, html, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blog_artigos import ARTIGOS

SITE = sys.argv[1]
BASE = "https://www.saturnonfc.com.br/"
BLOG = BASE + "blog/"
IMG = BASE + "img/og-saturno.jpg"
DATA = "2026-12-07"
WA = "https://wa.me/5531920067518?text=" + "Ol%C3%A1!%20Vim%20pelo%20blog%20e%20quero%20meu%20cart%C3%A3o%20NFC."
POR_SLUG = {a["slug"]: a for a in ARTIGOS}

# Abas do blog: cada tema tem uma página própria (blog/<arquivo>), pensada para a busca do Google.
TEMAS = {
    "cartao": dict(arquivo="cartao-nfc.html", nome="Cartão NFC",
        titulo="Cartão de visita NFC: guias, preços e dúvidas | Saturno NFC",
        h1="Cartão de visita digital NFC",
        desc="Tudo sobre cartão de visita NFC por aproximação: como funciona, iPhone e Android, preço, NFC ou QR Code, uso por profissão e para equipes.",
        intro="Como funciona o cartão de visita por aproximação, quanto custa, em quais celulares funciona e como usar para vender mais."),
    "site": dict(arquivo="site-e-pagina-digital.html", nome="Site e página digital",
        titulo="Criação de site e página digital para empresas | Blog Saturno NFC",
        h1="Site profissional e página digital",
        desc="Guias sobre criação de site profissional e página digital para pequenas empresas: o que incluir, domínio próprio .com.br, aparecer no Google e preços.",
        intro="Como criar o site ou a página digital da sua empresa, escolher o domínio e aparecer no Google."),
    "instagram": dict(arquivo="chaveiro-instagram.html", nome="Chaveiro Instagram",
        titulo="Chaveiro NFC do Instagram: como ganhar seguidores | Saturno NFC",
        h1="Chaveiro NFC do Instagram",
        desc="Como o chaveiro NFC do Instagram funciona e como transformar clientes da loja física em seguidores com uma aproximação do celular.",
        intro="Aproximou, abriu o perfil: como ganhar seguidores no balcão, em eventos e no dia a dia."),
    "google": dict(arquivo="tag-google.html", nome="Tag Google e avaliações",
        titulo="Tag Google NFC e avaliações no Google | Blog Saturno NFC",
        h1="Tag Google e avaliações",
        desc="Como conseguir mais avaliações no Google com a tag NFC de avaliação: link de avaliação, onde colocar a placa, regras do Google e preços.",
        intro="Como receber mais avaliações 5 estrelas no Google, com a tag NFC no balcão e sem quebrar as regras."),
    "crm": dict(arquivo="crm.html", nome="CRM",
        titulo="CRM para pequenas empresas e WhatsApp | Blog Saturno NFC",
        h1="CRM para pequenas empresas",
        desc="O que é CRM, como organizar clientes, pedidos e atendimentos do WhatsApp num só painel e como a CRM Saturno ajuda pequenas empresas a vender mais.",
        intro="Organize leads, conversas do WhatsApp, pedidos e mensalidades num só painel."),
}
POR_TEMA = {t: [a for a in ARTIGOS if a["tema"] == t] for t in TEMAS}

def abas(ativo=None):
    cur = ' aria-current="page"'
    itens = ['<a href="./"' + (cur if ativo is None else "") + '>Todos</a>'] + [
        '<a href="' + v["arquivo"] + '"' + (cur if ativo == k else "") + '>' + esc(v["nome"]) + '</a>' for k, v in TEMAS.items()]
    return '<nav class="abas" aria-label="Temas do blog">' + "".join(itens) + "</nav>"

def card(a, tag="h2"):
    return (f'<a class="card" href="{a["slug"]}.html"><span class="cat">{esc(TEMAS[a["tema"]]["nome"])}</span>'
            f'<{tag}>{esc(a["titulo"])}</{tag}><p>{esc(a["resumo"])}</p><span class="ler">{a["leitura"]} min de leitura →</span></a>')

ORG = {"@type": "Organization", "@id": BASE + "#organization", "name": "Saturno NFC", "url": BASE,
       "logo": {"@type": "ImageObject", "url": BASE + "logo-saturnonfc.webp"}}

def esc(t): return html.escape(t, quote=True)
def texto(h): return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", h)).strip()

def ld(obj):
    return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + "\n</script>"

def head(titulo, desc, url, extra_ld, og_type="article"):
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(titulo)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Saturno NFC">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{esc(titulo)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{IMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Logo da Saturno NFC: cartão NFC e o planeta Saturno">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#050508">
<link rel="icon" type="image/png" sizes="64x64" href="../img/favicon-saturno-64.png">
<link rel="apple-touch-icon" href="../img/apple-touch-saturno.png">
<link rel="alternate" type="application/rss+xml" title="Blog Saturno NFC" href="{BLOG}feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="blog.css">
{extra_ld}
</head>
<body>
<header class="topo">
  <a class="marca" href="../"><img src="../logo-saturnonfc.webp" alt="" width="36" height="36"><span>Saturno <b>NFC</b></span></a>
  <nav>
    <a href="./">Blog</a>
    <a href="../nfc.html">Produtos</a>
    <a class="btn-wa" href="{WA}" target="_blank" rel="noopener">WhatsApp</a>
  </nav>
</header>
"""

RODAPE = f"""
<footer class="rodape">
  <p><a href="../">Saturno NFC</a> · Cartões de visita digitais NFC, tags e sites profissionais</p>
  <p><a href="{WA}" target="_blank" rel="noopener">WhatsApp (31) 92006-7518</a> · <a href="https://www.instagram.com/saturnonfc" target="_blank" rel="noopener">@saturnonfc</a> · saturnonfc@gmail.com</p>
  <p class="cnpj">CNPJ 67.786.048/0001-48 · © 2026 Saturno NFC</p>
</footer>
</body>
</html>
"""

CTA = f"""
<aside class="cta">
  <p class="cta-sel">Saturno NFC</p>
  <h2>Quer o seu cartão de visita digital NFC?</h2>
  <p>Site sob medida com a sua marca e domínio próprio, cartões NFC, tags de avaliação do Google e chaveiro do Instagram. Frete grátis para todo o Brasil, tudo chega configurado.</p>
  <div class="cta-botoes">
    <a class="btn" href="../">Montar meu pedido</a>
    <a class="btn btn-sec" href="{WA}" target="_blank" rel="noopener">Falar no WhatsApp</a>
  </div>
</aside>
"""

def data_br(d):
    meses = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"]
    a, m, dia = d.split("-")
    return f"{int(dia)} de {meses[int(m)-1]} de {a}"

def artigo(a):
    url = BLOG + a["slug"] + ".html"
    tema = TEMAS[a["tema"]]
    faq_html = "".join(f"<details><summary>{esc(q)}</summary><p>{esc(r)}</p></details>" for q, r in a["faq"])
    rel_html = "".join(card(POR_SLUG[r], "h3") for r in a["rel"])
    grafo = {"@context": "https://schema.org", "@graph": [
        {"@type": "BlogPosting", "@id": url + "#artigo", "headline": a["titulo"], "description": a["desc"],
         "image": IMG, "datePublished": DATA, "dateModified": DATA, "inLanguage": "pt-BR",
         "author": {"@id": BASE + "#organization"}, "publisher": {"@id": BASE + "#organization"},
         "mainEntityOfPage": url, "articleSection": tema["nome"],
         "wordCount": len(texto(a["corpo"]).split()),
         "isPartOf": {"@type": "Blog", "@id": BLOG + "#blog", "name": "Blog Saturno NFC", "url": BLOG}},
        ORG,
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Início", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": BLOG},
            {"@type": "ListItem", "position": 3, "name": tema["nome"], "item": BLOG + tema["arquivo"]},
            {"@type": "ListItem", "position": 4, "name": a["titulo"], "item": url}]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in a["faq"]]},
    ]}
    return (head(a["titulo"] + " | Saturno NFC", a["desc"], url, ld(grafo)) + f"""
<main class="artigo">
  {abas(a["tema"])}
  <nav class="trilha" aria-label="Trilha"><a href="../">Início</a> › <a href="./">Blog</a> › <a href="{tema["arquivo"]}">{esc(tema["nome"])}</a></nav>
  <p class="cat">{esc(tema["nome"])}</p>
  <h1>{esc(a["titulo"])}</h1>
  <p class="meta">Por Equipe Saturno NFC · <time datetime="{DATA}">{data_br(DATA)}</time> · {a["leitura"]} min de leitura</p>
  <article class="conteudo">
{a["corpo"].strip()}
  </article>
  <section class="faq">
    <h2>Perguntas frequentes</h2>
    {faq_html}
  </section>
  {CTA}
  <section class="relacionados">
    <h2>Leia também</h2>
    <div class="grade">{rel_html}</div>
    <p class="mais"><a href="{tema["arquivo"]}">Ver todos os artigos sobre {esc(tema["nome"])} →</a></p>
  </section>
</main>
""" + RODAPE)

def lista_ld(url, nome, desc, artigos, migalhas):
    return {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + "#pagina", "name": nome, "description": desc, "url": url, "inLanguage": "pt-BR",
         "isPartOf": {"@type": "Blog", "@id": BLOG + "#blog", "name": "Blog Saturno NFC", "url": BLOG},
         "publisher": {"@id": BASE + "#organization"},
         "mainEntity": {"@type": "ItemList", "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "url": BLOG + a["slug"] + ".html", "name": a["titulo"]} for i, a in enumerate(artigos)]}},
        ORG,
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(migalhas)]},
    ]}

def indice():
    secoes = "".join(f"""
  <section class="tema">
    <div class="tema-topo"><h2>{esc(v["h1"])}</h2><a href="{v["arquivo"]}">Ver tudo →</a></div>
    <div class="grade">{"".join(card(a, "h3") for a in POR_TEMA[k])}</div>
  </section>""" for k, v in TEMAS.items())
    titulo = "Blog Saturno NFC | Cartão NFC, site, Instagram, avaliações no Google e CRM"
    desc = "Guias práticos sobre cartão de visita digital NFC, criação de site e página digital, chaveiro do Instagram, tag de avaliação do Google e CRM para pequenas empresas."
    grafo = lista_ld(BLOG, "Blog Saturno NFC", desc, ARTIGOS, [("Início", BASE), ("Blog", BLOG)])
    grafo["@graph"][0]["@type"] = ["CollectionPage", "Blog"]
    grafo["@graph"][0]["@id"] = BLOG + "#blog"
    return (head(titulo, desc, BLOG, ld(grafo), og_type="website") + f"""
<main class="lista">
  <p class="cat">Blog</p>
  <h1>Guias para vender mais com cartão NFC, site e Google</h1>
  <p class="intro">Cartão de visita digital NFC, criação de site e página digital, chaveiro do Instagram, avaliações no Google e CRM, explicados de forma direta pela equipe da Saturno NFC.</p>
  {abas()}
  {secoes}
  {CTA}
</main>
""" + RODAPE)

def pagina_tema(k):
    v = TEMAS[k]; url = BLOG + v["arquivo"]
    grafo = lista_ld(url, v["h1"], v["desc"], POR_TEMA[k], [("Início", BASE), ("Blog", BLOG), (v["nome"], url)])
    return (head(v["titulo"], v["desc"], url, ld(grafo), og_type="website") + f"""
<main class="lista">
  <nav class="trilha" aria-label="Trilha"><a href="../">Início</a> › <a href="./">Blog</a> › <span>{esc(v["nome"])}</span></nav>
  <p class="cat">{esc(v["nome"])}</p>
  <h1>{esc(v["h1"])}</h1>
  <p class="intro">{esc(v["intro"])}</p>
  {abas(k)}
  <div class="grade">{"".join(card(a) for a in POR_TEMA[k])}</div>
  {CTA}
</main>
""" + RODAPE)

def feed():
    itens = "".join(f"""
  <item><title>{esc(a["titulo"])}</title><link>{BLOG}{a["slug"]}.html</link><guid>{BLOG}{a["slug"]}.html</guid><pubDate>Mon, 07 Dec 2026 12:00:00 -0300</pubDate><category>{esc(TEMAS[a["tema"]]["nome"])}</category><description>{esc(a["desc"])}</description></item>""" for a in ARTIGOS)
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>Blog Saturno NFC</title><link>{BLOG}</link><language>pt-BR</language>
  <description>Guias sobre cartão de visita digital NFC, site e página digital, Instagram, avaliações no Google e CRM.</description>{itens}
</channel></rss>
"""

os.makedirs(os.path.join(SITE, "blog"), exist_ok=True)
def salvar(nome, conteudo):
    with open(os.path.join(SITE, "blog", nome), "w", encoding="utf-8", newline="\n") as f: f.write(conteudo)
for a in ARTIGOS: salvar(a["slug"] + ".html", artigo(a))
for k in TEMAS: salvar(TEMAS[k]["arquivo"], pagina_tema(k))
salvar("index.html", indice())
salvar("feed.xml", feed())

# sitemap: páginas do site + blog (abas e artigos)
paginas = ([("", "1.0"), ("nfc.html", "0.9"), ("tapreview.html", "0.8"),
           ("espelho-instagram.html", "0.8"), ("crm.html", "0.8"), ("campanha.html", "0.7"),
           ("projetos.html", "0.7"), ("blog/", "0.8")]
           + [("blog/" + v["arquivo"], "0.8") for v in TEMAS.values()]
           + [("blog/" + a["slug"] + ".html", "0.7") for a in ARTIGOS])
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
    f"  <url><loc>{BASE}{p}</loc><lastmod>{DATA}</lastmod><priority>{pr}</priority></url>\n" for p, pr in paginas) + "</urlset>\n"
with open(os.path.join(SITE, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f: f.write(sm)

# llms.txt: refaz a seção "## Blog" agrupada por tema
caminho = os.path.join(SITE, "llms.txt")
with open(caminho, encoding="utf-8") as f: llms = f.read()
llms = llms.split("\n## Blog")[0].rstrip("\n")
llms += "\n\n## Blog\n"
for k, v in TEMAS.items():
    llms += f"\n### [{v['nome']}]({BLOG}{v['arquivo']})\n\n" + "".join(
        f"- [{a['titulo']}]({BLOG}{a['slug']}.html): {a['resumo']}\n" for a in POR_TEMA[k])
with open(caminho, "w", encoding="utf-8", newline="\n") as f: f.write(llms)
print(len(ARTIGOS), "artigos e", len(TEMAS), "abas gerados")
