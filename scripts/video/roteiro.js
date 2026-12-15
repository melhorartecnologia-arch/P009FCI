'use strict';
/**
 * Roteiro do vídeo de instrução do Simulador FCI (cerca de 30 minutos).
 *
 * Cada frase é narrada pela síntese de voz; as ações da frase começam no
 * instante em que ela começa a ser falada (ou numa fração dela, com em()).
 * A história é a mesma do manual e do áudio: a Água Mineral de 1,5 L está em
 * 58% de conteúdo importado e o rótulo nacional a leva para 39,5%.
 *
 * Os números ficam por extenso no texto falado: a síntese lê «CI» como
 * algarismo romano e oscila em decimais.
 */
const F = (texto, ...acoes) => {
  const fr = { texto, acoes: [] };
  for (const a of acoes) {
    if (typeof a === 'function') fr.acoes.push({ em: 0, f: a });
    else if (a && a.pausa) fr.pausa = a.pausa;
    else fr.acoes.push(a);
  }
  return fr;
};
const em = (fracao, f) => ({ em: fracao, f });
const pausa = (s) => ({ pausa: s });

// atalhos de tela
const aba = (chave) => async (d) => { await d.clicar(`[data-subaba="${chave}"]`); await d.esperar(0.9); };
const produto = (id) => async (d) => { await d.selecionar('#fci-produto', id); await d.esperar(0.8); };
const linha = (prod, idx) => `.bom-grid:has([data-subst="${prod}|${idx}"])`;
const cartao = (chave) => (d) => `.cenario-card[data-id="${d.ids[chave]}"]`;
const nav = (hash, aguardar) => async (d) => { await d.clicar(`.nav-item[data-hash="${hash}"]`); if (aguardar) await d.p.waitForSelector(aguardar, { timeout: 15000 }); await d.esperar(0.8); };

