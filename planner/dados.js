// Formulários: cada tipo de item tem nome, artigo e campos [chave, rótulo, tipo, extra]
// tipos de campo: texto, area, grana, data, hora, num, mes, link, dias, ou lista de opções. "!" no rótulo = obrigatório
const AREAS=['Pessoal','Trabalho','Faculdade','Saúde','Casa','Carreira'];
const CATS=['Moradia','Mercado','Transporte','Alimentação fora','Saúde','Educação','Lazer','Assinaturas','Roupas','Presentes','Outros'];
const RENDAS=['Salário','Freela','Benefícios','Venda','Reembolso','Outros'];
const CATV=['Passagens','Hospedagem','Alimentação','Transporte','Passeios','Compras','Outros'];
const FASES=['Pesquisa','Documentos','Idioma','Carreira','Dinheiro','Visto','Despedida e chegada'];
const STP=[['ideia','Ideias'],['fazendo','Fazendo'],['revisao','Revisando'],['publicado','No GitHub']];
const CRIT=[['c1','Vagas na área de dados'],['c2','Custo de vida'],['c3','Facilidade do visto'],['c4','Idioma'],['c5','Segurança']];
const NOTA=[['','Sem nota'],['1','1, ruim'],['2','2'],['3','3, ok'],['4','4'],['5','5, ótimo']];
const TIPOA=['Prova','Trabalho','Seminário','Projeto','Leitura','Data importante'];
const T={
 ev:['Compromisso',[['titulo','O quê!','texto'],['data','Dia!','data'],['area','Área',AREAS],['hora','Começa','hora'],['fim','Termina','hora'],['nota','Observações','area']]],
 task:['Tarefa',[['titulo','Tarefa!','texto'],['data','Dia (vazio = sem data)','data'],['area','Área',AREAS],['prio','Prioridade',[['','Normal'],['alta','Alta']]],['nota','Observações','area']]],
 meta:['Meta',[['titulo','Meta!','texto'],['ano','Ano!','num'],['mes','Período',[['','Ano todo'],...['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'].map((m,i)=>[String(i+1),m])]]]],
 habito:['Hábito',[['titulo','Hábito!','texto']]],
 fixa:['Conta fixa',[['titulo','Nome!','texto'],['tipo','Tipo',[['saida','Conta a pagar'],['entrada','Renda fixa']]],['valor','Valor por mês!','grana'],['dia','Dia do vencimento ou da cobrança!','num'],['card','Como é paga','pagcom'],['cat','Categoria',CATS],['ini','Começa em!','mes'],['fim','Termina em (opcional)','mes']]],
 mov:['Lançamento',[['tipo','Tipo',[['saida','Saída'],['entrada','Entrada']]],['valor','Valor!','grana'],['titulo','Descrição!','texto'],['data','Dia!','data'],['cat','Categoria',[...new Set([...CATS,...RENDAS])]],['forma','Forma',['Pix','Débito','Dinheiro','Boleto','Transferência']]]],
 compra:['Compra',[['titulo','O que comprar!','texto'],['valor','Preço estimado','grana'],['prio','Prioridade',[['preciso','Preciso'],['quero','Quero'],['um dia','Um dia']]],['data','Até quando','data'],['cat','Categoria',CATS],['link','Link','link'],['nota','Observações','area']]],
 cartao:['Cartão',[['titulo','Apelido do cartão!','texto'],['valor','Limite!','grana'],['fecha','Dia do fechamento!','num'],['vence','Dia do vencimento!','num']]],
 cc:['Compra no cartão',[['titulo','Descrição!','texto'],['card','Cartão!','cartoes'],['valor','Valor total!','grana'],['parc','Parcelas!','num'],['data','Dia da compra!','data'],['cat','Categoria',CATS]]],
 caixa:['Reserva',[['titulo','Nome da reserva!','texto'],['valor','Meta','grana'],['data','Até quando','data']]],
 aporte:['Movimento da reserva',[['tipo','Tipo',[['guardar','Guardar'],['resgatar','Resgatar']]],['valor','Valor!','grana'],['data','Dia!','data'],['p','Reserva!','caixas']]],
 materia:['Matéria',[['titulo','Nome da matéria!','texto'],['prof','Docente','texto'],['sala','Sala ou link','texto'],['dias','Dias de aula','dias'],['hora','Começa','hora'],['fim','Termina','hora'],['media','Média para passar','dec'],['maxf','Limite de faltas','num'],['nota','Observações','area']]],
 aval:['Entrega ou data',[['titulo','Título!','texto'],['tipo','Tipo',TIPOA],['p','Matéria','materias'],['data','Dia!','data'],['hora','Hora','hora'],['peso','Peso','dec'],['grau','Nota recebida','dec'],['nota','Observações','area']]],
 semestre:['Período de aulas',[['ini','Início das aulas','data'],['fim','Fim das aulas','data']]],
 proj:['Projeto',[['titulo','Nome do projeto!','texto'],['nota','Que pergunta ele responde?','area'],['st','Etapa',STP],['data','Prazo','data'],['stack','Ferramentas (SQL, Python…)','texto'],['base','Fonte dos dados','texto'],['link','Link do repositório','link']]],
 passo:['Passo',[['titulo','Passo!','texto'],['data','Prazo','data']]],
 pais:['País',[['titulo','País!','texto'],['cidade','Cidade de interesse','texto'],['visto','Caminho de visto','texto'],['valor','Custo mensal estimado (R$)','grana'],...CRIT.map(c=>[...c,NOTA]),['link','Link oficial de imigração','link'],['nota','Prós, contras e dúvidas','area']]],
 etapa:['Etapa da mudança',[['titulo','Etapa!','texto'],['fase','Fase',FASES],['data','Prazo','data'],['nota','Observações','area']]],
 doc:['Documento',[['titulo','Documento!','texto'],['st','Situação',[['falta','Falta providenciar'],['andamento','Em andamento'],['pronto','Pronto']]],['data','Validade','data'],['nota','Onde está, o que falta','area']]],
 custo:['Custo da mudança',[['titulo','Item!','texto'],['valor','Valor estimado (R$)!','grana'],['pago','Já pago (R$)','grana']]],
 plano:['Plano de mudança',[['titulo','Destino escolhido','texto'],['data','Data que quero me mudar','data'],['p','Reserva para a mudança','caixas']]],
 viagem:['Viagem',[['titulo','Destino!','texto'],['data','Ida!','data'],['fim','Volta!','data'],['nota','Observações','area'],...CATV.map((c,i)=>['o'+i,'Orçamento: '+c.toLowerCase(),'grana'])]],
 rot:['Parada do roteiro',[['titulo','O que fazer!','texto'],['data','Dia!','data'],['hora','Hora','hora'],['lugar','Lugar','texto'],['nota','Observações','area']]],
 gasto:['Gasto da viagem',[['titulo','Descrição!','texto'],['valor','Valor!','grana'],['cat','Categoria',CATV],['data','Dia','data']]],
 mala:['Item da mala',[['titulo','Item!','texto'],['cat','Grupo',['Documentos','Roupas','Higiene','Eletrônicos','Saúde','Outros']]]],
 res:['Reserva de viagem',[['titulo','O que está reservado!','texto'],['tipo','Tipo',['Passagem','Hospedagem','Ingresso','Seguro','Transporte']],['data','Dia','data'],['cod','Localizador','texto'],['link','Link','link']]]
};
const PASSOS=['Definir a pergunta de negócio','Encontrar e entender os dados','Limpar e tratar','Analisar com SQL','Criar os gráficos','Escrever o README','Publicar no GitHub'];
const MALA={Documentos:['Documento com foto','Passagens e reservas','Cartão e dinheiro','Seguro viagem'],Roupas:['Roupas para cada dia','Roupa íntima e meias','Casaco','Calçado confortável','Pijama'],Higiene:['Escova e pasta de dente','Desodorante','Protetor solar','Shampoo'],'Eletrônicos':['Carregador','Adaptador de tomada','Fones','Bateria portátil'],'Saúde':['Remédios de uso contínuo','Curativos']};
const MUDANCA={Pesquisa:['Listar de 2 a 4 países e comparar','Ler os requisitos de visto no site oficial','Calcular o custo de vida na cidade de interesse'],Documentos:['Conferir a validade do passaporte','Pedir certidões atualizadas','Separar diploma e histórico da faculdade','Ver quais documentos precisam de apostila e tradução juramentada'],Idioma:['Escolher a prova de idioma exigida','Montar rotina de estudo','Marcar a prova'],Carreira:['Traduzir o currículo','Deixar o LinkedIn em inglês','Publicar projetos de dados no GitHub','Pesquisar vagas que patrocinam visto'],Dinheiro:['Definir quanto guardar para os primeiros meses','Pesquisar como levar o dinheiro','Entender a saída fiscal do Brasil'],Visto:['Juntar os comprovantes','Agendar a solicitação','Contratar seguro saúde'],'Despedida e chegada':['Reservar moradia temporária','Comprar a passagem','Resolver contas e contratos no Brasil','Abrir conta e tirar documentos no destino']};

