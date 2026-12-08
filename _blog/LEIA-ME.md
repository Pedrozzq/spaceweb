# Gerador do blog (não é publicado)

O GitHub Pages ignora pastas que começam com `_`, então nada aqui vai para o site.

- `blog_artigos.py`: o texto de cada artigo (título, descrição, corpo, perguntas frequentes, relacionados).
- `gerar_blog.py`: monta `blog/*.html`, `blog/feed.xml` e o `sitemap.xml`.

Para publicar um artigo novo: adicione um item em `ARTIGOS` e rode, na pasta do site:

    python -I _blog/gerar_blog.py .

Se mudar os preços do site, atualize também os textos com preço nos artigos, o `llms.txt`
e o bloco de dados estruturados (JSON-LD) no `index.html`.