const capitulos = [
  /* ------------------------------------------------------------------ 1 */
  {
    titulo: 'Abertura', selo: 'CAPÍTULO 1', sub: 'O que é o simulador e como este vídeo está organizado',
    anuncio: 'Capítulo um. Abertura.',
    perfis: { custos: ['custos@cci.local', '#/cenarios'] }, inicio: 'custos',
    paragrafos: [[
      F('Olá, e bem-vindo ao vídeo de instrução do Simulador FCI da Cervejaria Cidade Imperial.'),
      F('Nos próximos cerca de trinta minutos, vamos usar o sistema de verdade, na tela, do primeiro acesso até o relatório que vai para a decisão executiva.'),
      F('Tudo o que você vai ver é a aplicação funcionando, com dados de demonstração.', (d) => d.destacar('.grid-kpi', 'Painel de cenários', 5)),
    ], [
      F('Antes de começar, um aviso que vale para todo o vídeo.'),
      F('O simulador é um ambiente de apoio à decisão, sem validade fiscal.'),
      F('Ele não gera, não assina e não transmite a Ficha de Conteúdo de Importação oficial, e não altera nenhum cadastro do Protheus.'),
      F('Os números que ele produz orientam compras, preço e planejamento, e passam pela validação do time tributário antes de virarem obrigação.'),
    ], [
      F('À esquerda fica o menu, que acompanha você em todas as telas.', (d) => d.destacar('.sidebar nav', 'Menu', 4.5)),
      F('Cenários, Simulação, Comparação, Alertas e Relatório são as telas do trabalho do dia a dia.',
        (d) => d.apontar('.nav-item[data-hash="#/cenarios"]'),
        em(0.3, (d) => d.apontar('.nav-item[data-hash="#/comparar"]')),
        em(0.55, (d) => d.apontar('.nav-item[data-hash="#/alertas"]'))),
      F('Logo abaixo ficam os dados mestres: Integrações, Parâmetros e Permissões.',
        (d) => d.apontar('.nav-item[data-hash="#/integracoes"]'),
        em(0.45, (d) => d.apontar('.nav-item[data-hash="#/permissoes"]'))),
      F('E no rodapé do menu aparece quem está conectado, com a sua área e o seu perfil.', (d) => d.destacar('.perfil-card', 'Perfil ativo', 4.5)),
    ], [
      F('Ao longo do vídeo, uma mesma história vai se repetir: a Água Mineral de um litro e meio, que hoje está acima da fronteira de quarenta por cento, e as hipóteses para trazê-la de volta.',
        em(0.3, (d) => d.destacar(cartao('c')(d), 'Hipótese: rótulo nacional', 6))),
      F('E o Manual de Funcionalidades acompanha este vídeo, com uma ficha para cada botão, para quando você quiser se aprofundar.'),
    ]],
  },

  /* ------------------------------------------------------------------ 2 */
  {
    titulo: 'Os conceitos que movem o sistema', selo: 'CAPÍTULO 2', sub: 'Conteúdo de importação, a fronteira de 40% e a cascata',
    anuncio: 'Capítulo dois. Os conceitos que movem o sistema.',
    perfis: { custos: ['custos@cci.local', (ids) => `#/sim/${ids.a}/estrutura`] }, inicio: 'custos',
    preparar: produto('PA-9003'),
    paragrafos: [[
      F('Antes de clicar em qualquer coisa, vale entender o que o simulador calcula. São poucos conceitos, e todo o resto deriva deles.'),
      F('O número central do sistema é o percentual de conteúdo de importação: de tudo o que compõe um produto, quanto veio de fora do país.',
        em(0.2, (d) => d.destacar('.sim-ci-box', 'Conteúdo de importação do produto', 7))),
      F('Esse percentual é uma divisão.', aba('calculo')),
      F('Em cima fica a parcela importada, que é a soma do custo dos componentes de origem estrangeira.', (d) => d.destacar('#calc-memoria', 'Memória de cálculo', 12)),
      F('Embaixo fica o denominador, que por padrão é o preço médio de venda nas saídas para outros estados, ponderado pelo volume de cada estado.'),
      F('Parcela importada dividida pelo denominador, vezes cem.'),
    ], [
      F('Por que ele importa tanto? Porque define a alíquota do ICMS nas vendas interestaduais.', (d) => d.destacar('.sim-ci-box .chip:last-child', 'Alíquota interestadual', 6)),
      F('Até quarenta por cento de conteúdo importado, o produto é tratado como nacional, e a alíquota segue a regra normal do destino, de sete ou doze por cento.'),
      F('Acima de quarenta por cento, a alíquota interestadual cai para quatro por cento.'),
      F('E acima de setenta por cento, o produto passa a ser equiparado a importado.'),
      F('Essa fronteira de quarenta por cento é a que o sistema destaca o tempo todo, porque mudar de lado dela muda o crédito de ICMS do cliente e, com isso, a competitividade do preço.'),
    ], [
      F('O último conceito é a cascata.', aba('estrutura'), em(0.5, produto('PA-9002'))),
      F('Uma cerveja em lata, como esta IPA, é feita de um produto intermediário, o mosto, e de matérias-primas, como a lata, a tampa e o rótulo.',
        em(0.25, (d) => d.destacar(linha('PA-9002', 0), 'Intermediário', 5))),
      F('O cálculo sobe de baixo para cima.'),
      F('Primeiro, o sistema apura o conteúdo importado do mosto, a partir dos insumos dele, que aparecem logo abaixo, recuados.',
        em(0.4, (d) => d.destacar(linha('PI-7001', 0), 'Insumos do mosto', 5))),
      F('Depois, o mosto entra no produto acabado com um peso que depende da sua faixa: até quarenta por cento, peso zero; entre quarenta e setenta, metade do custo; acima de setenta, o custo inteiro.'),
      F('Esse peso é o fator da cascata, e aparece aqui, embaixo do percentual de cada linha.',
        em(0.3, (d) => d.destacar(`${linha('PA-9002', 0)} [title^="Fator"]`, 'Fator da cascata', 5, 8))),
      F('Com esses três conceitos, o percentual, a fronteira de quarenta por cento e a cascata, você já entende tudo o que o simulador mostra.'),
    ]],
  },

  /* ------------------------------------------------------------------ 3 */
  {
    titulo: 'Primeiro acesso e perfis', selo: 'CAPÍTULO 3', sub: 'Login, perfis por área e a regra da consulta livre',
    anuncio: 'Capítulo três. Primeiro acesso e perfis.',
    perfis: { pricing: ['pricing@cci.local', '#/login', { semLogin: true }] }, inicio: 'pricing',
    paragrafos: [[
      F('Para entrar, abra o endereço do sistema no navegador.', (d) => d.destacar('#form-login', null, 4)),
      F('Informe o seu e-mail corporativo e a senha que a TI enviou.',
        (d) => d.digitar('#login-email', 'pricing@cci.local', { atraso: 45 }),
        em(0.7, (d) => d.digitar('#login-senha', d.senha, { atraso: 60 }))),
      F('Clique em Entrar.', em(0.2, async (d) => { await d.clicar('#form-login button[type=submit]'); await d.p.waitForSelector('.sidebar', { timeout: 15000 }); })),
      F('No primeiro acesso, peça à TI a troca da senha inicial.'),
    ], [
      F('Entramos com o perfil de Pricing.', (d) => d.destacar('.perfil-card', 'Pricing · Simulador', 4)),
      F('O que você pode fazer dentro do sistema depende da sua área, e cada área tem um perfil.'),
      F('Custos, Pricing, Compras e Fiscal são simuladores: montam e ajustam hipóteses, cada um na sua especialidade.',
        nav('#/permissoes', '.perm-tabela'), em(0.6, (d) => d.destacar('.perm-tabela', 'Matriz de permissões', 14))),
      F('Controladoria e a equipe de qualidade, o SGI, são validadores. Industrial e PCP são especialistas, que cuidam da receita do produto.'),
      F('Negócio aprova, e a TI administra as integrações e os parâmetros.'),
      F('Essa matriz completa, de quem pode o quê, fica na tela Permissões, aberta a todos.', em(0.5, (d) => d.rolar(320))),
    ], [
      F('Agora, o princípio mais importante do sistema inteiro: a consulta é sempre liberada.', nav('#/cenarios', '.cenario-card')),
      F('Qualquer pessoa vê todos os cenários, cálculos, comparações e relatórios. O perfil restringe apenas alterar e decidir, nunca ver.'),
      F('E quando uma ação não cabe ao seu perfil, o sistema não esconde o botão.', em(0.4, (d) => d.apontar('#btn-novo'))),
      F('Ele mostra o botão desabilitado e, ao passar o mouse, explica qual permissão falta, lembrando que a consulta continua liberada.', em(0.35, (d) => d.dica('#btn-novo', null, 9))),
      F('Aqui, o Pricing não cria cenários: essa ação é de áreas como Custos e Controladoria, e a tela Permissões mostra todas.'),
      F('Assim, você nunca descobre uma restrição depois de tentar salvar.'),
    ]],
  },

  /* ------------------------------------------------------------------ 4 */
  {
    titulo: 'Cenários', selo: 'CAPÍTULO 4', sub: 'Criar, duplicar e acompanhar o histórico',
    anuncio: 'Capítulo quatro. Cenários.',
    perfis: { custos: ['custos@cci.local', '#/cenarios'] }, inicio: 'custos',
    paragrafos: [[
      F('Esta é a tela inicial, o painel de cenários.', (d) => d.destacar('.grid-kpi', 'Indicadores do conjunto', 5)),
      F('O cenário é a unidade de trabalho do simulador: uma cópia isolada de toda a estrutura de produtos e premissas, sobre a qual você experimenta à vontade.'),
      F('Nada do que você muda num cenário afeta outro cenário, nem o cadastro oficial.'),
    ], [
      F('Cada cenário aparece como um cartão.', (d) => d.destacar(cartao('a')(d), 'Cartão do cenário', 12)),
      F('Repare nos números de cada cartão: o percentual médio de conteúdo importado, quantos produtos estão acima de quarenta por cento e uma barra colorida com a distribuição por faixa.'),
      F('Verde para até quarenta, dourado entre quarenta e setenta, vermelho acima de setenta.'),
      F('Esses números são recalculados toda vez que a tela abre. Nunca são um valor guardado que possa estar velho.'),
    ], [
      F('Para achar um cenário, use a busca: digite parte do nome ou o código.', em(0.3, (d) => d.digitar('#f-texto', 'Água', { atraso: 90 }))),
      F('A lista filtra enquanto você digita. Para ver todos de novo, basta apagar a busca.', em(0.7, (d) => d.digitar('#f-texto', ''))),
    ], [
      F('Vamos criar um cenário. Clique no botão dourado, Novo cenário, no alto da tela.', em(0.5, (d) => d.clicar('#btn-novo'))),
      F('Informe um nome. Aqui, Revisão mensal de janeiro.', em(0.2, (d) => d.digitar('#m-nome', 'Revisão mensal — Janeiro', { atraso: 45 }))),
      F('Escolha o tipo, que pode ser orçamento anual ou revisão mensal, e informe o ciclo.',
        em(0.3, (d) => d.selecionar('#m-tipo', 'revisao')), em(0.65, (d) => d.digitar('#m-ciclo', 'Jan/2027', { atraso: 50 }))),
      F('Clique em Criar cenário.', em(0.3, (d) => d.clicar('#m-criar'))),
      F('O sistema dá um código único ao cenário, coloca na versão um, registra você como autor e, na mesma operação, carrega toda a estrutura das fontes integradas: produtos, insumos, custos, câmbio e vendas por estado.',
        em(0.35, (d) => d.destacar('.sim-topo', 'Cenário criado e carregado', 6))),
      F('Você não digita nada: a estrutura chega pronta.'),
    ], [
      F('De volta ao painel, cada cartão tem mais dois botões úteis.', nav('#/cenarios', '.cenario-card')),
      F('O primeiro duplica o cenário como nova versão, mantendo o original intacto. É o caminho natural para testar uma variação sem perder a hipótese anterior.',
        em(0.1, (d) => d.dica(`${cartao('a')(d)} [data-acao="duplicar"]`, 'Duplicar: cria uma nova versão do cenário', 7))),
      F('O segundo abre o histórico.', em(0.3, (d) => d.clicar(`${cartao('b')(d)} [data-acao="historico"]`))),
      F('O painel mostra a situação atual do cenário, as versões derivadas dele e tudo o que aconteceu, com quem fez, quando e o que mudou.',
        em(0.15, (d) => d.destacar('.painel-lateral', null, 10, 0))),
      F('É a trilha de auditoria: se alguém perguntar por que um número mudou, a resposta está aqui.', em(0.95, (d) => d.clicar('#h-fechar'))),
    ]],
  },

  /* ------------------------------------------------------------------ 5 */
  {
    titulo: 'Estrutura do produto', selo: 'CAPÍTULO 5', sub: 'A receita desdobrada, componente por componente',
    anuncio: 'Capítulo cinco. Estrutura do produto.',
    perfis: { custos: ['custos@cci.local', '#/cenarios'] }, inicio: 'custos',
    paragrafos: [[
      F('Para trabalhar num cenário, clique em Abrir simulação, no cartão. Vamos abrir a revisão de janeiro que acabamos de criar.',
        em(0.55, async (d) => { await d.clicar(`${cartao('x')(d)} [data-acao="abrir"]`); await d.p.waitForSelector('[data-subst]', { timeout: 15000 }); })),
      F('A tela de simulação tem oito abas, e a primeira é a Estrutura.', (d) => d.destacar('.subabas', 'Oito abas', 5)),
      F('Repare em duas coisas no topo, porque elas acompanham você em todas as abas.'),
      F('À esquerda, a lista para escolher o produto acabado em análise. Escolha a Água Mineral.', em(0.15, (d) => d.apontar('#fci-produto')), em(0.75, produto('PA-9003'))),
      F('À direita, em destaque, o percentual de conteúdo importado do produto, com o enquadramento e a alíquota ao lado.', (d) => d.destacar('.sim-ci-box', null, 9)),
      F('Este quadro fica fixo, e qualquer mudança, em qualquer aba, atualiza o número na hora.'),
      F('A Água Mineral está em cinquenta e oito por cento: acima da fronteira, na alíquota de quatro por cento.'),
    ], [
      F('A estrutura em si é a receita do produto desdobrada.', (d) => d.destacar('.card:has(.bom-grid)', null, 5)),
      F('Cada linha é um componente, com a quantidade, a origem, o fornecedor, o custo, o conteúdo importado do componente e o fator da cascata.'),
      F('A última coluna é a parcela importada que cada componente leva para o produto.', em(0.3, (d) => d.destacar(`${linha('PA-9003', 1)} > div:nth-child(7)`, 'Parcela importada', 6))),
      F('A garrafa PET e o rótulo metalizado são importados, e carregam quase toda a parcela.',
        em(0.1, (d) => d.destacar(linha('PA-9003', 1), null, 5)), em(0.5, (d) => d.destacar(linha('PA-9003', 2), null, 5))),
      F('Somando essa coluna, você chega exatamente à parcela importada do produto. O número fecha, e você vê de onde veio cada real.'),
    ], [
      F('Repare que as quantidades aparecem com um cadeado.', em(0.3, (d) => d.dica(`${linha('PA-9003', 0)} input[data-qtd]`, null, 7))),
      F('No uso normal, a receita é protegida: ela veio do Protheus e não se altera por acidente.'),
      F('Alterar a receita é possível, mas exige o modo avançado, que vamos ver daqui a pouco.'),
    ]],
  },

  /* ------------------------------------------------------------------ 6 */
  {
    titulo: 'Substituição de componentes', selo: 'CAPÍTULO 6', sub: 'E se a gente trocasse esse insumo?',
    anuncio: 'Capítulo seis. Substituição de componentes.',
    perfis: { custos: ['custos@cci.local', (ids) => `#/sim/${ids.x}/estrutura`] }, inicio: 'custos',
    preparar: produto('PA-9003'),
    paragrafos: [[
      F('Agora, a funcionalidade que responde à pergunta mais comum do simulador: e se a gente trocasse esse insumo?'),
      F('Em cada linha da estrutura há um botão com duas setas.', em(0.3, (d) => d.dica('[data-subst="PA-9003|2"]', 'Assistente de substituição', 4))),
      F('Ele abre o assistente de substituição. Vamos usá-lo no rótulo metalizado da Água Mineral.', em(0.75, (d) => d.clicar('[data-subst="PA-9003|2"]'))),
      F('O assistente tem quatro etapas, todas na mesma janela.'),
      F('Na primeira, você escolhe o tipo: integral, quando o substituto assume a posição inteira, ou parcial, quando você divide a posição entre o original e o novo.',
        em(0.15, (d) => d.destacar('.modal [data-modo="integral"]', 'Integral', 4)), em(0.6, (d) => d.destacar('.modal [data-modo="parcial"]', 'Parcial', 4))),
      F('Aqui, vamos de integral.', em(0.2, (d) => d.clicar('.modal [data-modo="integral"]'))),
      F('Na segunda etapa, você escolhe o item substituto, numa lista que indica a natureza de cada troca: mesmo grupo, importado por nacional, troca de fornecedor.',
        em(0.2, (d) => d.destacar('.modal [data-escolher] >> xpath=..', 'Item substituto', 7))),
      F('Escolha o Rótulo BOPP nacional.', em(0.3, (d) => d.clicar('.modal [data-escolher="MP-4001"]'))),
      F('Na terceira etapa, confira a proporção e as quantidades que cada item passa a consumir, em unidades reais.', (d) => d.destacar('#as-tabela', 'Proporção e quantidades', 5)),
      F('E, na quarta, a prévia do efeito.', (d) => d.destacar('#as-previa', 'Prévia do efeito', 16)),
    ], [
      F('A prévia é a parte mais valiosa.'),
      F('Ela mostra o percentual atual, o simulado, a variação em pontos percentuais, a alíquota resultante e, em destaque, se o produto muda de faixa.'),
      F('A Água Mineral cai de cinquenta e oito para trinta e nove e meio por cento: fica abaixo da fronteira, e a alíquota volta para doze por cento.'),
      F('Nada foi gravado ainda. Você pode testar quantas opções quiser, e só aplica quando estiver satisfeito.'),
      F('Clique em Aplicar substituição.', em(0.3, (d) => d.clicar('#as-aplicar')), pausa(1.2)),
    ], [
      F('O quadro do topo já mostra o novo percentual, e a alíquota de doze por cento.', (d) => d.destacar('.sim-ci-box', null, 5)),
      F('E o rótulo original não desaparece: continua listado, com zero por cento, e o substituto aparece logo abaixo, com a sua proporção.',
        em(0.1, (d) => d.destacar('.bloco-alternativas, .alternativas, .card:has(> * [data-reverter])', null, 9).catch(() => d.destacar(linha('PA-9003', 2), null, 9)))),
      F('O sistema nunca esconde o que foi trocado. Quem abrir este cenário daqui a seis meses enxerga a decisão inteira.'),
      F('E se você se arrepender, o botão Reverter ao original desfaz a troca, e o percentual volta ao valor anterior.',
        em(0.3, (d) => d.dica('button.btn[data-reverter="PA-9003|2"]', 'Desfaz a troca: o original volta a cem por cento', 6))),
    ]],
  },

  /* ------------------------------------------------------------------ 7 */
  {
    titulo: 'Validação e modo avançado', selo: 'CAPÍTULO 7', sub: 'Erros que bloqueiam, avisos que sinalizam e a validação técnica',
    anuncio: 'Capítulo sete. Validação e modo avançado.',
    perfis: {
      industrial: ['industrial@cci.local', (ids) => `#/sim/${ids.x}/validacao`],
      sgi: ['sgi@cci.local', (ids) => `#/sim/${ids.x}/governanca`],
    },
    inicio: 'industrial',
    paragrafos: [[
      F('O simulador não deixa você levar para a decisão um número apoiado numa estrutura inconsistente.'),
      F('Os validadores rodam o tempo todo e separam o que é erro, que bloqueia, do que é aviso, que só sinaliza.', em(0.3, (d) => d.destacar('.grid-kpi', 'Erros e avisos', 6))),
      F('A aba Validação reúne tudo: no alto, a contagem de erros e de avisos; abaixo, cada achado, com o produto e o item afetado.', em(0.55, (d) => d.rolar(300))),
      F('Alguns exemplos. Se um grupo obrigatório da receita, como o rótulo ou a tampa, ficar ausente, é erro. Se as proporções de uma posição substituída não somarem cem por cento, também.'),
      F('E se o código fiscal de origem de um item não combinar com a sua classificação, aparece um aviso.', em(0.9, (d) => d.topo())),
    ], [
      F('Agora, o modo avançado. Ele fica na aba Governança.', em(0.5, aba('governanca'))),
      F('No modo padrão, a receita é protegida. No modo avançado, a quantidade dos componentes e o custo industrial ficam editáveis.',
        (d) => d.destacar('.card:has([data-modo="avancado"])', 'Modo de edição', 8)),
      F('Só Controladoria, Industrial e PCP ligam o modo avançado. Estamos com o perfil Industrial.', em(0.6, (d) => d.clicar('[data-modo="avancado"]'))),
      F('Na estrutura, as quantidades agora estão liberadas.', aba('estrutura'), em(0.6, produto('PA-9003'))),
      F('Vamos ajustar a água da Água Mineral, de um litro e meio para um litro e cinquenta e cinco.',
        em(0.55, (d) => d.valor(`${linha('PA-9003', 0)} input[data-qtd]`, '1.55'))),
      F('A alteração gera um aviso novo, logo abaixo da linha. É o confronto imediato: o sistema aponta apenas as inconsistências que aquela alteração criou.',
        em(0.2, async (d) => { if (!(await d.seExistir('.modal', () => d.destacar('.modal', 'Confronto imediato', 9, 0)))) await d.destacar('.linha-aviso', 'Aviso novo desta alteração', 9); })),
      F('Em vez de ler que há vários avisos no cenário, você vê qual deles a sua alteração acabou de criar. Fica óbvio o que desfazer.'),
      F('Quando a alteração cria um erro, uma janela pergunta se você quer manter ou desfazer. Aqui é só um aviso, e a alteração é intencional.',
        em(0.5, (d) => d.seExistir('#cf-manter', () => d.clicar('#cf-manter')))),
    ], [
      F('Mas atenção: no modo avançado, toda alteração de receita depende de validação técnica antes de o cenário ir para a decisão.', em(0.6, aba('governanca'))),
      F('Na Governança, o sistema lista cada ponto alterado, com o valor que veio do Protheus e o valor no cenário.',
        (d) => d.destacar('.card:has(#gov-submeter)', 'Pontos alterados', 7)),
      F('Clique em Submeter à validação técnica.', em(0.4, (d) => d.clicar('#gov-submeter'))),
      F('Agora, um validador de Industrial, PCP, Controladoria ou SGI aprova ou reprova. Vamos ver pela tela do SGI.',
        em(0.75, async (d) => { await d.usar('sgi'); await d.recarregar('#gov-consolidar'); })),
      F('A submissão aparece pendente, com os pontos alterados.', async (d) => { await d.rolarAte('[data-decidir]', 0.45); await d.destacar('[data-decidir] >> xpath=ancestor::div[contains(@class,"card")][1]', null, 6); }),
      F('Clique em Aprovar. O sistema pede uma justificativa, que fica registrada no histórico.', (d) => { d.respostaPrompt = 'Quantidade de água conferida com o Industrial.'; return d.clicar('[data-decidir$="|aprovada"]'); }),
      F('Pronto: o histórico mostra quem submeteu, quem decidiu, quando e com qual justificativa.', em(0.1, (d) => d.destacar('#gov-historico', 'Histórico de validações', 6))),
    ], [
      F('Um detalhe que costuma surpreender: a aprovação vale para aquilo que foi aprovado, e não para o cenário em geral.'),
      F('Se a receita mudar de novo, a nova alteração precisa ser submetida outra vez.'),
      F('Já mudanças que não são de receita, como câmbio ou preço, não invalidam a aprovação.'),
    ]],
  },

  /* ------------------------------------------------------------------ 8 */
  {
    titulo: 'Alterações em massa', selo: 'CAPÍTULO 8', sub: 'Uma troca aplicada a vários produtos de uma vez',
    anuncio: 'Capítulo oito. Alterações em massa.',
    perfis: { custos: ['custos@cci.local', (ids) => `#/sim/${ids.x}/massa`] }, inicio: 'custos',
    paragrafos: [[
      F('Quando uma decisão vale para vários produtos ao mesmo tempo, fazer a mesma troca produto por produto seria lento e sujeito a erro.'),
      F('A aba Alterações em massa resolve isso.', (d) => d.destacar('.massa-passos', 'Três passos', 5)),
      F('Em vez de partir de um item, você parte de um grupo de insumo. Escolha o grupo Rótulo.', em(0.65, (d) => d.clicar('[data-grupo="Rótulo"]'))),
      F('Depois, o substituto: o Rótulo BOPP nacional.', em(0.4, (d) => d.clicar('[data-item="MP-4001"]'))),
      F('Defina a proporção. Cem por cento, troca integral.', em(0.4, (d) => d.clicar('[data-preset="100"]'))),
      F('E marque em quais produtos a troca deve valer. Pode ser em todos, ou só numa família.',
        em(0.3, (d) => d.clicar('#massa-todas')), em(0.6, (d) => d.destacar('.massa-lista', 'Estruturas afetadas', 4))),
    ], [
      F('Antes de aplicar, clique em Ver prévia.', em(0.4, async (d) => { await d.clicar('#massa-previa'); await d.esperar(1); await d.rolarAte('#massa-previa-box', 0.2); })),
      F('A prévia do lote mostra, produto por produto, o percentual antes, o percentual depois, a variação e se há mudança de faixa.', (d) => d.destacar('#massa-previa-box', 'Prévia do lote', 14)),
      F('É aqui que você percebe que uma troca boa para a média pode não bastar para um produto específico.'),
      F('A Weiss Especial, por exemplo, continua acima de setenta por cento mesmo com o rótulo nacional, porque o peso dela está na garrafa de vidro importada.'),
      F('Se estiver de acordo, clique em Aplicar em lote. E a operação não trava nada: depois de aplicar, você ainda ajusta qualquer produto na aba Estrutura.',
        em(0.2, (d) => d.dica('#massa-aplicar', 'Aplica a troca somente às estruturas marcadas', 5))),
    ]],
  },

  /* ------------------------------------------------------------------ 9 */
  {
    titulo: 'Origem e câmbio', selo: 'CAPÍTULO 9', sub: 'O que cada insumo carrega de fora, e quanto custa em reais',
    anuncio: 'Capítulo nove. Origem e câmbio.',
    perfis: {
      fiscal: ['fiscal@cci.local', (ids) => `#/sim/${ids.x}/origem`],
      compras: ['compras@cci.local', (ids) => `#/sim/${ids.x}/cambio`],
    },
    inicio: 'fiscal',
    preparar: async (d) => { await d.com('compras', produto('PA-9003')); },
    paragrafos: [[
      F('A aba Origem e conteúdo é do Fiscal. É aqui que se define o que cada insumo carrega de conteúdo importado.', em(0.3, (d) => d.destacar('.card:has([data-campo="classSim"])', null, 6))),
      F('Há quatro classificações. Nacional, sem conteúdo importado. Importado diretamente, quando a própria cervejaria importa.',
        em(0.3, (d) => d.dica('[data-ref="MP-3005"][data-campo="classSim"]', 'Classificação de origem adotada no cenário', 8))),
      F('Estrangeiro comprado no mercado interno, quando um terceiro importou e nos vendeu. E nacional com conteúdo de importação, quando o item é feito no Brasil mas leva uma parte importada.'),
      F('Os dois tipos estrangeiros entram com o custo inteiro na parcela importada.'),
      F('Ao lado da classificação do cenário, a tela mostra o que veio do cadastro do Protheus, como referência.'),
      F('Quando as duas divergem, o sistema sinaliza, mas não bloqueia: a classificação do cenário é uma decisão do Fiscal. A tela também sugere o código fiscal de origem compatível.',
        em(0.6, (d) => d.dica('[data-ref="MP-3005"][data-campo="cstOrigem"]', null, 6))),
    ], [
      F('A aba Câmbio é de Compras.', async (d) => { await d.usar('compras'); await d.destacar('.card:has(input[data-cotacao="USD"])', 'Dólar', 9); }),
      F('Cada moeda tem um cartão, com a cotação no cenário, a cotação de referência do Financeiro e a variação entre as duas.'),
      F('Dentro do cartão estão os insumos comprados naquela moeda.'),
      F('Mude a cotação do dólar para seis reais e quarenta centavos.', em(0.35, (d) => d.valor('input[data-cotacao="USD"]', '6.40'))),
      F('Todos os insumos em dólar são recalculados de uma vez, e o percentual dos produtos se atualiza na hora.', em(0.4, (d) => d.destacar('.sim-ci-box', null, 5))),
      F('Repare no quadro do topo: com o dólar a seis e quarenta, a Água Mineral volta para quarenta e quatro por cento, mesmo com o rótulo nacional, porque a garrafa PET também é comprada em dólar.'),
      F('É assim que se faz um teste de estresse cambial. Para voltar, basta digitar de novo a cotação de referência.', em(0.6, (d) => d.valor('input[data-cotacao="USD"]', '5.42'))),
    ], [
      F('Cada insumo importado mostra também a composição do valor aduaneiro.', em(0.4, (d) => d.clicar('[data-aduaneiro="MP-1003"]'))),
      F('O preço na origem convertido pela cotação, mais frete, seguro e os impostos de importação.',
        (d) => d.destacar('.card:has-text("COMPOSIÇÃO DO VALOR ADUANEIRO") >> nth=-1', 'Valor aduaneiro', 7)),
      F('E um recurso que o time de Compras vai gostar: a alternativa cadastral.', em(0.6, (d) => d.clicar('#cb-alternativa'))),
      F('Sabe quando chega a cotação de um fornecedor novo, que ainda nem está cadastrado no Protheus?',
        em(0.15, (d) => d.selecionar('#al-base', 'MP-1003')), em(0.45, (d) => d.digitar('#al-nome', 'Lúpulo Cascade — novo fornecedor', { atraso: 40 }))),
      F('Informe o item, o fornecedor, o país, a moeda, a cotação e os custos de importação.',
        (d) => d.digitar('#al-forn', 'Hops Trading GmbH', { atraso: 40 }), em(0.6, (d) => d.digitar('#al-pais', 'Alemanha', { atraso: 45 }))),
      F('O sistema cria esse item e esse fornecedor só dentro do cenário. Eles passam a aparecer como opção de substituição, e nada vai para o cadastro oficial.',
        em(0.95, (d) => d.tecla('Escape'))),
    ]],
  },

  /* ----------------------------------------------------------------- 10 */
  {
    titulo: 'Cálculo e volumes', selo: 'CAPÍTULO 10', sub: 'A memória de cálculo e o preço por estado',
    anuncio: 'Capítulo dez. Cálculo e volumes.',
    perfis: {
      custos: ['custos@cci.local', (ids) => `#/sim/${ids.x}/calculo`],
      pricing: ['pricing@cci.local', (ids) => `#/sim/${ids.x}/volumes`],
    },
    inicio: 'custos',
    preparar: async (d) => { await produto('PA-9003')(d); await d.com('pricing', produto('PA-9003')); },
    paragrafos: [[
      F('A aba Cálculo explica o número.', (d) => d.destacar('#calc-memoria', 'Memória de cálculo', 14)),
      F('A memória de cálculo demonstra o resultado linha a linha: o custo total do produto, a parcela importada, o denominador, a divisão, o enquadramento e a alíquota.'),
      F('Se alguém contestar um percentual, é esta tela que você mostra.'),
      F('Duas regras sobre o custo de cada insumo. Para um item nacional, o custo considerado é o valor de entrada menos o ICMS e o IPI. O PIS e a COFINS não são descontados.'),
      F('Para um item importado, o custo é o valor aduaneiro, que acabamos de ver na aba Câmbio.'),
    ], [
      F('Aqui também fica a base do denominador.', (d) => d.destacar('[data-base="saida"] >> xpath=..', 'Base do denominador', 6)),
      F('O padrão é a média ponderada das vendas para outros estados, mas a Controladoria pode adotar o custo total como alternativa.', em(0.4, (d) => d.dica('[data-base="custo"]', null, 7))),
      F('A base vigente aparece no quadro do topo e acompanha o relatório.', em(0.3, (d) => d.destacar('.sim-ci-box', null, 4))),
    ], [
      F('A aba Volumes e destinos é do Pricing.', async (d) => { await d.usar('pricing'); await d.destacar('#vol-corpo', null, 6); }),
      F('Para cada produto, ela lista os estados de destino, com volume e preço.'),
      F('Você pode editar o volume e o preço de cada estado, e o percentual é recalculado na hora. Vamos subir o preço do primeiro estado em dez por cento.',
        em(0.55, async (d) => {
          const sel = '#vol-corpo input[data-saida$="|preco"]';
          d.memoPreco = await d.p.locator(sel).first().inputValue();
          await d.valor(sel, (Number(d.memoPreco) * 1.1).toFixed(2));
        })),
      F('É assim que se responde a uma pergunta como: de quanto o preço precisa subir num estado para o produto mudar de faixa?', (d) => d.destacar('.sim-ci-box', null, 5)),
      F('A tela mostra também o peso de cada estado no volume total, e a sensibilidade, que indica onde vale a pena mexer no preço.', em(0.5, (d) => d.destacar('[data-sens-ci]', 'Sensibilidade', 5))),
      F('Um alerta, que a própria tela repete: o resultado oficial não é calculado por estado. Ele usa a média nacional ponderada; a visão por estado é só apoio à análise.',
        em(0.9, (d) => d.valor('#vol-corpo input[data-saida$="|preco"]', d.memoPreco))),
    ], [
      F('Para trazer os dados do Sistema de Preços há duas opções. Substituir a base troca todas as vendas do produto, descartando os ajustes feitos.', em(0.3, (d) => d.destacar('#vol-substituir', 'Substituir', 5))),
      F('Complementar acrescenta apenas os estados que faltavam, preservando o que você já ajustou.', (d) => d.destacar('#vol-complementar', 'Complementar', 5)),
    ]],
  },

  /* ----------------------------------------------------------------- 11 */
  {
    titulo: 'Comparação de cenários', selo: 'CAPÍTULO 11', sub: 'Hipóteses lado a lado, até o nível do insumo',
    anuncio: 'Capítulo onze. Comparação de cenários.',
    perfis: { custos: ['custos@cci.local', '#/comparar'] }, inicio: 'custos',
    paragrafos: [[
      F('A tela de Comparação coloca até dez cenários lado a lado.', (d) => d.destacar('[data-cen-chip] >> xpath=..', 'Cenários em comparação', 5)),
      F('No alto, você clica nos cenários para incluí-los ou retirá-los. Vamos incluir a revisão de janeiro que acabamos de montar.',
        em(0.7, async (d) => { await d.clicar(`[data-cen-chip="${d.ids.x}"]`); await d.esperar(1.2); })),
      F('Abaixo fica a matriz: produtos nas linhas, cenários nas colunas e, em cada célula, o percentual, com a cor da faixa e a alíquota.', em(0.2, (d) => d.destacar('.matriz', null, 8))),
      F('A última coluna mostra a amplitude: a distância entre o melhor e o pior cenário para cada produto.'),
    ], [
      F('Olhe a linha da Água Mineral.', (d) => d.destacar('[data-linha-prod="PA-9003"]', 'Água Mineral 1,5 L', 16)),
      F('Cinquenta e oito por cento no orçamento. Quase sessenta e cinco com o dólar a seis e quarenta. E trinta e nove e meio com o rótulo nacional, já na alíquota de doze por cento.'),
      F('A linha vem marcada como mudança de faixa. Uma única tela conta a história inteira da decisão.'),
    ], [
      F('Logo abaixo, o detalhamento até o insumo.', async (d) => { await d.rolarAte('#arvore-drill', 0.3); await d.esperar(0.4); await d.selecionar('#sel-prod-foco', 'PA-9003'); }),
      F('Escolha um produto e um cenário, e o sistema mostra quanto cada componente contribui para o percentual, em pontos percentuais, com uma barra para leitura rápida.',
        (d) => d.destacar('.card:has(#arvore-drill) >> nth=-1', 'Detalhamento até o insumo', 10)),
      F('É assim que você descobre onde a diferença nasce, e não apenas que ela existe.'),
    ], [
      F('Clicando no nome de um cenário, no cabeçalho da coluna, abre um painel lateral.',
        async (d) => { await d.topo(); await d.esperar(0.6); }, em(0.6, (d) => d.clicar(`[data-col-cen="${d.ids.b}"]`))),
      F('Nele você ajusta as premissas daquele cenário, como cotação, preço ou classificação, sem sair da comparação, e a matriz é recalculada na hora.',
        (d) => d.destacar('.painel-lateral', null, 9, 0), em(0.95, (d) => d.clicar('#btn-fechar-painel'))),
    ], [
      F('Na aba ao lado da matriz fica a análise assistida.', em(0.4, (d) => d.clicar('[data-aba="analise"]'))),
      F('Você pode fazer perguntas em texto livre sobre os cenários em comparação, ou usar uma das análises prontas.',
        em(0.2, (d) => d.destacar('#form-pergunta', 'Pergunta livre', 4)), em(0.6, (d) => d.destacar('[data-analise] >> xpath=..', 'Análises prontas', 4))),
      F('A mais útil talvez seja o caminho para ficar abaixo de quarenta por cento.', em(0.4, (d) => d.clicar('[data-analise="caminho"]'))),
      F('Ela lista, em ordem de impacto, quais componentes precisariam ser nacionalizados e qual percentual resultaria de cada troca.', em(0.2, (d) => d.destacar('#chat-hist', null, 8))),
      F('Também dá para perguntar com as suas palavras. Por exemplo: qual o efeito do câmbio na Água Mineral?',
        em(0.35, (d) => d.digitar('#inp-pergunta', 'Qual o efeito do câmbio na Água Mineral?', { atraso: 45 }))),
      F('O sistema identifica o tema da pergunta e responde com a análise de sensibilidade cambial, a partir dos mesmos números.',
        async (d) => { await d.tecla('Enter'); await d.esperar(1.2); await d.destacar('#chat-hist', null, 7); }),
      F('As respostas vêm sempre dos números calculados, e cada uma traz a ressalva de que é uma análise gerencial.'),
    ]],
  },

  /* ----------------------------------------------------------------- 12 */
  {
    titulo: 'Alertas, relatório e decisão', selo: 'CAPÍTULO 12', sub: 'Do alerta ao encaminhamento, e do cenário à decisão',
    anuncio: 'Capítulo doze. Alertas, relatório e decisão.',
    perfis: {
      custos: ['custos@cci.local', '#/alertas'],
      controladoria: ['controladoria@cci.local', (ids) => `#/sim/${ids.x}/governanca`],
    },
    inicio: 'custos',
    paragrafos: [[
      F('O simulador não espera que alguém perceba um problema. Ele compara cada produto com a ficha vigente e gera alertas.', em(0.5, (d) => d.destacar('.grid-kpi', null, 5))),
      F('São quatro tipos. Mudança de faixa, quando o produto muda de enquadramento. E reemissão da FCI, quando a variação passa do limite, que por padrão é de cinco pontos percentuais.',
        em(0.5, (d) => d.destacar('#al-lista > *', 'Alerta', 8))),
      F('Esse é o mais sério, porque indica que a ficha oficial precisa ser refeita.'),
      F('Há ainda o risco fiscal, para produtos acima de quarenta por cento, com a base legal citada, e a obrigatoriedade, quando um produto passa a precisar de ficha.', em(0.3, (d) => d.rolar(320))),
      F('Cada alerta diz qual área trata e qual a ação esperada. O alerta não termina numa observação: termina num encaminhamento.'),
    ], [
      F('Agora, o fechamento do ciclo, na aba Governança, com o perfil da Controladoria.', async (d) => { await d.usar('controladoria'); await d.destacar('.card:has(#gov-consolidar)', null, 6); }),
      F('Os passos são calcular, validar, congelar e consolidar.'),
      F('A Controladoria congela as premissas, e a partir daí nada mais muda no cenário, o que torna o número auditável. Para continuar simulando, basta duplicar.',
        em(0.25, (d) => d.clicar('#gov-congelar'))),
      F('Depois, Custos, Controladoria ou Negócio consolidam o cenário para a decisão. Se algo impedir, o botão diz exatamente o que falta.',
        em(0.45, (d) => d.clicar('#gov-consolidar'))),
    ], [
      F('Com o cenário consolidado, abra o relatório executivo.', em(0.4, async (d) => { await d.clicar('#gov-relatorio'); await d.p.waitForSelector('.rel-ident', { timeout: 15000 }); })),
      F('Ele reúne a identificação completa do cenário, os indicadores, o resultado de cada produto e os alertas.', em(0.2, (d) => d.destacar('.rel-ident', null, 6))),
      F('Mais abaixo ficam os direcionamentos por área: blocos separados para Compras, Fiscal e Pricing, com o que cada um precisa fazer.',
        async (d) => { await d.rolarAte('.rel-area', 0.2); await d.destacar('.rel-area >> xpath=..', 'Direcionamentos por área', 8); }),
      F('Alguns o sistema escreve sozinho, a partir do resultado; outros você registra à mão.'),
      F('Clique em Registrar direcionamento, escolha a área e a prioridade, e descreva a ação.',
        em(0.1, (d) => d.clicar('#r-dir-novo')), em(0.55, (d) => d.selecionar('#d-area', 'Compras')), em(0.8, (d) => d.selecionar('#d-prio', 'alta'))),
      F('Aqui, pedimos a Compras que negocie o rótulo nacional para o ano inteiro.',
        em(0.1, (d) => d.digitar('#d-texto', 'Negociar contrato anual do rótulo BOPP nacional para a Água Mineral 1,5 L.', { atraso: 28 }))),
      F('Salve, e o direcionamento entra no bloco da área, com a sua autoria.',
        em(0.15, (d) => d.clicar('#d-salvar')), em(0.6, (d) => d.destacar('.rel-area', 'Compras', 5))),
      F('O botão Exportar PDF gera o documento com a identificação do cenário em todas as páginas, e cada exportação fica registrada no histórico.',
        async (d) => { await d.topo(); await d.esperar(0.5); await d.dica('#r-pdf', 'Exporta o relatório em PDF', 6); }),
    ]],
  },

  /* ----------------------------------------------------------------- 13 */
  {
    titulo: 'Dados mestres', selo: 'CAPÍTULO 13', sub: 'Integrações e parâmetros, a origem de todos os números',
    anuncio: 'Capítulo treze. Dados mestres.',
    perfis: { ti: ['ti@cci.local', '#/integracoes'] }, inicio: 'ti',
    paragrafos: [[
      F('Esta parte é administrada pela TI, mas vale entender o que ela faz, porque é a origem de todos os números.'),
      F('A tela de Integrações lista as cinco fontes de dados: o Protheus, o Portal de Custos, o Sistema de Preços, o Câmbio e o Compras.', em(0.2, (d) => d.destacar('#lista-fontes', null, 7, 4))),
      F('Cada fonte tem a sua conexão, a sua situação e a data da última sincronização.', (d) => d.destacar('.int-card', 'Fonte de dados', 5)),
      F('O botão Testar confere a conexão.', em(0.4, (d) => d.clicar('.int-card [data-acao="testar"]'))),
      F('E o mapeamento mostra de qual tabela e de qual campo vem cada informação.',
        em(0.3, (d) => d.clicar('.int-card [data-acao="mapear"]')), em(0.7, (d) => d.destacar('.modal', null, 5, 0))),
      F('A carga pode ser disparada na hora, ou programada.', (d) => d.tecla('Escape'), em(0.3, (d) => d.dica('.int-card [data-acao="sincronizar"]', 'Sincroniza agora', 4))),
    ], [
      F('Dois pontos de tranquilidade. Primeiro: o simulador só lê dessas fontes. Ele nunca grava nada no Protheus, nem em nenhum outro sistema.'),
      F('Segundo: se uma sincronização falhar no meio, nada fica pela metade. A última carga válida é preservada.'),
      F('Na tela de Parâmetros ficam as constantes do cálculo: os limites das faixas, as alíquotas e o limite que dispara o alerta de reemissão.',
        nav('#/parametros', '#inp-gatilho'), em(0.5, (d) => d.destacar('.card:has(#inp-gatilho)', 'Gatilho de reemissão', 5))),
      F('Essas telas abrem para todos em modo de consulta, e só a TI edita.'),
      F('Por fim, a TI mantém os usuários: cria os acessos, define a área de cada pessoa e redefine senhas.',
        nav('#/usuarios', '.tabela'), em(0.4, (d) => d.destacar('.tabela', 'Usuários', 7))),
      F('A área escolhida aqui é o que determina o perfil e, com ele, o que cada pessoa pode alterar no sistema.'),
    ]],
  },

  /* ----------------------------------------------------------------- 14 */
  {
    titulo: 'Encerramento', selo: 'CAPÍTULO 14', sub: 'O roteiro de uso, do começo ao fim',
    anuncio: 'Capítulo catorze. Encerramento.',
    perfis: { custos: ['custos@cci.local', '#/comparar'] }, inicio: 'custos',
    paragrafos: [[
      F('Para terminar, o roteiro que junta tudo, na ordem em que o trabalho acontece de verdade.'),
      F('Custos ou Controladoria abrem o cenário, e a estrutura chega pronta das integrações. O Fiscal confere a origem de cada insumo. Compras ajusta o câmbio e as cotações. Pricing revisa volumes e preços.'),
      F('Se houver alteração de receita, Industrial ou PCP fazem no modo avançado e submetem à validação técnica.'),
      F('O time compara as hipóteses e trata os alertas. A Controladoria congela, o cenário é consolidado, e o relatório leva os direcionamentos para cada área.',
        em(0.2, (d) => d.destacar('[data-linha-prod="PA-9003"]', null, 8))),
    ], [
      F('Você não precisa seguir todas as etapas em toda simulação. Para uma pergunta rápida, como e se trocássemos esta lata, basta abrir um cenário e olhar a prévia da substituição.'),
      F('Três lembretes. A consulta é sempre livre: explore sem medo. Cada cenário é isolado: nada do que você faz nele afeta o mundo real.'),
      F('E o simulador apoia a decisão, mas não substitui a Ficha de Conteúdo de Importação oficial, nem a validação do time tributário.'),
      F('O Manual de Funcionalidades fica com você para consulta: procure a área no mapa da página dois e vá direto à ficha.'),
      F('Obrigado por acompanhar, e bom trabalho.', em(0.2, (d) => d.titulo('SIMULADOR FCI', 'Bom trabalho', 'Cervejaria Cidade Imperial · Manual de Funcionalidades e guia em áudio acompanham este vídeo')), pausa(2.5)),
    ]],
  },
];

module.exports = {
  capitulos,
  // cenários referidos pelo roteiro, encontrados pelo nome a cada capítulo
  cenarios: {
    rev: 'Revisão Novembro/2026', a: 'Orçamento Anual 2027', b: 'Estresse cambial — dólar a R$ 6,40',
    c: 'Rótulo nacional na Água Mineral', x: 'Revisão mensal — Janeiro',
  },
  maisRecente: ['x'],
};
