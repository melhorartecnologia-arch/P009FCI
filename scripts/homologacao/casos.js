/**
 * Casos do roteiro de testes e validação (21 a 24/12/2026).
 *
 * Cada caso traz os passos e o resultado esperado conferidos contra a
 * aplicação, numa base de referência recém-criada (`npm run setup`).
 * Os percentuais seguem a tela: uma casa decimal. Onde a memória de cálculo
 * mostra mais casas, o valor vem entre parênteses.
 *
 * Campos: id, titulo, dia, hora, perfis, cobre, objetivo, pre[], passos[[ação, esperado]],
 * nota (opcional), conhecido (opcional: 'divergencia' | 'parcial' | 'atencao').
 */

const CASOS = [
  // ===================================================================== SEGUNDA
  {
    id: 'CT-00', titulo: 'Preparação do ambiente', dia: 'seg', hora: '08h30',
    perfis: 'TI', cobre: 'Critérios de entrada',
    objetivo: 'Confirmar que o ambiente, a base de referência e os acessos estão prontos antes do primeiro caso.',
    pre: ['Ambiente de homologação no ar, com a versão que será testada.', 'Base de referência recriada na sexta (carga de demonstração, sem cenários).'],
    passos: [
      ['Abra o endereço de homologação e entre com o login de TI.', 'A tela Cenários abre. O menu lateral mostra Simulação, Comparação, Alertas, Relatório, Integrações, Parâmetros, Permissões e Usuários.'],
      ['Na tela Cenários, confira a lista.', 'Nenhum cenário cadastrado. Se houver cenários antigos, a base não é a de referência: pare e recrie antes de seguir.'],
      ['Abra Integrações.', 'Cinco fontes de dados (ERP Protheus, Portal de Custos, Sistema de Preços, Câmbio · Financeiro e Compras / Contratos), todas com status conectado.'],
      ['Abra Parâmetros e confira câmbio e gatilho.', 'USD 5,42 · EUR 5,88 · GBP 6,95 · CHF 6,12. Gatilho de reemissão: 5 p.p.'],
      ['Abra Usuários.', 'Dez usuários ativos, um por área: TI, Custos, Compras, Negócio, Industrial, PCP, SGI/CGI, Controladoria, Pricing e Fiscal.'],
      ['Abra a planilha de registro de defeitos e este roteiro impresso ou em tela.', 'Planilha com as colunas do Anexo A, sem linhas preenchidas.'],
    ],
  },
  {
    id: 'CT-01', titulo: 'Acesso e perfis', dia: 'seg', hora: '09h30',
    perfis: 'Todas as áreas', cobre: 'Teste 8 · Registro 07',
    objetivo: 'Cada área entra com o próprio login, vê o perfil correto e enxerga tudo, mas só altera o que o perfil permite.',
    pre: ['CT-00 concluído.'],
    passos: [
      ['Entre com cada um dos dez logins, um por vez (tabela da seção 1.3).', 'O rodapé do menu mostra a área e o perfil: Custos, Compras, Pricing e Fiscal como Simulador; Controladoria e SGI/CGI como Validador; Industrial e PCP como Especialista; Negócio como Aprovador; TI como Administrador.'],
      ['Com cada login, confira o menu Usuários.', 'Só aparece para TI.'],
      ['Entre como Pricing e passe o mouse sobre «＋ Novo cenário».', 'Botão desabilitado. A dica diz que «criar e duplicar cenário» não está habilitada para o perfil Simulador · Pricing, que a ação pertence a Custos, Controladoria e TI, e que a consulta continua liberada.'],
      ['Ainda como Pricing, abra Permissões.', 'A matriz mostra as 21 capacidades por área, só para leitura.'],
      ['Saia e tente entrar com senha errada.', 'Acesso negado, sem dizer se o erro foi no e-mail ou na senha.'],
    ],
  },
  {
    id: 'CT-02', titulo: 'Criar cenário', dia: 'seg', hora: '09h30',
    perfis: 'Custos', cobre: 'Registro 09',
    objetivo: 'Criar um cenário com código, versão, autor e a carga das fontes integradas.',
    pre: ['Login de Custos.'],
    passos: [
      ['Em Cenários, clique em «＋ Novo cenário».', 'Abre o formulário com nome, tipo e ciclo.'],
      ['Nome «HML · Base», tipo Revisão mensal, ciclo Dez/2026. Clique em «Criar cenário».', 'Cartão novo com código CEN-nnn, versão 1, status Rascunho, modo padrão e o nome do usuário de Custos como autor.'],
      ['Clique em «Abrir simulação →» e vá à aba Cálculo.', 'Os cinco produtos acabados calculados: PA-9001 14,9% · PA-9002 46,5% · PA-9003 58,0% · PA-9004 82,2% · PA-9005 14,3%.'],
    ],
    nota: 'O cenário «HML · Base» serve de referência para a comparação do CT-24. Não altere nada nele.',
  },
  {
    id: 'CT-03', titulo: 'Duplicar como nova versão', dia: 'seg', hora: '09h30',
    perfis: 'Custos', cobre: 'Teste 9 · Registro 09',
    objetivo: 'Duplicar preserva o original e cria uma versão nova ligada a ele.',
    pre: ['Cenário «HML · Base» criado (CT-02).'],
    passos: [
      ['No cartão de «HML · Base», clique no botão de duplicar (⎘) e em «Duplicar preservando a origem».', 'Novo cartão, com código novo, versão 2, status Rascunho e a indicação do cenário de origem.'],
      ['Compare os dois cartões.', 'O original continua na versão 1, sem alteração.'],
      ['Abra o cenário duplicado, aba Cálculo.', 'Os mesmos cinco percentuais do CT-02.'],
    ],
  },
  {
    id: 'CT-04', titulo: 'Histórico de alterações', dia: 'seg', hora: '09h30',
    perfis: 'Custos', cobre: 'Teste 9 · Registro 09',
    objetivo: 'Toda alteração do cenário fica registrada com quem, quando e o quê.',
    pre: ['Cenário duplicado no CT-03.'],
    passos: [
      ['No cartão do cenário duplicado, clique no histórico (🕘).', 'Abre a linha do tempo com o evento de criação, o usuário, a data e a hora.'],
      ['Abra a simulação, aba Estrutura, e troque a Tampa da Água Mineral (PA-9003) pela Tampa nacional integral. Volte ao histórico.', 'Novo evento de substituição, com o produto, o item de/para, o usuário e o horário.'],
      ['Desfaça a troca com «Reverter ao original» e confira o histórico de novo.', 'Evento de reversão registrado. Nenhum evento anterior foi apagado.'],
    ],
  },
  {
    id: 'CT-05', titulo: 'Estrutura e cascata MP → PI → PA', dia: 'seg', hora: '13h30',
    perfis: 'Custos', cobre: 'Registro 06',
    objetivo: 'A parcela importada do produto é a soma das parcelas dos componentes, com o fator de faixa aplicado a cada intermediário.',
    pre: ['Cenário «HML · Base».'],
    passos: [
      ['Na aba Cálculo, abra o detalhamento da Cerveja IPA Lata 473ml (PA-9002).', 'Custo 2,1116 · parcela importada 1,4994 · CI 46,5% (46,47%).'],
      ['Confira o intermediário Mosto IPA (PI-7001).', 'CI do PI 92,3% (92,3037%), acima de 70%, fator 1. Entra inteiro na parcela: 1,3404.'],
      ['Confira os demais componentes.', 'Lata 0,1420 · Tampa 0,0170 (CI 50%, fator 0,5) · Rótulo BOPP 0 · CO₂ 0.'],
      ['Some as parcelas: 1,3404 + 0,1420 + 0,0170 + 0 + 0.', '1,4994, igual à parcela do produto. O overhead entra no custo e nunca na parcela.'],
    ],
  },
  {
    id: 'CT-06', titulo: 'Integridade da estrutura', dia: 'seg', hora: '13h30',
    perfis: 'Industrial', cobre: 'Teste 1 · Registro 02',
    objetivo: 'Não é possível tirar um componente obrigatório nem zerar sua quantidade, e desvios de receita são sinalizados.',
    pre: ['Login de Custos cria o cenário «HML · Integridade». Depois, entre como Industrial.'],
    passos: [
      ['Abra «HML · Integridade», aba Estrutura, Água Mineral (PA-9003). Procure uma forma de excluir a Tampa.', 'Não existe botão de excluir componente. A estrutura só aceita substituir ou ajustar quantidade.'],
      ['Mude o cenário para o modo avançado (Modo de edição do cenário).', 'Modo avançado ativo, registrado no histórico.'],
      ['Informe quantidade 0 na Tampa.', 'Recusado: «A quantidade do componente deve ser maior que zero — quantidade zerada invalida a estrutura (RF-028).»'],
      ['Na Weiss Ed. Especial 500ml (PA-9004), mude o Mosto IPA de 0,500 para 0,480. Abra a aba Validação.', 'Dois avisos para o PA-9004: grupo «Mosto» abaixo da receita padrão (informado 0,480, esperado 0,500, tolerância ± 0,003, depende de validação técnica) e volume envasado 0,480 L divergente da especificação de 0,500 L.'],
    ],
    nota: 'Deixe o cenário assim: ele é submetido e reprovado no CT-15.',
  },
  {
    id: 'CT-07', titulo: 'Modo padrão protege a receita', dia: 'seg', hora: '13h30',
    perfis: 'Custos · Industrial', cobre: 'Teste 8 · Registros 04 e 07',
    objetivo: 'No modo padrão ninguém altera a quantidade da receita, e quem não tem o modo avançado não consegue ativá-lo.',
    pre: ['Cenário «HML · Base» em modo padrão.'],
    passos: [
      ['Como Custos, tente alterar a quantidade de um componente do PA-9003.', 'Campo bloqueado. A dica diz que «modo avançado» não está habilitada para o perfil Simulador · Custos e pertence a Controladoria, Industrial e PCP.'],
      ['Como Industrial, no mesmo cenário ainda em modo padrão, tente alterar a mesma quantidade.', 'Recusado: a alteração da quantidade da receita está bloqueada no modo padrão. A mensagem orienta a alternar o cenário para o modo avançado.'],
      ['Ainda como Industrial, confira que a substituição de componente continua disponível.', 'O botão de substituição (⇄) segue ativo: trocar item não altera a receita.'],
    ],
  },
  {
    id: 'CT-08', titulo: 'Memória de cálculo conferida à mão', dia: 'seg', hora: '13h30',
    perfis: 'Custos · Fiscal', cobre: 'Teste 10 · Registro 12',
    objetivo: 'Recalcular o CI% da Água Mineral fora do sistema e chegar ao mesmo número.',
    pre: ['Cenário «HML · Base». Calculadora ou planilha.'],
    passos: [
      ['Aba Cálculo, Água Mineral 1,5L (PA-9003): abra a memória de cálculo.', 'Custo 0,9648 · parcela importada 0,7598 · denominador 1,3106 (média ponderada global das saídas interestaduais) · CI 58,0% (57,98%).'],
      ['Confira o denominador: (300.000 × 1,30 + 150.000 × 1,35 + 90.000 × 1,28) ÷ 540.000.', '1,3106. As três saídas são SP, RJ e GO na aba Volumes e destinos.'],
      ['Confira a garrafa PET (importação direta, USD): 0,06 × 5,42 + 0,008 + 0,002 + 0,085 + 0,03 + 0,05.', '0,5002, fator 1, parcela 0,5002.'],
      ['Confira os demais componentes.', 'Rótulo metalizado 0,2426 (parcela 0,2426) · Tampa 0,0340, CI 50%, fator 0,5, parcela 0,0170 · Água 1,5 × 0,0053, fator 0, parcela 0 · overhead 0,18.'],
      ['Some as parcelas e divida pelo denominador: 0,7598 ÷ 1,3106.', '57,98%. Faixa «Nacional com CI acima de 40%» (40% a 70%), alíquota interestadual 4%.'],
      ['Confira a comparação com a ficha vigente.', 'FCI vigente 41,0%. Variação +17,0 p.p. Versão da fórmula «CI% v1 · Convênio ICMS 38/2013».'],
    ],
    nota: 'Se a conta à mão não bater, a prioridade da tarde passa a ser entender a diferença: os casos seguintes medem em cima deste cálculo.',
  },
  {
    id: 'CT-09', titulo: 'Integrações e parâmetros', dia: 'seg', hora: '16h00',
    perfis: 'TI · Fiscal · Pricing', cobre: 'Registros 15 e 19',
    objetivo: 'Só o Administrador altera fontes e parâmetros; as outras áreas consultam, e toda mudança fica no histórico.',
    pre: ['Logins de TI, Fiscal e Pricing.'],
    passos: [
      ['Como Fiscal, abra Parâmetros e tente mudar o gatilho de reemissão para 3 p.p.', 'Bloqueado: «parâmetros mestres» pertence só ao perfil Administrador (TI). A consulta continua liberada.'],
      ['Como TI, mude o gatilho de reemissão de 5 para 3 p.p. e salve.', 'Gravado. O histórico do parâmetro mostra antes 5, depois 3, o usuário de TI, a data e a hora.'],
      ['Como TI, volte o gatilho para 5 p.p.', 'Gravado, com novo registro no histórico.'],
      ['Como Pricing, abra Integrações.', 'As cinco fontes aparecem. Os campos de conexão vêm desabilitados e só os botões de consulta ficam ativos.'],
      ['Como TI, em uma fonte, clique em «Testar conexão» e depois em «Execuções».', 'O resultado do teste aparece na tela, e a lista de execuções mostra as sincronizações da fonte.'],
    ],
  },

  // ===================================================================== TERÇA
  {
    id: 'CT-10', titulo: 'Substituição integral', dia: 'ter', hora: '08h30',
    perfis: 'Custos', cobre: 'Teste 2 · Registro 03',
    objetivo: 'Trocar 100% de um insumo importado pelo nacional preserva a receita e recalcula o conteúdo de importação.',
    pre: ['Login de Custos cria «HML · Substituição».'],
    passos: [
      ['Aba Estrutura, Água Mineral (PA-9003). Na linha do Rótulo metalizado, clique em ⇄.', 'Abre o assistente com as alternativas do grupo Rótulo e a prévia do efeito.'],
      ['Escolha Rótulo BOPP nacional, modo integral. Confira a prévia antes de aplicar.', 'Prévia: CI 58,0% → 39,5%, faixa «Nacional com CI acima de 40%» → «Nacional com conteúdo de importação».'],
      ['Clique em «Aplicar substituição».', 'CI 39,5% (39,46%) · custo 0,9648 → 0,7462 · parcela 0,7598 → 0,5172 · alíquota 12%. A linha mostra o item original com 0% e o substituto com 100%.'],
      ['Confira a quantidade.', '1 un, igual à receita. Nenhum outro produto mudou.'],
    ],
  },
  {
    id: 'CT-11', titulo: 'Substituição parcial 60/40', dia: 'ter', hora: '08h30',
    perfis: 'Custos', cobre: 'Teste 3 · Registros 03 e 04',
    objetivo: 'Misturar nacional e importado na mesma posição mantém a quantidade total e calcula a participação de cada um.',
    pre: ['Novo cenário «HML · Parcial».'],
    passos: [
      ['Água Mineral (PA-9003), Rótulo metalizado, ⇄. Escolha Rótulo BOPP nacional, modo parcial, 60%.', 'Prévia com o substituto em 60% e o original complementado em 40%.'],
      ['Aplique.', 'Rótulo BOPP 0,6 un e Rótulo metalizado 0,4 un, total 1 un. CI 46,9% (46,87%), faixa «Nacional com CI acima de 40%», alíquota 4%.'],
    ],
  },
  {
    id: 'CT-12', titulo: 'Proporções sempre somam 100%', dia: 'ter', hora: '10h30',
    perfis: 'Custos', cobre: 'Teste 3 · Registro 04',
    objetivo: 'Ajustar a participação de uma alternativa complementa a outra, e valores fora de 0 a 100 são recusados.',
    pre: ['Novo cenário «HML · Proporções».'],
    passos: [
      ['Estrutura do Mosto Pilsen (PI-7002). Substitua o Malte Pilsen pelo Malte Munich nacional, modo parcial, 30%.', 'Malte Pilsen 70% e Munich 30%. Pilsen Lata (PA-9001) 14,9% → 15,2% (15,18%). Pack 12 (PA-9005) 14,3% → 14,6%.'],
      ['Ajuste o Munich para 45%.', 'O Pilsen passa sozinho para 55%. A soma continua 100%. PA-9001 15,3% (15,32%).'],
      ['Tente informar 120%.', 'Recusado: «Informe a proporção entre 0 e 100 (RF-017 · RF-023).»'],
      ['Clique em «Normalizar para 100%».', 'Nada muda: as proporções já somam 100%.'],
    ],
    nota: 'Os dois maltes são nacionais e mesmo assim o CI% sobe. Não é erro: o Munich é mais caro, o Mosto Pilsen tem CI% entre 40% e 70% e entra na cascata com fator 0,5, então o custo maior do mosto aumenta a parcela do produto.',
  },
  {
    id: 'CT-13', titulo: 'Reversão ao original', dia: 'ter', hora: '10h30',
    perfis: 'Custos', cobre: 'Registro 03',
    objetivo: 'Desfazer a substituição volta à receita e ao percentual originais.',
    pre: ['Cenários «HML · Substituição» (CT-10) e «HML · Proporções» (CT-12).'],
    passos: [
      ['Em «HML · Proporções», na linha do Malte Pilsen, clique em «Reverter ao original».', 'A mistura desaparece. PA-9001 volta a 14,9% e PA-9005 a 14,3%.'],
      ['Em «HML · Substituição», reverta o Rótulo da Água Mineral.', 'PA-9003 volta a 58,0%, alíquota 4%.'],
      ['Reaplique a substituição integral do CT-10.', 'PA-9003 de novo em 39,5%. Deixe assim.'],
    ],
  },
  {
    id: 'CT-14', titulo: 'Modo avançado com validação aprovada', dia: 'ter', hora: '13h30',
    perfis: 'Industrial · Controladoria · SGI/CGI · Custos', cobre: 'Registros 05 e 07',
    objetivo: 'Uma mudança de receita só deixa o cenário ser consolidado depois de aprovada na validação técnica.',
    pre: ['Custos cria «HML · Validação». Industrial muda o cenário para o modo avançado.'],
    passos: [
      ['Como Industrial, Água Mineral (PA-9003): água tratada de 1,5 para 1,55.', 'Aceito. O CI% continua 58,0% (a água não tem conteúdo importado nem muda o preço de venda).'],
      ['Como Controladoria, aba Governança, tente «✔ Consolidar para decisão».', 'Recusado: o cenário tem 1 alteração de receita que exige validação técnica aprovada antes da consolidação.'],
      ['Como Industrial, clique em «Submeter à validação técnica» e escreva a justificativa «Água ajustada para 1,55 L por perda de envase».', 'Validação criada como pendente, com o ponto alterado: quantidade 1,5000 → 1,5500.'],
      ['Como Controladoria, tente consolidar de novo.', 'Recusado: as alterações foram submetidas e aguardam decisão, com o número da validação, quem submeteu e quando.'],
      ['Como Custos, procure os botões «Aprovar» e «Reprovar».', 'Indisponíveis: decidir validação técnica pertence a Controladoria, Industrial, PCP e SGI/CGI.'],
      ['Como SGI/CGI, clique em «Aprovar» e informe «Perda de envase confirmada pela Qualidade».', 'Histórico de validações técnicas: aprovada, por SGI/CGI, com data, hora e a justificativa.'],
      ['Como Controladoria, consolide.', 'Status Consolidado.'],
    ],
  },
  {
    id: 'CT-15', titulo: 'Validação reprovada', dia: 'ter', hora: '13h30',
    perfis: 'Industrial · SGI/CGI · Controladoria', cobre: 'Registro 05',
    objetivo: 'Uma reprovação impede a consolidação e é definitiva para aquela submissão.',
    pre: ['Cenário «HML · Integridade» do CT-06, com o Mosto da Weiss em 0,480.'],
    passos: [
      ['Como Industrial, submeta à validação técnica com a justificativa «Redução do mosto da Weiss para 0,48 L».', 'Validação pendente com o ponto: quantidade 0,500 → 0,480.'],
      ['Como SGI/CGI, clique em «Reprovar» e informe «Volume abaixo da especificação de 500 ml».', 'Histórico: reprovada, por SGI/CGI, data, hora e justificativa. Os botões de decisão somem para essa validação.'],
      ['Como Controladoria, tente consolidar.', 'Recusado: não há validação técnica aprovada vigente. A mensagem cita a última decisão («reprovada»), quem decidiu e quando, e orienta a submeter de novo.'],
    ],
  },
  {
    id: 'CT-16', titulo: 'Alteração em lote', dia: 'ter', hora: '15h30',
    perfis: 'Custos', cobre: 'Teste 7 · Registro 08',
    objetivo: 'Uma troca aplicada a vários SKUs de uma vez, com o impacto de cada um visível antes de aplicar.',
    pre: ['Custos cria «HML · Lote».'],
    passos: [
      ['Aba Alterações em massa. Grupo Rótulo, substituto Rótulo BOPP nacional, 100%, todas as estruturas.', 'Cinco posições listadas, uma por produto acabado.'],
      ['Clique em «Ver prévia».', 'Água Mineral 58,0% → 39,5% (muda de faixa, alíquota 4% → 12%). Weiss 82,2% → 74,5%. Pilsen 14,9%, IPA 46,5% e Pack 14,3% sem mudança, porque já usam o rótulo nacional.'],
      ['Clique em «Aplicar em lote».', 'Os percentuais da aba Cálculo batem com a prévia. O histórico registra a alteração em massa com grupo, item e produtos afetados.'],
      ['Na aba Estrutura, ajuste à mão um produto do lote.', 'O ajuste individual continua possível depois do lote.'],
    ],
    nota: 'Mantenha «HML · Lote»: ele é usado na comparação (CT-24), nos alertas (CT-26) e no fechamento (CT-27).',
  },
  {
    id: 'CT-17', titulo: 'Perfis restritos', dia: 'ter', hora: '15h30',
    perfis: 'Pricing · Fiscal · SGI/CGI · Negócio · Custos', cobre: 'Teste 8 · Registro 07',
    objetivo: 'Cada tentativa fora do perfil é barrada com a explicação de quem pode, e a consulta continua liberada.',
    pre: ['Qualquer cenário em rascunho, por exemplo «HML · Substituição».'],
    passos: [
      ['Pricing: substituir um componente (⇄).', 'Barrado: «substituir componente» pertence a Custos, Controladoria, Compras, Industrial e PCP.'],
      ['Fiscal: alterar a quantidade de um componente.', 'Barrado: «modo avançado» pertence a Controladoria, Industrial e PCP.'],
      ['SGI/CGI: alterar preço ou volume na aba Volumes e destinos.', 'Barrado: «preço, volume e UF» pertence a Custos, Controladoria e Pricing.'],
      ['Negócio: alterar a cotação na aba Câmbio.', 'Barrado: «fornecedor, FOB e câmbio» pertence a Custos, Controladoria e Compras.'],
      ['Custos: «Congelar premissas» na aba Governança.', 'Barrado: «congelar premissas» pertence a Controladoria.'],
      ['Pricing: abrir o cenário e navegar por todas as abas.', 'Tudo visível. Só as ações de alteração ficam desabilitadas.'],
    ],
    nota: 'Comportamento atual a registrar: pela matriz da ERS, o Pricing pode aplicar alteração em lote, inclusive em itens de estrutura. É o ajuste 5 do plano de implementação, ainda sem aprovação. Registre como divergência conhecida, não como defeito.',
    conhecido: 'atencao',
  },

  // ===================================================================== QUARTA
  {
    id: 'CT-18', titulo: 'Origem e CST', dia: 'qua', hora: '08h30',
    perfis: 'Fiscal', cobre: 'Teste 4 · Registros 10 e 11',
    objetivo: 'Uma origem informada que não combina com a classificação adotada é sinalizada, e a classificação é que move o cálculo.',
    pre: ['Custos cria «HML · Fiscal». Entre como Fiscal.'],
    passos: [
      ['Aba Validação.', 'Um aviso já existe na base: Lata Alumínio 473ml · Ball (MP-3006) com CST 5 informado e 0 sugerido. É um dado da carga de demonstração; anote e siga.'],
      ['Aba Origem e conteúdo, Tampa/Anel Alumínio (MP-3003): mude o CST de 3 para 2.', 'Novo aviso: CST informado (2) difere do sugerido (3) para a classificação «Nacional com conteúdo de importação». Os percentuais não mudam: PA-9003 continua 58,0%.'],
      ['Mude a classificação da Tampa para «Estrangeiro adquirido no mercado interno».', 'O aviso da Tampa desaparece (o CST sugerido passa a ser 2). Todos os produtos com tampa sobem: Pilsen 15,7% · IPA 47,0% · Água 59,3% · Weiss 82,8% · Pack 15,1%.'],
    ],
    nota: 'Divergência conhecida (parcial): o sistema sinaliza a diferença entre cadastro e classificação, mas a regra oficial de origem para o cálculo ainda depende de aprovação do Fiscal.',
    conhecido: 'parcial',
  },
  {
    id: 'CT-19', titulo: 'Item nacional sem conteúdo editável', dia: 'qua', hora: '08h30',
    perfis: 'Fiscal · Compras', cobre: 'Registro 11',
    objetivo: 'Um item nacional não aceita percentual de conteúdo nem custo de importação.',
    pre: ['Cenário «HML · Fiscal».'],
    passos: [
      ['Como Fiscal, no Rótulo BOPP nacional (MP-4001), tente informar conteúdo de importação de 30%.', 'Recusado: item nacional não permite editar conteúdo de importação nem custos de importação. A mensagem manda trocar antes a classificação.'],
      ['Como Compras, no mesmo item, tente informar um FOB.', 'Recusado pelo mesmo motivo, citando o campo «FOB na moeda do insumo».'],
    ],
  },
  {
    id: 'CT-20', titulo: 'Variação cambial', dia: 'qua', hora: '10h00',
    perfis: 'Compras', cobre: 'Teste 5 · Registros 14 e 17',
    objetivo: 'Mudar a cotação de uma moeda recalcula só os itens daquela moeda, sem dupla conversão.',
    pre: ['Custos cria «HML · Câmbio +10%». Entre como Compras.'],
    passos: [
      ['Aba Câmbio, cartão do dólar: cotação de 5,42 para 5,962 (+10%).', 'O cartão mostra a variação de +10,0% sobre a referência e lista os itens em dólar, entre eles Lúpulo Cascade, Rótulo metalizado, Garrafa PET e Garrafa Vidro 500ml.'],
      ['Aba Cálculo.', 'Pilsen 15,0% · IPA 47,2% · Água 61,7% · Weiss 85,5% · Pack 14,4%.'],
      ['Confira o Malte Munich (EUR) na memória do Mosto IPA.', 'Custo 9,1260, igual ao da base: itens em euro não mudam.'],
      ['Confira o valor aduaneiro do Lúpulo Cascade.', '12 × 5,962 = 71,54, mais 1,20 + 0,30 + 16,90 + 6,80 + 10,40 = 107,14. O FOB é convertido uma única vez.'],
      ['Informe cotação 0.', 'Recusado: «Informe a cotação da moeda como um número maior que zero.»'],
      ['Volte a cotação para 5,42 e confira o Cálculo. Depois deixe de novo em 5,962.', 'Com 5,42, os cinco percentuais da base. Deixe em 5,962 para o CT-24.'],
    ],
    nota: 'Divergência conhecida (parcial): frete e seguro internacionais são tratados em reais e não entram na conversão. Se chegarem em moeda estrangeira, entram sem conversão.',
    conhecido: 'parcial',
  },
  {
    id: 'CT-21', titulo: 'Composição do valor aduaneiro', dia: 'qua', hora: '10h00',
    perfis: 'Compras · Fiscal', cobre: 'Teste 6 · Registros 12 e 16',
    objetivo: 'Conferir quais parcelas formam o custo do item importado.',
    pre: ['Cenário «HML · Base» (câmbio de referência).'],
    passos: [
      ['Aba Câmbio, abra a composição do valor aduaneiro do Lúpulo Cascade (MP-1003).', 'FOB US$ 12,00 × 5,42 = 65,04 · frete 1,20 · seguro 0,30 · II 16,90 · IPI 6,80 · PIS/COFINS 10,40.'],
      ['Some a composição.', 'Valor usado pelo sistema: 100,64.'],
      ['Compare com a regra discutida em 01/09 (só FOB, frete e seguro).', 'Pela regra de 01/09 seria 66,54. Diferença de 34,10, que são os tributos de importação.'],
    ],
    nota: 'Divergência conhecida: o sistema segue a ERS (RF-059), que inclui II, IPI e PIS/COFINS. A discussão de 01/09 os excluiu. Registre o resultado e leve a decisão ao parecer: só o Fiscal define qual regra vale.',
    conhecido: 'divergencia',
  },
  {
    id: 'CT-22', titulo: 'Alternativa cadastral', dia: 'qua', hora: '10h00',
    perfis: 'Compras', cobre: 'Registro 19',
    objetivo: 'Cadastrar um fornecedor novo só dentro do cenário, sem tocar no cadastro oficial.',
    pre: ['Custos cria «HML · Alternativa». Entre como Compras.'],
    passos: [
      ['Aba Câmbio, «＋ Incluir alternativa cadastral». Item base Lúpulo Cascade, nome «Lúpulo Cascade — fornecedor B», FOB 10,50, frete 1,10, seguro 0,25. Clique em «Criar alternativa no cenário».', 'Item criado com código MP-1003·ALT1, mesmo grupo (Lúpulo), mesma moeda (USD), mesma classificação (importado direto) e origem marcada como alternativa do cenário.'],
      ['Confira o valor aduaneiro da alternativa.', '10,50 × 5,42 = 56,91, mais 1,10 + 0,25 + 16,90 + 6,80 + 10,40 = 92,36. Os tributos vêm do item base.'],
      ['Na estrutura do Mosto IPA (PI-7001), substitua o Lúpulo Cascade pela alternativa, modo integral.', 'IPA 46,5% → 45,5% · Weiss 82,2% → 81,2%. Pilsen sem mudança.'],
      ['Abra outro cenário qualquer e procure a alternativa.', 'Não aparece: ela existe só em «HML · Alternativa».'],
    ],
    nota: 'Ponto de atenção ligado ao CT-21: os tributos da alternativa são copiados do item base e não são recalculados pelo novo FOB.',
  },
  {
    id: 'CT-23', titulo: 'Saídas por UF e base do denominador', dia: 'qua', hora: '13h30',
    perfis: 'Pricing · Controladoria', cobre: 'Registro 13',
    objetivo: 'Preço e volume por UF formam o denominador, e só a Controladoria troca a base.',
    pre: ['Custos cria «HML · Saídas».'],
    passos: [
      ['Como Pricing, aba Volumes e destinos, Água Mineral (PA-9003).', 'SP 300.000 a 1,30 · RJ 150.000 a 1,35 · GO 90.000 a 1,28. Média ponderada das saídas: 1,3106.'],
      ['Inclua MG com 60.000 a 1,40.', 'CI 57,6% (57,58%), alíquota 4%. Os pesos no volume e no valor somam 100%.'],
      ['Mude o preço de MG para 0,00.', 'Esperado: recusa ou aviso. Comportamento atual: aceito sem aviso. A média cai para 1,1795 e o CI sobe para 64,4%. Registre como defeito (ver nota).'],
      ['Volte MG para 1,40. Como Pricing, tente trocar a base do denominador.', 'Barrado: «definir base do denominador» pertence a Controladoria.'],
      ['Como Controladoria, escolha «Custo total da mercadoria».', 'CI 78,8% (78,76%), faixa «Equiparado a importado», alíquota 4%.'],
      ['Volte para «Média ponderada das saídas».', 'CI 57,6%.'],
    ],
    nota: 'Encontrado ao preparar este roteiro: volume negativo é recusado, mas preço zero é aceito e entra na média. Severidade sugerida: Alta, porque distorce o CI% sem nenhum sinal. Não foi corrigido: entra no registro de defeitos como os demais.',
    conhecido: 'atencao',
  },
  {
    id: 'CT-24', titulo: 'Comparação de cenários', dia: 'qua', hora: '13h30',
    perfis: 'Custos', cobre: 'Testes 9 e 10 · Registros 06 e 09',
    objetivo: 'Pôr cenários lado a lado e explicar a diferença até o insumo.',
    pre: ['Cenários «HML · Base», «HML · Lote» (CT-16) e «HML · Câmbio +10%» (CT-20).'],
    passos: [
      ['Tela Comparação. Selecione os três cenários.', 'Matriz com os três. Água Mineral: 58,0% · 39,5% · 61,7%.'],
      ['Confira a variação contra a ficha vigente (41,0%) na Água Mineral.', '+17,0 p.p. · −1,5 p.p. · +20,7 p.p. A célula do Lote aparece na cor da faixa «Nacional com conteúdo de importação».'],
      ['Produto em foco Água Mineral, cenário Lote: abra o detalhamento até o insumo.', 'Árvore com os componentes e a base de cada nível. O rótulo aparece substituído pelo Rótulo BOPP nacional, sem parcela importada.'],
      ['Tente pôr 11 cenários na seleção.', 'Recusado: a comparação aceita no máximo 10 cenários simultâneos.'],
      ['Na análise assistida, escolha «Recomendação executiva» e clique em «Analisar».', 'Texto com a síntese dos cenários em comparação e direcionamentos por área.'],
    ],
  },
  {
    id: 'CT-25', titulo: 'Conciliação com o Fiscal', dia: 'qua', hora: '15h30',
    perfis: 'Fiscal · Custos', cobre: 'Teste 10 · Registro 24',
    objetivo: 'Confrontar o simulador com casos reais já calculados e aprovados pelo Fiscal.',
    pre: ['Dois ou três produtos reais escolhidos pelo Fiscal até sexta, com o CI% aprovado e as premissas usadas (estrutura, custos, preços, câmbio).', 'Os dados reais desses produtos carregados no ambiente ou digitados num cenário. Com a carga de demonstração, este caso não se aplica.'],
    passos: [
      ['Crie «HML · Conciliação» com as premissas de cada caso.', 'Cenário com os dados do caso, conferidos com o Fiscal campo a campo.'],
      ['Para cada produto, anote o CI% do simulador e o do Fiscal na tabela abaixo.', 'Diferença até 0,1 p.p.: compatível. Acima disso: explicar a causa (base de custo, câmbio, regra de origem, valor aduaneiro, período).'],
      ['Para cada diferença explicada, marque se a causa é uma das divergências conhecidas (CT-18, CT-20, CT-21) ou algo novo.', 'Causa nova vira defeito no registro.'],
    ],
    tabela: true,
    nota: 'Divergência conhecida (parcial): não há rotina automática de conciliação. O confronto é feito à mão, caso a caso.',
    conhecido: 'parcial',
  },

  // ===================================================================== QUINTA
  {
    id: 'CT-26', titulo: 'Alertas, relatório e direcionamentos', dia: 'qui', hora: '08h30',
    perfis: 'Custos · Controladoria · Pricing', cobre: 'Registros 09 e 23',
    objetivo: 'Os alertas apontam o que exige ação, o relatório sai em PDF e cada área recebe seu encaminhamento.',
    pre: ['Cenário «HML · Lote» (CT-16).'],
    passos: [
      ['Tela Alertas, cenário «HML · Lote».', 'Sete alertas. Dois de reemissão exigida: IPA +7,5 p.p. (39,0% → 46,5%) e Weiss +6,5 p.p. (68,0% → 74,5%), acima do gatilho de 5 p.p. Três de mudança de faixa (IPA, Weiss e Água, esta de 41,0% para 39,5%). Dois de risco fiscal por CI acima de 40% (IPA e Weiss).'],
      ['Abra o Relatório do cenário e clique em «⤓ Exportar PDF».', 'PDF baixado, com cabeçalho do cenário, base de cálculo, resultados por produto, alertas e direcionamentos.'],
      ['Como Pricing, abra o mesmo relatório.', 'Abre: emitir relatório é permitido a todas as áreas.'],
      ['Como Controladoria, «＋ Registrar direcionamento»: área Compras, prioridade alta, produto Água Mineral, texto «Negociar o rótulo BOPP nacional para a Água Mineral».', 'Direcionamento listado com área, prioridade, autor, data e hora. O histórico do cenário registra a inclusão.'],
      ['Confira os direcionamentos automáticos.', 'Agrupados por área. Em Compras, por exemplo, a Weiss traz a sugestão de avaliar alternativa nacional para o Mosto IPA e a Garrafa Vidro, com a participação de cada um na parcela importada.'],
    ],
  },
  {
    id: 'CT-27', titulo: 'Congelar e consolidar', dia: 'qui', hora: '09h15',
    perfis: 'Controladoria · Custos', cobre: 'Registro 20',
    objetivo: 'Depois de congelado, nada muda; depois de consolidado, só uma nova versão continua a simulação.',
    pre: ['Cenário «HML · Lote», com o direcionamento do CT-26.'],
    passos: [
      ['Como Controladoria, aba Governança, «Congelar premissas» e confirme.', 'Status Congelado, com data, hora e usuário.'],
      ['Como Custos, tente substituir qualquer componente.', 'Recusado: o cenário está congelado e nenhuma edição é aceita. A mensagem orienta duplicar como nova versão.'],
      ['Como Controladoria, «✔ Consolidar para decisão».', 'Status Consolidado.'],
      ['Tente consolidar de novo.', 'Recusado: o cenário já foi consolidado, com data, hora e quem consolidou.'],
      ['Como Custos, duplique o cenário.', 'Nova versão (versão 2) em Rascunho. O original segue Consolidado.'],
      ['Abra o histórico do cenário original.', 'Eventos de criação, alteração em massa, direcionamentos, congelamento e consolidação, cada um com usuário e horário.'],
    ],
  },
];

const DIAS = {
  seg: { nome: 'Segunda-feira', data: '21/12', titulo: 'Fundamentos', horario: '08h30–17h30', saida: '17h00 · Saída do dia: ambiente aprovado, cálculo-base conferido e a primeira lista de defeitos.' },
  ter: { nome: 'Terça-feira', data: '22/12', titulo: 'Estrutura e governança', horario: '08h30–17h30', saida: '17h00 · Saída do dia: substituição, validação técnica, lote e perfis testados.' },
  qua: { nome: 'Quarta-feira', data: '23/12', titulo: 'Fiscal, câmbio e saídas', horario: '08h30–17h30', saida: '17h00 · Triagem final. À noite, janela de correção dos defeitos bloqueantes e altos.' },
  qui: { nome: 'Quinta-feira', data: '24/12', titulo: 'Fechamento', horario: '08h30–12h00', saida: '12h00 · Parecer de aceite.' },
};

module.exports = { CASOS, DIAS };