// Dados inventados do modo exemplo: ficam só na tela, nunca são salvos
function exemplo(hoje){
 const o=[],D=new Date(hoje+'T12:00'),Y=D.getFullYear(),p2=n=>String(n).padStart(2,'0');
 const dia=n=>{const d=new Date(D);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
 const mes=(n,d)=>{const x=new Date(Y,D.getMonth()+n,d||1,12);return x.getFullYear()+'-'+p2(x.getMonth()+1)+(d?'-'+p2(x.getDate()):'')};
 let n=0;const a=(t,x)=>{const id=x.id||'ex'+(++n);o.push({t,...x,id});return id};
 [['Reunião do grupo de estudos',0,'15:00','16:00','Faculdade'],['Consulta médica',1,'09:30','10:00','Saúde'],['Conversa sobre vaga de dados',3,'11:00','11:45','Carreira'],['Almoço em família',5,'12:30','','Pessoal'],['Aula de inglês',2,'19:00','20:00','Carreira'],['Aula de inglês',9,'19:00','20:00','Carreira'],['Dentista',-4,'08:00','','Saúde'],['Cinema',-2,'20:00','','Pessoal']].forEach(([titulo,d,hora,fim,area])=>a('ev',{titulo,data:dia(d),hora,fim,area}));
 [['Revisar JOIN e GROUP BY',0,'alta'],['Pagar a conta de luz',0],['Separar roupas para doar',0,'',1],['Atualizar o LinkedIn',1],['Comprar presente',2],['Enviar currículo',4,'alta'],['Lavar o tênis',-1],['Organizar fotos',null],['Ler artigo sobre modelagem',null]].forEach(([titulo,d,prio,done])=>a('task',{titulo,data:d===null?'':dia(d),prio:prio||'',done:!!done,area:'Pessoal'}));
 [['Publicar 4 projetos de dados',0],['Chegar ao inglês C1',0],['Juntar 6 meses de reserva',0],['Ler 12 livros',1]].forEach(([titulo,done])=>a('meta',{titulo,ano:Y,mes:'',done:!!done}));a('meta',{titulo:'Terminar o curso de SQL',ano:Y,mes:String(D.getMonth()+1)});
 ['Estudar SQL','Beber 2 L de água','Caminhar'].forEach((titulo,i)=>{const log={};for(let k=0;k<7;k++)if((k+i)%3)log[dia(-k)]=1;a('habito',{titulo,log})});
 const f0=mes(-11),pg=l=>{const x={};for(let i=-11;i<l;i++)x[mes(i)]=1;return x};
 [['Salário','entrada',4200,5,'Salário'],['Aluguel','saida',1100,10,'Moradia'],['Faculdade','saida',420,8,'Educação'],['Internet','saida',99.9,15,'Assinaturas'],['Luz','saida',145,20,'Moradia'],['Celular','saida',45,12,'Assinaturas'],['Academia','saida',89.9,5,'Saúde']].forEach(([titulo,tipo,valor,dia,cat],i)=>a('fixa',{titulo,tipo,valor,dia,cat,ini:f0,pagas:pg(i<4?1:0)}));
 for(let m=-11;m<=0;m++){const k=(m+12)*37%90;a('mov',{tipo:'saida',titulo:'Mercado',valor:520+k*2,data:mes(m,7),cat:'Mercado',forma:'Débito'});a('mov',{tipo:'saida',titulo:'Bilhete de transporte',valor:180+k,data:mes(m,3),cat:'Transporte',forma:'Pix'});a('mov',{tipo:'saida',titulo:'Restaurante',valor:90+k*2,data:mes(m,18),cat:'Alimentação fora',forma:'Pix'});if(m%3===0)a('mov',{tipo:'entrada',titulo:'Freela de planilha',valor:480+k*3,data:mes(m,14),cat:'Freela',forma:'Pix'})}
 const c1=a('cartao',{titulo:'Cartão principal',valor:4000,fecha:25,vence:5}),c2=a('cartao',{titulo:'Cartão da loja',valor:1500,fecha:10,vence:20});
 [['Streaming',39.9,18],['Armazenamento na nuvem',9.9,2]].forEach(([titulo,valor,dia])=>a('fixa',{titulo,tipo:'saida',valor,dia,card:c1,cat:'Assinaturas',ini:f0}));
 [['Notebook',2700,10,-3,c1,'Educação'],['Tênis',360,3,-1,c1,'Roupas'],['Curso de Power BI',240,2,-1,c1,'Educação'],['Farmácia',86.4,1,0,c1,'Saúde'],['Fones',299,5,-2,c2,'Lazer']].forEach(([titulo,valor,parc,m,card,cat])=>a('cc',{titulo,valor,parc,data:mes(m,9),card,cat}));
 [['Monitor',780,'preciso'],['Cadeira de escritório',650,'preciso'],['Livro de estatística',95,'quero'],['Mala de mão',320,'quero']].forEach(([titulo,valor,prio])=>a('compra',{titulo,valor,prio,cat:'Outros'}));
 const r1=a('caixa',{titulo:'Emergência',valor:12000}),r2=a('caixa',{titulo:'Mudança de país',valor:30000});
 for(let m=-11;m<=0;m++){a('aporte',{p:r1,tipo:m===-4?'resgatar':'guardar',valor:m===-4?400:350,data:mes(m,6)});a('aporte',{p:r2,tipo:'guardar',valor:300+(m+11)*15,data:mes(m,6)})}
 const sm=D.getMonth()<6?1:2;a('semestre',{id:'sem-'+Y+'-'+sm,ini:dia(-90),fim:dia(24)});
 const m=[['Banco de Dados',[1],'19:00','20:40',3],['Estatística',[2],'19:00','20:40',2],['Estrutura de Dados',[3],'19:00','20:40',5],['Engenharia de Software',[4],'20:50','22:30',0]].map(([titulo,dias,hora,fim,faltas])=>a('materia',{titulo,dias,hora,fim,faltas,maxf:10,media:6,ano:Y,sem:sm,prof:'',sala:'Lab '+(n%4+1)}));
 [['Prova 1','Prova',0,-30,4,8.5,1],['Prova 2','Prova',0,6,6],['Lista de probabilidade','Trabalho',1,-20,3,7,1],['Prova final','Prova',1,8,7],['Árvore binária em Python','Trabalho',2,4,5],['Prova 1','Prova',2,-25,5,6.5,1],['Apresentação do projeto','Seminário',3,11,5],['Rematrícula','Data importante',-1,16]].forEach(([titulo,tipo,i,d,peso,grau,done])=>a('aval',{titulo,tipo,p:i<0?'':m[i],data:dia(d),peso:peso||'',grau:grau??'',done:!!done,ano:Y,sem:sm}));
 [['Estoque farmacêutico','Quais itens vencem antes de girar?','fazendo','SQL, Power BI',3],['Atrasos de entrega','Que rota mais atrasa e por quê?','revisao','SQL, Python',6],['Preço dos remédios','Como os preços mudaram por região?','ideia','Python',0],['Gastos do mês','Para onde vai o dinheiro?','publicado','SQL',7]].forEach(([titulo,nota,st,stack,k],i)=>{const p=a('proj',{titulo,nota,st,stack,data:st==='publicado'?'':dia(12+i*9),base:i==2?'dados.gov.br':'Base fictícia'});PASSOS.forEach((s,j)=>a('passo',{p,titulo:s,ord:j,done:j<k}))});
 [['Portugal','Lisboa','Trabalho qualificado',7800,[3,3,4,5,5]],['Canadá','Toronto','Estudo com permissão de trabalho',12500,[5,2,3,4,5]],['Irlanda','Dublin','Estudo e trabalho',11800,[5,1,4,4,4]]].forEach(([titulo,cidade,visto,valor,c])=>a('pais',{titulo,cidade,visto,valor,...Object.fromEntries(c.map((x,i)=>['c'+(i+1),String(x)]))}));
 a('plano',{id:'plano',titulo:'Portugal',data:dia(560),p:r2});let q=0;for(const f in MUDANCA)MUDANCA[f].forEach((titulo,i)=>a('etapa',{titulo,fase:f,ord:q,done:q++<5,data:i===1&&q<14?dia(20+q*8):''}));
 [['Passaporte','pronto',2100],['Diploma e histórico','falta'],['Certidão de nascimento','andamento'],['Certificado de inglês','falta']].forEach(([titulo,st,d])=>a('doc',{titulo,st,data:d?dia(d):''}));
 [['Visto e taxas',1800,0],['Passagem',4200,0],['Três meses de custo de vida',23400,0],['Traduções e apostilas',900,250]].forEach(([titulo,valor,pago])=>a('custo',{titulo,valor,pago}));
 const v=a('viagem',{titulo:'Salvador',data:dia(38),fim:dia(43),o0:900,o1:1100,o2:600,o3:250,o4:350,o5:150});a('viagem',{titulo:'Buenos Aires',data:dia(190),fim:dia(196),o0:1600,o1:1500,o2:900,o4:500});
 [['Chegada e check-in',38,'14:00','Rio Vermelho'],['Pôr do sol no farol',38,'17:30','Farol da Barra'],['Pelourinho a pé',39,'09:00','Centro Histórico'],['Praia',40,'08:30','Itapuã'],['Mercado Modelo',41,'10:00','Comércio']].forEach(([titulo,d,hora,lugar])=>a('rot',{p:v,titulo,data:dia(d),hora,lugar}));
 [['Passagem de ida e volta',842,'Passagens'],['Sinal da pousada',400,'Hospedagem']].forEach(([titulo,valor,cat])=>a('gasto',{p:v,titulo,valor,cat,data:dia(-6)}));a('res',{p:v,titulo:'Voo de ida',tipo:'Passagem',data:dia(38),cod:'EXEMPLO'});a('res',{p:v,titulo:'Pousada, 5 noites',tipo:'Hospedagem',data:dia(38)});
 let k=0;for(const c in MALA)MALA[c].forEach(titulo=>a('mala',{p:v,titulo,cat:c,done:k++<4}));
 return o}
