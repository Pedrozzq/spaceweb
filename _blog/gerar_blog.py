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
    faq_html = "".join(f"<details><summary>{esc(q)}</summary><p>{esc(r)}</p></details>" for q, r in a["faq"])
    rel_html = "".join(
        f'<a class="card" href="{r}.html"><span class="cat">{esc(POR_SLUG[r]["cat"])}</span><h3>{esc(POR_SLUG[r]["titulo"])}</h3><p>{esc(POR_SLUG[r]["resumo"])}</p></a>'
        for r in a["rel"])
    grafo = {"@context": "https://schema.org", "@graph": [
        {"@type": "BlogPosting", "@id": url + "#artigo", "headline": a["titulo"], "description": a["desc"],
         "image": IMG, "datePublished": DATA, "dateModified": DATA, "inLanguage": "pt-BR",
         "author": {"@id": BASE + "#organization"}, "publisher": {"@id": BASE + "#organization"},
         "mainEntityOfPage": url, "articleSection": a["cat"],
         "wordCount": len(texto(a["corpo"]).split()),
         "isPartOf": {"@type": "Blog", "@id": BLOG + "#blog", "name": "Blog Saturno NFC", "url": BLOG}},
        ORG,
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Início", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": BLOG},
            {"@type": "ListItem", "position": 3, "name": a["titulo"], "item": url}]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in a["faq"]]},
    ]}
    return (head(a["titulo"] + " | Saturno NFC", a["desc"], url, ld(grafo)) + f"""
<main class="artigo">
  <nav class="trilha" aria-label="Trilha"><a href="../">Início</a> › <a href="./">Blog</a> › <span>{esc(a["cat"])}</span></nav>
  <p class="cat">{esc(a["cat"])}</p>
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
  </section>
</main>
""" + RODAPE)

def indice():
    cards = "".join(
        f'<a class="card" href="{a["slug"]}.html"><span class="cat">{esc(a["cat"])}</span><h2>{esc(a["titulo"])}</h2><p>{esc(a["resumo"])}</p><span class="ler">{a["leitura"]} min de leitura →</span></a>'
        for a in ARTIGOS)
    grafo = {"@context": "https://schema.org", "@graph": [
        {"@type": "Blog", "@id": BLOG + "#blog", "name": "Blog Saturno NFC", "url": BLOG, "inLanguage": "pt-BR",
         "description": "Guias sobre cartão de visita digital NFC, tags NFC, avaliações no Google e presença digital para empresas.",
         "publisher": {"@id": BASE + "#organization"},
         "blogPost": [{"@type": "BlogPosting", "headline": a["titulo"], "url": BLOG + a["slug"] + ".html", "datePublished": DATA} for a in ARTIGOS]},
        ORG,
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Início", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": BLOG}]},
    ]}
    titulo = "Blog Saturno NFC | Cartão de visita digital NFC, tags e avaliações no Google"
    desc = "Guias práticos sobre cartão de visita digital NFC: como funciona, quanto custa, iPhone e Android, tags NFC para empresas e como conseguir mais avaliações no Google."
    return (head(titulo, desc, BLOG, ld(grafo), og_type="website") + f"""
<main class="lista">
  <p class="cat">Blog</p>
  <h1>Cartão de visita digital NFC: guias e dicas</h1>
  <p class="intro">Tudo sobre cartões e tags NFC, sites profissionais e avaliações no Google, explicado de forma direta pela equipe da Saturno NFC.</p>
  <div class="grade">{cards}</div>
  {CTA}
</main>
""" + RODAPE)

def feed():
    itens = "".join(f"""
  <item><title>{esc(a["titulo"])}</title><link>{BLOG}{a["slug"]}.html</link><guid>{BLOG}{a["slug"]}.html</guid><pubDate>Mon, 07 Dec 2026 12:00:00 -0300</pubDate><description>{esc(a["desc"])}</description></item>""" for a in ARTIGOS)
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>Blog Saturno NFC</title><link>{BLOG}</link><language>pt-BR</language>
  <description>Guias sobre cartão de visita digital NFC, tags NFC e avaliações no Google.</description>{itens}
</channel></rss>
"""

os.makedirs(os.path.join(SITE, "blog"), exist_ok=True)
def salvar(nome, conteudo):
    with open(os.path.join(SITE, "blog", nome), "w", encoding="utf-8", newline="\n") as f: f.write(conteudo)
for a in ARTIGOS: salvar(a["slug"] + ".html", artigo(a))
salvar("index.html", indice())
salvar("feed.xml", feed())

# sitemap: páginas do site + blog
paginas = [("", "1.0"), ("nfc.html", "0.9"), ("planos.html", "0.9"), ("tapreview.html", "0.8"),
           ("espelho-instagram.html", "0.8"), ("crm.html", "0.8"), ("campanha.html", "0.7"),
           ("projetos.html", "0.7"), ("blog/", "0.8")] + [("blog/" + a["slug"] + ".html", "0.7") for a in ARTIGOS]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
    f"  <url><loc>{BASE}{p}</loc><lastmod>{DATA}</lastmod><priority>{pr}</priority></url>\n" for p, pr in paginas) + "</urlset>\n"
with open(os.path.join(SITE, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f: f.write(sm)
print(len(ARTIGOS), "artigos gerados")
