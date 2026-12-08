# -*- coding: utf-8 -*-
# Conteúdo dos artigos do blog da Saturno NFC.
# Cada artigo: slug, titulo (title/h1), desc (meta description), resumo (card da lista),
# cat (categoria), leitura (min), corpo (HTML), faq [(pergunta, resposta)], rel [slugs relacionados]

PRECOS = "(preços de dezembro de 2026)"

ARTIGOS = [
dict(
slug="o-que-e-cartao-de-visita-digital-nfc",
titulo="Cartão de visita digital NFC: o que é e como funciona",
desc="Entenda o que é o cartão de visita digital NFC, como ele abre seu site com uma aproximação do celular e por que está substituindo o cartão de papel.",
resumo="O cartão que abre seu site, WhatsApp e Instagram com uma aproximação do celular. Veja como funciona na prática.",
cat="Guia", leitura=5,
corpo="""
<p>O <strong>cartão de visita digital NFC</strong> é um cartão físico, do tamanho de um cartão de crédito, com um pequeno chip dentro. Quando alguém aproxima o celular dele, o celular abre na hora uma página com os seus dados: WhatsApp, Instagram, site, localização, botão para salvar o contato e o que mais você quiser mostrar.</p>
<p>É a mesma tecnologia do pagamento por aproximação. Por isso a experiência é familiar para o cliente: encostou, abriu.</p>

<h2>Como o cartão NFC funciona</h2>
<p>NFC significa <em>Near Field Communication</em>, comunicação por campo próximo. O chip do cartão guarda um endereço de internet (o link da sua página). Ao chegar a poucos centímetros do celular, o próprio celular alimenta o chip por indução, lê esse endereço e abre no navegador.</p>
<ul>
<li><strong>Não usa bateria:</strong> o chip não tem pilha e não descarrega. A energia vem do celular no momento da leitura.</li>
<li><strong>Não precisa de aplicativo:</strong> iPhones recentes e a maioria dos Android com NFC leem o cartão direto, sem instalar nada.</li>
<li><strong>Funciona de perto:</strong> a leitura acontece a poucos centímetros, então ninguém lê o seu cartão "sem querer" à distância.</li>
</ul>

<h2>O que aparece quando o cliente aproxima o celular</h2>
<p>O cartão é só a porta de entrada. O que gera resultado é a página que abre. Na Saturno NFC essa página é um site feito sob medida, com a identidade visual da sua marca e botões de ação rápida:</p>
<ul>
<li>Conversar no WhatsApp com uma mensagem pronta;</li>
<li>Salvar o contato na agenda com um toque;</li>
<li>Seguir no Instagram e nas outras redes;</li>
<li>Abrir a rota até a sua empresa;</li>
<li>Agendar horário, ver cardápio ou catálogo;</li>
<li>Deixar uma avaliação no Google.</li>
</ul>

<h2>Por que ele está substituindo o cartão de papel</h2>
<p>O cartão de papel tem dois problemas: o cliente precisa digitar seus dados para usar, e quase sempre ele vai para a gaveta. O cartão NFC resolve os dois. O contato é salvo em segundos e a pessoa já cai no seu WhatsApp ou Instagram enquanto ainda está conversando com você.</p>
<p>Outra vantagem: se você muda de telefone, endereço ou promoção, basta atualizar a página. O cartão continua o mesmo, sem reimpressão.</p>

<h2>Cartão NFC com QR Code</h2>
<p>Alguns celulares mais antigos ou modelos de entrada não têm NFC. Para não perder ninguém, o cartão pode vir também com um <strong>QR Code</strong> impresso que abre a mesma página pela câmera. Assim o cartão funciona em praticamente qualquer celular.</p>

<h2>Para quem o cartão de visita NFC faz sentido</h2>
<p>Para quem depende de contato pessoal para vender: corretores, vendedores, consultores, profissionais de saúde e estética, advogados, prestadores de serviço e equipes comerciais. E também para empresas com ponto físico, que usam as <a href="tags-nfc-para-restaurantes-e-lojas.html">tags NFC no balcão e nas mesas</a>.</p>
""",
faq=[
("O cartão NFC precisa de internet?", "O cartão não, mas o celular de quem lê precisa de internet para abrir a página, como em qualquer site."),
("O cartão NFC tem validade?", "O chip não tem bateria e não expira. Com uso normal, dura anos. O que você mantém atualizado é a página que ele abre."),
("Dá para mudar o que o cartão abre?", "Sim. O cartão aponta para a sua página; quando a página é atualizada, o cartão passa a mostrar o conteúdo novo sem precisar ser trocado."),
],
rel=["cartao-nfc-funciona-no-iphone-e-android", "quanto-custa-cartao-de-visita-nfc", "o-que-colocar-no-cartao-de-visita-digital"],
),

dict(
slug="cartao-nfc-funciona-no-iphone-e-android",
titulo="Cartão NFC funciona no iPhone e no Android?",
desc="Saiba quais iPhones e celulares Android leem cartão NFC sem aplicativo, onde fica a antena e o que fazer quando o celular não lê.",
resumo="Quais modelos leem o cartão sem app, onde encostar o cartão em cada celular e o que fazer quando não funciona.",
cat="Dúvidas", leitura=4,
corpo="""
<p>Sim: o cartão de visita NFC funciona no <strong>iPhone</strong> e no <strong>Android</strong>, sem instalar aplicativo. Só existem alguns detalhes de modelo e de posição que vale conhecer para a leitura ser sempre rápida.</p>

<h2>iPhone</h2>
<ul>
<li><strong>iPhone XS, XR e mais novos:</strong> leem o cartão automaticamente, com a tela desbloqueada. Aparece uma notificação no topo da tela; é só tocar nela para abrir a página.</li>
<li><strong>iPhone 7, 8 e X:</strong> também leem, mas é preciso abrir o leitor de NFC na Central de Controle antes de aproximar.</li>
<li><strong>Onde encostar:</strong> a antena do iPhone fica na <strong>parte de cima</strong>, perto da câmera. Encoste o cartão no topo do aparelho, não no meio.</li>
</ul>

<h2>Android</h2>
<ul>
<li><strong>NFC ligado:</strong> a maioria dos Android intermediários e topo de linha têm NFC. Ele precisa estar ativado nas configurações (normalmente em "Conexões" ou "Dispositivos conectados"). Veja o passo a passo em <a href="como-ativar-nfc-no-celular.html">como ativar o NFC no celular</a>.</li>
<li><strong>Tela desbloqueada:</strong> com a tela apagada o Android não lê.</li>
<li><strong>Onde encostar:</strong> a antena costuma ficar no <strong>meio da parte de trás</strong>, um pouco acima do centro.</li>
</ul>

<h2>E se o celular não tiver NFC?</h2>
<p>Alguns celulares de entrada não têm o chip NFC. Para esses casos o cartão pode vir com um <strong>QR Code</strong> impresso, que abre a mesma página pela câmera. Com NFC e QR Code juntos, o cartão funciona em praticamente qualquer celular.</p>

<h2>O celular não leu. O que fazer?</h2>
<ol>
<li>Desbloqueie a tela.</li>
<li>Confira se o NFC está ligado (Android).</li>
<li>Encoste o cartão no ponto certo: topo no iPhone, meio das costas no Android.</li>
<li>Tire capas muito grossas ou com metal e cartões com ímã da frente.</li>
<li>Segure por um ou dois segundos, sem afastar rápido.</li>
</ol>
<p>Na Saturno NFC todo cartão sai testado e configurado; ele chega pronto para usar.</p>
""",
faq=[
("Precisa baixar aplicativo para ler o cartão NFC?", "Não. iPhones a partir do XS e Android com NFC ligado leem o cartão direto e abrem a página no navegador."),
("O cartão NFC funciona com capinha?", "Funciona com a maioria das capas comuns. Capas muito grossas, com metal ou com ímã podem atrapalhar a leitura."),
("Quem não tem NFC consegue abrir a página?", "Sim, se o cartão tiver QR Code impresso: basta apontar a câmera."),
],
rel=["como-ativar-nfc-no-celular", "nfc-ou-qr-code-no-cartao-de-visita", "o-que-e-cartao-de-visita-digital-nfc"],
),

dict(
slug="quanto-custa-cartao-de-visita-nfc",
titulo="Quanto custa um cartão de visita NFC?",
desc="Veja quanto custa um cartão de visita NFC, o que entra no preço (cartão, página, domínio, manutenção) e os valores da Saturno NFC.",
resumo="O que entra no preço de um cartão NFC e quanto custa cada item na Saturno NFC.",
cat="Preços", leitura=4,
corpo=f"""
<p>O preço de um cartão de visita NFC depende menos do cartão e mais do que ele abre. Um chip com um link qualquer é barato; um cartão que abre um site profissional com a sua marca, domínio próprio e botões de ação é outro produto. Antes de comparar preços, compare o que está incluído.</p>

<h2>O que entra no preço</h2>
<ul>
<li><strong>O cartão:</strong> material, impressão da sua arte e gravação do chip.</li>
<li><strong>A página que ele abre:</strong> um perfil padrão de plataforma ou um site feito sob medida.</li>
<li><strong>Domínio:</strong> endereço próprio (suaempresa.com.br) ou um link da plataforma.</li>
<li><strong>Manutenção:</strong> quem atualiza a página depois e se existe mensalidade.</li>
<li><strong>Entrega:</strong> frete e se o cartão chega configurado.</li>
</ul>

<h2>Quanto custa na Saturno NFC {PRECOS}</h2>
<ul>
<li><strong>Site profissional sob medida: R$ 630</strong>, com domínio próprio (.com.br). Na promoção atual, acompanha 2 cartões NFC grátis.</li>
<li><strong>Cartão NFC adicional:</strong> R$ 35 cada.</li>
<li><strong>Chaveiro NFC para Instagram:</strong> R$ 30 cada.</li>
<li><strong>Tag de avaliação do Google:</strong> R$ 40 cada.</li>
<li><strong>Gestão Saturno + CRM (opcional):</strong> R$ 90/mês, com alterações, suporte e o painel de clientes, pedidos e WhatsApp.</li>
</ul>
<p>O pagamento pode ser em até <strong>4x sem juros</strong> no cartão ou no Pix. O <strong>frete é grátis</strong> para todo o Brasil e a entrega leva de 3 a 7 dias úteis, com tudo configurado. Os valores atualizados ficam sempre na <a href="../">página inicial</a>, onde você monta o pedido.</p>

<h2>Tem mensalidade?</h2>
<p>Não há mensalidade obrigatória. O site e os cartões são pagos uma vez. Depois da entrega, quem quiser alterações frequentes, relatórios e suporte prioritário pode assinar a Gestão Saturno, que inclui o CRM, por R$ 90/mês. É opcional.</p>

<h2>Cuidado com o barato que sai caro</h2>
<p>Cartões muito baratos costumam abrir um perfil genérico, com a marca da plataforma, sem domínio próprio, e às vezes deixam de funcionar se a plataforma encerrar. Ao comparar, pergunte: a página é minha? O endereço é meu? O que acontece se eu parar de pagar?</p>
""",
faq=[
("Quanto custa um cartão NFC na Saturno?", "Cada cartão NFC adicional custa R$ 35. O site profissional sob medida custa R$ 630 e, na promoção atual, vem com 2 cartões grátis (preços de dezembro de 2026)."),
("Posso parcelar?", "Sim, em até 4x sem juros no cartão de crédito, ou no Pix."),
("O frete é pago?", "Não. O frete é grátis para todo o Brasil e a entrega leva de 3 a 7 dias úteis."),
],
rel=["cartao-de-visita-nfc-vale-a-pena", "onde-comprar-cartao-nfc-personalizado", "linktree-ou-site-proprio"],
),

dict(
slug="cartao-de-visita-nfc-vale-a-pena",
titulo="Cartão de visita NFC vale a pena? Prós e contras",
desc="Cartão de visita NFC vale a pena? Veja as vantagens, as limitações e para quem o investimento compensa de verdade.",
resumo="Vantagens, limitações e para quem o cartão NFC compensa de verdade, sem exagero.",
cat="Guia", leitura=5,
corpo="""
<p>Para quem faz contato pessoal com clientes, o cartão de visita NFC costuma valer a pena: ele transforma um aperto de mão em um contato salvo, uma conversa no WhatsApp ou um novo seguidor na mesma hora. Mas ele não é mágico. Veja os dois lados.</p>

<h2>Vantagens</h2>
<ul>
<li><strong>Contato salvo na hora:</strong> o cliente salva seus dados com um toque, sem digitar.</li>
<li><strong>Mais conversas no WhatsApp:</strong> o botão já abre a conversa com você, enquanto o interesse está alto.</li>
<li><strong>Atualizável:</strong> mudou telefone, endereço ou promoção? Atualiza a página, o cartão continua o mesmo.</li>
<li><strong>Impressão de profissionalismo:</strong> a experiência de "encostar e abrir" chama atenção e gera conversa.</li>
<li><strong>Economia com reimpressão:</strong> um cartão substitui centenas de cartões de papel ao longo do tempo.</li>
<li><strong>Medição:</strong> com uma página própria, dá para acompanhar acessos e cliques.</li>
</ul>

<h2>Limitações</h2>
<ul>
<li><strong>Celulares sem NFC:</strong> alguns modelos de entrada não têm o chip. A solução é ter também um QR Code no cartão.</li>
<li><strong>Depende da página:</strong> um cartão bonito que abre uma página fraca não converte. O resultado vem do conteúdo e dos botões da página.</li>
<li><strong>Você não deixa o cartão com o cliente</strong> (na maioria dos casos): o contato acontece na hora, então é preciso apresentar o cartão no momento certo.</li>
</ul>

<h2>Para quem compensa mais</h2>
<p>Compensa mais para quem conhece muita gente e precisa ser lembrado: corretores, vendedores externos, consultores, profissionais de saúde, estética e direito, e equipes comerciais. Para negócios com ponto físico, as <a href="tags-nfc-para-restaurantes-e-lojas.html">tags NFC no balcão</a> costumam dar ainda mais retorno, principalmente para conseguir avaliações no Google.</p>

<h2>Como tirar o máximo do cartão</h2>
<ol>
<li>Coloque na página só o que leva a uma ação: WhatsApp, salvar contato, Instagram, rota.</li>
<li>Use uma mensagem pronta no botão do WhatsApp para facilitar a primeira conversa.</li>
<li>Apresente o cartão pedindo para o cliente aproximar na sua frente.</li>
<li>Mantenha a página atualizada com promoções e novidades.</li>
</ol>
""",
faq=[
("Cartão NFC substitui o cartão de papel?", "Para a maioria dos profissionais, sim: ele faz tudo que o cartão de papel faz e ainda salva o contato e abre o WhatsApp na hora."),
("O cartão NFC aumenta as vendas?", "Ele reduz o atrito entre conhecer você e falar com você. O resultado depende da página e de como você usa o cartão no atendimento."),
],
rel=["quanto-custa-cartao-de-visita-nfc", "cartao-nfc-por-profissao", "o-que-e-cartao-de-visita-digital-nfc"],
),

dict(
slug="nfc-ou-qr-code-no-cartao-de-visita",
titulo="NFC ou QR Code no cartão de visita: qual escolher?",
desc="Compare NFC e QR Code no cartão de visita: velocidade, compatibilidade e experiência do cliente. Veja por que usar os dois juntos.",
resumo="Velocidade, compatibilidade e experiência: a diferença entre NFC e QR Code, e por que usar os dois.",
cat="Comparativo", leitura=4,
corpo="""
<p>NFC e QR Code fazem a mesma coisa no fim: abrem a sua página no celular do cliente. A diferença está no caminho até lá.</p>

<h2>Como cada um funciona</h2>
<ul>
<li><strong>NFC:</strong> o cliente aproxima o celular do cartão e a página abre. Não precisa abrir câmera nem enquadrar nada.</li>
<li><strong>QR Code:</strong> o cliente abre a câmera, enquadra o código e toca no link que aparece.</li>
</ul>

<h2>Comparação rápida</h2>
<table>
<thead><tr><th></th><th>NFC</th><th>QR Code</th></tr></thead>
<tbody>
<tr><td>Velocidade</td><td>Mais rápido: encostou, abriu</td><td>Precisa abrir a câmera e enquadrar</td></tr>
<tr><td>Compatibilidade</td><td>Celulares com NFC (a grande maioria dos atuais)</td><td>Qualquer celular com câmera</td></tr>
<tr><td>Funciona à distância</td><td>Não, só de perto</td><td>Sim, inclusive em telas e cartazes</td></tr>
<tr><td>Impressão</td><td>Arte livre, o chip fica escondido</td><td>O código ocupa espaço na arte</td></tr>
<tr><td>Efeito "uau"</td><td>Alto</td><td>Comum</td></tr>
</tbody>
</table>

<h2>A melhor escolha: os dois juntos</h2>
<p>O NFC dá a experiência mais rápida e marcante. O QR Code garante que ninguém fique de fora, mesmo com celular sem NFC, e funciona em cartazes, vitrines e posts. Por isso, na Saturno NFC, o cartão pode vir com <strong>NFC e QR Code</strong> apontando para a mesma página.</p>
""",
faq=[
("Qual é mais rápido, NFC ou QR Code?", "O NFC: basta aproximar o celular. O QR Code exige abrir a câmera e enquadrar o código."),
("Posso ter NFC e QR Code no mesmo cartão?", "Sim. Os dois podem abrir a mesma página, e o cartão funciona em praticamente qualquer celular."),
],
rel=["cartao-nfc-funciona-no-iphone-e-android", "o-que-e-cartao-de-visita-digital-nfc", "cartao-de-visita-nfc-vale-a-pena"],
),

dict(
slug="como-conseguir-mais-avaliacoes-no-google",
titulo="Como conseguir mais avaliações no Google (sem quebrar as regras)",
desc="Estratégias práticas para conseguir mais avaliações 5 estrelas no Google para sua empresa, incluindo a tag NFC de avaliação, sem violar as políticas do Google.",
resumo="Táticas práticas para receber mais avaliações no Google, incluindo a tag NFC no balcão.",
cat="Google", leitura=6,
corpo="""
<p>Avaliações no Google influenciam se o cliente escolhe você ou o concorrente, e também a sua posição no Google Maps. O problema é que clientes satisfeitos raramente avaliam por conta própria: não por má vontade, mas porque dá trabalho procurar a empresa e achar o botão certo. A estratégia é tirar esse trabalho do caminho.</p>

<h2>1. Peça no momento certo</h2>
<p>O melhor momento é logo depois de uma boa experiência: o cliente acabou de elogiar, retirou o pedido, terminou o atendimento. Nessa hora, um pedido simples e direto funciona: "Se gostou, uma avaliação no Google ajuda muito a gente."</p>

<h2>2. Encurte o caminho até a avaliação</h2>
<p>Em vez de dizer "procura a gente no Google", entregue o caminho pronto. Existem três formas:</p>
<ul>
<li><strong>Link direto de avaliação:</strong> o Google gera um link que já abre a janela de avaliar. Veja <a href="como-gerar-link-de-avaliacao-do-google.html">como gerar o link de avaliação</a>.</li>
<li><strong>QR Code:</strong> o mesmo link em forma de QR Code, impresso no balcão ou na nota.</li>
<li><strong>Tag NFC de avaliação:</strong> uma placa ou adesivo no balcão. O cliente aproxima o celular e a janela de avaliação abre na hora, sem câmera e sem pesquisa.</li>
</ul>

<h2>3. Coloque a tag onde o cliente espera</h2>
<p>Balcão do caixa, mesa, recepção, área de retirada. Lugares onde o cliente fica parado alguns segundos são os melhores. Uma frase curta ao lado ajuda: "Aproxime o celular e avalie a gente".</p>

<h2>4. Responda todas as avaliações</h2>
<p>Agradeça as positivas e responda as negativas com calma e solução. Isso mostra cuidado para quem está lendo e incentiva novos clientes a avaliar também.</p>

<h2>O que não fazer</h2>
<p>As políticas do Google proíbem oferecer descontos, brindes ou qualquer vantagem em troca de avaliações, e também pedir avaliação só para quem você sabe que vai dar nota alta. Avaliações falsas ou compradas podem ser removidas e prejudicar o perfil. Peça para todos, de forma honesta, e deixe a experiência falar.</p>

<h2>A tag de avaliação da Saturno NFC</h2>
<p>A tag de avaliação do Google da Saturno NFC já vem configurada com o link da sua empresa: é só colocar no balcão. Veja como funciona na página <a href="../tapreview.html">Google Review por NFC</a>.</p>
""",
faq=[
("Posso dar desconto em troca de avaliação no Google?", "Não. As políticas do Google proíbem oferecer incentivos em troca de avaliações. Peça de forma honesta a todos os clientes."),
("Como o cliente avalia pela tag NFC?", "Ele aproxima o celular da tag e a janela de avaliação da sua empresa no Google abre direto, sem precisar pesquisar."),
("Quantas avaliações preciso ter?", "Não existe um número mágico. O que pesa é ter avaliações constantes, recentes e respondidas."),
],
rel=["como-gerar-link-de-avaliacao-do-google", "tags-nfc-para-restaurantes-e-lojas", "cartao-nfc-por-profissao"],
),

dict(
slug="como-gerar-link-de-avaliacao-do-google",
titulo="Como gerar o link de avaliação do Google da sua empresa",
desc="Passo a passo para gerar o link direto de avaliação do Google (Perfil da Empresa) e usar no WhatsApp, QR Code e tag NFC.",
resumo="Passo a passo para pegar o link direto de avaliação e usar no WhatsApp, QR Code ou tag NFC.",
cat="Google", leitura=3,
corpo="""
<p>O link de avaliação do Google leva o cliente direto para a janela de dar estrelas e escrever o comentário, sem precisar pesquisar sua empresa. É o atalho que mais aumenta o número de avaliações.</p>

<h2>Antes de começar</h2>
<p>Você precisa ter o <strong>Perfil da Empresa no Google</strong> (antigo Google Meu Negócio) criado e verificado, e estar logado na conta que administra o perfil.</p>

<h2>Passo a passo</h2>
<ol>
<li>Pesquise o nome da sua empresa no Google ou abra o app Google Maps, logado na conta que administra o perfil.</li>
<li>No painel do seu perfil, procure a opção <strong>"Pedir avaliações"</strong> (ou "Receber mais avaliações").</li>
<li>O Google mostra um link curto, no formato <code>g.page/r/...</code>. Copie esse link.</li>
<li>Abra o link num celular para conferir: ele deve abrir a janela de avaliação da sua empresa.</li>
</ol>
<p>Os nomes dos botões mudam de tempos em tempos no Google, mas a opção de pedir avaliações sempre fica no painel do Perfil da Empresa.</p>

<h2>Onde usar o link</h2>
<ul>
<li><strong>WhatsApp:</strong> envie depois do atendimento, com uma mensagem curta de agradecimento.</li>
<li><strong>QR Code:</strong> transforme o link em QR Code para cartazes, cardápios e notas.</li>
<li><strong>Tag NFC:</strong> grave o link numa tag no balcão. O cliente aproxima o celular e avalia na hora. A <a href="../tapreview.html">tag de avaliação da Saturno NFC</a> já chega com o seu link configurado.</li>
<li><strong>Site e cartão NFC:</strong> coloque um botão "Avaliar no Google" na sua página.</li>
</ul>
""",
faq=[
("O link de avaliação do Google muda?", "Normalmente não. O link do Perfil da Empresa continua o mesmo, então pode ser impresso ou gravado em tag NFC."),
("Preciso do Perfil da Empresa verificado?", "Sim. O link de avaliação fica disponível para o administrador do Perfil da Empresa no Google."),
],
rel=["como-conseguir-mais-avaliacoes-no-google", "tags-nfc-para-restaurantes-e-lojas", "nfc-ou-qr-code-no-cartao-de-visita"],
),

dict(
slug="o-que-colocar-no-cartao-de-visita-digital",
titulo="O que colocar no cartão de visita digital (checklist)",
desc="Checklist do que colocar no cartão de visita digital NFC para gerar contato e venda: botões, informações e erros comuns.",
resumo="Os botões e informações que fazem o cliente agir, e os erros que deixam a página fraca.",
cat="Guia", leitura=4,
corpo="""
<p>O cartão NFC abre uma página. É essa página que transforma a aproximação em contato, venda ou seguidor. Use este checklist para montar a sua.</p>

<h2>O essencial</h2>
<ul>
<li><strong>Nome e o que você faz</strong>, em uma linha clara. Ex.: "Ana Souza, corretora de imóveis em BH".</li>
<li><strong>Foto ou logo</strong> com boa qualidade.</li>
<li><strong>Botão do WhatsApp</strong> com mensagem pronta ("Oi, peguei seu cartão e quero saber mais").</li>
<li><strong>Botão salvar contato</strong>, que adiciona seus dados na agenda com um toque.</li>
<li><strong>Instagram e redes</strong> que você realmente usa.</li>
</ul>

<h2>Conforme o seu negócio</h2>
<ul>
<li>Localização com rota no mapa;</li>
<li>Agendamento online;</li>
<li>Catálogo, cardápio ou portfólio;</li>
<li>Avaliações no Google (botão para avaliar e para ver as avaliações);</li>
<li>Wi-Fi do estabelecimento;</li>
<li>Site, e-mail e horário de atendimento.</li>
</ul>

<h2>Erros comuns</h2>
<ul>
<li><strong>Botões demais:</strong> 15 links confundem. Destaque as 3 ações mais importantes.</li>
<li><strong>Página lenta ou pesada:</strong> o cliente desiste se demora a abrir.</li>
<li><strong>Informação desatualizada:</strong> telefone antigo ou promoção vencida passam descuido.</li>
<li><strong>Visual genérico:</strong> uma página com a cara da plataforma, e não da sua marca, perde força.</li>
</ul>
<p>Na Saturno NFC o site é feito sob medida, com a identidade da sua marca e os botões certos para o seu tipo de negócio.</p>
""",
faq=[
("Quantos botões devo colocar?", "Destaque de 3 a 5 ações principais, como WhatsApp, salvar contato e Instagram. O resto pode ficar abaixo."),
("Posso mudar o conteúdo depois?", "Sim. A página pode ser atualizada sem trocar o cartão."),
],
rel=["o-que-e-cartao-de-visita-digital-nfc", "linktree-ou-site-proprio", "cartao-nfc-por-profissao"],
),

dict(
slug="cartao-nfc-por-profissao",
titulo="Cartão NFC para corretores, vendedores, advogados, saúde e estética",
desc="Como usar o cartão de visita NFC em cada profissão: corretores de imóveis, vendedores, advogados, médicos, dentistas e estética.",
resumo="Ideias práticas de uso do cartão NFC para cada tipo de profissional.",
cat="Por profissão", leitura=5,
corpo="""
<p>O cartão de visita NFC funciona para qualquer pessoa que precise ser encontrada depois de um primeiro contato. Mas cada profissão tira proveito de um jeito. Veja ideias práticas.</p>

<h2>Corretores de imóveis</h2>
<ul>
<li>Botão para o WhatsApp com mensagem "Vi seu cartão, procuro imóvel".</li>
<li>Link para os imóveis em destaque ou o catálogo atualizado.</li>
<li>Salvar contato: o cliente visita vários imóveis com vários corretores; quem fica na agenda é lembrado.</li>
</ul>

<h2>Vendedores e equipes comerciais</h2>
<ul>
<li>Um cartão por vendedor, cada um com o próprio WhatsApp, e a mesma identidade da empresa.</li>
<li>Catálogo e tabela de produtos sempre atualizados, sem reimprimir material.</li>
<li>Uso em feiras e eventos: dezenas de contatos salvos sem trocar papel.</li>
</ul>

<h2>Advogados e consultores</h2>
<ul>
<li>Página sóbria com áreas de atuação, formação e contato.</li>
<li>Botão de agendamento de consulta.</li>
<li>Endereço do escritório com rota no mapa.</li>
</ul>

<h2>Médicos, dentistas e clínicas</h2>
<ul>
<li>Agendamento online e WhatsApp da recepção.</li>
<li>Tag de <a href="como-conseguir-mais-avaliacoes-no-google.html">avaliação do Google</a> na recepção.</li>
<li>Localização e informações de convênios.</li>
</ul>

<h2>Estética, beleza e bem-estar</h2>
<ul>
<li>Portfólio de antes e depois (respeitando as regras do seu conselho profissional).</li>
<li>Agenda, Instagram e WhatsApp em destaque.</li>
<li><a href="chaveiro-nfc-para-instagram.html">Chaveiro NFC do Instagram</a> no balcão para ganhar seguidores.</li>
</ul>
""",
faq=[
("Dá para fazer cartões para toda a equipe?", "Sim. Cada pessoa pode ter o próprio cartão, com o próprio WhatsApp, mantendo a identidade visual da empresa."),
("Qual profissão mais aproveita o cartão NFC?", "Quem faz muitos contatos presenciais e depende de ser lembrado: corretores, vendedores, consultores e profissionais de atendimento."),
],
rel=["o-que-colocar-no-cartao-de-visita-digital", "cartao-de-visita-nfc-vale-a-pena", "tags-nfc-para-restaurantes-e-lojas"],
),

dict(
slug="tags-nfc-para-restaurantes-e-lojas",
titulo="Tags NFC para restaurantes e lojas: cardápio, Wi-Fi e avaliações",
desc="Como usar tags NFC no balcão e nas mesas de restaurantes, cafés, lojas, clínicas e hotéis: cardápio digital, Wi-Fi, avaliações no Google e Instagram.",
resumo="Cardápio, Wi-Fi, avaliações e Instagram com um toque, direto no balcão ou na mesa.",
cat="Para empresas", leitura=4,
corpo="""
<p>Enquanto o cartão de visita NFC vai no bolso, as <strong>tags NFC</strong> ficam paradas no seu espaço: adesivos, placas ou totens no balcão, na mesa, no quarto ou na vitrine. O cliente aproxima o celular e faz uma ação sem precisar pedir nada a ninguém.</p>

<h2>O que uma tag NFC pode abrir</h2>
<ul>
<li><strong>Avaliação no Google:</strong> o uso que mais dá retorno. Veja <a href="como-conseguir-mais-avaliacoes-no-google.html">como conseguir mais avaliações</a>.</li>
<li><strong>Cardápio digital:</strong> sempre atualizado, sem reimprimir cardápio a cada mudança de preço.</li>
<li><strong>Wi-Fi:</strong> o cliente conecta sem pedir a senha ao garçom.</li>
<li><strong>Instagram:</strong> mais seguidores enquanto o cliente espera.</li>
<li><strong>WhatsApp e pedidos:</strong> pedido para viagem ou delivery direto na conversa.</li>
<li><strong>Agendamento:</strong> o cliente já marca o próximo horário antes de sair.</li>
</ul>

<h2>Onde colocar</h2>
<ul>
<li><strong>Restaurantes, bares e cafés:</strong> mesas (cardápio e Wi-Fi) e caixa (avaliação).</li>
<li><strong>Lojas:</strong> caixa e provador (Instagram e avaliação).</li>
<li><strong>Clínicas e salões:</strong> recepção (agendamento e avaliação).</li>
<li><strong>Hotéis e pousadas:</strong> quarto (Wi-Fi, informações, avaliação) e recepção.</li>
</ul>

<h2>Dicas para funcionar bem</h2>
<ol>
<li>Coloque um aviso visível: "Aproxime o celular aqui".</li>
<li>Uma tag, uma ação. Não misture cardápio e avaliação na mesma tag.</li>
<li>Prefira lugares onde o cliente fica parado alguns segundos.</li>
<li>Tenha também um QR Code para celulares sem NFC.</li>
</ol>
<p>Na Saturno NFC, a tag de avaliação do Google custa R$ 40 e chega configurada (preço de dezembro de 2026).</p>
""",
faq=[
("A tag NFC precisa de energia ou internet?", "A tag não. O celular do cliente alimenta a tag na leitura e usa a própria internet para abrir a página."),
("Posso mudar o que a tag abre?", "Se a tag apontar para uma página sua, basta atualizar a página. A tag continua a mesma."),
],
rel=["como-conseguir-mais-avaliacoes-no-google", "como-gerar-link-de-avaliacao-do-google", "chaveiro-nfc-para-instagram"],
),

dict(
slug="linktree-ou-site-proprio",
titulo="Linktree ou site próprio no cartão NFC: qual é melhor?",
desc="Compare Linktree e site próprio para usar no cartão de visita NFC: marca, domínio, controle, conversão e custo.",
resumo="Marca, domínio, controle e conversão: o que muda entre um agregador de links e um site seu.",
cat="Comparativo", leitura=4,
corpo="""
<p>Agregadores de links, como o Linktree, são práticos e gratuitos: uma lista de botões num endereço da plataforma. Um site próprio é uma página com a sua marca, no seu endereço. Os dois podem ser abertos por um cartão NFC. A pergunta é qual representa melhor o seu negócio.</p>

<h2>Comparação</h2>
<table>
<thead><tr><th></th><th>Agregador de links</th><th>Site próprio</th></tr></thead>
<tbody>
<tr><td>Endereço</td><td>Da plataforma (plataforma.com/seunome)</td><td>Seu (suaempresa.com.br)</td></tr>
<tr><td>Visual</td><td>Modelos padrão, parecido com todo mundo</td><td>Identidade da sua marca</td></tr>
<tr><td>Recursos</td><td>Lista de links</td><td>Salvar contato, rota, agenda, catálogo, avaliações</td></tr>
<tr><td>Aparecer no Google</td><td>Limitado</td><td>Pode ser otimizado para busca</td></tr>
<tr><td>Custo</td><td>Grátis ou assinatura</td><td>Investimento inicial</td></tr>
</tbody>
</table>

<h2>Quando o agregador basta</h2>
<p>Se você só precisa de uma lista rápida de links para a bio do Instagram e ainda está começando, um agregador resolve.</p>

<h2>Quando vale ter site próprio</h2>
<p>Quando a página é a primeira impressão do seu negócio: o cliente aproximou o cartão na sua frente e vai julgar você pelo que aparece. Um site com a sua marca, domínio próprio e botões de ação passa mais confiança e converte melhor. Ele também pode aparecer no Google e nas buscas por IA, o que um agregador raramente faz.</p>
<p>O site profissional da Saturno NFC é feito sob medida, com domínio próprio, e pode ser aberto pelo cartão NFC, pela bio do Instagram e por QR Code.</p>
""",
faq=[
("Posso usar o mesmo link na bio do Instagram e no cartão NFC?", "Sim. O ideal é que o cartão, o QR Code e a bio apontem para a mesma página."),
("Site próprio aparece no Google?", "Pode aparecer, principalmente se tiver domínio próprio, textos claros sobre o que você faz e for atualizado."),
],
rel=["o-que-colocar-no-cartao-de-visita-digital", "quanto-custa-cartao-de-visita-nfc", "o-que-e-cartao-de-visita-digital-nfc"],
),

dict(
slug="como-ativar-nfc-no-celular",
titulo="Como ativar o NFC no celular (Android e iPhone)",
desc="Passo a passo para ativar o NFC no Android (Samsung, Motorola, Xiaomi) e ler etiquetas NFC no iPhone, além de como saber se o celular tem NFC.",
resumo="Passo a passo para ligar o NFC no Android e ler cartões no iPhone.",
cat="Dúvidas", leitura=3,
corpo="""
<p>Para ler um cartão de visita NFC, o celular precisa ter NFC e, no Android, ele precisa estar ligado. Veja como conferir e ativar.</p>

<h2>Android</h2>
<p>O caminho muda um pouco de marca para marca, mas o jeito mais rápido é:</p>
<ol>
<li>Deslize o dedo do topo da tela para baixo para abrir o painel rápido.</li>
<li>Procure o ícone <strong>NFC</strong> e toque para ligar.</li>
</ol>
<p>Se não aparecer no painel, abra <strong>Configurações</strong> e pesquise por "NFC". Caminhos comuns:</p>
<ul>
<li><strong>Samsung:</strong> Configurações › Conexões › NFC e pagamentos sem contato.</li>
<li><strong>Motorola:</strong> Configurações › Dispositivos conectados › Preferências de conexão › NFC.</li>
<li><strong>Xiaomi:</strong> Configurações › Conexão e compartilhamento › NFC.</li>
</ul>
<p>Se a busca por "NFC" não encontrar nada, o seu modelo provavelmente não tem NFC. Nesse caso, use o QR Code do cartão.</p>

<h2>iPhone</h2>
<p>No iPhone não existe botão para ligar o NFC: a leitura de etiquetas já vem ativa.</p>
<ul>
<li><strong>iPhone XS, XR e mais novos:</strong> com a tela desbloqueada, aproxime o topo do iPhone do cartão e toque na notificação que aparece.</li>
<li><strong>iPhone 7, 8 e X:</strong> adicione o "Leitor de etiquetas NFC" na Central de Controle (Ajustes › Central de Controle), abra o leitor e aproxime o cartão.</li>
</ul>

<h2>Dica final</h2>
<p>A antena fica no topo do iPhone e no meio das costas do Android. Encostar no ponto certo resolve a maioria dos casos de "não leu". Veja mais em <a href="cartao-nfc-funciona-no-iphone-e-android.html">cartão NFC funciona no iPhone e no Android?</a></p>
""",
faq=[
("Como saber se meu celular tem NFC?", "No Android, pesquise \"NFC\" nas configurações; se aparecer, ele tem. iPhones a partir do 7 têm NFC."),
("Deixar o NFC ligado gasta bateria?", "O consumo é muito baixo. A maioria das pessoas deixa ligado o tempo todo, inclusive para pagar por aproximação."),
],
rel=["cartao-nfc-funciona-no-iphone-e-android", "nfc-ou-qr-code-no-cartao-de-visita", "o-que-e-cartao-de-visita-digital-nfc"],
),

dict(
slug="chaveiro-nfc-para-instagram",
titulo="Chaveiro NFC para Instagram: ganhe seguidores com uma aproximação",
desc="Como o chaveiro NFC do Instagram funciona, onde usar e por que ele ajuda a ganhar seguidores para a sua empresa ou perfil pessoal.",
resumo="Aproximou, abriu o perfil: como o chaveiro NFC ajuda a ganhar seguidores no balcão e em eventos.",
cat="Instagram", leitura=3,
corpo="""
<p>"Me segue lá" quase nunca vira um seguidor: a pessoa precisa abrir o Instagram, pesquisar o nome, achar o perfil certo entre vários parecidos. O <strong>chaveiro NFC do Instagram</strong> pula tudo isso. A pessoa aproxima o celular e o seu perfil abre na hora, pronto para tocar em "Seguir".</p>

<h2>Como funciona</h2>
<p>O chaveiro tem um chip NFC gravado com o link do seu perfil. Funciona como o cartão de visita NFC, sem bateria e sem aplicativo, em iPhone e Android com NFC.</p>

<h2>Onde usar</h2>
<ul>
<li><strong>No balcão ou no caixa:</strong> o cliente segue enquanto espera.</li>
<li><strong>Em eventos e feiras:</strong> mais rápido que soletrar o @.</li>
<li><strong>No dia a dia:</strong> preso na chave ou na bolsa, para quando alguém pergunta "qual é o seu Instagram?".</li>
<li><strong>Com a equipe:</strong> cada vendedor com o chaveiro da loja.</li>
</ul>

<h2>Perfil da empresa ou pessoal</h2>
<p>O chaveiro pode abrir o Instagram da sua empresa ou o seu perfil pessoal. Na Saturno NFC ele custa R$ 30 (preço de dezembro de 2026) e chega configurado.</p>
""",
faq=[
("O chaveiro NFC abre o aplicativo do Instagram?", "Ele abre o link do seu perfil. Se a pessoa tiver o app, o perfil costuma abrir direto no app; se não, abre no navegador."),
("Posso trocar o perfil do chaveiro?", "Fale com a equipe Saturno NFC para regravar ou ajustar o link quando precisar."),
],
rel=["tags-nfc-para-restaurantes-e-lojas", "cartao-nfc-por-profissao", "o-que-e-cartao-de-visita-digital-nfc"],
),

dict(
slug="onde-comprar-cartao-nfc-personalizado",
titulo="Onde comprar cartão NFC personalizado: 7 pontos para avaliar",
desc="Antes de comprar cartão de visita NFC personalizado, veja 7 pontos para comparar fornecedores: página, domínio, mensalidade, compatibilidade, entrega e suporte.",
resumo="Os 7 pontos que separam um bom fornecedor de cartão NFC de uma dor de cabeça.",
cat="Preços", leitura=5,
corpo="""
<p>Existem muitos lugares vendendo cartão NFC personalizado, com preços bem diferentes. Use estes 7 pontos para comparar e escolher com segurança.</p>

<h2>1. O que o cartão abre</h2>
<p>Um perfil genérico da plataforma ou um site com a sua marca? A página é o que o cliente vê, então ela pesa mais que o cartão.</p>

<h2>2. Domínio próprio</h2>
<p>Seu endereço (suaempresa.com.br) passa mais confiança e é seu para sempre. Um link da plataforma depende dela.</p>

<h2>3. Mensalidade e o que acontece se parar de pagar</h2>
<p>Pergunte se existe mensalidade obrigatória e se o cartão para de funcionar quando a assinatura acaba.</p>

<h2>4. Quem atualiza a página</h2>
<p>Você mesmo, por um painel, ou a equipe do fornecedor? Os dois modelos funcionam; o importante é saber antes.</p>

<h2>5. Compatibilidade</h2>
<p>Funciona em iPhone e Android sem app? Tem opção de QR Code para quem não tem NFC?</p>

<h2>6. Personalização da arte</h2>
<p>O cartão leva a sua identidade visual ou é um modelo padrão com o seu nome?</p>

<h2>7. Entrega e suporte</h2>
<p>Prazo, frete, se chega configurado e testado, e como falar com alguém se precisar.</p>

<h2>Como a Saturno NFC responde a essa lista</h2>
<ul>
<li>Site sob medida com a identidade da sua marca e <strong>domínio próprio</strong>.</li>
<li><strong>Sem mensalidade obrigatória</strong>; a gestão mensal e o CRM são opcionais.</li>
<li>Alterações feitas pela equipe Saturno; o cartão nunca precisa ser trocado.</li>
<li>Funciona em <strong>iPhone e Android</strong> sem app, com QR Code se você quiser.</li>
<li><strong>Frete grátis</strong> para todo o Brasil, entrega em 3 a 7 dias úteis, tudo configurado.</li>
<li>Atendimento pelo <a href="https://wa.me/5531920067518">WhatsApp</a>.</li>
</ul>
""",
faq=[
("A Saturno NFC entrega para todo o Brasil?", "Sim, com frete grátis e entrega em 3 a 7 dias úteis, a depender do projeto."),
("Os cartões chegam prontos para usar?", "Sim. Tudo chega configurado e testado."),
],
rel=["quanto-custa-cartao-de-visita-nfc", "cartao-de-visita-nfc-vale-a-pena", "linktree-ou-site-proprio"],
),
]

