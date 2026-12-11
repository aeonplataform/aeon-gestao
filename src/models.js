'use strict';
const AEON_MODELS=[
 {kind:'contract_template',title:'Contrato editorial AEON · duas consultorias · minuta v1',status:'Em revisão',payload:{model_key:'aeon_editorial_contract_v1',legal_review_required:true},body:`MINUTA PARA REVISÃO — CONTRATO DE PRESTAÇÃO DE SERVIÇOS EDITORIAIS

CONTRATADA: {{contratada}}.
CONTRATANTE: {{cliente}}, documento {{documento}}, endereço {{endereco}}.
OBRA OU PROJETO: {{livro}}.

1. OBJETO E ESCOPO
A AEON prestará os serviços descritos a seguir, sem cessão automática dos direitos autorais da obra.
Escopo: {{escopo}}
Entregáveis e quantidades: {{entregaveis}}
Especificações editoriais, impressão e entrega: {{especificacoes}}
Serviços, tiragens, canais, frete e atividades não incluídos expressamente dependem de orçamento e aceite adicionais por escrito.

2. DUAS CONSULTORIAS
O projeto editorial inclui exatamente duas consultorias no total, ainda que abranja mais de um livro: (1) diagnóstico, mensagem e mapa de persona; (2) estratégia de posicionamento e comunicação relacionada à obra. A arquitetura editorial é uma entrega própria do escopo, não uma terceira consultoria. Datas, duração e forma dos encontros: {{encontros}}. A produção recorrente de artes, gestão de redes sociais, tráfego e postagem automática somente integram a contratação se descritas no escopo.

3. PRAZOS, ETAPAS E APROVAÇÕES
Cronograma: {{prazo}}
Condições para início: {{inicio}}
Prazos de envio e aprovação pela contratante: {{aprovacoes}}
Revisões incluídas e seus limites: {{revisoes}}
O cronograma depende do recebimento dos materiais, pagamentos e aprovações previstos. Alterações de escopo, atraso de materiais e impedimentos deverão ser registrados e ter seus impactos e novos prazos comunicados por escrito. A falta de resposta não vale como aprovação de capa, texto, impressão ou despesa.

4. INVESTIMENTO E PAGAMENTO
Valor total: {{valor}}
Condições exatas, entrada, número de parcelas, vencimentos e meios de pagamento: {{pagamento}}
Qualquer mudança de preço ou condição depende de acordo expresso. Os pagamentos serão comprovados e vinculados ao projeto.

5. OBRIGAÇÕES DAS PARTES E DIREITOS AUTORAIS
A AEON executará as entregas acordadas, manterá os materiais protegidos e apresentará as etapas para revisão. A contratante fornecerá informações, textos e autorizações de uso que estejam sob sua responsabilidade e revisará os materiais nos prazos acordados. Citações, imagens e relatos de terceiros exigem as autorizações e verificações cabíveis. A contratante conserva os direitos autorais de sua obra; a autorização de uso à AEON limita-se à execução contratada. Divulgação de trechos, imagem da autora, depoimentos ou dados pessoais em portfólio depende de autorização específica. Vendas, audiência, alcance ou resultados financeiros não são garantidos.

6. ATRASO DE PAGAMENTO
Sobre o saldo vencido, quando legalmente cabível, poderão incidir multa de 2%, juros simples de 1% ao mês calculados proporcionalmente aos dias de atraso e atualização pelo índice {{indice_correcao}}, observados os limites legais e sem duplicidade de encargos. Após 15 dias de atraso, mediante notificação escrita, a AEON poderá suspender os serviços afetados e apresentar a readequação do cronograma. Após 30 dias de atraso, poderá comunicar a rescisão e apurar os valores efetivamente devidos na forma da cláusula seguinte. Não há cobrança automática de serviços futuros não executados apenas em razão da rescisão.

7. CANCELAMENTO E APURAÇÃO POR ETAPA
Preservam-se os direitos legais da contratante, inclusive o direito de arrependimento e as restituições devidas nas hipóteses em que a legislação os assegurar. Fora dessas hipóteses, antes do início dos trabalhos, eventual retenção por custos administrativos deverá ser justificada, comprovada e proporcional, limitada a 10% do valor contratado, sujeita à legislação aplicável. Após o início, as partes apurarão os serviços efetivamente executados, as etapas entregues e os custos de terceiros comprovados, autorizados e não recuperáveis. A AEON apresentará demonstrativo e documentos de suporte; o saldo pago que exceder os valores legitimamente devidos será devolvido. Não há perda integral automática dos valores pagos nem vencimento antecipado de serviços futuros não executados. Prazo e forma da prestação de contas e devolução: {{acerto_rescisao}}.

8. INATIVIDADE E ABANDONO
Se a contratante deixar de enviar materiais ou aprovações necessários por mais de 90 dias contados do recebimento comprovado de notificação formal, a AEON poderá suspender a execução, apresentar novo cronograma ou comunicar o encerramento. A notificação identificará a pendência e o prazo de regularização. Eventual encerramento terá a apuração proporcional prevista na cláusula 7; a inatividade não transfere direitos autorais nem autoriza retenção integral automática. Uma retomada dependerá da disponibilidade e de novo acordo de cronograma e, quando cabível, orçamento aceito pelas partes.

9. CONFIDENCIALIDADE, DADOS E FERRAMENTAS
As partes limitarão o acesso a manuscritos e dados pessoais à execução do atendimento, respeitando os deveres legais e as autorizações aplicáveis. Reuniões somente serão gravadas ou transcritas com a ciência e autorização necessárias. O uso de ferramentas de IA com materiais da contratante deverá seguir as condições e autorizações específicas acordadas; a saída será revisada pela equipe. Não é admitido publicar materiais confidenciais por padrão.

10. COMUNICAÇÃO, ALTERAÇÕES E ASSINATURA
Canal para comunicações e notificações: {{comunicacao}}
Condições específicas adicionais: {{adicionais}}
Mudanças de escopo, valores e prazos exigem registro e aceite das partes. A resolução de controvérsias observará a legislação e o foro legalmente competente, inclusive as garantias aplicáveis à consumidora. A assinatura será realizada pelo meio acordado, mantendo evidências de autoria, integridade e aceite.

Local e data: {{local_data}}
CONTRATANTE: {{cliente}}
CONTRATADA: {{contratada}}

Este é um modelo de trabalho. Preencha todos os campos e submeta a minuta à revisão jurídica antes de adotá-la como contrato padrão.`},
 {kind:'proposal_template',title:'Proposta editorial AEON · livro e duas consultorias',status:'Aprovado',body:'Escopo-base para personalização. Confirme especificações, quantidade de livros, páginas, exemplares, revisões, encontros, cronograma, frete e pagamento em cada proposta.',payload:{model_key:'aeon_editorial_proposal_v1',service:'Livro',scope:'Discernimento da mensagem e acompanhamento editorial conforme o estágio do material. Arquitetura editorial como entrega própria. Exatamente duas consultorias no total: diagnóstico e mapa de persona; estratégia de posicionamento. Produção editorial e lançamento apenas nos itens expressamente contratados.',deliverables:'Mapa da mensagem e mapa de persona\nArquitetura editorial: tese, leitora, transformação, blocos e sumário comentado\nConsultoria 1 · Diagnóstico e persona\nConsultoria 2 · Estratégia de posicionamento\nDemais entregáveis editoriais: preencher quantidades, formatos, revisões e responsabilidades.',timeline:'Preencher duração, início condicionado aos materiais, prazos de cada etapa e datas de aprovação.',limits:'Duas consultorias no total do projeto. Serviços adicionais dependem de orçamento e aceite. Não há garantia de vendas. Produção de artes, gestão de Instagram, tiragem, ISBN, impressão e frete somente se incluídos expressamente.'}},
 {kind:'knowledge',title:'Padrão AEON · Arquitetura editorial completa',status:'Aprovado',payload:{model_key:'aeon_architecture_standard_v1'},body:`ARQUITETURA EDITORIAL AEON
1. Identidade: título e subtítulo provisórios, categoria, objetivo editorial, objetivo da autora e estágio do material.
2. Mensagem: tese central, promessa responsável, limites, diferenciais e o que esta obra não pretende resolver.
3. Leitora: contexto de chegada, necessidades, dúvidas e transformação de A para B.
4. Inventário: trechos existentes, histórias autorizadas, referências a verificar, repetições e lacunas.
5. Jornada: blocos com funções distintas e progressão lógica. O número de blocos e capítulos depende da obra.
6. Sumário comentado: título provisório, pergunta central, objetivo, conteúdo existente e conteúdo a desenvolver por capítulo.
7. Ficha de capítulo: abertura, ideia central, história, ensino, evidência ou referência, aplicação, síntese e ponte para o seguinte.
8. Abertura e encerramento: tensão que apresenta a promessa; síntese e próximo passo coerentes com a transformação.
9. Aprofundamento: perguntas específicas por capítulo, prioridades e tarefas da autora.
10. Títulos: alternativas justificadas pela tese, pelo público e pela clareza, sem promessa infundada.
11. Desdobramentos: possíveis conteúdos, palestras, produtos e mentorias; separar possibilidades de itens contratados.
12. Revisão: cada capítulo tem função? A progressão está clara? Citações e permissões foram verificadas? A voz da autora foi preservada?
Saída: leitura crítica + mapa da jornada + sumário comentado + fichas de capítulo + lacunas + plano de aprofundamento.
O material recebido é fonte, não autorização para inventar histórias, testemunhos ou citações.`},
 {kind:'knowledge',title:'Padrão AEON · Duas consultorias e posicionamento',status:'Aprovado',payload:{model_key:'aeon_consulting_standard_v1'},body:`CONSULTORIA 1 · DIAGNÓSTICO E MAPA DE PERSONA
Entrada: briefing respondido, história, mensagem, ofertas e evidências do perfil fornecidas.
Entrega: mensagem central; público declarado; dores, desejos e objeções; evidências; hipóteses a validar; achados do perfil; prioridades de 30 dias; decisões e próximos passos.
Separar sempre informação declarada, evidência observada e interpretação.

CONSULTORIA 2 · ESTRATÉGIA DE POSICIONAMENTO
Entrada: diagnóstico, materiais do perfil, mensagem e livro, fase do projeto e recursos disponíveis.
Entrega: posicionamento; promessa responsável; diferenciais; narrativa central e satélites; framework autoral quando sustentado; três opções de bio; destaques; três posts fixados com roteiro; pilares; quadros; linha editorial de 90 dias; vídeos de pré e pós-lançamento; calendário; métricas; plano de ação.
Por peça: objetivo, pilar, gancho, roteiro ou slides, legenda, CTA, responsável e data planejada.
A arquitetura do livro é uma entrega editorial separada. Marketing recorrente e publicação exigem contratação e integração próprias.`}
];
