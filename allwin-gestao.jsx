import { useState, useRef, useEffect } from "react";

/* TOKENS */
var C={bg:"#0e0e10",side:"#131315",card:"#18181b",card2:"#1f1f23",border:"#27272a",hover:"#2a2a2e",white:"#fafafa",text:"#e4e4e7",sub:"#a1a1aa",muted:"#71717a",dim:"#52525b",lime:"#84cc16",cyan:"#06b6d4",yellow:"#eab308",orange:"#f97316",purple:"#a855f7",red:"#ef4444",green:"#22c55e",blue:"#3b82f6"};
var ff="'Poppins',sans-serif";
var bdr=function(c){return "1px solid "+(c||C.border);};
var mid=function(){return Date.now()+"-"+Math.random().toString(36).slice(2,7);};
var pick=function(a){return a[Math.floor(Math.random()*a.length)];};
var fmt=function(d){try{return new Date(d).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"});}catch(e){return"";}};
var fmtF=function(d){try{return new Date(d).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"});}catch(e){return"";}};
var now=function(){return new Date().toISOString();};
var ehash=function(e){return btoa(e.toLowerCase().trim());};

/* STORAGE */
function sGet(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}}
function sSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function loadUsers(){return sGet("aw-users-v4")||{};}
function saveUsers(u){sSet("aw-users-v4",u);}
function loadData(em){return sGet("aw-data-"+ehash(em));}
function saveData(em,d){sSet("aw-data-"+ehash(em),d);}
function addLog(usr,act,det){var l=sGet("aw-log")||[];l.push({id:mid(),user:usr,action:act,detail:det||"",date:now()});if(l.length>200)l=l.slice(-200);sSet("aw-log",l);}

/* CARGOS */
var CARGOS=["admin","gestor","atendimento","social_media","designer","editor_video"];
var CARGO_L={admin:"Admin",gestor:"Gestor",atendimento:"Atendimento",social_media:"Social Media",designer:"Designer",editor_video:"Editor Video"};
var ALL_PERMS=["dashboard","clientes","clientes_edit","campanhas","campanhas_edit","conteudos","conteudos_edit","demandas","demandas_edit","financeiro","financeiro_edit","equipe","experiencia","experiencia_edit","admin","atividades","minha_producao","gerar"];
var DEF_PERMS={admin:ALL_PERMS.slice(),gestor:["dashboard","clientes","clientes_edit","campanhas","campanhas_edit","conteudos","conteudos_edit","demandas","demandas_edit","financeiro","financeiro_edit","equipe","experiencia","experiencia_edit","atividades","minha_producao","gerar"],atendimento:["dashboard","clientes","clientes_edit","demandas","experiencia","experiencia_edit","minha_producao"],social_media:["dashboard","campanhas","campanhas_edit","conteudos","conteudos_edit","demandas","demandas_edit","minha_producao","gerar"],designer:["dashboard","demandas","minha_producao"],editor_video:["dashboard","demandas","minha_producao"]};
function getPerms(cargo){var cp=sGet("aw-perms");return(cp&&cp[cargo])||DEF_PERMS[cargo]||["dashboard"];}
function savePerms(cargo,perms){var cp=sGet("aw-perms")||{};cp[cargo]=perms;sSet("aw-perms",cp);}
function hasPerm(cargo,perm){return getPerms(cargo).indexOf(perm)!==-1;}

/* DATA */
var FORMATS=[{id:"reels",label:"Reels",icon:"🎬"},{id:"carrossel",label:"Carrossel",icon:"📚"},{id:"estatico",label:"Estatico",icon:"🖼️"},{id:"stories",label:"Stories",icon:"📱"}];
var STAGES=[{id:"descoberta",label:"Descoberta",color:C.lime,obj:"Conhecer"},{id:"consideracao",label:"Consideracao",color:C.cyan,obj:"Educar"},{id:"compra",label:"Compra",color:C.yellow,obj:"Converter"},{id:"retencao",label:"Retencao",color:C.orange,obj:"Manter"},{id:"expansao",label:"Expansao",color:C.purple,obj:"Indicar"}];
var DKCOLS=[{id:"todo",label:"A Fazer"},{id:"doing",label:"Em Producao"},{id:"review",label:"Em Analise"},{id:"fix",label:"Correcoes"},{id:"done",label:"Aprovados"}];
var CL_STATUS={lead:"Lead",proposta_enviada:"Proposta",ativo:"Ativo",pausado:"Pausado",encerrado:"Encerrado"};
var BTYPES=[{id:"desconto",label:"Desconto",icon:"💰",fields:[{k:"percent",l:"%",t:"number"},{k:"on",l:"Em que?"}]},{id:"brinde",label:"Brinde",icon:"🎁",fields:[{k:"what",l:"O que?"},{k:"condition",l:"Condicao"}]},{id:"cashback",label:"Cashback",icon:"💳",fields:[{k:"percent",l:"%",t:"number"},{k:"who",l:"Para quem?"}]},{id:"sorteio",label:"Sorteio",icon:"🎰",fields:[{k:"what",l:"Premio"},{k:"rule",l:"Regra"}]},{id:"evento",label:"Evento",icon:"🎉",fields:[{k:"what",l:"O que?"}]},{id:"institucional",label:"Institucional",icon:"🏛️",fields:[{k:"message",l:"Mensagem"}]}];

function benText(bs){if(!bs||!bs.length)return"";return bs.map(function(b){if(b.type==="desconto")return(b.percent||"?")+"% OFF "+(b.on||"");if(b.type==="brinde")return(b.what||"Brinde")+(b.condition?" ("+b.condition+")":"");if(b.type==="cashback")return(b.percent||"?")+"% cashback";if(b.type==="sorteio")return b.what||"Sorteio";if(b.type==="evento")return b.what||"Evento";return b.message||"Institucional";}).filter(Boolean).join(" + ");}

function pDates(s,n){var st=new Date(s+"T12:00:00"),vd=[1,3,5],ds=[],c=new Date(st);while(!vd.includes(c.getDay()))c.setDate(c.getDate()+1);while(ds.length<n){if(vd.includes(c.getDay()))ds.push(new Date(c));c.setDate(c.getDate()+1);}return ds;}
function dDate(pd){var d=new Date(pd),m=d.getMonth(),y=d.getFullYear();return m===0?new Date(y-1,11,20):new Date(y,m-1,20);}
function suggestPosts(camp,prods){var mp=(camp.productIds||[]).map(function(pid){return prods.find(function(p){return p.id===pid;});}).filter(Boolean)[0]||{name:"servico"};var ben=benText(camp.benefits);var days=Math.max(1,Math.round((new Date(camp.end)-new Date(camp.start))/86400000));if(camp.priority<=2||!camp.benefits||!camp.benefits.length)return[{desc:"Institucional "+camp.name,formatId:"estatico",typeId:"institucional"}];var ps=[];ps.push({desc:"Pre-lancamento "+camp.name,formatId:"stories",typeId:"promocional"});ps.push({desc:"Lancamento "+camp.name+": "+ben,formatId:"reels",typeId:"promocional"});ps.push({desc:"Como funciona "+camp.name,formatId:"carrossel",typeId:"promocional"});if(days>10)ps.push({desc:"Reforco "+camp.name,formatId:"estatico",typeId:"promocional"});if(days>5)ps.push({desc:"Ultima chamada "+camp.name,formatId:"carrossel",typeId:"promocional"});return ps;}

function genScript(p){var prod=p.prod,stg=p.stg,fr=p.fr,format=p.format,camps=p.camps,pd=p.pd,dd=p.dd,brief=p.brief;var promo=camps.filter(function(c){return c.benefits&&c.benefits.length;}).map(function(c){return c.name+": "+benText(c.benefits);}).join("\n");var L=[];L.push("== "+(fr?fr.name.toUpperCase():"POST")+" ==");L.push("Postagem: "+fmtF(pd)+" | Entrega: "+fmtF(dd));L.push("Etapa: "+(stg?stg.label:"?")+" | Produto: "+prod.name);if(format)L.push("Formato: "+format.icon+" "+format.label);if(brief){L.push("");L.push("BRIEFING: "+brief);}if(promo){L.push("");L.push("PROMOCAO: "+promo);}L.push("");L.push("== DESENVOLVIMENTO ==");L.push("Produto: "+prod.name+" ("+prod.desc+")");L.push("");L.push("== CTA ==");L.push(stg&&stg.id==="compra"?"Agende pelo WhatsApp":"Salve | Compartilhe");return L.join("\n");}

/* DEMO */
var DEMO_DATA={
  empresas:[{id:"e1",name:"Centro Automotivo Uberlandia",desc:"Oficina com sala VIP",icon:"🔧",products:[{id:"p1",name:"Revisao Completa",desc:"40 itens",priority:5},{id:"p2",name:"Troca de Oleo",desc:"Premium",priority:4},{id:"p3",name:"Freios",desc:"Diagnostico",priority:4}],franchises:[{id:"fr1",name:"Quem tem empresa sabe",icon:"💼",desc:"Dor empresario",formatId:"reels",typeId:"autoridade",stageIds:["consideracao"],obj:"Educar"},{id:"fr2",name:"Voce Sabia?",icon:"🧠",desc:"Curiosidade",formatId:"carrossel",typeId:"educativo",stageIds:["descoberta"],obj:"Conhecer"},{id:"fr3",name:"Bastidores",icon:"🎬",desc:"Dia a dia",formatId:"reels",typeId:"prova-social",stageIds:["descoberta"],obj:"Conhecer"},{id:"fr4",name:"Oferta",icon:"🔥",desc:"Promocao",formatId:"estatico",typeId:"promocional",stageIds:["compra"],obj:"Converter"}],campaigns:[{id:"cm1",name:"Feriado Prolongado",start:"2026-04-06",end:"2026-04-18",benefits:[{type:"desconto",percent:30,on:"revisao"}],productIds:["p1"],priority:3,status:"aprovada",postPlan:[{desc:"Pre-lancamento",formatId:"stories",typeId:"promocional"},{desc:"Lancamento: 30% OFF",formatId:"reels",typeId:"promocional"},{desc:"Como funciona",formatId:"carrossel",typeId:"promocional"},{desc:"Ultima chamada",formatId:"carrossel",typeId:"promocional"}]}],kCols:JSON.parse(JSON.stringify(DKCOLS)),kanban:{todo:[],doing:[],review:[],fix:[],done:[]}}],
  clientes:[{id:"cl1",nome:"Centro Automotivo Uberlandia",empresa:"CAU",contato:"Joao Silva",telefone:"(34)99999-0001",email:"joao@cau.com",status:"ativo",servicos:"Redes Sociais, Trafego",valor:3500,inicio:"2025-06-01",obs:"Cliente principal"},{id:"cl2",nome:"Clinica Vida Plena",empresa:"CVP",contato:"Dra Maria",telefone:"(34)99999-0002",email:"maria@cvp.com",status:"ativo",servicos:"Redes Sociais",valor:2500,inicio:"2025-09-01",obs:""},{id:"cl3",nome:"Restaurante Sabor",empresa:"RST",contato:"Pedro",telefone:"",email:"",status:"lead",servicos:"",valor:0,inicio:"",obs:"Lead novo"}],
  financeiro:[{id:"fn1",cliente:"cl1",servico:"Redes",valor:3500,vencimento:"2026-03-10",pagamento:"2026-03-08",status:"pago"},{id:"fn2",cliente:"cl2",servico:"Redes",valor:2500,vencimento:"2026-03-10",pagamento:"",status:"pendente"},{id:"fn3",cliente:"cl1",servico:"Redes",valor:3500,vencimento:"2026-04-10",pagamento:"",status:"pendente"}],
  demandas:[{id:"dm1",titulo:"12 Posts Abril - CAU",cliente:"cl1",tipo:"posts",prioridade:"alta",responsavel:"",status:"pendente",criado:now(),prazo:"2026-03-20",conclusao:"",desc:""},{id:"dm2",titulo:"Reels Bastidores",cliente:"cl1",tipo:"reels",prioridade:"media",responsavel:"",status:"em_andamento",criado:now(),prazo:"2026-03-18",conclusao:"",desc:""}],
  interacoes:[{id:"in1",cliente:"cl1",tipo:"reuniao",responsavel:"",data:"2026-03-01",desc:"Alinhamento mensal",resultado:"Planejamento aprovado",satisfacao:5}]
};

/* UI */
function Inp(p){var base={width:"100%",padding:"9px 12px",background:C.bg,border:bdr(C.border),borderRadius:"8px",color:C.text,fontSize:"13px",fontFamily:ff,outline:"none",boxSizing:"border-box"};return(<div style={Object.assign({marginBottom:"12px"},p.s||{})}>{p.label&&<label style={{display:"block",fontSize:"11px",fontWeight:500,color:C.sub,marginBottom:"4px",fontFamily:ff}}>{p.label}</label>}{p.multiline?<textarea value={p.value||""} onChange={function(e){p.onChange(e.target.value);}} placeholder={p.placeholder} rows={3} style={Object.assign({},base,{resize:"vertical"})}/>:<input type={p.type||"text"} value={p.value||""} onChange={function(e){p.onChange(e.target.value);}} placeholder={p.placeholder} style={base}/>}</div>);}
function Btn(p){var vs={primary:{background:C.white,color:C.bg},secondary:{background:"transparent",color:C.sub,border:bdr(C.border)},ghost:{background:"transparent",color:C.dim},danger:{background:C.red,color:"#fff"}};return <button onClick={p.disabled?undefined:p.onClick} style={Object.assign({padding:"7px 16px",borderRadius:"8px",fontWeight:600,fontSize:"12px",fontFamily:ff,cursor:p.disabled?"not-allowed":"pointer",border:"none",opacity:p.disabled?0.3:1},vs[p.v||"primary"]||vs.primary,p.s||{})}>{p.children}</button>;}
function Tag(p){return <span onClick={p.onClick} style={Object.assign({display:"inline-flex",alignItems:"center",gap:"3px",padding:"2px 8px",borderRadius:"4px",fontSize:"10px",fontWeight:500,fontFamily:ff,background:(p.color||C.dim)+"18",color:p.color||C.sub,cursor:p.onClick?"pointer":"default",whiteSpace:"nowrap"},p.s||{})}>{p.children}</span>;}
function Sel(p){return(<div style={Object.assign({marginBottom:"12px"},p.s||{})}>{p.label&&<label style={{display:"block",fontSize:"11px",fontWeight:500,color:C.sub,marginBottom:"4px",fontFamily:ff}}>{p.label}</label>}<select value={p.value||""} onChange={function(e){p.onChange(e.target.value);}} style={{width:"100%",padding:"9px 12px",background:C.bg,border:bdr(C.border),borderRadius:"8px",color:C.text,fontSize:"13px",fontFamily:ff,outline:"none"}}><option value="">Selecione</option>{p.options.map(function(o){return <option key={o.v} value={o.v}>{o.l}</option>;})}</select></div>);}
function Stat(p){return <div onClick={p.onClick} style={{background:C.card,borderRadius:"10px",padding:"16px",border:bdr(C.border),textAlign:"center",cursor:p.onClick?"pointer":"default"}}><div style={{fontSize:"24px",fontWeight:700,color:p.color||C.white}}>{p.value}</div><div style={{fontSize:"10px",color:C.muted,marginTop:"2px"}}>{p.label}</div></div>;}
function Modal2(p){if(!p.open)return null;return(<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(6px)"}} onClick={p.onClose}><div style={{background:C.card,borderRadius:"12px",padding:"24px",width:"520px",maxWidth:"94vw",border:bdr(C.border),maxHeight:"88vh",overflowY:"auto",boxShadow:"0 24px 48px rgba(0,0,0,.6)"}} onClick={function(e){e.stopPropagation();}}>{p.title&&<h3 style={{fontSize:"15px",fontWeight:600,color:C.white,marginBottom:"16px"}}>{p.title}</h3>}{p.children}</div></div>);}

/* ============ MAIN ============ */
export default function App(){
  var[user,setUser]=useState(null);
  var[authMode,setAuthMode]=useState("login");
  var[aE,setAE]=useState("");var[aP,setAP]=useState("");var[aN,setAN]=useState("");var[aErr,setAErr]=useState("");
  var[data,setData]=useState(null);
  var[page,setPage]=useState("dashboard");
  var[modal,setModal]=useState(null);var[mData,setMData]=useState(null);
  var[sideO,setSideO]=useState(true);
  var[ef,setEf]=useState({});var[eIdx,setEIdx]=useState(null);
  var[selEmp,setSelEmp]=useState(null);
  var dragRef=useRef(null);

  useEffect(function(){if(user&&data)saveData(user.email,data);},[data]);

  function hp2(perm){return user?hasPerm(user.cargo,perm):false;}

  /* AUTH */
  function doLogin(){setAErr("");var us=loadUsers(),h=ehash(aE),u=us[h];if(!u){setAErr("Nao encontrado");return;}if(u.senha!==aP){setAErr("Senha incorreta");return;}if(u.status==="inativo"){setAErr("Desativado");return;}setUser(u);setData(loadData(aE)||JSON.parse(JSON.stringify(DEMO_DATA)));addLog(u.nome,"login","");}
  function doSignup(){setAErr("");if(!aE||!aP||!aN){setAErr("Preencha tudo");return;}var us=loadUsers(),h=ehash(aE);if(us[h]){setAErr("Email existe");return;}var first=Object.keys(us).length===0;var u={id:mid(),email:aE.toLowerCase().trim(),nome:aN.trim(),senha:aP,cargo:first?"admin":"social_media",status:"ativo",criado:now()};us[h]=u;saveUsers(us);var dd=JSON.parse(JSON.stringify(DEMO_DATA));saveData(aE,dd);setUser(u);setData(dd);addLog(u.nome,"cadastro","");}
  function doLogout(){addLog(user?user.nome:"","logout","");setUser(null);setData(null);setPage("dashboard");setAE("");setAP("");setAN("");}

  /* DATA HELPERS */
  function upD(patch){setData(function(prev){return Object.assign({},prev,patch);});}
  var empresas=(data&&data.empresas)||[];
  var clientes=(data&&data.clientes)||[];
  var financeiro=(data&&data.financeiro)||[];
  var demandas=(data&&data.demandas)||[];
  var interacoes=(data&&data.interacoes)||[];
  var emp=empresas.find(function(e){return e.id===selEmp;});
  function upEmp(id,patch){upD({empresas:empresas.map(function(e){return e.id===id?Object.assign({},e,patch):e;})});}
  function getClN(id){var c=clientes.find(function(x){return x.id===id;});return c?c.nome:"?";}

  /* LOGIN SCREEN */
  if(!user)return(<div style={{fontFamily:ff,background:C.bg,color:C.text,minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center"}}><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet"/><div style={{background:C.card,borderRadius:"16px",padding:"40px",width:"380px",maxWidth:"90vw",border:bdr(C.border)}}><div style={{textAlign:"center",marginBottom:"28px"}}><div style={{fontSize:"28px",fontWeight:800,color:C.white}}>ALL WIN</div><div style={{fontSize:"11px",color:C.dim,marginTop:"4px"}}>Sistema de Gestao</div></div>{authMode==="login"?<div><Inp label="Email" value={aE} onChange={setAE}/><Inp label="Senha" value={aP} onChange={setAP} type="password"/>{aErr&&<div style={{color:C.red,fontSize:"12px",marginBottom:"12px"}}>{aErr}</div>}<Btn onClick={doLogin} s={{width:"100%",padding:"12px",marginBottom:"12px"}}>Entrar</Btn><div style={{textAlign:"center",fontSize:"12px",color:C.muted}}>Nao tem conta? <span onClick={function(){setAuthMode("signup");setAErr("");}} style={{color:C.white,cursor:"pointer",textDecoration:"underline"}}>Criar</span></div></div>:<div><Inp label="Nome" value={aN} onChange={setAN}/><Inp label="Email" value={aE} onChange={setAE}/><Inp label="Senha" value={aP} onChange={setAP} type="password"/>{aErr&&<div style={{color:C.red,fontSize:"12px",marginBottom:"12px"}}>{aErr}</div>}<Btn onClick={doSignup} s={{width:"100%",padding:"12px",marginBottom:"12px"}}>Criar Conta</Btn><div style={{textAlign:"center",fontSize:"12px",color:C.muted}}>Ja tem conta? <span onClick={function(){setAuthMode("login");setAErr("");}} style={{color:C.white,cursor:"pointer",textDecoration:"underline"}}>Entrar</span></div><div style={{textAlign:"center",fontSize:"10px",color:C.dim,marginTop:"6px"}}>Primeiro cadastro = Admin</div></div>}</div></div>);

  if(!data)return <div style={{fontFamily:ff,background:C.bg,minHeight:"100vh"}}></div>;

  /* PAGES */
  var PAGES=[{id:"dashboard",label:"Dashboard",icon:"📊",perm:"dashboard"},{id:"clientes",label:"Clientes",icon:"👥",perm:"clientes"},{id:"campanhas",label:"Campanhas",icon:"📅",perm:"campanhas"},{id:"conteudos",label:"Conteudos",icon:"📐",perm:"conteudos"},{id:"gerar",label:"Gerar Mes",icon:"⚡",perm:"gerar"},{id:"demandas",label:"Demandas",icon:"📋",perm:"demandas"},{id:"financeiro",label:"Financeiro",icon:"💰",perm:"financeiro"},{id:"equipe",label:"Equipe",icon:"👨‍💻",perm:"equipe"},{id:"experiencia",label:"Experiencia",icon:"💬",perm:"experiencia"},{id:"minha",label:"Minha Producao",icon:"🎯",perm:"minha_producao"},{id:"atividades",label:"Atividades",icon:"📜",perm:"atividades"},{id:"admin",label:"Admin",icon:"⚙️",perm:"admin"}];

  /* SIDEBAR */
  function rSide(){
    var filtered=PAGES.filter(function(p){return hp2(p.perm);});
    var dCount=demandas.filter(function(d){return d.status!=="concluido";}).length;
    return(<div style={{width:sideO?220:56,minWidth:sideO?220:56,background:C.side,borderRight:bdr(C.border),display:"flex",flexDirection:"column",transition:"width .2s",overflow:"hidden",flexShrink:0}}>
      <div style={{padding:"12px",borderBottom:bdr(C.border),display:"flex",alignItems:"center",gap:"8px",cursor:"pointer"}} onClick={function(){setSideO(!sideO);}}>
        <div style={{width:"28px",height:"28px",borderRadius:"8px",background:C.card2,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"10px",fontWeight:800,color:C.white,flexShrink:0}}>AW</div>
        {sideO&&<div><div style={{fontSize:"11px",fontWeight:700,color:C.white}}>ALL WIN</div><div style={{fontSize:"8px",color:C.dim}}>Gestao</div></div>}
      </div>
      {sideO&&<div style={{padding:"8px 10px",borderBottom:bdr(C.border)}}>
        <div style={{fontSize:"11px",fontWeight:600,color:C.white}}>{user.nome}</div>
        <Tag color={C.cyan} s={{fontSize:"8px",marginTop:"2px"}}>{CARGO_L[user.cargo]||user.cargo}</Tag>
        <div><button onClick={doLogout} style={{marginTop:"4px",background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:"10px",fontFamily:ff,padding:0,textDecoration:"underline"}}>Sair</button></div>
      </div>}
      {sideO&&empresas.length>0&&<div style={{padding:"6px 8px",borderBottom:bdr(C.border)}}>
        <div style={{fontSize:"8px",fontWeight:600,color:C.dim,textTransform:"uppercase",marginBottom:"4px"}}>Empresa</div>
        {empresas.map(function(e){return <div key={e.id} onClick={function(){setSelEmp(e.id);}} style={{display:"flex",alignItems:"center",gap:"6px",padding:"4px 6px",borderRadius:"6px",cursor:"pointer",background:selEmp===e.id?C.card2:"transparent",fontSize:"10px",color:selEmp===e.id?C.white:C.sub,marginBottom:"1px"}}><span>{e.icon}</span><span>{e.name}</span></div>;})}
      </div>}
      {sideO&&<div style={{padding:"6px 8px",flex:1,overflowY:"auto"}}>
        {filtered.map(function(it){var cnt=it.id==="demandas"?dCount:0;return <div key={it.id} onClick={function(){setPage(it.id);}} style={{display:"flex",alignItems:"center",gap:"7px",padding:"6px",borderRadius:"6px",cursor:"pointer",background:page===it.id?C.card2:"transparent",marginBottom:"1px"}}><span style={{fontSize:"12px",width:"16px",textAlign:"center"}}>{it.icon}</span><span style={{fontSize:"11px",fontWeight:page===it.id?600:400,color:page===it.id?C.white:C.sub,flex:1}}>{it.label}</span>{cnt>0&&<span style={{fontSize:"9px",fontWeight:600,color:C.white,background:C.dim,borderRadius:"8px",padding:"1px 5px"}}>{cnt}</span>}</div>;})}
      </div>}
    </div>);
  }

  /* DASHBOARD */
  function rDash(){
    var ac=clientes.filter(function(c){return c.status==="ativo";}).length;
    var rev=financeiro.filter(function(f){return f.status==="pago";}).reduce(function(s,f){return s+(Number(f.valor)||0);},0);
    var pend=financeiro.filter(function(f){return f.status!=="pago";}).length;
    var open=demandas.filter(function(d){return d.status!=="concluido";}).length;
    return(<div style={{padding:"28px 32px",maxWidth:"900px"}}>
      <h1 style={{fontSize:"22px",fontWeight:700,color:C.white,marginBottom:"20px"}}>Dashboard</h1>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"8px",marginBottom:"24px"}}>
        <Stat value={ac} label="Clientes Ativos" color={C.green} onClick={function(){setPage("clientes");}}/>
        <Stat value={"R$ "+rev.toLocaleString("pt-BR")} label="Receita" color={C.cyan}/>
        <Stat value={pend} label="Pgtos Pendentes" color={pend>0?C.orange:C.dim}/>
        <Stat value={open} label="Demandas Abertas" color={C.yellow}/>
      </div>
      <div style={{fontSize:"13px",fontWeight:600,color:C.white,marginBottom:"8px"}}>Demandas Recentes</div>
      <div style={{display:"flex",flexDirection:"column",gap:"3px"}}>
        {demandas.filter(function(d){return d.status!=="concluido";}).slice(0,5).map(function(d){return <div key={d.id} style={{background:C.card,borderRadius:"8px",padding:"8px 12px",border:bdr(C.border),display:"flex",justifyContent:"space-between"}}><span style={{fontSize:"12px",fontWeight:600,color:C.text}}>{d.titulo}</span><div style={{display:"flex",gap:"4px"}}><Tag color={d.prioridade==="urgente"?C.red:d.prioridade==="alta"?C.orange:C.dim}>{d.prioridade}</Tag><Tag>{d.status.replace("_"," ")}</Tag></div></div>;})}
      </div>
    </div>);
  }

  /* CLIENTES */
  function rClientes(){
    var ce=hp2("clientes_edit");
    return(<div style={{padding:"28px 32px",maxWidth:"900px"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"16px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white}}>Clientes</h2>{ce&&<Btn onClick={function(){setEf({nome:"",empresa:"",contato:"",telefone:"",email:"",status:"lead",servicos:"",valor:0,inicio:"",obs:""});setEIdx(null);setModal("cliente");}}>+ Novo</Btn>}</div>
      <div style={{display:"flex",flexDirection:"column",gap:"4px"}}>
        {clientes.map(function(c){var sc=c.status==="ativo"?C.green:c.status==="lead"?C.yellow:C.dim;return <div key={c.id} onClick={ce?function(){setEf(Object.assign({},c));setEIdx(c.id);setModal("cliente");}:undefined} style={{background:C.card,borderRadius:"8px",padding:"10px 14px",border:bdr(C.border),display:"flex",justifyContent:"space-between",alignItems:"center",cursor:ce?"pointer":"default"}}><div><span style={{fontWeight:600,fontSize:"13px",color:C.text}}>{c.nome}</span><span style={{fontSize:"10px",color:C.muted,marginLeft:"8px"}}>{c.contato}</span></div><div style={{display:"flex",gap:"4px"}}><Tag color={sc}>{CL_STATUS[c.status]||c.status}</Tag>{c.valor>0&&<Tag>R$ {Number(c.valor).toLocaleString("pt-BR")}</Tag>}</div></div>;})}
      </div>
    </div>);
  }

  /* FINANCEIRO */
  function rFin(){
    var ce=hp2("financeiro_edit");
    var tp=financeiro.filter(function(f){return f.status==="pago";}).reduce(function(s,f){return s+(Number(f.valor)||0);},0);
    var tpn=financeiro.filter(function(f){return f.status!=="pago";}).reduce(function(s,f){return s+(Number(f.valor)||0);},0);
    return(<div style={{padding:"28px 32px",maxWidth:"900px"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"16px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white}}>Financeiro</h2>{ce&&<Btn onClick={function(){setEf({cliente:"",servico:"",valor:0,vencimento:"",pagamento:"",status:"pendente"});setEIdx(null);setModal("fin");}}>+ Novo</Btn>}</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"8px",marginBottom:"16px"}}><Stat value={"R$ "+tp.toLocaleString("pt-BR")} label="Recebido" color={C.green}/><Stat value={"R$ "+tpn.toLocaleString("pt-BR")} label="Pendente" color={C.orange}/><Stat value={financeiro.length} label="Lancamentos"/></div>
      <div style={{display:"flex",flexDirection:"column",gap:"3px"}}>
        {financeiro.map(function(f){var sc=f.status==="pago"?C.green:f.status==="atrasado"?C.red:C.yellow;return <div key={f.id} onClick={ce?function(){setEf(Object.assign({},f));setEIdx(f.id);setModal("fin");}:undefined} style={{background:C.card,borderRadius:"8px",padding:"8px 12px",border:bdr(C.border),display:"flex",justifyContent:"space-between",cursor:ce?"pointer":"default"}}><div><span style={{fontWeight:600,color:C.text}}>{getClN(f.cliente)}</span><span style={{fontSize:"10px",color:C.muted,marginLeft:"8px"}}>{f.servico}</span></div><div style={{display:"flex",gap:"4px"}}><Tag>R$ {Number(f.valor||0).toLocaleString("pt-BR")}</Tag><Tag color={sc}>{f.status}</Tag>{f.vencimento&&<Tag>{fmt(f.vencimento)}</Tag>}</div></div>;})}
      </div>
    </div>);
  }

  /* DEMANDAS */
  function rDemandas(){
    var ce=hp2("demandas_edit");
    var byS={pendente:[],em_andamento:[],revisao:[],concluido:[]};
    demandas.forEach(function(d){if(byS[d.status])byS[d.status].push(d);});
    var sL={pendente:"Pendente",em_andamento:"Em Andamento",revisao:"Revisao",concluido:"Concluido"};
    var sC={pendente:C.yellow,em_andamento:C.cyan,revisao:C.purple,concluido:C.green};
    return(<div style={{padding:"14px",height:"calc(100vh - 14px)",display:"flex",flexDirection:"column"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"10px"}}><h2 style={{fontSize:"15px",fontWeight:600,color:C.white}}>Demandas</h2>{ce&&<Btn onClick={function(){setEf({titulo:"",cliente:"",tipo:"posts",prioridade:"media",responsavel:"",status:"pendente",prazo:"",desc:""});setEIdx(null);setModal("demanda");}}>+ Nova</Btn>}</div>
      <div style={{display:"flex",gap:"8px",flex:1,overflowX:"auto"}}>
        {["pendente","em_andamento","revisao","concluido"].map(function(st){var cards=byS[st]||[];return(
          <div key={st}
            onDragOver={function(e){e.preventDefault();e.currentTarget.style.background=C.card2;}}
            onDragLeave={function(e){e.currentTarget.style.background=C.card;}}
            onDrop={function(e){e.currentTarget.style.background=C.card;e.preventDefault();var d=dragRef.current;if(d&&d.from!==st){upD({demandas:demandas.map(function(dm){return dm.id===d.id?Object.assign({},dm,{status:st,conclusao:st==="concluido"?now():""}):dm;})});}dragRef.current=null;}}
            style={{flex:"1 1 0",minWidth:"200px",background:C.card,borderRadius:"10px",display:"flex",flexDirection:"column",border:bdr(C.border)}}>
            <div style={{padding:"10px 12px",borderBottom:bdr(C.border),display:"flex",justifyContent:"space-between"}}><div style={{display:"flex",alignItems:"center",gap:"6px"}}><div style={{width:"8px",height:"8px",borderRadius:"50%",background:sC[st]||C.dim}}/><span style={{fontSize:"11px",fontWeight:600,color:C.white}}>{sL[st]}</span></div><span style={{fontSize:"10px",color:C.sub,background:C.bg,borderRadius:"6px",padding:"1px 5px"}}>{cards.length}</span></div>
            <div style={{flex:1,overflowY:"auto",padding:"5px",display:"flex",flexDirection:"column",gap:"4px"}}>
              {cards.map(function(d){var pc=d.prioridade==="urgente"?C.red:d.prioridade==="alta"?C.orange:C.dim;return(
                <div key={d.id} draggable={ce?"true":"false"}
                  onDragStart={function(e){if(!ce)return;dragRef.current={id:d.id,from:st};e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",d.id);e.currentTarget.style.opacity="0.4";}}
                  onDragEnd={function(e){dragRef.current=null;e.currentTarget.style.opacity="1";}}
                  onClick={function(){setEf(Object.assign({},d));setEIdx(d.id);setModal("demanda");}}
                  style={{background:C.bg,borderRadius:"8px",border:bdr(C.border),padding:"8px",cursor:ce?"grab":"pointer",borderLeft:"3px solid "+pc,userSelect:"none"}}>
                  <div style={{fontSize:"11px",fontWeight:600,color:C.text,marginBottom:"3px"}}>{d.titulo}</div>
                  <div style={{display:"flex",gap:"2px",flexWrap:"wrap"}}><Tag color={pc} s={{fontSize:"8px"}}>{d.prioridade}</Tag><Tag s={{fontSize:"8px"}}>{d.tipo}</Tag></div>
                  {d.prazo&&<div style={{fontSize:"9px",color:C.dim,marginTop:"2px"}}>Prazo: {fmt(d.prazo)}</div>}
                </div>);})}
              {!cards.length&&<div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",color:C.dim+"40",fontSize:"10px",padding:"20px"}}>Vazio</div>}
            </div>
          </div>);})}
      </div>
    </div>);
  }

  /* EQUIPE */
  function rEquipe(){
    var us=Object.values(loadUsers());
    return(<div style={{padding:"28px 32px",maxWidth:"900px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white,marginBottom:"16px"}}>Equipe</h2><div style={{display:"flex",flexDirection:"column",gap:"6px"}}>{us.map(function(u){var ud=demandas.filter(function(d){return d.responsavel===u.email;});var done=ud.filter(function(d){return d.status==="concluido";}).length;var open=ud.filter(function(d){return d.status!=="concluido";}).length;return <div key={u.email} style={{background:C.card,borderRadius:"10px",padding:"14px",border:bdr(C.border)}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}><div><span style={{fontWeight:600,color:C.white}}>{u.nome}</span><Tag color={C.cyan} s={{marginLeft:"8px",fontSize:"9px"}}>{CARGO_L[u.cargo]||u.cargo}</Tag></div><div style={{fontSize:"11px"}}><span style={{color:C.green}}>{done} ok</span><span style={{color:C.yellow,marginLeft:"8px"}}>{open} abertas</span></div></div><div style={{display:"flex",gap:"2px",height:"6px",borderRadius:"3px",overflow:"hidden",background:C.border}}>{done>0&&<div style={{width:((done/(done+open||1))*100)+"%",background:C.green,borderRadius:"3px"}}/>}{open>0&&<div style={{width:((open/(done+open||1))*100)+"%",background:C.yellow,borderRadius:"3px"}}/>}</div></div>;})}</div></div>);
  }

  /* MINHA PROD */
  function rMinha(){
    var my=demandas.filter(function(d){return d.responsavel===user.email;});
    var sL={pendente:"Pendente",em_andamento:"Em Andamento",revisao:"Revisao",concluido:"Concluido"};
    return(<div style={{padding:"28px 32px",maxWidth:"900px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white,marginBottom:"16px"}}>Minha Producao</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"8px",marginBottom:"16px"}}><Stat value={my.filter(function(d){return d.status==="pendente";}).length} label="Pendentes" color={C.yellow}/><Stat value={my.filter(function(d){return d.status==="em_andamento";}).length} label="Andamento" color={C.cyan}/><Stat value={my.filter(function(d){return d.status==="revisao";}).length} label="Revisao" color={C.purple}/><Stat value={my.filter(function(d){return d.status==="concluido";}).length} label="Concluidas" color={C.green}/></div>
      <div style={{display:"flex",flexDirection:"column",gap:"3px"}}>{my.length===0&&<div style={{background:C.card,borderRadius:"8px",padding:"20px",border:"1px dashed "+C.border,textAlign:"center",color:C.dim}}>Nenhuma demanda atribuida</div>}{my.map(function(d){return <div key={d.id} style={{background:C.card,borderRadius:"8px",padding:"8px 12px",border:bdr(C.border),display:"flex",justifyContent:"space-between"}}><span style={{fontWeight:600,fontSize:"12px",color:C.text}}>{d.titulo}</span><Tag color={d.status==="concluido"?C.green:C.yellow}>{sL[d.status]||d.status}</Tag></div>;})}</div>
    </div>);
  }

  /* EXPERIENCIA */
  function rExp(){
    var ce=hp2("experiencia_edit");
    return(<div style={{padding:"28px 32px",maxWidth:"900px"}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"16px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white}}>Experiencia do Cliente</h2>{ce&&<Btn onClick={function(){setEf({cliente:"",tipo:"reuniao",data:"",desc:"",resultado:"",satisfacao:5});setEIdx(null);setModal("inter");}}>+ Nova</Btn>}</div>
      <div style={{display:"flex",flexDirection:"column",gap:"3px"}}>{interacoes.map(function(i){return <div key={i.id} onClick={ce?function(){setEf(Object.assign({},i));setEIdx(i.id);setModal("inter");}:undefined} style={{background:C.card,borderRadius:"8px",padding:"8px 12px",border:bdr(C.border),display:"flex",justifyContent:"space-between",cursor:ce?"pointer":"default"}}><div><span style={{fontWeight:600,color:C.text}}>{getClN(i.cliente)}</span><Tag s={{marginLeft:"6px"}}>{i.tipo}</Tag><span style={{fontSize:"10px",color:C.muted,marginLeft:"6px"}}>{(i.desc||"").slice(0,30)}</span></div><div style={{display:"flex",gap:"4px"}}><span style={{color:i.satisfacao>=4?C.green:i.satisfacao>=3?C.yellow:C.red}}>{"★".repeat(i.satisfacao||0)}</span>{i.data&&<Tag>{fmt(i.data)}</Tag>}</div></div>;})}</div>
    </div>);
  }

  /* CAMPANHAS */
  function rCamp(){
    if(!emp)return <div style={{padding:"28px 32px",color:C.muted}}>Selecione uma empresa</div>;
    var ce=hp2("campanhas_edit");
    return(<div style={{padding:"28px 32px",maxWidth:"740px"}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"16px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white}}>Campanhas - {emp.name}</h2>{ce&&<Btn onClick={function(){setEf({name:"",start:"",end:"",desc:"",benefits:[],productIds:[],priority:3,status:"sugerida",postPlan:[]});setEIdx(null);setModal("camp");}}>+ Nova</Btn>}</div>
      <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>{(emp.campaigns||[]).map(function(c,ci){var bt=benText(c.benefits);return <div key={c.id||ci} style={{background:C.card,borderRadius:"10px",padding:"14px",border:bdr(C.border),borderLeft:"3px solid "+(c.priority>=4?C.orange:C.priority>=3?C.cyan:C.dim)}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}><div><span style={{fontWeight:700,color:C.text}}>{c.name}</span><Tag color={c.status==="aprovada"?C.green:C.yellow} s={{marginLeft:"6px"}}>{c.status}</Tag></div>{ce&&<button onClick={function(){setEf(Object.assign({},c,{benefits:c.benefits||[],postPlan:c.postPlan||[]}));setEIdx(ci);setModal("camp");}} style={{background:"none",border:"none",color:C.sub,cursor:"pointer",fontSize:"11px"}}>editar</button>}</div><div style={{fontSize:"11px",color:C.muted}}>{c.start&&fmt(c.start)} - {c.end&&fmt(c.end)}</div>{bt&&<div style={{fontSize:"11px",color:C.text,background:C.card2,padding:"4px 8px",borderRadius:"6px",marginTop:"4px"}}>{bt}</div>}{c.postPlan&&c.postPlan.length>0&&<div style={{fontSize:"10px",color:C.sub,marginTop:"4px"}}>{c.postPlan.length} posts</div>}</div>;})}</div>
    </div>);
  }

  /* CONTEUDOS */
  function rCont(){
    if(!emp)return <div style={{padding:"28px 32px",color:C.muted}}>Selecione uma empresa</div>;
    var ce=hp2("conteudos_edit");
    return(<div style={{padding:"28px 32px",maxWidth:"800px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white,marginBottom:"16px"}}>Conteudos - {emp.name}</h2>
      <div style={{display:"flex",gap:"4px",marginBottom:"16px"}}>{FORMATS.map(function(f){return <div key={f.id} style={{flex:1,background:C.card,borderRadius:"8px",padding:"10px",border:bdr(C.border),textAlign:"center"}}><span style={{fontSize:"20px"}}>{f.icon}</span><div style={{fontSize:"11px",fontWeight:600,color:C.text}}>{f.label}</div></div>;})}</div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"8px"}}><h3 style={{fontSize:"14px",fontWeight:600,color:C.white}}>Franquias ({(emp.franchises||[]).length})</h3>{ce&&<Btn v="secondary" onClick={function(){setEf({name:"",icon:"📌",desc:"",formatId:"reels",typeId:"educativo",stageIds:[],obj:""});setEIdx(null);setModal("franq");}} s={{fontSize:"10px",padding:"4px 12px"}}>+ Nova</Btn>}</div>
      <div style={{display:"flex",flexDirection:"column",gap:"4px"}}>{(emp.franchises||[]).map(function(f,i){var format=FORMATS.find(function(x){return x.id===f.formatId;});return <div key={f.id} style={{background:C.card,borderRadius:"8px",padding:"12px",border:bdr(C.border),display:"flex",gap:"10px"}}><span style={{fontSize:"20px"}}>{f.icon}</span><div style={{flex:1}}><div style={{fontWeight:600,fontSize:"13px",color:C.text}}>{f.name}</div><div style={{fontSize:"10px",color:C.muted}}>{f.desc}</div><div style={{display:"flex",gap:"3px",marginTop:"4px"}}>{format&&<Tag color={C.white}>{format.icon} {format.label}</Tag>}{(f.stageIds||[]).map(function(sid){var st=STAGES.find(function(x){return x.id===sid;});return st?<Tag key={sid} color={st.color}>{st.obj}</Tag>:null;})}</div></div>{ce&&<button onClick={function(){setEf({name:f.name,icon:f.icon,desc:f.desc,formatId:f.formatId,typeId:f.typeId||"educativo",stageIds:f.stageIds||[],obj:f.obj||""});setEIdx(i);setModal("franq");}} style={{background:"none",border:"none",color:C.sub,cursor:"pointer",fontSize:"10px"}}>e</button>}</div>;})}</div>
    </div>);
  }

  /* GERAR */
  function rGerar(){
    if(!emp)return <div style={{padding:"28px 32px",color:C.muted}}>Selecione uma empresa</div>;
    var gm=ef._gm||"2026-04";var pts=gm.split("-"),yr=Number(pts[0]),mo=Number(pts[1]);
    var fd=new Date(yr,mo-1,1),ld=new Date(yr,mo,0);
    var ac=(emp.campaigns||[]).filter(function(c){var cs=new Date(c.start),ce=new Date(c.end);return cs<=ld&&ce>=fd;});
    var cpc=ac.reduce(function(s,c){return s+(c.postPlan?c.postPlan.length:0);},0);
    var rc=Math.max(0,12-cpc);
    var ml=new Date(yr,mo-1).toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
    function doGen(){
      var prods=emp.products||[],frs=emp.franchises||[];if(!prods.length)return;
      var boost={};ac.filter(function(c){return c.priority>=3;}).forEach(function(c){(c.productIds||[]).forEach(function(pid){boost[pid]=true;});});
      var cc=[];ac.forEach(function(camp){(camp.postPlan||[]).forEach(function(pp,i){var format=FORMATS.find(function(f){return f.id===pp.formatId;});var prod=camp.productIds&&camp.productIds.length?prods.find(function(p){return p.id===camp.productIds[0];})||prods[0]:prods[0];cc.push({id:"cc-"+mid()+"-"+i,title:"📣 "+pp.desc.slice(0,40),stage:STAGES[2],product:prod,franchise:null,format:format,briefDesc:pp.desc,campaigns:[camp.name],isCampaignPost:true,script:""});});});
      var tw=prods.reduce(function(s,p){return s+p.priority+(boost[p.id]?3:0);},0);
      var sd2={descoberta:0.22,consideracao:0.24,compra:0.22,retencao:0.16,expansao:0.16};
      var rr=[];for(var i=0;i<rc;i++){var roll=Math.random()*tw,prod=prods[0];for(var j=0;j<prods.length;j++){roll-=prods[j].priority+(boost[prods[j].id]?3:0);if(roll<=0){prod=prods[j];break;}}var cm=0,sr=Math.random(),stg=STAGES[0];for(var k2=0;k2<STAGES.length;k2++){cm+=sd2[STAGES[k2].id];if(sr<=cm){stg=STAGES[k2];break;}}var fr=frs.length?pick(frs):null;var format=fr?FORMATS.find(function(f){return f.id===fr.formatId;}):pick(FORMATS);rr.push({id:"cr-"+mid()+"-"+i,title:(fr?fr.icon+" "+fr.name:"Post")+" - "+prod.name,stage:stg,product:prod,franchise:fr,format:format,briefDesc:"",campaigns:[],isCampaignPost:false,script:""});}
      var all=cc.concat(rr);var ss=yr+"-"+(mo<10?"0":"")+mo+"-01";var dates=pDates(ss,12);
      all.forEach(function(c,i){if(dates[i]){c.postDate=dates[i].toISOString();c.deliveryDate=dDate(dates[i]).toISOString();}var pc=ac.filter(function(camp){if(!c.postDate)return false;var s=new Date(camp.start),e=new Date(camp.end),d=new Date(c.postDate);return d>=s&&d<=e;});if(!c.campaigns.length)c.campaigns=pc.map(function(x){return x.name;});c.script=genScript({prod:c.product,stg:c.stage,fr:c.franchise,format:c.format,camps:pc,pd:c.postDate?new Date(c.postDate):new Date(),dd:c.deliveryDate?new Date(c.deliveryDate):new Date(),brief:c.briefDesc});});
      var k=Object.assign({},emp.kanban||{});k.todo=all.concat(k.todo||[]);upEmp(emp.id,{kanban:k});addLog(user.nome,"gerar",all.length+" roteiros "+ml);setPage("demandas_emp");
    }
    return(<div style={{padding:"28px 32px",maxWidth:"640px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white,marginBottom:"16px"}}>Gerar - {emp.name}</h2>
      <div style={{background:C.card,borderRadius:"10px",padding:"16px",border:bdr(C.border),marginBottom:"14px"}}><Inp label="Mes" type="month" value={gm} onChange={function(v){setEf(Object.assign({},ef,{_gm:v}));}} s={{marginBottom:0}}/></div>
      <div style={{background:C.card,borderRadius:"10px",padding:"16px",border:bdr(C.border),marginBottom:"14px"}}><div style={{fontSize:"13px",fontWeight:700,color:C.white,marginBottom:"8px"}}>12 = {cpc} campanha + {rc} regulares</div><div style={{display:"flex",gap:"4px",height:"8px",borderRadius:"4px",overflow:"hidden",background:C.border}}>{cpc>0&&<div style={{width:(cpc/12*100)+"%",background:C.orange,borderRadius:"4px"}}/>}<div style={{flex:1,background:"rgba(255,255,255,.15)",borderRadius:"4px"}}/></div></div>
      <Btn onClick={doGen} disabled={!(emp.products||[]).length} s={{width:"100%",padding:"12px"}}>Gerar 12 Roteiros - {ml}</Btn>
    </div>);
  }

  /* DEMANDAS EMP (posts kanban) */
  function rDemEmp(){
    if(!emp||!emp.kanban)return <div style={{padding:"28px",color:C.muted}}>Selecione empresa e gere roteiros</div>;
    var k=emp.kanban,cols=emp.kCols||DKCOLS,ce=hp2("demandas_edit");
    function mv(cid,from,to){if(!ce)return;var kn=Object.assign({},k);var arr=kn[from]||[];var idx=arr.findIndex(function(c){return c.id===cid;});if(idx===-1)return;var card=arr.splice(idx,1)[0];kn[to]=(kn[to]||[]).concat([card]);upEmp(emp.id,{kanban:kn});}
    return(<div style={{padding:"14px",height:"calc(100vh - 14px)",display:"flex",flexDirection:"column"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"10px"}}><h2 style={{fontSize:"15px",fontWeight:600,color:C.white}}>Posts - {emp.name}</h2><Btn v="secondary" onClick={function(){setPage("gerar");}} s={{fontSize:"10px",padding:"5px 10px"}}>Gerar</Btn></div>
      <div style={{display:"flex",gap:"8px",flex:1,overflowX:"auto"}}>
        {cols.map(function(col){var cards=k[col.id]||[];return(
          <div key={col.id} onDragOver={function(e){e.preventDefault();e.currentTarget.style.background=C.card2;}} onDragLeave={function(e){e.currentTarget.style.background=C.card;}} onDrop={function(e){e.currentTarget.style.background=C.card;e.preventDefault();var d=dragRef.current;if(d&&d.from!==col.id)mv(d.id,d.from,col.id);dragRef.current=null;}}
            style={{flex:"1 1 0",minWidth:"170px",background:C.card,borderRadius:"10px",display:"flex",flexDirection:"column",border:bdr(C.border)}}>
            <div style={{padding:"8px 10px",borderBottom:bdr(C.border),display:"flex",justifyContent:"space-between"}}><span style={{fontSize:"11px",fontWeight:600,color:C.white}}>{col.label}</span><span style={{fontSize:"10px",color:C.sub,background:C.bg,borderRadius:"6px",padding:"1px 5px"}}>{cards.length}</span></div>
            <div style={{flex:1,overflowY:"auto",padding:"4px",display:"flex",flexDirection:"column",gap:"3px"}}>
              {cards.map(function(card){var stg=card.stage;return <div key={card.id} draggable={ce?"true":"false"} onDragStart={function(e){dragRef.current={id:card.id,from:col.id};e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",card.id);e.currentTarget.style.opacity="0.4";}} onDragEnd={function(e){dragRef.current=null;e.currentTarget.style.opacity="1";}} onClick={function(){setMData({card:card,col:col.id});setModal("card");}} style={{background:C.bg,borderRadius:"8px",border:bdr(C.border),padding:"7px",cursor:ce?"grab":"pointer",borderLeft:"3px solid "+(stg?stg.color:C.dim),userSelect:"none"}}><div style={{fontSize:"10px",fontWeight:600,color:C.text,marginBottom:"2px"}}>{card.title}</div><div style={{display:"flex",gap:"2px"}}><Tag color={stg?stg.color:C.dim} s={{fontSize:"8px"}}>{stg?stg.obj:"?"}</Tag>{card.isCampaignPost&&<Tag color={C.orange} s={{fontSize:"8px"}}>📣</Tag>}</div>{card.postDate&&<div style={{fontSize:"8px",color:C.dim,marginTop:"2px"}}>{fmt(card.postDate)}</div>}</div>;})}
            </div>
          </div>);})}
      </div>
    </div>);
  }

  /* ATIVIDADES */
  function rAtiv(){var logs=(sGet("aw-log")||[]).slice().reverse().slice(0,50);return(<div style={{padding:"28px 32px",maxWidth:"800px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white,marginBottom:"16px"}}>Atividades</h2><div style={{display:"flex",flexDirection:"column",gap:"3px"}}>{logs.map(function(l){return <div key={l.id} style={{background:C.card,borderRadius:"8px",padding:"8px 12px",border:bdr(C.border),display:"flex",justifyContent:"space-between"}}><div><span style={{fontWeight:600,color:C.text}}>{l.user}</span><span style={{color:C.muted,marginLeft:"8px"}}>{l.action}</span>{l.detail&&<span style={{color:C.dim,marginLeft:"6px"}}>{l.detail}</span>}</div><span style={{fontSize:"10px",color:C.dim}}>{fmtF(l.date)}</span></div>;})}{logs.length===0&&<div style={{color:C.dim,padding:"20px",textAlign:"center"}}>Nenhuma atividade</div>}</div></div>);}

  /* ADMIN */
  function rAdmin(){
    var us=Object.values(loadUsers());
    return(<div style={{padding:"28px 32px",maxWidth:"900px"}}><h2 style={{fontSize:"18px",fontWeight:700,color:C.white,marginBottom:"16px"}}>Administracao</h2>
      <div style={{marginBottom:"24px"}}><div style={{fontSize:"14px",fontWeight:600,color:C.white,marginBottom:"8px"}}>Usuarios ({us.length})</div><div style={{display:"flex",flexDirection:"column",gap:"6px"}}>{us.map(function(u){var self=u.email===user.email;return <div key={u.email} style={{background:C.card,borderRadius:"10px",padding:"12px",border:bdr(C.border),display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><div style={{fontWeight:600,color:C.white}}>{u.nome}{self&&<span style={{fontSize:"10px",color:C.dim}}> (voce)</span>}</div><div style={{fontSize:"11px",color:C.muted}}>{u.email}</div></div><div style={{display:"flex",gap:"3px"}}><Tag color={u.status==="ativo"?C.green:C.red}>{u.status||"ativo"}</Tag>{CARGOS.map(function(c){return <button key={c} onClick={function(){if(self)return;var uu=loadUsers();var h=ehash(u.email);if(uu[h]){uu[h].cargo=c;saveUsers(uu);}setEf(Object.assign({},ef,{_r:mid()}));}} style={{padding:"3px 8px",borderRadius:"6px",fontSize:"9px",fontWeight:600,fontFamily:ff,cursor:self?"not-allowed":"pointer",background:u.cargo===c?C.white:"transparent",color:u.cargo===c?C.bg:C.dim,border:bdr(u.cargo===c?C.white:C.border),opacity:self?0.4:1}}>{CARGO_L[c]||c}</button>;})}{!self&&<button onClick={function(){var uu=loadUsers();var h=ehash(u.email);if(uu[h]){uu[h].status=u.status==="ativo"?"inativo":"ativo";saveUsers(uu);}setEf(Object.assign({},ef,{_r:mid()}));}} style={{padding:"3px 8px",borderRadius:"6px",fontSize:"9px",fontFamily:ff,cursor:"pointer",background:"transparent",color:u.status==="ativo"?C.red:C.green,border:bdr(C.border)}}>{u.status==="ativo"?"Desativar":"Ativar"}</button>}</div></div>;})}</div></div>
      <div style={{marginBottom:"24px"}}><div style={{fontSize:"14px",fontWeight:600,color:C.white,marginBottom:"8px"}}>Permissoes</div><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:"8px"}}>{CARGOS.map(function(cargo){var perms=getPerms(cargo);return <div key={cargo} style={{background:C.card,borderRadius:"10px",padding:"12px",border:bdr(C.border)}}><div style={{fontWeight:600,color:C.white,marginBottom:"6px"}}>{CARGO_L[cargo]}</div><div style={{display:"flex",flexWrap:"wrap",gap:"3px"}}>{ALL_PERMS.map(function(perm){var has=perms.indexOf(perm)!==-1;return <Tag key={perm} color={has?C.green:C.dim} onClick={function(){savePerms(cargo,has?perms.filter(function(p){return p!==perm;}):perms.concat([perm]));setEf(Object.assign({},ef,{_r:mid()}));}} s={{cursor:"pointer",border:bdr(has?C.green:C.border),padding:"3px 6px",fontSize:"8px"}}>{perm.replace(/_/g," ")}</Tag>;})}</div></div>;})}</div></div>
      <Btn v="danger" onClick={function(){if(confirm("Resetar dados?")){var dd=JSON.parse(JSON.stringify(DEMO_DATA));saveData(user.email,dd);setData(dd);}}}>Resetar Dados</Btn>
    </div>);
  }

  /* MODALS */
  function rModals(){
    if(modal==="cliente")return <Modal2 open={true} onClose={function(){setModal(null);}} title={(eIdx?"Editar":"Novo")+" Cliente"}><Inp label="Nome" value={ef.nome} onChange={function(v){setEf(Object.assign({},ef,{nome:v}));}}/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}><Inp label="Contato" value={ef.contato} onChange={function(v){setEf(Object.assign({},ef,{contato:v}));}}/><Inp label="Telefone" value={ef.telefone} onChange={function(v){setEf(Object.assign({},ef,{telefone:v}));}}/></div><Inp label="Email" value={ef.email} onChange={function(v){setEf(Object.assign({},ef,{email:v}));}}/><Sel label="Status" value={ef.status} onChange={function(v){setEf(Object.assign({},ef,{status:v}));}} options={Object.keys(CL_STATUS).map(function(s){return{v:s,l:CL_STATUS[s]};})}/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}><Inp label="Valor (R$)" value={ef.valor} onChange={function(v){setEf(Object.assign({},ef,{valor:v}));}} type="number"/><Inp label="Inicio" value={ef.inicio} onChange={function(v){setEf(Object.assign({},ef,{inicio:v}));}} type="date"/></div><Inp label="Servicos" value={ef.servicos} onChange={function(v){setEf(Object.assign({},ef,{servicos:v}));}}/><Inp label="Obs" value={ef.obs} onChange={function(v){setEf(Object.assign({},ef,{obs:v}));}} multiline/><div style={{display:"flex",gap:"6px",justifyContent:"flex-end"}}>{eIdx&&<Btn v="danger" onClick={function(){upD({clientes:clientes.filter(function(c){return c.id!==eIdx;})});setModal(null);}} s={{marginRight:"auto"}}>Excluir</Btn>}<Btn v="ghost" onClick={function(){setModal(null);}}>Cancelar</Btn><Btn onClick={function(){if(!ef.nome)return;if(eIdx){upD({clientes:clientes.map(function(c){return c.id===eIdx?Object.assign({},c,ef):c;})});}else{upD({clientes:clientes.concat([Object.assign({},ef,{id:mid()})])});}addLog(user.nome,"cliente",ef.nome);setModal(null);}}>Salvar</Btn></div></Modal2>;

    if(modal==="fin")return <Modal2 open={true} onClose={function(){setModal(null);}} title={(eIdx?"Editar":"Novo")+" Lancamento"}><Sel label="Cliente" value={ef.cliente} onChange={function(v){setEf(Object.assign({},ef,{cliente:v}));}} options={clientes.map(function(c){return{v:c.id,l:c.nome};})}/><Inp label="Servico" value={ef.servico} onChange={function(v){setEf(Object.assign({},ef,{servico:v}));}}/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}><Inp label="Valor" value={ef.valor} onChange={function(v){setEf(Object.assign({},ef,{valor:v}));}} type="number"/><Sel label="Status" value={ef.status} onChange={function(v){setEf(Object.assign({},ef,{status:v}));}} options={[{v:"pendente",l:"Pendente"},{v:"pago",l:"Pago"},{v:"atrasado",l:"Atrasado"}]}/></div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}><Inp label="Vencimento" value={ef.vencimento} onChange={function(v){setEf(Object.assign({},ef,{vencimento:v}));}} type="date"/><Inp label="Pagamento" value={ef.pagamento} onChange={function(v){setEf(Object.assign({},ef,{pagamento:v}));}} type="date"/></div><div style={{display:"flex",gap:"6px",justifyContent:"flex-end"}}>{eIdx&&<Btn v="danger" onClick={function(){upD({financeiro:financeiro.filter(function(f){return f.id!==eIdx;})});setModal(null);}} s={{marginRight:"auto"}}>Excluir</Btn>}<Btn v="ghost" onClick={function(){setModal(null);}}>Cancelar</Btn><Btn onClick={function(){if(eIdx){upD({financeiro:financeiro.map(function(f){return f.id===eIdx?Object.assign({},f,ef):f;})});}else{upD({financeiro:financeiro.concat([Object.assign({},ef,{id:mid()})])});}addLog(user.nome,"financeiro","");setModal(null);}}>Salvar</Btn></div></Modal2>;

    if(modal==="demanda"){var us2=Object.values(loadUsers());return <Modal2 open={true} onClose={function(){setModal(null);}} title={(eIdx?"Editar":"Nova")+" Demanda"}><Inp label="Titulo" value={ef.titulo} onChange={function(v){setEf(Object.assign({},ef,{titulo:v}));}}/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}><Sel label="Cliente" value={ef.cliente} onChange={function(v){setEf(Object.assign({},ef,{cliente:v}));}} options={clientes.map(function(c){return{v:c.id,l:c.nome};})}/><Sel label="Responsavel" value={ef.responsavel} onChange={function(v){setEf(Object.assign({},ef,{responsavel:v}));}} options={us2.map(function(u){return{v:u.email,l:u.nome};})}/></div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"8px"}}><Inp label="Tipo" value={ef.tipo} onChange={function(v){setEf(Object.assign({},ef,{tipo:v}));}}/><Sel label="Prioridade" value={ef.prioridade} onChange={function(v){setEf(Object.assign({},ef,{prioridade:v}));}} options={["baixa","media","alta","urgente"].map(function(p){return{v:p,l:p};})}/><Inp label="Prazo" value={ef.prazo} onChange={function(v){setEf(Object.assign({},ef,{prazo:v}));}} type="date"/></div><Sel label="Status" value={ef.status} onChange={function(v){setEf(Object.assign({},ef,{status:v}));}} options={["pendente","em_andamento","revisao","concluido"].map(function(s){return{v:s,l:s.replace("_"," ")};})}/><Inp label="Descricao" value={ef.desc} onChange={function(v){setEf(Object.assign({},ef,{desc:v}));}} multiline/><div style={{display:"flex",gap:"6px",justifyContent:"flex-end"}}>{eIdx&&<Btn v="danger" onClick={function(){upD({demandas:demandas.filter(function(d){return d.id!==eIdx;})});setModal(null);}} s={{marginRight:"auto"}}>Excluir</Btn>}<Btn v="ghost" onClick={function(){setModal(null);}}>Cancelar</Btn><Btn onClick={function(){if(!ef.titulo)return;if(eIdx){upD({demandas:demandas.map(function(d){return d.id===eIdx?Object.assign({},d,ef,{conclusao:ef.status==="concluido"?now():""}):d;})});}else{upD({demandas:demandas.concat([Object.assign({},ef,{id:mid(),criado:now()})])});}addLog(user.nome,"demanda",ef.titulo);setModal(null);}}>Salvar</Btn></div></Modal2>;}

    if(modal==="inter")return <Modal2 open={true} onClose={function(){setModal(null);}} title={(eIdx?"Editar":"Nova")+" Interacao"}><Sel label="Cliente" value={ef.cliente} onChange={function(v){setEf(Object.assign({},ef,{cliente:v}));}} options={clientes.map(function(c){return{v:c.id,l:c.nome};})}/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}><Sel label="Tipo" value={ef.tipo} onChange={function(v){setEf(Object.assign({},ef,{tipo:v}));}} options={["reuniao","ligacao","mensagem","feedback","suporte"].map(function(t){return{v:t,l:t};})}/><Inp label="Data" value={ef.data} onChange={function(v){setEf(Object.assign({},ef,{data:v}));}} type="date"/></div><Inp label="Descricao" value={ef.desc} onChange={function(v){setEf(Object.assign({},ef,{desc:v}));}} multiline/><Inp label="Resultado" value={ef.resultado} onChange={function(v){setEf(Object.assign({},ef,{resultado:v}));}}/><div style={{marginBottom:"12px"}}><label style={{fontSize:"11px",color:C.sub}}>Satisfacao</label><div style={{display:"flex",gap:"4px",marginTop:"4px"}}>{[1,2,3,4,5].map(function(n){return <button key={n} onClick={function(){setEf(Object.assign({},ef,{satisfacao:n}));}} style={{fontSize:"18px",cursor:"pointer",background:"none",border:"none",color:n<=(ef.satisfacao||0)?C.yellow:C.dim}}>★</button>;})}</div></div><div style={{display:"flex",gap:"6px",justifyContent:"flex-end"}}><Btn v="ghost" onClick={function(){setModal(null);}}>Cancelar</Btn><Btn onClick={function(){if(eIdx){upD({interacoes:interacoes.map(function(i){return i.id===eIdx?Object.assign({},i,ef):i;})});}else{upD({interacoes:interacoes.concat([Object.assign({},ef,{id:mid()})])});}addLog(user.nome,"interacao","");setModal(null);}}>Salvar</Btn></div></Modal2>;

    if(modal==="camp"&&emp)return <Modal2 open={true} onClose={function(){setModal(null);}} title={(eIdx!==null?"Editar":"Nova")+" Campanha"}><Inp label="Nome" value={ef.name} onChange={function(v){setEf(Object.assign({},ef,{name:v}));}}/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}><Inp label="Inicio" value={ef.start} onChange={function(v){setEf(Object.assign({},ef,{start:v}));}} type="date"/><Inp label="Fim" value={ef.end} onChange={function(v){setEf(Object.assign({},ef,{end:v}));}} type="date"/></div><div style={{display:"flex",gap:"4px",marginBottom:"12px"}}><Tag color={ef.status==="sugerida"?C.yellow:C.dim} onClick={function(){setEf(Object.assign({},ef,{status:"sugerida"}));}} s={{cursor:"pointer",border:bdr(ef.status==="sugerida"?C.yellow:C.border),padding:"5px 10px"}}>Sugerida</Tag><Tag color={ef.status==="aprovada"?C.green:C.dim} onClick={function(){setEf(Object.assign({},ef,{status:"aprovada"}));}} s={{cursor:"pointer",border:bdr(ef.status==="aprovada"?C.green:C.border),padding:"5px 10px"}}>Aprovada</Tag></div><div style={{marginBottom:"12px"}}><label style={{fontSize:"11px",color:C.sub,display:"block",marginBottom:"4px"}}>Beneficios</label>{(ef.benefits||[]).map(function(ben,bi){var bt=BTYPES.find(function(t){return t.id===ben.type;});return <div key={bi} style={{background:C.bg,borderRadius:"8px",padding:"8px",border:bdr(C.border),marginBottom:"4px"}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}><span style={{fontSize:"11px",fontWeight:600,color:C.text}}>{bt?bt.icon+" "+bt.label:""}</span><button onClick={function(){setEf(Object.assign({},ef,{benefits:ef.benefits.filter(function(_,j){return j!==bi;})}));}} style={{background:"none",border:"none",color:C.dim,cursor:"pointer"}}>x</button></div>{bt&&bt.fields.map(function(field){return <div key={field.k} style={{marginBottom:"3px"}}><label style={{fontSize:"10px",color:C.dim}}>{field.l}</label><input value={ben[field.k]||""} onChange={function(e){var nb=ef.benefits.slice();nb[bi]=Object.assign({},nb[bi]);nb[bi][field.k]=field.t==="number"?Number(e.target.value):e.target.value;setEf(Object.assign({},ef,{benefits:nb}));}} type={field.t||"text"} style={{width:"100%",padding:"4px 8px",background:C.card,border:bdr(C.border),borderRadius:"6px",color:C.text,fontSize:"12px",fontFamily:ff,outline:"none",boxSizing:"border-box",marginTop:"2px"}}/></div>;})}</div>;})}<div style={{display:"flex",gap:"3px",flexWrap:"wrap"}}>{BTYPES.map(function(bt){return <button key={bt.id} onClick={function(){var nb={type:bt.id};bt.fields.forEach(function(f){nb[f.k]="";});setEf(Object.assign({},ef,{benefits:(ef.benefits||[]).concat([nb])}));}} style={{fontSize:"10px",padding:"3px 7px",borderRadius:"6px",border:bdr(C.border),background:C.card2,color:C.sub,cursor:"pointer",fontFamily:ff}}>{bt.icon}+{bt.label}</button>;})}</div></div><div style={{marginBottom:"12px"}}><label style={{fontSize:"11px",color:C.sub,display:"block",marginBottom:"4px"}}>Produtos</label><div style={{display:"flex",gap:"3px",flexWrap:"wrap"}}>{(emp.products||[]).map(function(p){var sel=(ef.productIds||[]).indexOf(p.id)!==-1;return <Tag key={p.id} color={sel?C.cyan:C.dim} onClick={function(){setEf(Object.assign({},ef,{productIds:sel?(ef.productIds||[]).filter(function(x){return x!==p.id;}):(ef.productIds||[]).concat([p.id])}));}} s={{cursor:"pointer",border:bdr(sel?C.cyan:C.border),padding:"4px 8px"}}>{p.name}</Tag>;})}</div></div><div style={{marginBottom:"12px"}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}><label style={{fontSize:"11px",color:C.sub}}>Posts</label><Btn v="secondary" onClick={function(){setEf(Object.assign({},ef,{postPlan:suggestPosts(ef,emp.products||[])}));}} s={{fontSize:"10px",padding:"2px 8px"}}>Gerar</Btn></div>{(ef.postPlan||[]).map(function(pp,pi){return <div key={pi} style={{background:C.bg,borderRadius:"6px",padding:"5px 8px",border:bdr(C.border),marginBottom:"2px",display:"flex",gap:"6px",alignItems:"center"}}><div style={{display:"flex",gap:"2px"}}>{FORMATS.map(function(fm){return <button key={fm.id} onClick={function(){var np=ef.postPlan.slice();np[pi]=Object.assign({},np[pi],{formatId:fm.id});setEf(Object.assign({},ef,{postPlan:np}));}} style={{fontSize:"11px",padding:"1px 3px",borderRadius:"3px",border:bdr(pp.formatId===fm.id?C.white:C.border),background:pp.formatId===fm.id?"rgba(255,255,255,.1)":"transparent",cursor:"pointer"}}>{fm.icon}</button>;})}</div><input value={pp.desc||""} onChange={function(e){var np=ef.postPlan.slice();np[pi]=Object.assign({},np[pi],{desc:e.target.value});setEf(Object.assign({},ef,{postPlan:np}));}} style={{flex:1,padding:"3px 6px",background:C.card,border:bdr(C.border),borderRadius:"6px",color:C.text,fontSize:"11px",fontFamily:ff,outline:"none",boxSizing:"border-box"}}/><button onClick={function(){setEf(Object.assign({},ef,{postPlan:ef.postPlan.filter(function(_,j){return j!==pi;})}));}} style={{background:"none",border:"none",color:C.dim,cursor:"pointer"}}>x</button></div>;})}<button onClick={function(){setEf(Object.assign({},ef,{postPlan:(ef.postPlan||[]).concat([{desc:"",formatId:"reels",typeId:"promocional"}])}));}} style={{fontSize:"10px",padding:"4px",borderRadius:"6px",border:"1px dashed "+C.border,background:"transparent",color:C.sub,cursor:"pointer",fontFamily:ff,width:"100%"}}>+ Post</button></div><Inp label="Obs" value={ef.desc} onChange={function(v){setEf(Object.assign({},ef,{desc:v}));}} multiline/><div style={{display:"flex",gap:"6px",justifyContent:"flex-end"}}><Btn v="ghost" onClick={function(){setModal(null);}}>Cancelar</Btn><Btn onClick={function(){if(!ef.name)return;var cs=(emp.campaigns||[]).slice();if(eIdx!==null&&typeof eIdx==="number")cs[eIdx]=Object.assign({},cs[eIdx],ef);else cs.push(Object.assign({},ef,{id:"cm-"+mid()}));upEmp(emp.id,{campaigns:cs});addLog(user.nome,"campanha",ef.name);setModal(null);}}>Salvar</Btn></div></Modal2>;

    if(modal==="franq"&&emp)return <Modal2 open={true} onClose={function(){setModal(null);}} title={(eIdx!==null?"Editar":"Nova")+" Franquia"}><Inp label="Nome" value={ef.name} onChange={function(v){setEf(Object.assign({},ef,{name:v}));}}/><Inp label="Descricao" value={ef.desc} onChange={function(v){setEf(Object.assign({},ef,{desc:v}));}} multiline/><div style={{marginBottom:"12px"}}><label style={{fontSize:"11px",color:C.sub,display:"block",marginBottom:"4px"}}>Formato</label><div style={{display:"flex",gap:"3px"}}>{FORMATS.map(function(f){return <Tag key={f.id} color={ef.formatId===f.id?C.white:C.dim} onClick={function(){setEf(Object.assign({},ef,{formatId:f.id}));}} s={{cursor:"pointer",border:bdr(ef.formatId===f.id?C.white:C.border),padding:"4px 8px"}}>{f.icon} {f.label}</Tag>;})}</div></div><div style={{marginBottom:"12px"}}><label style={{fontSize:"11px",color:C.sub,display:"block",marginBottom:"4px"}}>Etapas</label><div style={{display:"flex",gap:"3px"}}>{STAGES.map(function(s){var sel=(ef.stageIds||[]).indexOf(s.id)!==-1;return <Tag key={s.id} color={sel?s.color:C.dim} onClick={function(){setEf(Object.assign({},ef,{stageIds:sel?(ef.stageIds||[]).filter(function(x){return x!==s.id;}):(ef.stageIds||[]).concat([s.id])}));}} s={{cursor:"pointer",border:bdr(sel?s.color:C.border),padding:"4px 8px"}}>{s.obj}</Tag>;})}</div></div><Inp label="Objetivo" value={ef.obj} onChange={function(v){setEf(Object.assign({},ef,{obj:v}));}}/><div style={{display:"flex",gap:"6px",justifyContent:"flex-end"}}><Btn v="ghost" onClick={function(){setModal(null);}}>Cancelar</Btn><Btn onClick={function(){if(!ef.name)return;var frs=(emp.franchises||[]).slice();if(eIdx!==null&&typeof eIdx==="number")frs[eIdx]=Object.assign({},frs[eIdx],ef);else frs.push(Object.assign({},ef,{id:"fr-"+mid()}));upEmp(emp.id,{franchises:frs});setModal(null);}}>Salvar</Btn></div></Modal2>;

    if(modal==="card"&&mData&&mData.card){
      var card=mData.card,stg=card.stage;
      var CI=function(){var[sc,setSc]=useState(card.script||"");var[ti,setTi]=useState(card.title||"");var ce=hp2("demandas_edit");
        var save=function(){if(ce&&emp){var kn=Object.assign({},emp.kanban);Object.keys(kn).forEach(function(c){if(Array.isArray(kn[c]))kn[c]=kn[c].map(function(cd){return cd.id===card.id?Object.assign({},cd,{script:sc,title:ti}):cd;});});upEmp(emp.id,{kanban:kn});}setModal(null);setMData(null);};
        return <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",display:"flex",alignItems:"flex-start",justifyContent:"center",zIndex:1000,backdropFilter:"blur(6px)",paddingTop:"32px",overflowY:"auto"}} onClick={save}><div style={{background:C.card,borderRadius:"12px",width:"700px",maxWidth:"94vw",border:bdr(C.border),boxShadow:"0 24px 48px rgba(0,0,0,.6)",marginBottom:"32px"}} onClick={function(e){e.stopPropagation();}}><div style={{height:"4px",borderRadius:"12px 12px 0 0",background:stg?stg.color:C.dim}}/><div style={{padding:"18px 22px 0"}}>{ce?<input value={ti} onChange={function(e){setTi(e.target.value);}} style={{width:"100%",background:"transparent",border:"none",outline:"none",fontSize:"16px",fontWeight:700,color:C.white,fontFamily:ff,padding:0,marginBottom:"8px",boxSizing:"border-box"}}/>:<div style={{fontSize:"16px",fontWeight:700,color:C.white,marginBottom:"8px"}}>{ti}</div>}<div style={{display:"flex",gap:"4px",flexWrap:"wrap",marginBottom:"10px"}}>{stg&&<Tag color={stg.color}>{stg.label}</Tag>}{card.product&&<Tag>{card.product.name}</Tag>}{card.postDate&&<Tag color={C.white}>{fmtF(card.postDate)}</Tag>}{card.isCampaignPost&&<Tag color={C.orange}>Campanha</Tag>}</div></div><div style={{height:"1px",background:C.border}}/><div style={{padding:"14px 22px"}}>{ce?<textarea value={sc} onChange={function(e){setSc(e.target.value);}} style={{width:"100%",minHeight:"320px",padding:"14px",background:C.bg,border:bdr(C.border),borderRadius:"8px",color:C.text,fontSize:"12px",fontFamily:"'Courier New',monospace",lineHeight:1.6,resize:"vertical",outline:"none",boxSizing:"border-box"}}/>:<pre style={{whiteSpace:"pre-wrap",fontSize:"12px",color:C.text,fontFamily:"'Courier New',monospace",lineHeight:1.6}}>{sc}</pre>}</div><div style={{padding:"0 22px 14px",display:"flex",justifyContent:"flex-end",gap:"6px"}}><Btn v="ghost" onClick={save}>Fechar</Btn>{ce&&<Btn onClick={save}>Salvar</Btn>}</div></div></div>;
      };return <CI/>;
    }
    return null;
  }

  /* DENIED */
  function rDenied(){return <div style={{padding:"40px",textAlign:"center"}}><h2 style={{color:C.muted}}>Acesso Restrito</h2><Btn onClick={function(){setPage("dashboard");}} s={{marginTop:"16px"}}>Dashboard</Btn></div>;}

  /* RENDER MAP */
  var PM={dashboard:{r:rDash,p:"dashboard"},clientes:{r:rClientes,p:"clientes"},financeiro:{r:rFin,p:"financeiro"},demandas:{r:rDemandas,p:"demandas"},demandas_emp:{r:rDemEmp,p:"demandas"},equipe:{r:rEquipe,p:"equipe"},minha:{r:rMinha,p:"minha_producao"},experiencia:{r:rExp,p:"experiencia"},campanhas:{r:rCamp,p:"campanhas"},conteudos:{r:rCont,p:"conteudos"},gerar:{r:rGerar,p:"gerar"},atividades:{r:rAtiv,p:"atividades"},admin:{r:rAdmin,p:"admin"}};
  var pc=PM[page];var ok=pc?hp2(pc.p):false;

  return(<div style={{fontFamily:ff,background:C.bg,color:C.text,minHeight:"100vh",display:"flex"}}>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
    {rSide()}
    <div style={{flex:1,overflowY:"auto",height:"100vh"}}>{pc?(ok?pc.r():rDenied()):rDash()}</div>
    {rModals()}
  </div>);
}
