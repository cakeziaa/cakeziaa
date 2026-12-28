{
// ---------- utilidades ----------
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d||1,12)};
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const hoje=()=>iso(new Date());
const mais=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const mm=(ym,n)=>{const d=D(ym+'-01');d.setMonth(d.getMonth()+n);return iso(d).slice(0,7)};
const ult=ym=>{const d=D(mm(ym,1)+'-01');d.setDate(0);return d.getDate()};
const dm=(ym,dia)=>ym+'-'+p2(Math.min(Math.max(1,+dia||1),ult(ym)));
const dif=(a,b)=>Math.round((D(b)-D(a))/864e5);
const F=(s,o)=>D(s).toLocaleDateString('pt-BR',o),cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const curta=s=>F(s,{day:'numeric',month:'short'}).replace('.','').replace(' de ',' ');
const nmes=ym=>cap(F(ym+'-01',{month:'long',year:'numeric'}));
const m3=ym=>F(ym+'-01',{month:'short'}).replace('.','');
const R$=(v,c)=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:c||Math.round(v*100)%100?2:0,maximumFractionDigits:c||Math.round(v*100)%100?2:0});
const R0=v=>Math.round(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const pl=(n,a,b)=>n+' '+(n===1?a:b);
const soma=(l,f)=>l.reduce((a,x)=>a+(+f(x)||0),0);
const pct=(a,b)=>b>0?Math.round(a/b*100):0;
const num=s=>{s=String(s).replace(/[R$\s]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return s===''?NaN:Number(s)};
const quando=s=>{const n=dif(hoje(),s);return n===0?'hoje':n===1?'amanhã':n===-1?'ontem':n>0?'em '+n+' dias':'há '+-n+' dias'};
const DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const uid=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const IC={capa:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9v6M14.5 9v6"/>',planner:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',financas:'<path d="M4 20h16M7 16v-4M12 16V6M17 16V9"/>',governanca:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',faculdade:'<path d="M2 9l10-5 10 5-10 5zM6 11.500v5c3 2.500 9 2.500 12 0v-5M22 9v6"/>',projetos:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>',viagens:'<path d="M21 3L3 10.500l7 3.500 3.500 7z"/><path d="M10 14L21 3"/>',estante:'<path d="M4 4h4.500v16H4zM8.500 7H13v13H8.500zM14.500 6.800l3.600-1 3.400 13.200-3.600 1z"/>',mais:'<path d="M12 5v14M5 12h14"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',esq:'<path d="M14.500 6l-6 6 6 6"/>',dir:'<path d="M9.500 6l6 6-6 6"/>',busca:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',lapis:'<path d="M4 20l1-4L16.500 4.500l3 3L8 19z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const SEC=[['planner','Planner'],['financas','Finanças'],['governanca','Governança mundial'],['faculdade','Faculdade'],['projetos','Projetos'],['viagens','Viagens'],['estante','Estante']];

// ---------- estado e gravação ----------
let real=new Map,demo=null,pronto=false,col=null,local=false,sujo=false,erro='';
const V={rota:'capa',pv:'mes',d:hoje(),fin:'resumo',ym:hoje().slice(0,7),fy:+hoje().slice(0,4),fs:+hoje().slice(5,7)<7?1:2,proj:'',via:'',vt:'roteiro',gt:'plano',eo:'Tudo',ey:+hoje().slice(0,4)};
const S=()=>demo||real;
const L=(t,f)=>[...S().values()].filter(x=>x.t===t&&(!f||f(x)));
const um=id=>S().get(id);
// Fila única de gravação. "pend" guarda o que ainda não chegou ao banco, para uma
// atualização vinda dele não apagar da tela o que acabou de ser digitado.
const pend=new Map;let fila=Promise.resolve();
function grava(id){
 if(demo)return;
 if(local){try{localStorage.setItem('planner-kezia',JSON.stringify([...real.values()]))}catch{aviso('Este navegador não deixou salvar.')}return}
 if(!col)return;
 const x=real.get(id)||null;pend.set(id,x);
 fila=fila.then(async()=>{
  if(pend.get(id)!==x)return; // já existe uma versão mais nova na fila
  for(let i=0;;i++)try{if(!x)await col.doc(id).delete();else{const{id:_,...b}=x;await col.doc(id).set(JSON.parse(JSON.stringify(b)))}break}
  catch(er){if(i<3&&/unavailable|resource_exhausted/.test(er?.code))await new Promise(k=>setTimeout(k,800*2**i));else throw er}
  if(pend.get(id)===x)pend.delete(id);
 }).catch(()=>{erro='Uma alteração não foi salva. Confira a conexão e edite o item de novo.';faixa()});
}
const pode=()=>demo||pronto||(aviso('Ainda conectando. Tente de novo em instantes.'),false);
function put(x){if(!pode())return false;if(!x.id)x.id=uid();S().set(x.id,x);grava(x.id);render(true);return x.id}
function varios(l){if(!pode())return;l.forEach(x=>{x.id=x.id||uid();S().set(x.id,x);grava(x.id)});render(true)}
function del(id){
 if(!pode())return;
 const fora=[...S().values()].filter(x=>x.id===id||x.t!=='fixa'&&x.card===id||x.p===id&&x.t!=='plano'&&x.t!=='aval'||x.p===id&&um(id).t==='materia');
 const solta=L('fixa',x=>x.card===id);solta.forEach(x=>{S().set(x.id,{...x,card:'cartao'});grava(x.id)});
 fora.forEach(x=>{S().delete(x.id);grava(x.id)});if(V.proj===id)V.proj='';if(V.via===id)V.via='';render(true);
 aviso(fora.length>1?`Excluído com ${pl(fora.length-1,'item ligado','itens ligados')}.`:'Item excluído.',()=>varios([...fora,...solta]));
}
let tt;function aviso(m,desfaz){const t=$('#toast');t.innerHTML=`<div><span>${e(m)}</span>${desfaz?'<button>Desfazer</button>':''}</div>`;if(desfaz)t.querySelector('button').onclick=()=>{desfaz();t.innerHTML=''};clearTimeout(tt);tt=setTimeout(()=>t.innerHTML='',desfaz?8000:4000)}
function faixa(){$('#aviso').innerHTML=demo?`<div><span>Você está vendo dados inventados. Nada aqui é salvo.</span><button data-a="demo">Ir para o meu planner</button></div>`:erro?`<div><span>${e(erro)}</span></div>`:''}

// ---------- agenda ----------
function feriados(Y){
 const a=Y%19,b=Y/100|0,c=Y%100,d=b>>2,g=b%4,f=(b+8)/25|0,h=(19*a+b-d-((b-f+1)/3|0)+15)%30,i=c>>2,k=c%4,l=(32+2*g+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114,P=Y+'-'+p2(n/31|0)+'-'+p2(n%31+1);
 return[[Y+'-01-01','Confraternização Universal'],[mais(P,-47),'Carnaval'],[mais(P,-2),'Sexta-feira Santa'],[P,'Páscoa'],[Y+'-04-21','Tiradentes'],[Y+'-05-01','Dia do Trabalho'],[mais(P,60),'Corpus Christi'],[Y+'-09-07','Independência'],[Y+'-10-12','N. Sra. Aparecida'],[Y+'-11-02','Finados'],[Y+'-11-15','Proclamação da República'],[Y+'-11-20','Consciência Negra'],[Y+'-12-25','Natal']]}
const memo={};
function idx(Y){
 if(memo[Y])return memo[Y];const M=new Map,dentro=s=>s&&s.slice(0,4)==Y;
 const a=(d,k,titulo,x={})=>{if(dentro(d)){if(!M.has(d))M.set(d,[]);M.get(d).push({k,titulo,hora:'',...x})}};
 feriados(Y).forEach(([d,t])=>a(d,'fer',t));
 L('ev').forEach(x=>a(x.data,'ev',x.titulo,{id:x.id,hora:x.hora,fim:x.fim,sub:x.area}));
 L('task').forEach(x=>a(x.data,'task',x.titulo,{id:x.id,chk:1,ok:x.done,alta:x.prio}));
 L('aval').forEach(x=>a(x.data,'fac',x.titulo,{id:x.id,hora:x.hora,chk:1,ok:x.done,sub:[x.tipo,um(x.p)?.titulo].filter(Boolean).join(', ')}));
 L('proj',x=>x.st!=='publicado').forEach(x=>a(x.data,'proj','Prazo: '+x.titulo,{id:x.id}));
 L('passo').forEach(x=>a(x.data,'proj',x.titulo,{id:x.id,chk:1,ok:x.done,sub:um(x.p)?.titulo}));
 L('etapa').forEach(x=>a(x.data,'gov',x.titulo,{id:x.id,chk:1,ok:x.done,sub:'Mudança'}));
 L('plano').forEach(x=>a(x.data,'gov','Mudança: '+(x.titulo||'novo país'),{id:x.id}));
 L('viagem').forEach(x=>{for(let d=x.data,i=0;d<=x.fim&&i<120;d=mais(d,1),i++)a(d,'via',x.titulo,{id:x.id,sub:'Viagem'})});
 L('rot').forEach(x=>a(x.data,'via',x.titulo,{id:x.id,hora:x.hora,sub:x.lugar}));
 for(let m=1;m<=12;m++){const ym=Y+'-'+p2(m);
  fixas(ym).filter(x=>x.tipo!=='entrada'&&!noCartao(x)).forEach(x=>a(dm(ym,x.dia),'fin',x.titulo,{id:x.id,pg:ym,chk:1,ok:x.pagas?.[ym],sub:R$(x.valor)}));
  L('cartao').forEach(c=>{const v=fatura(c,ym);if(v)a(dm(ym,c.vence),'fin','Fatura '+c.titulo,{id:c.id,pg:ym,chk:1,ok:c.pagas?.[ym],sub:R$(v)})})}
 L('semestre').forEach(s=>{if(!s.ini||!s.fim)return;const[,ano,sem]=s.id.split('-');L('materia',m=>m.ano==ano&&m.sem==sem&&m.dias?.length).forEach(m=>{for(let d=s.ini,i=0;d<=s.fim&&i<250;d=mais(d,1),i++)if(m.dias.includes(D(d).getDay()))a(d,'fac','Aula: '+m.titulo,{id:m.id,hora:m.hora,fim:m.fim,sub:m.sala,aula:1})})});
 M.forEach(l=>l.sort((x,y)=>(x.k==='fer'?-1:0)-(y.k==='fer'?-1:0)||(x.hora||'~').localeCompare(y.hora||'~')));
 return memo[Y]=M}
const noDia=d=>idx(+d.slice(0,4)).get(d)||[];

// ---------- contas ----------
const fixas=ym=>L('fixa',x=>(!x.ini||x.ini<=ym)&&(!x.fim||ym<=x.fim));
function venc1(c,data){ // mês em que vence a 1ª parcela
 let ym=data.slice(0,7);if(+data.slice(8)>=Math.min(c.fecha,ult(ym)))ym=mm(ym,1);return c.vence<=c.fecha?mm(ym,1):ym}
// conta fixa no cartão: card = id do cartão, ou 'cartao' enquanto o cartão não foi escolhido
const noCartao=x=>x.tipo!=='entrada'&&!!x.card,semCartao=x=>noCartao(x)&&!um(x.card);
function assinaturas(c,ym){return L('fixa',x=>x.tipo!=='entrada'&&x.card===c.id).flatMap(x=>[0,-1,-2].map(i=>mm(ym,i)).filter(m=>(!x.ini||x.ini<=m)&&(!x.fim||m<=x.fim)&&venc1(c,dm(m,x.dia))===ym).map(m=>({...x,rec:1,n:1,q:1,data:dm(m,x.dia),v:+x.valor})))}
const parcelas=(c,ym)=>[...compras(c,ym),...assinaturas(c,ym)];
function compras(c,ym){return L('cc',x=>x.card===c.id&&x.data).map(x=>{const[a,b]=[venc1(c,x.data),ym].map(s=>s.slice(0,4)*12+ +s.slice(5)),n=b-a+1,q=Math.max(1,+x.parc||1);if(n<1||n>q)return;const ct=Math.round(x.valor*100),v=ct/q|0;return{...x,n,q,v:(n===1?ct-v*(q-1):v)/100}}).filter(Boolean)}
const fatura=(c,ym)=>soma(parcelas(c,ym),x=>x.v);
// Limite ocupado no mês aberto: soma as faturas que ainda vão vencer. No mês atual vale a data de hoje;
// em mês futuro, o dia 1º; em mês passado, o último dia. Fatura vencida ou marcada como paga libera o limite.
function usado(c,M){
 const at=hoje().slice(0,7),fimM=dm(M,31),ref=M===at?hoje():M>at?M+'-01':fimM;let t=0;
 for(let i=0;i<74;i++){const y=mm(M,i);if(dm(y,c.vence)<ref||c.pagas?.[y]&&(M>=at||y===M))continue;t+=soma(parcelas(c,y).filter(x=>x.data<=(x.rec?ref:fimM)),x=>x.v)}
 return t}
function mesFin(ym){
 const fx=fixas(ym).filter(x=>!noCartao(x)||semCartao(x)),mv=L('mov',x=>x.data?.startsWith(ym)),cat={},c=(k,v)=>{k=k||'Outros';cat[k]=(cat[k]||0)+ +v};
 const ent=soma(fx.filter(x=>x.tipo==='entrada'),x=>x.valor)+soma(mv.filter(x=>x.tipo==='entrada'),x=>x.valor);
 let sai=0;fx.forEach(x=>{if(x.tipo!=='entrada'){sai+=+x.valor;c(x.cat,x.valor)}});mv.forEach(x=>{if(x.tipo!=='entrada'){sai+=+x.valor;c(x.cat,x.valor)}});
 L('cartao').forEach(k=>parcelas(k,ym).forEach(x=>{sai+=x.v;c(x.cat,x.v)}));
 const g=soma(L('aporte',x=>x.data?.startsWith(ym)),x=>x.tipo==='resgatar'?-x.valor:x.valor);
 return{ent,sai,g,saldo:ent-sai-g,cat}}
const cx=(id,ate)=>soma(L('aporte',x=>(!id||x.p===id)&&(!ate||x.data<=ate)),x=>x.tipo==='resgatar'?-x.valor:x.valor);

// ---------- peças ----------
const ck=(id,on,rot,ex='')=>`<button class="ck" role="checkbox" aria-checked="${!!on}" aria-label="${e(rot)}" data-a="chk" data-x="${e(id)}${ex?'|'+ex:''}"><i>${ic('ok')}</i></button>`;
const li=(x,{chk,sub,dir='',pre='',ok=x.done,pg,ed=1,tit}={})=>`<div class="li ${ok?'ok':''}">${chk?ck(x.id,ok,x.titulo,pg):''}${pre}<button class="tx" ${ed?`data-a="ed" data-x="${e(x.id)}"`:'disabled'}>${e(tit||x.titulo)}${sub?`<small>${e(sub)}</small>`:''}</button>${dir}</div>`;
const nv=(t,base={},txt,cls='bt')=>`<button class="${cls}" data-a="nv" data-x="${t}" data-b="${e(JSON.stringify(base))}">${ic('mais')}${e(txt||T[t][0])}</button>`;
const qk=(id,t,base,ph)=>`<form class="q" data-q="${t}" data-b="${e(JSON.stringify(base))}"><input id="${id}" placeholder="${e(ph)}" aria-label="${e(ph)}" autocomplete="off" enterkeyhint="done"><button aria-label="Adicionar">${ic('mais')}</button></form>`;
const tabs=(k,l)=>`<div class="tabs" role="group">${l.map(([v,n])=>`<button data-a="set" data-x="${k}|${v}" aria-pressed="${String(V[k])===String(v)}">${n}</button>`).join('')}</div>`;
const vz=(t,b='')=>`<div class="vz"><p>${t}</p>${b}</div>`;
const card=(tit,corpo,dir='',cls='')=>`<section class="card ${cls}"><header><h2>${tit}</h2>${dir}</header>${corpo}</section>`;
const kpi=(n,v,s,c='')=>`<section class="card kpi ${c}"><span>${n}</span><b>${v}</b><p class="mut sm">${s}</p></section>`;
const bar=(p,c='')=>`<div class="bar ${c}"><i style="width:${Math.max(0,Math.min(100,p||0))}%"></i></div>`;
const tag=(t,c='')=>`<span class="tag ${c}">${e(t)}</span>`;
const dt=s=>s?`<span class="dt"><b>${+s.slice(8)}</b>${m3(s.slice(0,7))}</span>`:'<span class="dt"><b>·</b>sem dia</span>';
const url=(u,t)=>/^https:\/\//i.test(u||'')?`<a class="lk" href="${e(u)}" target="_blank" rel="noopener">${t}</a>`:'';
const nav3=(a,rot)=>`<div class="r"><button class="bt ic" data-a="${a}" data-x="-1" aria-label="Anterior">${ic('esq')}</button>${rot}<button class="bt ic" data-a="${a}" data-x="1" aria-label="Próximo">${ic('dir')}</button></div>`;
const linhaAg=x=>x.k==='fer'?`<div class="li"><div class="tx">${e(x.titulo)}<small>Feriado ou data nacional</small></div></div>`:li({id:x.id,titulo:x.titulo},{chk:x.chk,ok:x.ok,pg:x.pg,sub:[x.hora&&(x.hora+(x.fim?' às '+x.fim:'')),x.sub].filter(Boolean).join(', '),dir:x.alta?tag('Alta','a'):''});
const chip=x=>`<span class="chip ${x.k} ${x.ok?'ok':''}">${x.hora?x.hora+' ':''}${e(x.titulo)}</span>`;
const porData=(a,b)=>(a.data||'9999').localeCompare(b.data||'9999')||(a.hora||'~').localeCompare(b.hora||'~');

// ---------- capa ----------
const G={olho:['...........','..##...##..','..##...##..','..##...##..','..##...##..','..##...##..','..##...##..','..##...##..','..##...##..','...........'],pisca:['','','','','','..##...##..','..##...##..'],feliz:['','','...#....#..','..#.#..#.#.','','','..#.....#..','...#####...'],
planner:['..#.....#..','.#########.','.#########.','.#.......#.','.#.#.#.#.#.','.#.......#.','.#.#.#.#.#.','.#.......#.','.#########.'],financas:['.........##','.........##','......##.##','......##.##','...##.##.##','...##.##.##','##.##.##.##','##.##.##.##'],governanca:['...#####...','..#..#..#..','.#...#...#.','.#########.','.#...#...#.','.#...#...#.','.#########.','..#..#..#..','...#####...'],faculdade:['','.....#.....','...#####...','.#########.','###########','.#########.','...#####..#','..#.....#.#','..#.....#.#','...#####...'],projetos:['','','..#...#.#..','.#....#..#.','#....#....#','.#..#....#.','..#.#...#..'],viagens:['.....#.....','.....#.....','....###....','...#####...','..#######..','.###.#.###.','##...#...##','.....#.....','....###....'],estante:['...#...#...','....#.#....','###########','#.........#','#...##....#','#...####..#','#...##....#','#.........#','###########']};
function led(n){const g=G[n],y0=n==='olho'||n==='pisca'||n==='feliz'?1:Math.floor((11-g.length)/2);$$('.led').forEach(r=>{const x=r.dataset.c-1,y=r.dataset.r-1-y0;r.classList.toggle('on',g[y]?.[x]==='#')})}
function robo(){let q='';for(let r=0;r<13;r++)for(let c=0;c<13;c++)if(Math.hypot(r-6,c-6)<6.9)q+=`<rect class="led" data-r="${r}" data-c="${c}" x="${149+c*14.6}" y="${95+r*14.6}" width="12.4" height="12.4" rx="2"/>`;
return`<div class="robo"><svg viewBox="0 0 440 440" role="img" aria-label="Robô redondo com rosto de painel de LED"><defs><linearGradient id="cs" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#fff"/><stop offset=".65" stop-color="#eceeed"/><stop offset="1" stop-color="#aeb4b5"/></linearGradient><radialGradient id="vd" cx=".38" cy=".3"><stop stop-color="#23262b"/><stop offset="1" stop-color="#08090b"/></radialGradient></defs>
<ellipse cx="220" cy="412" rx="140" ry="13" fill="#0002"/><g id="corpo"><ellipse cx="206" cy="194" rx="168" ry="172" fill="url(#cs)"/><g fill="none" stroke="#15181c" stroke-width="2.500"><path d="M38 194h36M94 66l27 31M95 322l26-31"/><path d="M206 22a168 172 0 0 0 0 344" stroke-width="1.200"/></g><path d="M91 112a146 150 0 0 0 26 192" fill="none" stroke="#45bdb0" stroke-width="8" stroke-linecap="round"/><path d="M262 33l13 5M330 82l8 9M322 314l-9 9" stroke="#15181c" stroke-width="8" stroke-linecap="round"/><circle cx="238" cy="357" r="5" fill="#45bdb0"/></g>
<g id="cara"><circle cx="243" cy="189" r="137" fill="#f8f9f9"/><circle cx="243" cy="189" r="129" fill="url(#vd)"/>${q}<path d="M143 126a119 119 0 0 1 70-54" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/></g></svg></div>`}
function capa(){
 const h=new Date().getHours(),d=hoje(),l=noDia(d),tk=l.filter(x=>x.k==='task'&&!x.ok).length,agora=new Date().toTimeString().slice(0,5),pr=l.find(x=>x.hora&&x.hora>=agora&&!x.ok),ym=d.slice(0,7),f=mesFin(ym);
 const pend=L('aval',x=>!x.done&&x.data>=d).length,at=L('task',x=>!x.done&&x.data&&x.data<d).length,vi=L('viagem',x=>x.fim>=d).sort(porData)[0],pj=L('proj',x=>x.st!=='publicado').length,et=L('etapa'),alvo=um('plano');
 const sub={planner:tk?pl(tk,'tarefa hoje','tarefas hoje'):'Nada pendente hoje',financas:S().size&&(f.ent||f.sai)?(f.saldo<0?'Faltam ':'Sobram ')+R0(Math.abs(f.saldo)):'Organizar o mês',governanca:et.length?pct(et.filter(x=>x.done).length,et.length)+'% do caminho':alvo?.titulo||'Planejar a mudança',faculdade:pend?pl(pend,'entrega à frente','entregas à frente'):'Sem entregas',projetos:pj?pl(pj,'em aberto','em aberto'):'Começar um projeto',estante:(n=>n?pl(n,'título','títulos')+' no ano':'Séries, filmes e livros')(L('obra',x=>x.st==='feito'&&x.data?.startsWith(d.slice(0,4))).length),viagens:vi?vi.titulo+(vi.data>d?', '+quando(vi.data):', agora'):'Planejar uma viagem'};
 return`<div class="capa"><svg class="trilhas" viewBox="0 0 1400 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${['M40 0v90h170v60h-120v-40','M290 0v110h140v-70h180','M470 240V130h210','M900 0v130h120V60h200v70h150','M860 220l150 20-20 90h-110','M0 520h150v110h170v130','M180 760V590l210-30v120','M480 560v110h230v90','M960 760V560h120v-90h90','M1160 760v-60h240','M330 400h120v70'].map((p,i)=>`<path d="${p}"/><path class="p" d="${p}" style="animation-delay:${-i*1.7}s"/>`).join('')}</svg><svg id="fios" aria-hidden="true"></svg>
 <div class="ola"><p>${cap(F(d,{weekday:'long',day:'numeric',month:'long'}))}</p><h1>${h<5||h>=18?'Boa noite':h<12?'Bom dia':'Boa tarde'}, Kézia.</h1><p><b>${tk?`Você tem ${pl(tk,'tarefa','tarefas')} hoje${pr?` e ${e(pr.titulo)} às ${pr.hora}`:''}.`:pr?`Hoje tem ${e(pr.titulo)} às ${pr.hora}.`:'Sua agenda de hoje está livre.'}</b>${at?` ${pl(at,'tarefa ficou','tarefas ficaram')} de dias anteriores.`:''}</p>
 <form class="linha" data-q="task" data-b="${e(JSON.stringify({data:'hoje'}))}"><input id="qcapa" placeholder="O que preciso fazer hoje?" aria-label="Nova tarefa para hoje" autocomplete="off" enterkeyhint="done"><button aria-label="Adicionar tarefa">${ic('mais')}</button></form>
 ${pronto&&!demo&&!real.size?`<button class="lk" style="margin-top:12px" data-a="demo">Ver o planner com dados de exemplo ${ic('dir')}</button>`:''}</div>${robo()}
 <nav class="ramos" aria-label="Áreas do planner">${SEC.map(([k,n])=>`<a href="#${k}" data-led="${k}"><span>${ic(k)}</span><span><b>${n}</b><small>${e(sub[k])}</small></span></a>`).join('')}</nav></div>`}
function fios(){const s=$('#fios');if(!s||!s.clientWidth)return;const b=s.getBoundingClientRect(),r=$('.robo svg').getBoundingClientRect(),R=Math.min(r.width,r.height)*.41,ox=r.left+r.width/2-b.left,oy=r.top+r.height*.44-b.top;
 s.innerHTML=$$('.ramos a').map((a,i)=>{const q=a.getBoundingClientRect(),x=q.left-b.left,y=q.top+q.height/2-b.top,t=(-54+i*108/(SEC.length-1))*Math.PI/180,x0=ox+Math.cos(t)*R,y0=oy+Math.sin(t)*R;return`<path data-f="${a.dataset.led}" d="M${x0} ${y0}C${(x0+x)/2} ${y0} ${(x0+x)/2} ${y} ${x-5} ${y}"/>`}).join('')}

// ---------- planner ----------
function mini(ym,sel){const i=D(ym+'-01').getDay(),n=ult(ym),h=hoje();let o='DSTQQSS'.split('').map(x=>`<span>${x}</span>`).join('')+'<i></i>'.repeat(i);
 for(let k=1;k<=n;k++){const d=ym+'-'+p2(k),l=noDia(d),f=l.find(x=>x.k==='fer'),c=l.filter(x=>x.k!=='fer'&&!x.aula&&!x.ok).length;o+=`<button data-a="dia" data-x="${d}" class="${d===h?'hj':d===sel?'se':''} ${f?'fr':''} ${c?'tem':''}" aria-label="${e(F(d,{day:'numeric',month:'long'})+(f?', '+f.titulo:'')+(c?', '+pl(c,'item','itens'):''))}">${k}</button>`}return`<div class="mc">${o}</div>`}
function relogio(){let t='';for(let i=0;i<60;i++)t+=`<path d="M50 ${i%5?5:4}v${i%5?1.5:4}" transform="rotate(${i*6} 50 50)" stroke-width="${i%5?.6:1.3}" opacity="${i%5?.4:1}"/>`;
 return`<section class="card rel"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true">${t}<path id="ph" d="M50 50V28" stroke-width="3"/><path id="pm" d="M50 50V14" stroke-width="2"/><path id="ps" d="M50 56V12" stroke="var(--ac)" stroke-width="1"/><circle cx="50" cy="50" r="3" fill="currentColor"/></svg><div><b id="hr"></b><span class="mut sm">${cap(F(hoje(),{weekday:'long'}))}, ${curta(hoje())}</span></div></section>`}
function tic(){const p=$('#ph');if(!p)return;const n=new Date,m=n.getMinutes(),s=n.getSeconds();p.setAttribute('transform',`rotate(${n.getHours()%12*30+m/2} 50 50)`);$('#pm').setAttribute('transform',`rotate(${m*6+s/10} 50 50)`);$('#ps').setAttribute('transform',`rotate(${s*6} 50 50)`);$('#hr').textContent=n.toTimeString().slice(0,5)}
const metas=(ano,mes,tit)=>{const l=L('meta',x=>x.ano==ano&&String(x.mes||'')===String(mes));return card(tit,l.map(x=>li(x,{chk:1})).join('')+qk('qmeta','meta',{ano:+ano,mes:String(mes)},'Nova meta'),l.length?`<span class="mut sm">${l.filter(x=>x.done).length} de ${l.length}</span>`:'')};
const dom=d=>mais(d,-D(d).getDay());
// peso: um registro por semana, com id peso-<domingo da semana>
const kg=v=>(+v).toLocaleString('pt-BR',{maximumFractionDigits:2})+' kg';
const pesos=s=>[...Array(12)].map((_,i)=>mais(s,7*(i-11))).map(k=>[k,um('peso-'+k)?.valor]);
function peso(s){
 const at=um('peso-'+s),an=L('peso',x=>x.id<'peso-'+s).sort((a,b)=>b.id.localeCompare(a.id))[0],h=pesos(s).filter(x=>x[1]),df=at&&an?Math.round((at.valor-an.valor)*100)/100:0;
 const c=s>hoje()?'<p class="mut sm">Esta semana ainda não chegou.</p>':`<form class="q" data-peso="${s}"><input id="peso-${s}" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="Ex.: 60,5" aria-label="Peso em quilos na semana de ${curta(s)}" value="${at?String(at.valor).replace('.',','):''}"><span class="mut">kg</span><button aria-label="Salvar peso">${ic('ok')}</button></form>
 <p class="mut sm" style="margin-top:10px">${at?`Anotado em ${curta(at.data)}. `+(an?(df?`${df>0?'+':'−'}${kg(Math.abs(df))} desde ${curta(an.data)}.`:`Igual ao de ${curta(an.data)}.`):'Este é o primeiro registro.'):an?`Último registro: ${kg(an.valor)}, em ${curta(an.data)}.`:'Anote uma vez por semana, de preferência no mesmo dia e horário.'}</p>`;
 return card('Peso da semana',`<div class="g12"><div>${c}</div><div>${h.length>1?`<div class="ch" data-ch="peso" data-s="${s}"></div><details><summary>Ver em tabela</summary><table><thead><tr><th>Semana de</th><th class="num">Peso</th></tr></thead><tbody>${h.reverse().map(([k,v])=>`<tr><td>${curta(k)}</td><td class="num">${kg(v)}</td></tr>`).join('')}</tbody></table></details>`:'<p class="mut sm">O gráfico aparece a partir do segundo registro.</p>'}</div></div>`)}
function planner(){
 const d=V.d,ym=d.slice(0,7),Y=d.slice(0,4),h=hoje();let tit,c;
 if(V.pv==='ano'){tit=Y;c=`<div class="anos">${[...Array(12)].map((_,i)=>{const y=Y+'-'+p2(i+1);return`<section class="card"><h3><button data-a="irmes" data-x="${y}">${cap(F(y+'-01',{month:'long'}))}</button></h3>${mini(y)}</section>`}).join('')}</div>`+metas(Y,'','Metas de '+Y)}
 if(V.pv==='mes'){tit=nmes(ym);const ini=dom(ym+'-01'),n=Math.ceil((D(ym+'-01').getDay()+ult(ym))/7)*7;let g=DS.map(x=>`<span>${x}</span>`).join('');
  for(let i=0;i<n;i++){const k=mais(ini,i),l=noDia(k);g+=`<div class="cel ${k.slice(0,7)!==ym?'out':''} ${k===h?'hj':''}" data-a="dia" data-x="${k}"><button data-a="dia" data-x="${k}" aria-label="${F(k,{day:'numeric',month:'long'})}">${+k.slice(8)}</button>${l.slice(0,l.length>4?3:4).map(chip).join('')}${l.length>4?`<small class="mut" style="font-size:13px;padding-left:4px">+${l.length-3}</small>`:''}</div>`}
  const pr=[];for(let i=ym===h.slice(0,7)?+h.slice(8):1;i<=ult(ym);i++){const k=dm(ym,i);noDia(k).filter(x=>!x.aula&&!x.ok&&x.k!=='fer'&&!(x.k==='via'&&x.sub==='Viagem')).forEach(x=>pr.push([k,x]))}
  c=`<section class="card"><div class="mes">${g}</div></section><div class="g2c">${metas(Y,String(+ym.slice(5)),'Metas do mês')}${card('Ainda neste mês',pr.slice(0,7).map(([k,x])=>li({id:x.id,titulo:x.titulo},{pre:dt(k),sub:x.sub})).join('')||vz('Nada marcado daqui até o fim do mês.'))}</div>`}
 if(V.pv==='semana'){const a=dom(d),b=mais(a,6),W=[...Array(7)].map((_,i)=>mais(a,i));tit=curta(a)+' a '+curta(b);const hb=L('habito');
  c=`<section class="card"><div class="sem">${W.map(k=>`<div class="dia ${k===h?'hj':''}"><button data-a="dia" data-x="${k}">${DS[D(k).getDay()]}<small>${curta(k)}</small></button>${noDia(k).map(x=>x.id?`<button class="chip ${x.k} ${x.ok?'ok':''}" data-a="ed" data-x="${e(x.id)}">${x.hora?x.hora+' ':''}${e(x.titulo)}</button>`:chip(x)).join('')}<button class="mais" data-a="nv" data-x="ev" data-b="${e(JSON.stringify({data:k}))}" aria-label="Novo compromisso em ${curta(k)}">${ic('mais')}</button></div>`).join('')}</div></section>`+
  card('Hábitos',(hb.length?`<div class="hab"><i></i>${W.map(k=>`<span class="mut">${DS[D(k).getDay()][0]}</span>`).join('')}${hb.map(x=>`<button data-a="ed" data-x="${e(x.id)}">${e(x.titulo)}</button>${W.map(k=>ck(x.id,x.log?.[k],x.titulo+', '+curta(k),k)).join('')}`).join('')}</div>`:'<p class="mut sm">Crie um hábito e marque os dias em que ele aconteceu.</p>')+qk('qhab','habito',{},'Novo hábito'))+peso(a)}
 if(V.pv==='dia'){tit=cap(F(d,{weekday:'long',day:'numeric',month:'long'}));const l=noDia(d),ch=l.filter(x=>x.hora),st=l.filter(x=>!x.hora&&x.k!=='task'),tk=l.filter(x=>x.k==='task'),nt=um('dia-'+d)||{};
  const hs=ch.map(x=>+x.hora.slice(0,2)),a=Math.min(7,...hs),b=Math.max(21,...hs);let H='';for(let i=a;i<=b;i++){const n=ch.filter(x=>+x.hora.slice(0,2)===i);H+=`<div class="hora"><span class="num">${p2(i)}:00</span><div>${n.map(x=>`<button class="chip ${x.k}" data-a="ed" data-x="${e(x.id)}">${x.hora}${x.fim?' às '+x.fim:''} <b style="font-weight:600">${e(x.titulo)}</b>${x.sub?', '+e(x.sub):''}</button>`).join('')||`<button class="add" data-a="nv" data-x="ev" data-b="${e(JSON.stringify({data:d,hora:p2(i)+':00'}))}" aria-label="Novo compromisso às ${i} horas"></button>`}</div></div>`}
  c=`<div class="g2c">${card('Horários',H,nv('ev',{data:d},'Compromisso','lk'))}<div class="lado" style="grid-template-columns:minmax(0,1fr)">${card('Tarefas do dia',tk.map(linhaAg).join('')+qk('qdia','task',{data:d},'Nova tarefa'))}${st.length?card('Também neste dia',st.map(linhaAg).join('')):''}${card('Notas do dia',`<textarea id="nota-${d}" data-nota="dia-${d}" aria-label="Notas do dia" placeholder="Foco do dia, ideias, como foi…">${e(nt.texto)}</textarea>`)}</div></div>`}
 if(V.pv==='tarefas'){tit='Tarefas';const l=L('task').sort(porData),b=(n,f,q='')=>{const x=l.filter(f);return x.length||q?card(n,x.slice(0,60).map(t=>li(t,{chk:1,sub:t.data?curta(t.data)+', '+quando(t.data):'',dir:t.prio?tag('Alta','a'):''})).join('')+q,`<span class="tag">${x.length}</span>`):''};
  c=b('Atrasadas',x=>!x.done&&x.data&&x.data<h)+b('Sem data',x=>!x.done&&!x.data,qk('qsd','task',{data:''},'Nova tarefa sem data'))+b('Programadas',x=>!x.done&&x.data>=h)+b('Concluídas',x=>x.done)}
 const sd=L('task',x=>!x.done&&!x.data).length;
 return`<div class="cab"><h1>${tit}</h1><div class="r wrap">${tabs('pv',[['ano','Ano'],['mes','Mês'],['semana','Semana'],['dia','Dia'],['tarefas','Tarefas']])}${V.pv!=='tarefas'?nav3('anda','<button class="bt" data-a="hoje">Hoje</button>'):''}${nv('ev',{data:V.pv==='dia'?d:h},'Compromisso','bt p')}</div></div>
 <div class="plan"><aside class="lado">${relogio()}${V.pv!=='ano'?`<section class="card"><header><h2>${nmes(ym)}</h2></header>${mini(ym,d)}</section>`:''}<section class="card"><header><h2>Hoje</h2><button class="lk" data-a="set" data-x="pv|tarefas">${pl(sd,'sem data','sem data')}</button></header>${noDia(h).map(linhaAg).join('')||'<p class="mut sm">Dia livre.</p>'}</section></aside><div class="lado" style="grid-template-columns:minmax(0,1fr);order:0">${c}</div></div>`}

// ---------- finanças ----------
const delta=(a,b)=>!b?'sem mês anterior para comparar':(a>=b?'+':'−')+Math.abs(Math.round((a-b)/b*100))+'% sobre '+m3(mm(V.ym,-1));
function financas(){
 const ym=V.ym,f=mesFin(ym),a=mesFin(mm(ym,-1)),fx=fixas(ym).sort((x,y)=>x.dia-y.dia);let c='',b='';
 if(V.fin==='resumo'){b=nv('mov',{data:ym===hoje().slice(0,7)?'hoje':ym+'-01',tipo:'saida',forma:'Pix'},'Lançamento','bt p');
  const cs=Object.entries(f.cat).sort((x,y)=>y[1]-x[1]),mx=cs[0]?.[1],p=pct(f.sai,f.ent);
  c=`<div class="k4">${kpi('Saldo do mês',R$(f.saldo),'entradas menos saídas e reserva','dk')}${kpi('Entradas',R$(f.ent),delta(f.ent,a.ent))}${kpi('Saídas',R$(f.sai),delta(f.sai,a.sai),'g1')}${kpi('Reserva total',R$(cx('',ym+'-31')),f.g?(f.g>0?'+':'−')+R$(Math.abs(f.g))+' neste mês':'nada guardado neste mês','g2')}</div>
  <div class="g12 igual">${card('Quanto da renda já tem destino',`<div class="ch" data-ch="medidor" data-v="${p}"></div><p class="mut sm">${f.ent?`${R$(f.sai)} de ${R$(f.ent)} vão para contas, gastos e faturas.`:'Lance uma entrada para calcular.'}</p>`,'','dk')}
  ${card('Entradas e saídas em '+ym.slice(0,4),`<div class="ch" data-ch="ano"></div><details><summary>Ver em tabela</summary><table><thead><tr><th>Mês</th><th class="num">Entradas</th><th class="num">Saídas</th></tr></thead><tbody>${[...Array(12)].map((_,i)=>{const y=ym.slice(0,5)+p2(i+1),z=mesFin(y);return`<tr><td>${m3(y)}</td><td class="num">${R0(z.ent)}</td><td class="num">${R0(z.sai)}</td></tr>`}).join('')}</tbody></table></details>`,'<div class="leg"><span><i></i>Entradas</span><span><i class="h"></i>Saídas</span></div>')}</div>
  <div class="g2c">${card('Para onde foi o dinheiro',cs.slice(0,8).map(([k,v])=>`<div class="hb"><div class="r sp"><span>${e(k)}</span><span class="num">${R$(v)}</span></div>${bar(v/mx*100)}</div>`).join('')||vz('As categorias aparecem quando houver gastos neste mês.'))}
  ${card('Contas a vencer',fx.filter(x=>x.tipo!=='entrada'&&!noCartao(x)&&!x.pagas?.[ym]).slice(0,7).map(x=>li(x,{chk:1,ok:0,pg:ym,sub:'dia '+x.dia,dir:`<span class="num">${R$(x.valor)}</span>`})).join('')||vz('Nenhuma conta fixa em aberto neste mês.'))}</div>
  <p class="mut sm">As saídas somam contas fixas do mês, lançamentos e as faturas que vencem no mês. Conta fixa no cartão entra só pela fatura.</p>`}
 if(V.fin==='fixas'){b=nv('fixa',{tipo:'saida',ini:ym},'Conta fixa','bt p');const g=t=>fx.filter(x=>(x.tipo==='entrada')===t),pg=g(false).filter(x=>!noCartao(x)),nc=g(false).filter(noCartao),tc=soma(nc,x=>x.valor),tot=soma(pg,x=>x.valor),pago=soma(pg.filter(x=>x.pagas?.[ym]),x=>x.valor),lis=(l,v)=>l.map(x=>li(x,{chk:1,ok:x.pagas?.[ym],pg:ym,sub:[`dia ${x.dia}`,x.cat].filter(Boolean).join(', '),dir:`<span class="num">${R$(x.valor)}</span>`})).join('')||vz(v);
  const geral=tot+tc,rf=soma(g(true),x=>x.valor);
  c=`<div class="g3c igual"><section class="card dk kpi"><span>Total de contas fixas</span><b style="font-size:36px">${R$(geral)}</b><p class="mut sm">${pl(pg.length+nc.length,'conta','contas')} por mês, somando boleto, Pix e cartão${rf?`. São ${pct(geral,rf)}% da sua renda fixa`:''}</p></section><section class="card kpi"><span>Conta, Pix ou boleto</span><b>${R$(tot)}</b>${bar(pct(pago,tot))}<p class="mut sm">${R$(pago)} pagos, faltam ${R$(tot-pago)}</p></section><section class="card g2 kpi"><span>No cartão de crédito</span><b>${R$(tc)}</b><p class="mut sm">${nc.length?pl(nc.length,'conta paga','contas pagas')+' pela fatura':'nenhuma conta no cartão'}</p></section></div><div class="g12"><div class="lado" style="grid-template-columns:minmax(0,1fr)">${card('Renda fixa',lis(g(true),'Cadastre aqui salário ou bolsa que entra todo mês.'),nv('fixa',{tipo:'entrada',ini:ym,cat:'Salário'},'Renda','lk'))}</div>${card('Contas de '+nmes(ym).toLowerCase(),lis(pg,'Aluguel, internet, mensalidade: cadastre uma vez e só marque quando pagar.'))}</div>${card('Debitadas no cartão de crédito',nc.map(x=>{const k=um(x.card),v=k&&venc1(k,dm(ym,x.dia));return li({...x,done:0},{pre:`<span class="dt"><b>${x.dia}</b>dia</span>`,sub:[x.cat,k?`${k.titulo}, fatura de ${F(v+'-01',{month:'long'})}`:'entra na fatura quando você escolher o cartão'].filter(Boolean).join('. '),dir:(k?'':`<button class="lk" data-a="ed" data-x="${e(x.id)}" aria-label="Escolher cartão">Escolher</button>`)+`<span class="num">${R$(x.valor)}</span>`})}).join('')||vz('Streaming, aplicativos, academia: o que é cobrado todo mês no cartão fica aqui e entra sozinho na fatura.'),nv('fixa',{tipo:'saida',ini:ym,card:L('cartao').length===1?L('cartao')[0].id:'cartao',cat:'Assinaturas'},'Conta no cartão','lk'))}`}
 if(V.fin==='mov'){const B={data:ym===hoje().slice(0,7)?'hoje':ym+'-01',forma:'Pix'};b=nv('mov',{...B,tipo:'saida',cat:'Mercado'},'Saída','bt p')+nv('mov',{...B,tipo:'entrada',cat:'Freela'},'Entrada');
  const g=t=>L('mov',x=>x.data?.startsWith(ym)&&(x.tipo==='entrada')===t).sort((x,y)=>y.data.localeCompare(x.data)),bl=(n,t)=>{const l=g(t);return card(n,l.map(x=>li(x,{pre:dt(x.data),sub:[x.cat,x.forma].filter(Boolean).join(', '),dir:`<span class="num">${R$(x.valor,1)}</span>`})).join('')||vz(t?'Nenhuma entrada avulsa neste mês.':'Nenhuma saída lançada neste mês.'),`<b class="num">${R$(soma(l,x=>x.valor),1)}</b>`)};
  c=`<div class="g2c">${bl('Saídas',false)}${bl('Entradas',true)}</div><p class="mut sm">Aqui ficam os valores avulsos. O que se repete todo mês fica em Contas fixas; o que foi no crédito, em Cartões.</p>`}
 if(V.fin==='compras'){b=nv('compra',{prio:'preciso'},'Compra','bt p');const l=L('compra'),ab=l.filter(x=>!x.done);
  c=`<div class="k4">${kpi('Lista aberta',R$(soma(ab,x=>x.valor)),pl(ab.length,'item','itens'),'dk')}${['preciso','quero','um dia'].map((p,i)=>kpi(cap(p),R$(soma(ab.filter(x=>x.prio===p),x=>x.valor)),pl(ab.filter(x=>x.prio===p).length,'item','itens'),['','g1','g2'][i])).join('')}</div><div class="g3c">${['preciso','quero','um dia'].map(p=>card(cap(p),ab.filter(x=>x.prio===p).map(x=>li(x,{sub:[x.valor&&R$(x.valor),x.data&&'até '+curta(x.data)].filter(Boolean).join(', '),dir:url(x.link,'Ver')+`<button class="lk" data-a="comprei" data-x="${e(x.id)}">Comprei</button>`})).join('')+qk('qc'+p[0],'compra',{prio:p},'Adicionar'))).join('')}</div>${l.some(x=>x.done)?card('Já comprados',l.filter(x=>x.done).map(x=>li(x,{chk:1,sub:x.valor?R$(x.valor):''})).join('')):''}`}
 if(V.fin==='cartoes'){const cs=L('cartao');b=(cs.length?nv('cc',{card:cs[0].id,data:'hoje',parc:1},'Compra no cartão','bt p'):'')+nv('cartao',{},'Cartão');
  const tot=soma(cs,k=>fatura(k,ym));
  c=cs.length?`<div class="g3c igual">${cs.map(k=>{const u=usado(k,ym);return`<button class="plast" data-a="ed" data-x="${e(k.id)}"><span class="r sp"><b>${e(k.titulo)}</b><span class="sm">vence dia ${k.vence}</span></span><span style="width:100%"><span class="mut sm">Limite livre${ym===hoje().slice(0,7)?'':' em '+nmes(ym).toLowerCase()}</span><b style="display:block;font-size:27px;font-weight:600;letter-spacing:-.03em">${R$(k.valor-u)}</b>${bar(u/k.valor*100)}<span class="mut sm">${R$(u)} usados de ${R$(k.valor)}</span></span></button>`}).join('')}</div>
  <div class="g21">${card('Faturas de '+nmes(ym).toLowerCase(),cs.map(k=>{const l=parcelas(k,ym),v=fatura(k,ym);return`<div class="li ${k.pagas?.[ym]?'ok':''}">${ck(k.id,k.pagas?.[ym],'Fatura paga, '+k.titulo,ym)}<div class="tx"><b>${e(k.titulo)}</b><small>vence ${curta(dm(ym,k.vence))}</small></div><b class="num">${R$(v,1)}</b></div>${l.map(x=>li(x,{sub:[x.rec?'conta fixa, dia '+x.dia:x.q>1&&`parcela ${x.n} de ${x.q}`,x.cat].filter(Boolean).join(', '),dir:`<span class="num">${R$(x.v,1)}</span>`})).join('')}`}).join(''),`<b class="num">${R$(tot,1)}</b>`)}${card('Próximas faturas','<div class="ch" data-ch="faturas"></div><p class="mut sm">Parcelas e contas fixas no cartão, somando todos os cartões.</p>')}</div>`:card('Seus cartões',vz('Cadastre o apelido, o limite e os dias de fechamento e vencimento. As parcelas caem sozinhas na fatura certa. Não guarde aqui o número do cartão.',nv('cartao',{},'Cartão','bt p')))}
 if(V.fin==='reserva'){const cs=L('caixa');b=(cs.length?nv('aporte',{tipo:'guardar',data:'hoje',p:cs[0].id},'Guardar ou resgatar','bt p'):'')+nv('caixa',{},'Reserva');
  c=cs.length?`<div class="g3c igual">${cs.map((k,i)=>{const v=cx(k.id),n=k.data&&k.data>hoje()?Math.max(1,Math.ceil(dif(hoje(),k.data)/30.4)):0;return`<section class="card kpi ${i?'':'dk'}"><header style="margin:0"><button class="lk" data-a="ed" data-x="${e(k.id)}">${e(k.titulo)}</button></header><b>${R$(v)}</b>${k.valor?bar(pct(v,k.valor))+`<p class="mut sm">${pct(v,k.valor)}% de ${R$(k.valor)}${n&&v<k.valor?`. Faltam ${R0((k.valor-v)/n)} por mês`:''}</p>`:''}</section>`}).join('')}</div><div class="g21">${card('Evolução em 12 meses','<div class="ch" data-ch="reserva"></div>')}${card('Movimentos',L('aporte').sort((x,y)=>y.data.localeCompare(x.data)).slice(0,10).map(x=>li({...x,titulo:um(x.p)?.titulo||'Reserva'},{pre:dt(x.data),dir:`<span class="num">${x.tipo==='resgatar'?'−':'+'}${R$(x.valor)}</span>`})).join('')||vz('Registre o primeiro valor guardado.'))}</div>`:card('Suas reservas',vz('Separe o dinheiro por objetivo: emergência, mudança de país, uma viagem. Cada reserva tem sua meta.',nv('caixa',{titulo:'Emergência'},'Reserva','bt p')))}
 return`<div class="cab"><h1>Finanças</h1><div class="r wrap">${nav3('andames',`<b style="min-width:9em;text-align:center;font-weight:500">${nmes(ym)}</b>`)}${b}</div></div><div>${tabs('fin',[['resumo','Resumo'],['fixas','Contas fixas'],['mov','Entradas e saídas'],['compras','Compras'],['cartoes','Cartões'],['reserva','Reserva']])}</div>${c}`}

// ---------- governança mundial ----------
function governanca(){
 const pn=um('plano')||{},et=L('etapa'),ft=et.filter(x=>x.done).length,cu=L('custo'),tot=soma(cu,x=>x.valor),pg=soma(cu,x=>x.pago),g=pn.p&&um(pn.p)?cx(pn.p):0,ps=L('pais'),nota=x=>{const n=CRIT.map(c=>+x[c[0]]).filter(Boolean);return n.length?soma(n,v=>v)/n.length:0};let c='';
 if(V.gt==='plano')c=(et.length?'':card('Roteiro da mudança',vz('Comece com um roteiro de etapas comuns a quase toda mudança de país, da pesquisa à chegada. Depois edite, apague e ponha prazos.','<button class="bt p" data-a="modmud">Usar o roteiro inicial</button>')))+`<div class="g3c">${FASES.map(f=>{const l=et.filter(x=>x.fase===f).sort((a,b)=>(a.ord??99)-(b.ord??99));return card(f,l.map(x=>li(x,{chk:1,sub:x.data?curta(x.data)+', '+quando(x.data):''})).join('')+qk('qf'+FASES.indexOf(f),'etapa',{fase:f},'Nova etapa'),l.length?`<span class="tag ${l.every(x=>x.done)?'v':''}">${l.filter(x=>x.done).length}/${l.length}</span>`:'')}).join('')}</div>`;
 if(V.gt==='paises')c=ps.length?`<div class="g3c igual">${ps.sort((a,b)=>nota(b)-nota(a)).map(x=>`<section class="card pais ${pn.titulo===x.titulo?'on':''}"><div class="r sp"><h2 style="font-size:23px">${e(x.titulo)}</h2><b class="num" style="font-size:23px;font-weight:600">${nota(x)?nota(x).toFixed(1).replace('.',','):'·'}</b></div><p class="mut sm">${e([x.cidade,x.visto].filter(Boolean).join('. '))}</p>${CRIT.map(([k,n])=>`<div class="crit"><span>${n}</span>${bar((x[k]||0)*20)}<span class="num">${x[k]||'·'}</span></div>`).join('')}${x.valor?`<p><b style="font-weight:600">${R$(x.valor)}</b> <span class="mut sm">por mês, estimado</span></p>`:''}${x.nota?`<p class="sm">${e(x.nota)}</p>`:''}<div class="r wrap"><button class="lk" data-a="ed" data-x="${e(x.id)}">${ic('lapis')}Editar</button>${pn.titulo===x.titulo?tag('Destino escolhido','v'):`<button class="lk" data-a="destino" data-x="${e(x.titulo)}">Escolher destino</button>`}${url(x.link,'Site oficial')}</div></section>`).join('')}</div><p class="mut sm">A nota é a média dos critérios que você avaliou de 1 a 5.</p>`:card('Comparar países',vz('Dê nota de 1 a 5 para vagas em dados, custo de vida, visto, idioma e segurança. Os países se ordenam pela média.',nv('pais',{},'País','bt p')));
 if(V.gt==='docs'){const l=L('doc'),n={falta:['Falta','a'],andamento:['Em andamento',''],pronto:['Pronto','v']};c=card('Documentos',l.map(x=>li({...x,done:0},{sub:[x.data&&'validade '+curta(x.data)+' de '+x.data.slice(0,4),x.nota].filter(Boolean).join('. '),dir:`<button data-a="doc" data-x="${e(x.id)}" style="min-height:44px" aria-label="Mudar situação de ${e(x.titulo)}">${tag(...(n[x.st]||n.falta))}</button>`})).join('')+qk('qdoc','doc',{st:'falta'},'Novo documento')+'<p class="mut sm" style="margin-top:10px">Toque na situação para avançar. Guarde aqui só o nome e a validade, não o número dos documentos.</p>')}
 if(V.gt==='custos')c=`<div class="g12"><section class="card dk kpi"><span>Guardado para a mudança</span><b>${R$(g)}</b>${bar(pct(g+pg,tot))}<p class="mut sm">${tot?`Com o que já foi pago, ${pct(g+pg,tot)}% dos ${R$(tot)} previstos.`:'Some os custos ao lado para ver quanto falta.'}</p>${pn.p&&um(pn.p)?'':'<button class="bt" data-a="plano" style="margin-top:14px;color:var(--ink)">Ligar a uma reserva</button>'}</section>${card('Custos previstos',cu.map(x=>li(x,{sub:+x.pago?R$(x.pago)+' já pagos':'',dir:`<span class="num">${R$(x.valor)}</span>`})).join('')||vz('Visto, passagem, traduções, primeiros meses de aluguel: liste tudo que a mudança vai custar.'),nv('custo',{},'Custo','lk'))}</div>`;
 const d=pn.data&&dif(hoje(),pn.data);
 return`<div class="cab"><h1>Governança mundial</h1><div class="r wrap"><button class="bt" data-a="plano">${ic('lapis')}Destino e data</button>${V.gt==='paises'?nv('pais',{},'País','bt p'):nv('etapa',{fase:FASES[0]},'Etapa','bt p')}</div></div>
 <div class="k4">${kpi('Destino',e(pn.titulo||'A decidir'),ps.length?pl(ps.length,'país em comparação','países em comparação'):'compare países na aba ao lado','dk')}${kpi('Contagem',d>0?pl(d,'dia','dias'):d===0?'É hoje':'Sem data',pn.data?F(pn.data,{day:'numeric',month:'long',year:'numeric'}):'defina quando quer ir')}${kpi('Etapas concluídas',et.length?ft+' de '+et.length:'0',et.length?pct(ft,et.length)+'% do roteiro':'roteiro ainda vazio','g1')}${kpi('Custo previsto',R$(tot),R$(g)+' na reserva','g2')}</div>
 <div>${tabs('gt',[['plano','Roteiro'],['paises','Países'],['docs','Documentos'],['custos','Custos']])}</div>${c}`}

// ---------- faculdade ----------
function media(m){const l=L('aval',x=>x.p===m.id&&x.grau!==''&&x.grau!=null);const p=soma(l,x=>+x.peso||1);return l.length?soma(l,x=>x.grau*(+x.peso||1))/p:null}
const n1=v=>v==null?'·':v.toFixed(1).replace('.',',');
function faculdade(){
 const Y=V.fy,s=V.fs,h=hoje(),B={ano:Y,sem:s},de=q=>x=>x.ano==Y&&x.sem==q,ms=L('materia',de(s)),av=L('aval',de(s)).sort(porData),per=um(`sem-${Y}-${s}`)||{};
 const sb=[1,2].map(q=>{const a=L('aval',de(q)),p=a.filter(x=>!x.done).length;return`<button data-a="set" data-x="fs|${q}" aria-pressed="${q==s}"><b>${q}º semestre</b><span class="mut sm">${pl(L('materia',de(q)).length,'matéria','matérias')}, ${pl(p,'entrega aberta','entregas abertas')}</span></button>`}).join('');
 const g=DS.map((n,i)=>[n,ms.filter(m=>m.dias?.includes(i)).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''))]).filter(x=>x[1].length);
 const lin=x=>li(x,{chk:1,pre:dt(x.data),sub:[x.tipo,um(x.p)?.titulo,x.peso&&'peso '+String(x.peso).replace('.',','),!x.done&&quando(x.data)].filter(Boolean).join(', '),dir:x.grau!==''&&x.grau!=null?`<b class="num">${n1(+x.grau)}</b>`:x.data<h&&!x.done?tag('Atrasada','a'):''});
 return`<div class="cab"><h1>Faculdade</h1><div class="r wrap">${nav3('andafac',`<b style="font-weight:600;font-size:18px">${Y}</b>`)}${nv('materia',B,'Matéria')}${nv('aval',{...B,tipo:'Trabalho'},'Entrega ou data','bt p')}</div></div><div class="sems">${sb}</div>
 <div class="g3c igual">${ms.map(m=>{const a=media(m),f=+m.faltas||0,x=av.find(v=>v.p===m.id&&!v.done&&v.data>=h);return`<section class="card pais"><div class="r sp" style="align-items:flex-start"><button data-a="ed" data-x="${e(m.id)}" style="min-height:44px"><h2>${e(m.titulo)}</h2><span class="mut sm">${e([m.dias?.map(i=>DS[i]).join(' e '),m.hora,m.sala].filter(Boolean).join(', ')||'Toque para completar')}</span></button><div style="text-align:right"><b style="font-size:28px;font-weight:600;letter-spacing:-.03em;line-height:1">${n1(a)}</b><br><span class="mut sm">média</span></div></div>${m.media&&a!=null?`<div>${tag(a>=m.media?'Acima da média '+n1(+m.media):'Abaixo da média '+n1(+m.media),a>=m.media?'v':'a')}</div>`:''}<div class="r sp"><span class="sm">Faltas: <b class="num">${f}${m.maxf?' de '+m.maxf:''}</b> ${m.maxf&&f>=m.maxf*.75?tag('Atenção','a'):''}</span><span class="st"><button data-a="falta" data-x="${e(m.id)}|-1" aria-label="Tirar falta">−</button><button data-a="falta" data-x="${e(m.id)}|1" aria-label="Somar falta">+</button></span></div><p class="sm mut">${x?e(`Próxima: ${x.titulo}, ${quando(x.data)}`):'Nenhuma entrega à frente'}</p></section>`}).join('')||card('Matérias',vz('Cadastre as matérias deste semestre com dias e horários. Provas e trabalhos ficam ligados a elas.',nv('materia',B,'Matéria','bt p')))}</div>
 <div class="g21">${card('Trabalhos, provas e datas',av.filter(x=>!x.done).map(lin).join('')||vz('Nada em aberto. Inclua provas, trabalhos, rematrícula e outras datas do semestre.'),nv('aval',{...B,tipo:'Prova'},'Adicionar','lk'))}<div class="lado" style="grid-template-columns:minmax(0,1fr)">${card('Período de aulas',per.ini||per.fim?`<p>${per.ini?curta(per.ini):'?'} a ${per.fim?curta(per.fim):'?'}</p>${per.ini&&per.fim?bar(pct(dif(per.ini,h),dif(per.ini,per.fim))):''}`:'<p class="mut sm">Com as datas preenchidas, as aulas aparecem no planner.</p>',`<button class="lk" data-a="periodo">${ic('lapis')}Datas</button>`,'g1')}${g.length?card('Grade da semana',g.map(([n,l])=>`<div class="li"><b style="width:44px;font-weight:600">${n}</b><div class="tx">${l.map(m=>e((m.hora?m.hora+' ':'')+m.titulo)).join('<br>')}</div></div>`).join('')):''}${av.some(x=>x.done)?card('Concluídos',av.filter(x=>x.done).map(lin).join('')):''}</div></div>`}

// ---------- projetos ----------
function projetos(){
 const x=um(V.proj),ps=id=>L('passo',s=>s.p===id).sort((a,b)=>(a.ord??99)-(b.ord??99));
 if(x){const l=ps(x.id),f=l.filter(s=>s.done).length;
  return`<div><button class="lk" data-a="set" data-x="proj|">${ic('esq')}Todos os projetos</button></div><div class="cab"><h1>${e(x.titulo)}</h1><div class="r wrap">${url(x.link,'Abrir repositório')}<button class="bt" data-a="ed" data-x="${e(x.id)}">${ic('lapis')}Editar</button></div></div><div class="tabs" style="justify-self:start">${STP.map(([k,n])=>`<button data-a="etpj" data-x="${e(x.id)}|${k}" aria-pressed="${x.st===k}">${n}</button>`).join('')}</div>
  <div class="g21">${card('Passos',l.map(s=>li(s,{chk:1,sub:s.data?curta(s.data)+', '+quando(s.data):''})).join('')+qk('qpasso','passo',{p:x.id,ord:98},'Novo passo'),`<span class="tag">${f}/${l.length}</span>`)}<div class="lado" style="grid-template-columns:minmax(0,1fr)"><section class="card dk"><p class="mut sm">Pergunta do projeto</p><p style="font-size:20px;line-height:1.35;margin:6px 0 14px">${e(x.nota||'Ainda não definida')}</p>${bar(pct(f,l.length))}<p class="mut sm">${pct(f,l.length)}% pronto${x.data?'. Prazo '+curta(x.data)+', '+quando(x.data):''}</p></section>${card('Ficha',[['Ferramentas',x.stack],['Dados',x.base],['Repositório',x.link]].map(([n,v])=>`<div class="li"><div class="tx"><small>${n}</small>${e(v||'A definir')}</div></div>`).join(''))}${card('Anotações',`<textarea id="nota-${e(x.id)}" data-nota="nt-${e(x.id)}" data-p="${e(x.id)}" aria-label="Anotações do projeto" placeholder="Achados, consultas, ideias de gráfico…">${e(um('nt-'+x.id)?.texto)}</textarea>`)}</div></div>`}
 const all=L('proj');
 return`<div class="cab"><h1>Projetos de dados</h1><div class="r wrap"><a class="bt" href="https://github.com/cakeziaa" target="_blank" rel="noopener">Meu GitHub</a>${nv('proj',{st:'ideia'},'Projeto','bt p')}</div></div>${all.length?'':card('Seu portfólio começa aqui',vz('Cada projeto novo já vem com os passos do trabalho de dados: da pergunta de negócio à publicação no GitHub.',nv('proj',{st:'ideia'},'Primeiro projeto','bt p')))}
 <div class="kan">${STP.map(([k,n])=>{const l=all.filter(p=>p.st===k);return`<section class="col"><h2>${n}<span class="mut">${l.length}</span></h2>${l.map(p=>{const s=ps(p.id),f=s.filter(q=>q.done).length;return`<button class="pj" data-a="set" data-x="proj|${e(p.id)}"><h3>${e(p.titulo)}</h3><p>${e(p.nota)}</p><div class="r wrap" style="gap:5px">${(p.stack||'').split(',').filter(t=>t.trim()).map(t=>tag(t.trim())).join('')}</div>${bar(pct(f,s.length))}<span class="mut sm">${f} de ${s.length} passos${p.data&&k!=='publicado'?', prazo '+curta(p.data):''}</span></button>`}).join('')}${nv('proj',{st:k},'Adicionar','lk')}</section>`}).join('')}</div>`}

// ---------- viagens ----------
const orc=v=>soma(CATV,c=>v['o'+CATV.indexOf(c)]),gst=v=>soma(L('gasto',x=>x.p===v.id),x=>x.valor);
function viagens(){
 const v=um(V.via),h=hoje();
 if(!v){const l=L('viagem').sort(porData),fu=l.filter(x=>x.fim>=h),pa=l.filter(x=>x.fim<h),c=x=>{const o=orc(x),g=gst(x);return`<button class="vg" data-a="set" data-x="via|${e(x.id)}"><span class="mut sm">${curta(x.data)} a ${curta(x.fim)} de ${x.fim.slice(0,4)}</span><b>${e(x.titulo)}</b><span class="sm">${x.fim<h?'Já aconteceu':x.data<=h?'Acontecendo agora':cap(quando(x.data))}, ${pl(dif(x.data,x.fim)+1,'dia','dias')}</span>${o?bar(g/o*100):''}<span class="mut sm">${o?`${R$(g)} de ${R$(o)}`:'Sem orçamento ainda'}</span></button>`};
  return`<div class="cab"><h1>Viagens</h1>${nv('viagem',{},'Viagem','bt p')}</div>${l.length?`<div class="g3c igual">${fu.map(c).join('')}</div>${pa.length?`<h2>Já feitas</h2><div class="g3c">${pa.map(c).join('')}</div>`:''}`:card('Para onde vamos?',vz('Crie a viagem com destino, datas e orçamento. Dentro dela ficam o roteiro, os gastos, as reservas e a mala.',nv('viagem',{},'Viagem','bt p')))}`}
 const P={p:v.id},gs=L('gasto',x=>x.p===v.id).sort(porData),g=gst(v),o=orc(v),ml=L('mala',x=>x.p===v.id),rt=L('rot',x=>x.p===v.id).sort(porData),n=dif(v.data,v.fim)+1;let c='';
 if(V.vt==='roteiro'){const dias=[];for(let i=0;i<Math.min(n,90);i++)dias.push(mais(v.data,i));const fora=rt.filter(x=>x.data<v.data||x.data>v.fim);
  const bl=(t,l,d)=>card(t,l.map(x=>li(x,{pre:`<b class="num sm" style="width:46px;font-weight:600">${x.hora||'·'}</b>`,sub:[x.lugar,x.nota].filter(Boolean).join('. ')})).join('')||'<p class="mut sm">Dia livre.</p>',d?nv('rot',{...P,data:d},'Parada','lk'):'');
  c=`<div class="g3c">${dias.map((d,i)=>bl(`Dia ${i+1}, ${curta(d)}`,rt.filter(x=>x.data===d),d)).join('')}${fora.length?bl('Fora das datas da viagem',fora):''}</div>`}
 if(V.vt==='gastos')c=`<div class="g2c">${card('Previsto e gasto por categoria',CATV.map((k,i)=>[k,+v['o'+i]||0,soma(gs.filter(x=>x.cat===k),x=>x.valor)]).filter(x=>x[1]||x[2]).map(([k,a,b])=>`<div class="hb"><div class="r sp"><span>${k}</span><span class="num sm">${R$(b)} <span class="mut">de ${R$(a)}</span></span></div>${bar(a?b/a*100:100,b>a?'a':'')}${b>a?`<span class="sm">Passou ${R$(b-a)}</span>`:''}</div>`).join('')||vz('Defina quanto pretende gastar em cada categoria.'),`<button class="lk" data-a="ed" data-x="${e(v.id)}">${ic('lapis')}Orçamento</button>`)}${card('Gastos',gs.map(x=>li(x,{pre:dt(x.data),sub:x.cat,dir:`<span class="num">${R$(x.valor,1)}</span>`})).join('')||vz('Nenhum gasto lançado.'),nv('gasto',{...P,data:'hoje',cat:'Alimentação'},'Gasto','lk'))}</div>`;
 if(V.vt==='mala')c=(ml.length?'':card('O que levar',vz('Comece com uma lista básica e ajuste para esta viagem.','<button class="bt p" data-a="modmala">Usar a lista básica</button>')))+`<div class="g3c">${T.mala[1][1][2].map((k,i)=>{const l=ml.filter(x=>x.cat===k);return card(k,l.map(x=>li(x,{chk:1})).join('')+qk('qm'+i,'mala',{...P,cat:k},'Novo item'),l.length?`<span class="tag ${l.every(x=>x.done)?'v':''}">${l.filter(x=>x.done).length}/${l.length}</span>`:'')}).join('')}</div>`;
 if(V.vt==='reservas')c=card('Passagens, hospedagem e ingressos',L('res',x=>x.p===v.id).sort(porData).map(x=>li(x,{pre:dt(x.data),sub:[x.tipo,x.cod&&'localizador '+x.cod].filter(Boolean).join(', '),dir:url(x.link,'Abrir')})).join('')||vz('Guarde aqui o que já está confirmado, com localizador e link.'),nv('res',{...P,data:v.data},'Reserva','lk'));
 return`<div><button class="lk" data-a="set" data-x="via|">${ic('esq')}Todas as viagens</button></div><div class="cab"><h1>${e(v.titulo)}</h1><div class="r wrap"><button class="bt" data-a="ed" data-x="${e(v.id)}">${ic('lapis')}Editar</button>${nv('gasto',{...P,data:'hoje',cat:'Alimentação'},'Gasto','bt p')}</div></div>
 <div class="k4">${kpi(v.data>h?'Falta':'Viagem',v.data>h?pl(dif(h,v.data),'dia','dias'):v.fim>=h?'Agora':'Feita',`${curta(v.data)} a ${curta(v.fim)}`,'dk')}${kpi('Orçamento',R$(o),o?R0(o/n)+' por dia':'a definir')}${kpi('Gasto',R$(g),o?(g<=o?R$(o-g)+' livres':R$(g-o)+' acima'):'sem orçamento','g1')}${kpi('Mala',ml.length?pct(ml.filter(x=>x.done).length,ml.length)+'%':'Vazia',ml.length?`${ml.filter(x=>x.done).length} de ${ml.length} itens prontos`:'use a lista básica','g2')}</div>${v.nota?`<p>${e(v.nota)}</p>`:''}
 <div>${tabs('vt',[['roteiro','Roteiro'],['gastos','Orçamento e gastos'],['mala','O que levar'],['reservas','Reservas']])}</div>${c}`}

// ---------- estante ----------
const estrelas=x=>`<span class="es" role="group" aria-label="Nota de ${e(x.titulo)}: ${+x.grau?String(x.grau).replace('.',',')+' de 5':'sem nota'}">${[1,2,3,4,5].map(n=>`<button data-a="nota5" data-x="${e(x.id)}|${n}" aria-label="Dar ${pl(n,'estrela','estrelas')}" style="--f:${Math.max(0,Math.min(1,(+x.grau||0)-n+1))*100}%">★</button>`).join('')}</span>`;
function estante(){
 const Y=V.ey,f=V.eo,l=L('obra',x=>f==='Tudo'||x.tipo===f),no=L('obra',x=>x.st==='feito'&&x.data?.startsWith(String(Y))),fe=l.filter(x=>x.st==='feito'),an=fe.filter(x=>x.data?.startsWith(String(Y))).sort((a,b)=>b.data.localeCompare(a.data)),nt=an.filter(x=>+x.grau),tp=f==='Tudo'?'Série':f;
 const sub=x=>[f==='Tudo'&&x.tipo,x.temp&&(/^\d+$/.test(x.temp)?x.temp+'ª temporada':x.temp),x.autor].filter(Boolean).join(', ');
 const lin=x=>`<div class="li ob">${dt(x.data)}<button class="tx" data-a="ed" data-x="${e(x.id)}">${e(x.titulo)}<small>${e(sub(x))}</small>${x.nota?`<span class="cm">${e(x.nota)}</span>`:''}</button>${estrelas(x)}</div>`;
 const fila=(t,st,v,q='')=>{const s=l.filter(x=>x.st===st);return card(t,(s.map(x=>li(x,{sub:sub(x),dir:`<button class="lk" data-a="termina" data-x="${e(x.id)}">Terminei</button>`})).join('')||`<p class="mut sm">${v}</p>`)+q,s.length?`<span class="tag">${s.length}</span>`:'')};
 const q=(n,s,p)=>{const k=no.filter(x=>x.tipo===n).length;return kpi(p,k,k?'em '+Y:'nenhum registro em '+Y,s)};
 return`<div class="cab"><h1>Estante</h1><div class="r wrap">${nav3('andaest',`<b style="font-weight:600;font-size:18px">${Y}</b>`)}${nv('obra',{tipo:tp,st:'feito',data:'hoje'},f==='Tudo'?'Série, filme ou livro':f,'bt p')}</div></div>
 <div class="k4">${q('Série','dk','Séries')}${q('Filme','','Filmes')}${q('Livro','g1','Livros')}${kpi('Nota média',nt.length?n1(soma(nt,x=>x.grau)/nt.length):'·',f==='Tudo'?'de 5, em tudo no ano':'de 5, só '+{Série:'séries',Filme:'filmes',Livro:'livros'}[f],'g2')}</div>
 <div>${tabs('eo',[['Tudo','Tudo'],['Série','Séries'],['Filme','Filmes'],['Livro','Livros']])}</div>
 <div class="g21">${card('Terminados em '+Y,an.map(lin).join('')||vz('Nada registrado neste ano. Anote o que assistiu ou leu com a data, a nota em estrelas e o que achou.',nv('obra',{tipo:tp,st:'feito',data:'hoje'},'Adicionar','bt p')))}<div class="lado" style="grid-template-columns:minmax(0,1fr)">${fila('Vendo ou lendo agora','agora','Nada em andamento.')}${fila('Quero ver ou ler','quero','Guarde aqui as indicações para depois.',(f==='Tudo'?OBRAS:[f]).map(t=>qk('qo'+OBRAS.indexOf(t),'obra',{tipo:t,st:'quero'},{Série:'Série que quero ver',Filme:'Filme que quero ver',Livro:'Livro que quero ler'}[t])).join(''))}</div></div>`}

// ---------- gráficos ----------
const teto=m=>{if(m<=0)return 100;const p=10**Math.floor(Math.log10(m));return[1,2,4,5,8,10].map(x=>x*p).find(x=>x>=m)};
const kk=v=>v>=1000?(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil':String(Math.round(v));
function eixo(W,H,t){const q=/^[15]/.test(t)?5:4;let o='';for(let i=0;i<=q;i++){const y=12+(H-40)*(1-i/q);o+=`<path class="g" d="M52 ${y}H${W}"/><text x="44" y="${y+4}" text-anchor="end">${kk(t*i/q)}</text>`}return o}
const col1=(x,y,w,b,f)=>{const r=Math.min(4,w/2,Math.max(0,b-y));return b-y>.5?`<path d="M${x} ${b}V${y+r}q0 ${-r} ${r} ${-r}h${w-2*r}q${r} 0 ${r} ${r}V${b}z" fill="${f}"/>`:''};
const CH={
 medidor(el,W){const v=+el.dataset.v,w=Math.min(W,300),r=w*.36,cx=W/2,cy=r+26,p=(a,R)=>[cx-Math.cos(a)*R,cy-Math.sin(a)*R],arc=f=>{const[x,y]=p(Math.PI*f,r);return`M${cx-r} ${cy}A${r} ${r} 0 0 1 ${x} ${y}`},f=Math.min(1,v/100);let t='';for(let i=0;i<=40;i++){const a=Math.PI*i/40,[x,y]=p(a,r+13),[X,Y]=p(a,r+(i%5?17:21));t+=`<path d="M${x} ${y}L${X} ${Y}" stroke="currentColor" opacity="${i/40<=f?.9:.3}"/>`}const[x,y]=p(Math.PI*f,r);
  return[cy+22,`${t}<g fill="none" stroke-width="15" stroke-linecap="round"><path d="${arc(1)}" stroke="currentColor" opacity=".16"/>${f>.005?`<path d="${arc(f)}" stroke="currentColor"/>`:''}</g><circle cx="${x}" cy="${y}" r="9" fill="var(--dk)" stroke="currentColor" stroke-width="4"/><text x="${cx}" y="${cy-4}" text-anchor="middle" style="font-size:40px;font-weight:600;letter-spacing:-.03em;fill:currentColor">${v}%</text>`]},
 ano(el,W){const H=280,Y=V.ym.slice(0,5),d=[...Array(12)].map((_,i)=>mesFin(Y+p2(i+1))),t=teto(Math.max(...d.flatMap(x=>[x.ent,x.sai]))),b=H-28,s=(W-56)/12,w=Math.min(20,s*.36),y=v=>b-v/t*(H-40);
  return[H,`<defs><pattern id="ht" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M1 0v5" stroke="var(--hat)" stroke-width="1.800"/></pattern></defs>`+eixo(W,H,t)+d.map((x,i)=>{const ym=Y+p2(i+1),c=56+s*i+s/2,on=ym===V.ym;return col1(c-w-1,y(x.ent),w,b,'var(--dk)')+col1(c+1,y(x.sai),w,b,'url(#ht)')+`<text x="${c}" y="${H-6}" text-anchor="middle" ${on?'style="font-weight:700;fill:var(--ink)"':''}>${W<430?m3(ym)[0]:m3(ym)}</text><rect class="hit" x="${56+s*i}" y="8" width="${s}" height="${H-8}" data-a="irfin" data-x="${ym}" data-tip="${nmes(ym)}\nEntradas ${R$(x.ent)}\nSaídas ${R$(x.sai)}\nSaldo ${R$(x.saldo)}"/>`}).join('')]},
 faturas(el,W){const H=240,d=[...Array(6)].map((_,i)=>{const ym=mm(V.ym,i);return[ym,soma(L('cartao'),k=>fatura(k,ym))]}),t=teto(Math.max(...d.map(x=>x[1]))),b=H-28,s=(W-56)/6,w=Math.min(24,s*.5);return[H,eixo(W,H,t)+d.map(([ym,v],i)=>{const c=56+s*i+s/2;return col1(c-w/2,b-v/t*(H-40),w,b,'var(--ac)')+`<text x="${c}" y="${H-6}" text-anchor="middle">${m3(ym)}</text><rect class="hit" x="${56+s*i}" y="8" width="${s}" height="${H-8}" data-tip="${nmes(ym)}\n${R$(v,1)}"/>`}).join('')]},
 peso(el,W){const H=220,l=pesos(el.dataset.s),v=l.map(x=>+x[1]).filter(Boolean),lo=Math.floor(Math.min(...v)-.5),st=Math.max(.5,Math.ceil((Math.max(...v)+.5-lo)/4*2)/2),b=H-28,s=(W-56)/12,X=i=>56+s*i+s/2,y=k=>b-(k-lo)/(st*4)*(H-40),pt=l.map((x,i)=>x[1]&&[X(i),y(x[1])]).filter(Boolean),u=pt[pt.length-1];let o='';
  for(let i=0;i<=4;i++)o+=`<path class="g" d="M52 ${y(lo+st*i)}H${W}"/><text x="44" y="${y(lo+st*i)+4}" text-anchor="end">${(lo+st*i).toLocaleString('pt-BR')}</text>`;
  return[H,o+`<path d="M${pt.map(p=>p.join(' ')).join('L')}" fill="none" stroke="var(--ac)" stroke-width="2" stroke-linejoin="round"/>`+pt.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--ac)" stroke="var(--card)" stroke-width="2"/>`).join('')+`<text x="${Math.min(W-2,u[0]+20)}" y="${u[1]+(pt.length>1&&pt[pt.length-2][1]<u[1]?22:-12)}" text-anchor="end" style="font-weight:600;fill:var(--ink)">${kg(v[v.length-1])}</text>`+l.map(([k,q],i)=>(i%(W<520?4:2)===(W<520?3:1)?`<text x="${i===11?W:X(i)}" y="${H-6}" text-anchor="${i===11?'end':'middle'}">${curta(k)}</text>`:'')+`<rect class="hit" style="cursor:default" x="${56+s*i}" y="8" width="${s}" height="${H-8}" data-tip="Semana de ${curta(k)}\n${q?kg(q):'Sem registro'}"/>`).join('')]},
 reserva(el,W){const H=280,d=[...Array(12)].map((_,i)=>{const ym=mm(V.ym,i-11);return[ym,Math.max(0,cx('',ym+'-31'))]}),t=teto(Math.max(...d.map(x=>x[1]))),b=H-28,s=(W-56)/12,X=i=>56+s*i+s/2,y=v=>b-v/t*(H-40),ln=d.map((x,i)=>X(i)+' '+y(x[1])).join('L'),u=d[11][1];return[H,eixo(W,H,t)+`<path d="M${X(0)} ${b}L${ln}L${X(11)} ${b}z" fill="var(--ac)" opacity=".1"/><path d="M${ln}" fill="none" stroke="var(--ac)" stroke-width="2" stroke-linejoin="round"/><circle cx="${X(11)}" cy="${y(u)}" r="5" fill="var(--ac)" stroke="var(--card)" stroke-width="2"/><text x="${W-2}" y="${Math.max(10,y(u)-14)}" text-anchor="end" style="font-weight:600;fill:var(--ink)">${R0(u)}</text>`+d.map(([ym,v],i)=>`<text x="${X(i)}" y="${H-6}" text-anchor="middle">${W<430?m3(ym)[0]:m3(ym)}</text><rect class="hit" x="${56+s*i}" y="8" width="${s}" height="${H-8}" data-tip="${nmes(ym)}\n${R$(v)}"/>`).join('')]}
};
function graf(){$$('[data-ch]').forEach(el=>{const W=Math.round(el.clientWidth);if(!W)return;const[H,s]=CH[el.dataset.ch](el,W);el.innerHTML=`<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${{medidor:el.dataset.v+'% da renda comprometida',ano:'Entradas e saídas por mês',faturas:'Total das próximas seis faturas',reserva:'Total guardado por mês',peso:'Peso nas últimas 12 semanas'}[el.dataset.ch]}">${s}</svg>`})}

// ---------- desenhar ----------
const VW={capa,planner,financas,governanca,faculdade,projetos,viagens,estante};
function render(ja){
 const m=$('#main'),a=document.activeElement,campo=m.contains(a)&&a.matches('input,textarea');
 if(!ja&&campo){sujo=true;return}sujo=false;for(const k in memo)delete memo[k];
 const g=campo&&a.id?{id:a.id,v:a.value,s:a.selectionStart}:null,rol=$$('.tabs,.kan').map(x=>x.scrollLeft),foco=!g&&m.contains(a)&&a.dataset?.a?[a.dataset.a,a.dataset.x]:null;
 const c=V.rota==='capa';document.body.className=c?'':'in';
 $('#top').innerHTML=`<a class="logo" href="#capa" style="text-decoration:none"><b>${ic('capa')}</b>Planner da Kézia</a>${c?'':`<nav aria-label="Seções">${SEC.map(([k,n])=>`<a href="#${k}" ${V.rota===k?'aria-current="page"':''}>${n}</a>`).join('')}</nav>`}<button class="busca" data-a="busca" aria-label="Buscar em tudo">${ic('busca')}Buscar</button>`;
 $('#dock').innerHTML=c?'':[['capa','Capa'],...SEC].map(([k,n])=>`<a href="#${k}" aria-label="${n}" ${V.rota===k?'aria-current="page"':''}>${ic(k)}</a>`).join('');
 m.innerHTML=c?capa():`<div class="pg">${VW[V.rota]()}</div>`;
 $$('.tabs,.kan').forEach((x,i)=>{if(rol[i])x.scrollLeft=rol[i]});
 if(g){const n=document.getElementById(g.id);if(n){n.value=g.v;n.focus({preventScroll:true});try{n.setSelectionRange(g.s,g.s)}catch{}}}else if(foco)$$('#main [data-a]').find(n=>n.dataset.a===foco[0]&&n.dataset.x===foco[1])?.focus({preventScroll:true});
 if(c){led('olho');fios()}else graf();tic();faixa();
 try{const{d,ym,...r}=V;sessionStorage.setItem('planner-vista',JSON.stringify({...r,d,ym}))}catch{}
}
function rota(){const h=location.hash.slice(1);const n=VW[h]?h:'capa';if(n!==V.rota){V.proj='';V.via=''}V.rota=n;render(true);scrollTo(0,0)}

// ---------- formulário ----------
let form=null;
const opc=(l,v)=>l.map(o=>Array.isArray(o)?o:[o,o]).map(([k,n])=>`<option value="${e(k)}" ${String(v??'')===String(k)?'selected':''}>${e(n)}</option>`).join('');
function abre(t,x,novo){
 if(!pode())return;x={...x};if(x.data==='hoje')x.data=hoje();form={t,x,novo};
 const[n,fs]=T[t],lig={cartoes:()=>L('cartao'),caixas:()=>L('caixa'),materias:()=>L('materia',m=>m.ano==x.ano&&m.sem==x.sem)};
 $('#dlg').innerHTML=`<h2 id="dlg-t" style="font-size:24px">${n}</h2><form novalidate>${fs.map(([k,r,tp,ex])=>{const ob=r.endsWith('!'),id='c-'+k,v=x[k]??'';r=e(r.replace('!',''));if(k==='data'&&t==='semestre')tp='data';let c;
  if(tp==='dias')return`<div class="cp w"><span>${r}</span><div class="ds">${DS.map((d,i)=>`<label><input type="checkbox" id="c-dias${i}" name="dias" value="${i}" ${x.dias?.includes(i)?'checked':''}><span>${d[0]}</span></label>`).join('')}</div></div>`;
  if(Array.isArray(tp)){let l=tp;if(t==='mov'&&k==='cat')l=x.tipo==='entrada'?RENDAS:CATS;if(t==='fixa'&&k==='cat')l=x.tipo==='entrada'?RENDAS:CATS;c=`<select id="${id}" name="${k}">${v&&!l.some(o=>(Array.isArray(o)?o[0]:o)==v)?opc([v],v):''}${opc(l,v)}</select>`}
  else if(tp==='pagcom')c=`<select id="${id}" name="${k}" ${x.tipo==='entrada'?'disabled':''}>${opc([['','Conta, Pix ou boleto'],...L('cartao').map(o=>[o.id,'Cartão: '+o.titulo]),['cartao','Cartão, escolher depois']],v&&!um(v)?'cartao':v)}</select>`;
  else if(lig[tp])c=`<select id="${id}" name="${k}">${ob?'':'<option value="">Nenhuma</option>'}${opc(lig[tp]().map(o=>[o.id,o.titulo]),v)}</select>`;
  else if(tp==='area')c=`<textarea id="${id}" name="${k}">${e(v)}</textarea>`;
  else{const ty={data:'date',hora:'time',mes:'month',link:'url'}[tp]||'text',nm=['grana','dec','num'].includes(tp);c=`<input id="${id}" name="${k}" type="${ty}" ${nm?`inputmode="${tp==='num'?'numeric':'decimal'}"`:''} ${tp==='grana'?'placeholder="0,00"':tp==='link'?'placeholder="https://"':tp==='mes'?'placeholder="AAAA-MM"':''} autocomplete="off" value="${e(nm&&v!==''?String(v).replace('.',','):v)}">`}
  return`<label class="${tp==='area'||k==='titulo'?'w':''}">${r}${c}</label>`}).join('')}<p class="erro" role="alert" hidden></p><div class="pe">${novo||['plano','semestre'].includes(t)?'':'<button type="button" class="bt ex" data-a="excluir">Excluir</button>'}<button type="button" class="bt" data-a="fecha">Cancelar</button><button class="bt p">Salvar</button></div></form>`;
 if(!$('#dlg').open)$('#dlg').showModal();if(novo&&matchMedia('(hover:hover)').matches)$('#c-titulo')?.focus()}
function leForm(){const v={},f=$('#dlg form');if(!f)return v;new FormData(f).forEach((a,k)=>{if(k!=='dias')v[k]=a.trim()});return v}
function salva(){
 const{t,x,novo}=form,v=leForm(),er=m=>{const p=$('.erro');p.textContent=m;p.hidden=false};
 for(const[k,r,tp]of T[t][1]){const n=r.replace('!','').replace(/ \(.*/,'');
  if(tp==='dias'){v.dias=$$('#dlg [name=dias]:checked').map(i=>+i.value);continue}
  if(r.endsWith('!')&&!v[k])return er(`Preencha: ${n}.`);
  if(['grana','dec','num'].includes(tp)&&v[k]){const q=num(v[k]);if(!isFinite(q)||q<0)return er(`${n} precisa ser um número.`);if(/^(dia|fecha|vence)$/.test(k)&&(q<1||q>31||q%1))return er(`${n}: use um dia de 1 a 31.`);if(k==='parc'&&(q<1||q>72||q%1))return er('Parcelas: use um número de 1 a 72.');v[k]=q}
  if(tp==='mes'&&v[k]&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(v[k]))return er(`${n}: use o formato ano-mês, como ${hoje().slice(0,7)}.`);
  if(tp==='link'&&v[k]&&!/^https:\/\//i.test(v[k])){v[k]='https://'+v[k].replace(/^http:\/\//i,'')}}
 if(t==='viagem'&&v.fim<v.data||t==='semestre'&&v.ini&&v.fim&&v.fim<v.ini)return er('O fim precisa ser depois do início.');
 if(t==='viagem'&&dif(v.data,v.fim)>119)return er('Uma viagem vai até 120 dias. Divida em duas.');
 if(t==='fixa'&&v.tipo==='entrada')v.card='';
 if(t==='obra'&&v.st==='feito'&&!v.data)return er('Preencha: Quando terminei.');if(t==='obra'&&v.st!=='feito')v.data='';
 const de=form.de,item={...x,...v,t};form=null;$('#dlg').close();const id=put(item);
 if(t==='proj'&&novo){varios(PASSOS.map((s,i)=>({t:'passo',p:id,titulo:s,ord:i})));V.proj=id;render(true)}
 if(t==='viagem'&&novo){V.via=id;V.vt='roteiro';render(true)}
 if(t==='cartao'&&novo){const l=L('fixa',semCartao);if(l.length&&L('cartao').length===1){varios(l.map(f=>({...f,card:id})));aviso(`${pl(l.length,'conta fixa entrou','contas fixas entraram')} nas faturas deste cartão.`,()=>varios(l))}else if(l.length)aviso(`${pl(l.length,'conta fixa espera','contas fixas esperam')} você escolher o cartão.`)}
 if(t==='obra'&&v.data){V.ey=+v.data.slice(0,4);if(V.eo!=='Tudo')V.eo=v.tipo;if(V.rota==='estante')render(true)}
 if(de&&um(de))put({...um(de),done:true});
 if(t==='mov'||t==='fixa')aviso('Salvo em '+(t==='mov'?nmes(v.data.slice(0,7)).toLowerCase():'contas fixas')+'.')}
function busca(){
 $('#dlg').innerHTML='<h2 id="dlg-t" style="font-size:24px">Buscar em tudo</h2><form><input class="w" id="c-busca" placeholder="Prova, aluguel, passaporte…" aria-label="Buscar" autocomplete="off"></form><div id="achados" style="min-height:200px;margin-top:10px"></div>';form=null;$('#dlg').showModal();
 const nr=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 $('#c-busca').oninput=ev=>{const q=nr(ev.target.value.trim());const l=q?[...S().values()].filter(x=>T[x.t]&&x.titulo&&nr([x.titulo,x.nota,x.cat,x.lugar,x.stack].join(' ')).includes(q)).slice(0,25):[];$('#achados').innerHTML=l.map(x=>li({...x,done:0},{sub:[T[x.t][0],x.data&&curta(x.data)].filter(Boolean).join(', ')})).join('')||(q?'<p class="mut">Nada encontrado.</p>':'')};$('#c-busca').focus()}

// ---------- ações ----------
const A={
 set(x){const[k,v]=x.split('|');V[k]=k==='fs'?+v:v;render(true);if(k==='proj'||k==='via')scrollTo(0,0)},
 ed(x){const i=um(x);if(!i)return;if($('#dlg').open)$('#dlg').close();abre(i.t,i)},
 nv(t,b){abre(t,JSON.parse(b||'{}'),true)},fecha(){$('#dlg').close()},excluir(){const i=form.x.id;$('#dlg').close();del(i)},busca,
 chk(x){const[id,ex]=x.split('|'),i={...um(id)};if(i.t==='habito'){i.log={...i.log};i.log[ex]?delete i.log[ex]:i.log[ex]=1}else if(ex){i.pagas={...i.pagas};i.pagas[ex]?delete i.pagas[ex]:i.pagas[ex]=1}else i.done=!i.done;put(i)},
 dia(x){V.d=x;V.pv='dia';render(true)},irmes(x){V.d=x+'-01';V.pv='mes';render(true)},hoje(){V.d=hoje();render(true)},irfin(x){V.ym=x;render(true)},
 anda(n){n=+n;const p=V.pv;V.d=p==='dia'?mais(V.d,n):p==='semana'?mais(V.d,7*n):dm(mm(V.d.slice(0,7),p==='ano'?12*n:n),V.d.slice(8));render(true)},
 andames(n){V.ym=mm(V.ym,+n);render(true)},andafac(n){V.fy+=+n;render(true)},
 falta(x){const[id,n]=x.split('|'),m=um(id);put({...m,faltas:Math.max(0,(+m.faltas||0)+ +n)})},
 doc(x){const d=um(x),o=['falta','andamento','pronto'];put({...d,st:o[(o.indexOf(d.st)+1)%3]})},
 etpj(x){const[id,s]=x.split('|');put({...um(id),st:s})},
 destino(x){put({...(um('plano')||{id:'plano',t:'plano'}),titulo:x})},
 andaest(n){V.ey+=+n;render(true)},
 nota5(x){const[id,n]=x.split('|'),o=um(id);put({...o,grau:+o.grau===+n?'':n})},
 termina(x){const o=um(x);abre('obra',{...o,st:'feito',data:'hoje'})},
 plano(){abre('plano',um('plano')||{id:'plano'},true)},
 periodo(){const id=`sem-${V.fy}-${V.fs}`;abre('semestre',um(id)||{id},true)},
 comprei(x){const c=um(x);abre('mov',{tipo:'saida',titulo:c.titulo,valor:c.valor,cat:c.cat,data:'hoje',forma:'Pix'},true);if(form)form.de=x},
 modmud(){let n=0;varios(Object.entries(MUDANCA).flatMap(([fase,l])=>l.map(titulo=>({t:'etapa',fase,titulo,ord:n++}))))},
 modmala(){varios(Object.entries(MALA).flatMap(([cat,l])=>l.map(titulo=>({t:'mala',p:V.via,cat,titulo}))))},
 demo(){demo=demo?null:new Map(exemplo(hoje()).map(x=>[x.id,x]));V.proj=V.via='';render(true)}};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset.x,b.dataset.b)});
function salvaPeso(f){
 const s=f.dataset.peso,id='peso-'+s,i=f.querySelector('input'),v=i.value.trim(),ja=um(id),h=hoje();if(!pode())return;
 if(!v){if(ja)del(id);return}
 const n=num(v);if(!(n>=20&&n<=400))return aviso('Digite o peso em quilos, como 60,5.');
 i.blur();put({t:'peso',id,valor:Math.round(n*100)/100,data:ja?.data||(dom(h)===s?h:s)});aviso('Peso anotado.')}
document.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target;if(f.closest('#dlg')){if(form)salva();return}
 if(f.dataset.peso)return salvaPeso(f);
 const i=f.querySelector('input'),v=i.value.trim();if(!v)return i.focus();if(!pode())return;const b=JSON.parse(f.dataset.b);if(b.data==='hoje')b.data=hoje();i.value='';put({t:f.dataset.q,...b,titulo:v});if(i.id==='qcapa'){led('feliz');setTimeout(()=>$('.led')&&led('olho'),1600);aviso('Tarefa adicionada para hoje.')}});
document.addEventListener('change',ev=>{if(form&&ev.target.name==='tipo'&&(form.t==='mov'||form.t==='fixa')){$('#c-cat').innerHTML=opc(ev.target.value==='entrada'?RENDAS:CATS);const p=$('#c-card');if(p){p.disabled=ev.target.value==='entrada';if(p.disabled)p.value=''}}});
const esp={};function salvaNota(el){clearTimeout(esp[el.dataset.nota]);const id=el.dataset.nota,v=el.value;if(el.dataset.p&&!um(el.dataset.p))return;if((S().get(id)?.texto||'')===v||!pode())return;S().set(id,{t:'nota',id,texto:v,...(el.dataset.p?{p:el.dataset.p}:{})});grava(id)}
$('#main').addEventListener('input',ev=>{const t=ev.target;if(t.dataset.nota){clearTimeout(esp[t.dataset.nota]);esp[t.dataset.nota]=setTimeout(()=>salvaNota(t),700)}});
$('#main').addEventListener('focusout',ev=>{if(ev.target.dataset?.nota)salvaNota(ev.target);if(sujo)setTimeout(()=>{if(sujo)render()},150)});
$('#dlg').addEventListener('close',()=>{if(!$('#dlg').open)form=null});$('#dlg').addEventListener('click',ev=>{if(ev.target===$('#dlg')&&!form)$('#dlg').close()});
document.addEventListener('keydown',ev=>{if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();if(!$('#dlg').open)busca()}});
const tip=$('#tip');document.addEventListener('pointermove',ev=>{const h=ev.target.closest?.('[data-tip]');tip.hidden=!h;if(h){tip.textContent=h.dataset.tip;tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,ev.clientX+14))+'px';tip.style.top=Math.max(6,ev.clientY-tip.offsetHeight-12)+'px'}
 if(V.rota==='capa'&&ev.pointerType==='mouse'&&$('#cara')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const x=(ev.clientX/innerWidth-.5)*2,y=(ev.clientY/innerHeight-.5)*2;$('#cara').style.transform=`translate(${x*9}px,${y*7}px)`;$('#corpo').style.transform=`translate(${x*2}px,${y*2}px)`}});
