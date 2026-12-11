'use strict';
const Journey=(()=>{
 const forms={
 persona:{title:'Sua história, sua mensagem',subtitle:'Consultoria 1 · Diagnóstico e mapa de persona',intro:'Vamos conhecer o que você carrega, quem deseja alcançar e o que precisa ganhar clareza. Responda com suas próprias palavras. Não inclua senhas, dados bancários ou histórias identificáveis de terceiros.',sections:[
 ['Sua essência',[
 ['story','Quais acontecimentos da sua história explicam a mensagem que você deseja compartilhar?',true],
 ['message','Se sua leitora pudesse guardar uma única mensagem sua, qual seria?',true],
 ['why_now','Por que você deseja desenvolver esse projeto agora?'],
 ['authority','Quais experiências, formações e trabalhos sustentam o que você ensina? Dê exemplos verificáveis.'],
 ['values','Quais valores e limites você não quer negociar na sua comunicação?']]],
 ['Quem você deseja alcançar',[
 ['audience','Quem é a pessoa que mais precisa dessa mensagem? Descreva o contexto de vida dela.',true],
 ['pains','Quais são as três principais dores dela? Quais palavras ela usa para falar dessas dores?',true],
 ['desires','O que ela deseja viver, resolver ou construir?'],
 ['objections','O que costuma impedir essa pessoa de buscar ajuda, comprar ou agir?'],
 ['evidence','O que você já ouviu diretamente de pessoas reais? Separe relatos observados de suposições.']]],
 ['Transformação e oferta',[
 ['before','Como essa pessoa chega até você hoje?'],
 ['after','Que mudança realista seu trabalho pode apoiar? O que ele não promete?',true],
 ['offers','Quais serviços, livros, produtos ou mentorias você oferece hoje?'],
 ['journey','Como as pessoas descobrem seu trabalho e chegam à contratação?']]],
 ['Sua presença hoje',[
 ['instagram','Qual é o @ ou endereço do seu Instagram?'],
 ['bio','Cole sua bio atual e liste seus destaques.'],
 ['content_evidence','Quais três conteúdos representam melhor seu trabalho? Inclua links, textos ou métricas disponíveis.'],
 ['references','Quais referências você admira? O que deseja preservar de diferente na sua própria voz?']]],
 ['Direção para os próximos meses',[
 ['goals','Quais são suas três prioridades para os próximos 90 dias?',true],
 ['resources','Quanto tempo, quais recursos e qual equipe você tem para executar o plano?'],
 ['questions','O que você mais precisa esclarecer na primeira consultoria?']]]]},
 positioning:{title:'Da mensagem ao posicionamento',subtitle:'Consultoria 2 · Estratégia e comunicação',intro:'Aqui vamos conectar sua mensagem ao livro, à sua presença e às ofertas. A análise do Instagram usa os materiais e as evidências disponibilizados; informar o @ não dá acesso automático ao perfil.',sections:[
 ['Mensagem e livro',[
 ['book','Qual é o título provisório do livro ou o nome do projeto?',true],
 ['thesis','Qual é a tese central? O que você deseja que a leitora compreenda de uma nova forma?',true],
 ['reader','Quem é a leitora ideal e qual transformação realista a obra propõe?',true],
 ['framework','Você já usa um método próprio? Descreva etapas e exemplos; se ainda não existe, diga isso.'],
 ['differentiation','O que diferencia sua abordagem e quais histórias próprias você autoriza utilizar?']]],
 ['Voz e narrativa',[
 ['voice','Como sua comunicação deve soar? Quais palavras usar e evitar?'],
 ['narratives','Quais temas e narrativas precisam aparecer com frequência?'],
 ['boundaries','Que assuntos, imagens ou histórias não devem ser publicados?']]],
 ['Instagram e jornada de conteúdo',[
 ['instagram','Qual é seu Instagram?'],
 ['profile_material','Cole a bio, os destaques e os textos dos posts fixados atuais.'],
 ['evidence','Inclua links, capturas ou resultados dos conteúdos que deseja analisar.'],
 ['content','Quais perguntas você mais recebe do público?'],
 ['formats','Quais formatos você consegue produzir com constância?']]],
 ['Oferta, lançamento e execução',[
 ['ecosystem','Quais produtos, mentorias, serviços ou comunidades se conectam ao livro?'],
 ['cta','Qual é a principal ação que a pessoa deve tomar depois de conhecer seu perfil?'],
 ['launch','Existe data de lançamento? Em qual fase o projeto está?'],
 ['goals','Quais resultados você deseja acompanhar nos próximos 90 dias?',true],
 ['resources','Qual é a frequência sustentável, quem participa e quais recursos estão disponíveis?']]]]},
 editorial:{title:'A mensagem que vai ganhar páginas',subtitle:'Briefing editorial · Arquitetura do livro',intro:'Este briefing prepara a arquitetura editorial e não representa uma terceira consultoria. Envie o manuscrito na área Arquivos. A arquitetura será desenvolvida e revisada pela AEON conforme o serviço contratado.',sections:[
 ['Identidade da obra',[
 ['book','Qual é o título provisório? Há sugestões de subtítulo?',true],
 ['message','Qual mensagem central sustenta a obra?',true],
 ['reader','Para quem este livro é escrito?',true],
 ['transformation','Como a leitora começa e como você deseja que ela termine a leitura?',true],
 ['purpose','Qual é o objetivo editorial e qual é seu objetivo como autora?']]],
 ['O material que já existe',[
 ['stage','Qual é o estágio atual: ideia, anotações, capítulos ou manuscrito completo?'],
 ['existing','Quais conteúdos, histórias e capítulos já existem?'],
 ['structure','Há blocos ou uma sequência que você considera importante?'],
 ['gaps','O que está faltando, repetido ou difícil de aprofundar?'],
 ['sources','Quais referências, citações e traduções precisam ser verificadas?']]],
 ['Experiência de leitura',[
 ['voice','Que voz e linguagem deseja preservar?'],
 ['opening','Que cena, pergunta ou tensão poderia abrir o livro?'],
 ['practice','Haverá exercícios, perguntas, oração ou aplicação? Explique a função desses recursos.'],
 ['ending','Que compreensão e próximo passo devem ficar ao final?'],
 ['derivatives','Quais desdobramentos fazem sentido: palestra, mentoria, curso ou comunidade?'],
 ['limits','Existem histórias sensíveis, autorizações ou limites que a equipe precisa conhecer?']]]]}
 };
 const questions=kind=>(forms[kind]?.sections||[]).flatMap(([,qs])=>qs);
 const count=(kind,a)=>questions(kind).filter(([key])=>String(a[key]||'').trim()).length;
 function validate(kind,answers){if(!forms[kind])throw Error('Formulário inválido.');for(const [key,label,required]of questions(kind)){const v=String(answers[key]||'').trim();if(required&&!v)throw Error('Responda: '+label);if(v.length>6000)throw Error('Use até 6 mil caracteres por resposta.');}return true;}
 function summary(kind,answers){return forms[kind].sections.map(([name,qs])=>name.toUpperCase()+'\n'+qs.map(([k,q])=>q+'\n'+(String(answers[k]||'').trim()||'Não informado.')).join('\n\n')).join('\n\n');}
 function persona(answers,name){return `MAPA DE PERSONA · ${name}\nBase: respostas da cliente. Relatos abaixo são informações declaradas, ainda sem validação independente.\n\nMENSAGEM E CONTEXTO\n${answers.message||'A aprofundar.'}\n${answers.story||''}\n\nPÚBLICO DECLARADO\n${answers.audience||'A aprofundar.'}\n\nDORES E LINGUAGEM\n${answers.pains||'A aprofundar.'}\n\nDESEJOS\n${answers.desires||'A aprofundar.'}\n\nOBJEÇÕES E BARREIRAS\n${answers.objections||'A aprofundar.'}\n\nEVIDÊNCIAS INFORMADAS\n${answers.evidence||'Ainda não foram fornecidas evidências de entrevistas ou conversas.'}\n\nTRANSFORMAÇÃO E LIMITES\n${answers.after||'A aprofundar.'}\n\nAUTORIDADE DECLARADA\n${answers.authority||'A verificar com a cliente.'}\n\nHIPÓTESES PARA VALIDAR NA CONSULTORIA\n• Qual segmento do público tem maior aderência à mensagem?\n• Quais dores aparecem em conversas reais, com maior frequência?\n• Qual transformação é sustentada pela experiência e pelo escopo?\n• Qual objeção precisa ser respondida antes da oferta?\n\nPRIORIDADES DECLARADAS PARA 90 DIAS\n${answers.goals||'A definir.'}\n\nDECISÕES DA CONSULTORIA\nRegistrar após o encontro: persona prioritária, evidências confirmadas, hipóteses descartadas, responsáveis e próximos passos.\n\nEste mapa organiza as respostas; não é uma auditoria automática nem uma estratégia concluída.`;}
 function positioning(answers,name){return `ESTRATÉGIA DE POSICIONAMENTO · ${name}\nDocumento de trabalho para a consultoria 2. Complete as decisões e revise antes de liberar.\n\n1. TESE E DIREÇÃO\nObra: ${answers.book||'A definir'}\n${answers.thesis||'Tese a desenvolver.'}\n\n2. LEITORA E PROMESSA RESPONSÁVEL\n${answers.reader||'A aprofundar.'}\n\n3. DIFERENCIAIS E FRAMEWORK\n${answers.differentiation||'A aprofundar.'}\n${answers.framework||'Método autoral a validar; não presumir que já existe.'}\n\n4. AUDITORIA COM EVIDÊNCIAS\nPerfil informado: ${answers.instagram||'Não informado.'}\n${answers.profile_material||'Materiais do perfil pendentes.'}\n${answers.evidence||'Evidências pendentes.'}\nSeparar em cada achado: trecho observado, interpretação, hipótese e ação.\n\n5. BIO E DESTAQUES\nDefinir: quem ajuda, em qual transformação, evidência verificável e uma chamada para ação.\nCTA informado: ${answers.cta||'A definir.'}\nPreparar três opções de bio; selecionar uma com a cliente.\nDestaques: Comece aqui · Livro · Sobre · Conteúdos · Como trabalhar comigo, ajustados à oferta.\n\n6. NARRATIVA E VOZ\n${answers.narratives||'Narrativa central e narrativas satélites a desenvolver.'}\n${answers.voice||'Tom de voz a definir.'}\nLimites: ${answers.boundaries||'Validar antes de publicar.'}\n\n7. TRÊS POSTS FIXADOS\n• Quem sou e por que esta mensagem existe: história autorizada, tese, convite.\n• Para quem é esta mensagem: contexto da leitora, dores, transformação responsável.\n• Como caminhar comigo: livro/oferta, funcionamento, limites, próxima ação.\nDesenvolver capa, slides, legenda e CTA de cada peça.\n\n8. LINHA EDITORIAL DE 90 DIAS\nMês 1: clareza e reconhecimento da mensagem; testar linguagem com o público.\nMês 2: aprofundamento, histórias autorizadas e perguntas recorrentes.\nMês 3: conexão entre mensagem, livro e oferta; avaliar os sinais observados.\nAjustar datas e volume aos recursos declarados: ${answers.resources||'A definir.'}\n\n9. VÍDEOS E LANÇAMENTO\nFase informada: ${answers.launch||'A definir.'}\nPré: por que o livro existe, para quem é, bastidores e perguntas.\nLançamento: mensagem central, trecho autorizado e convite de leitura.\nPós: aplicações, conversas com leitoras e aprofundamentos sem inventar depoimentos.\nDesenvolver gancho, roteiro, cenas, legenda e CTA de cada vídeo.\n\n10. ECOSSISTEMA, EXECUÇÃO E MÉTRICAS\n${answers.ecosystem||'Desdobramentos a validar.'}\nMetas declaradas: ${answers.goals||'A definir.'}\nRegistrar calendário, responsáveis, aprovações e indicadores.\n\nEste documento é uma estrutura personalizada com dados declarados; a análise e a redação estratégica precisam de revisão da AEON.`;}
 function parseSchedule(text,total){const lines=String(text).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(!lines.length||lines.length>37)throw Error('Informe de 1 a 37 linhas.');const rows=lines.map((line)=>{const [date,value,method='Pix']=line.split(';').map(x=>x.trim());const amount=Number((value||'').replace(',','.'));if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(amount)||amount<=0||Math.round(amount*100)!==amount*100&&Math.abs(Math.round(amount*100)-amount*100)>0.00001)throw Error('Use: AAAA-MM-DD; valor; Pix.');const d=new Date(date+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date)throw Error('Vencimento inválido.');if(!['Pix','Cartão','Transferência','Boleto','Dinheiro','Outro'].includes(method))throw Error('Forma de pagamento inválida.');return {due_date:date,amount,method};});if(rows.reduce((s,r)=>s+Math.round(r.amount*100),0)!==Math.round(Number(total)*100))throw Error('A soma precisa corresponder ao valor total contratado.');return rows;}
 function balance(rows){return rows.filter(r=>r.status!=='Cancelado').reduce((s,r)=>s+Math.max(0,Math.round(Number(r.amount)*100)-Math.round(Number(r.paid_amount)*100)),0)/100;}
 function reminder(client,part,plan){if(['Pago','Cancelado'].includes(part.status)||Number(part.paid_amount)>=Number(part.amount))throw Error('Esta parcela não deve receber lembrete.');const amount=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(part.amount)-Number(part.paid_amount));return `Olá, ${client.name.split(' ')[0]}! Tudo bem? Passando para lembrar do pagamento de ${amount}, referente a ${plan.title}, parcela ${part.installment_number+1}, com vencimento em ${part.due_date.split('-').reverse().join('/')}. Se já realizou o pagamento, envie o comprovante para conferirmos. Obrigada pela parceria! Equipe AEON`;}
 function readableText(value){const text=String(value??'');return /\\{1,2}n\\{1,2}n/.test(text)?text.replace(/\\+n/g,'\n'):text;}
 return {readableText,forms,questions,count,validate,summary,persona,positioning,parseSchedule,balance,reminder};
})();
if(typeof module!=='undefined')module.exports=Journey;