# ---------------------------------------------------------------------------
# Tema de cada artigo = aba do blog (cartao, site, instagram, google, crm).
# ---------------------------------------------------------------------------
TEMA_ANTIGOS = {
    "o-que-e-cartao-de-visita-digital-nfc": "cartao", "cartao-nfc-funciona-no-iphone-e-android": "cartao",
    "quanto-custa-cartao-de-visita-nfc": "cartao", "cartao-de-visita-nfc-vale-a-pena": "cartao",
    "nfc-ou-qr-code-no-cartao-de-visita": "cartao", "como-conseguir-mais-avaliacoes-no-google": "google",
    "como-gerar-link-de-avaliacao-do-google": "google", "o-que-colocar-no-cartao-de-visita-digital": "site",
    "cartao-nfc-por-profissao": "cartao", "tags-nfc-para-restaurantes-e-lojas": "google",
    "linktree-ou-site-proprio": "site", "como-ativar-nfc-no-celular": "cartao",
    "chaveiro-nfc-para-instagram": "instagram", "onde-comprar-cartao-nfc-personalizado": "cartao",
}
for _a in ARTIGOS:
    _a.setdefault("tema", TEMA_ANTIGOS[_a["slug"]])

from artigos_novos import ARTIGOS_NOVOS
ARTIGOS += ARTIGOS_NOVOS