const olha=k=>{if(!$('.led'))return;led(k||'olho');$$('#fios path').forEach(p=>p.classList.toggle('on',p.dataset.f===k))};let alvo='';
for(const t of['pointerover','focusin'])$('#main').addEventListener(t,ev=>{const k=ev.target.closest('[data-led]')?.dataset.led||'';if(k!==alvo){alvo=k;olha(k)}});
setInterval(()=>{if(V.rota==='capa'&&!alvo&&!matchMedia('(prefers-reduced-motion:reduce)').matches){led('pisca');setTimeout(()=>!alvo&&$('.led')&&led('olho'),150)}},4200);
let ud=hoje();setInterval(()=>{tic();if(hoje()!==ud){if(V.d===ud)V.d=hoje();ud=hoje();render()}},1000);
addEventListener('hashchange',rota);let lw=0;const ob=new ResizeObserver(r=>{const w=r[0].contentRect.width;if(w!==lw){lw=w;V.rota==='capa'?fios():graf()}});ob.observe($('#main'));document.fonts?.ready.then(()=>V.rota==='capa'&&fios());

// ---------- início ----------
async function liga(){
 if(!window.claude?.use){local=true;try{JSON.parse(localStorage.getItem('planner-kezia')||'[]').forEach(x=>real.set(x.id,x))}catch{}pronto=true;render();return}
 const lento=setTimeout(()=>{if(!pronto){erro='Seus dados ainda não chegaram. O planner continua tentando.';faixa()}},10000);
 const falha=()=>{clearTimeout(lento);pronto=false;col=null;erro='Não foi possível abrir seus dados salvos. Entre na sua conta e recarregue a página.';faixa()};
 const[db,u]=await Promise.all([claude.use('db'),claude.use('user')]);const id=await u?.id();if(!db||!id)return falha();
 col=db.collection('data/users/'+id);
 col.onSnapshot(s=>{if(s.metadata.fromCache&&pronto)return;const n=new Map;s.docs.forEach(d=>n.set(d.id,{...d.data(),id:d.id}));pend.forEach((x,id)=>x?n.set(id,x):n.delete(id));real=n;if(!s.metadata.fromCache){clearTimeout(lento);if(!pronto)erro='';pronto=true}if(!demo)render()},falha)}
function inicia(st){
 try{Object.assign(V,JSON.parse(sessionStorage.getItem('planner-vista')||'{}'))}catch{}
 if(st?.V)Object.assign(V,st.V);if(st?.demo)demo=new Map(st.demo);const h=location.hash.slice(1);V.rota=VW[h]?h:st?.V?.rota||'capa';render(true);
 if(st?.form){const p=pronto;pronto=true;abre(st.form.t,{...st.form.x},st.form.novo);pronto=p;for(const k in st.form.v){const c=$('#c-'+k);if(c)c.value=st.form.v[k]}}
 liga()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({V:{...V},demo:demo?[...demo]:null,form:form?{t:form.t,x:form.x,novo:form.novo,v:leForm()}:null}));
hot?.ready?hot.ready(inicia):inicia(hot?.data??{});
}
