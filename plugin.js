export const inject = ["react","relay","navigation"];
const bundle = null;
const scope = origin => origin.replace(/^wss:/,"https:").replace(/^ws:/,"http:");
const templates = {
  General:["👋 Welcome","Say hello and tell us what brought you here.","How do I join in? | Reply in a thread or start a new topic."],
  Support:["🛟 Help desk","Start with one question per topic.","What should I include? | Describe your device, version, expected result and what happened.\nCan I share logs? | Remove tokens and personal details first."],
  Project:["🚀 Project hub","Share progress and flag blockers.","How do I share progress? | Explain what changed, what comes next and where you need help."],
  Blank:["Community","",""]
};
function template(name){
  const [title,welcome,answers]=templates[name];
  return {title,welcome,answers,links:""};
}
function rows(text,isLink){
  const result=[];
  for(const line of text.split("\n")){
    if(!line.trim())continue;
    const i=line.indexOf("|"), label=line.slice(0,i).trim();
    let value=line.slice(i+1).trim();
    if(i<1||!label||!value||label.length>64||value.length>1200||result.length>=30)
      throw Error("Use up to 30 lines with a label | value on each.");
    if(isLink){
      if(value.startsWith("buzz://message?"))value=new URL(value).searchParams.get("channel");
      if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value))
        throw Error("Paste a Buzz message link or channel UUID for "+label+".");
      value=value.toLowerCase();
    }
    if(result.some(([k,v])=>k===label||(isLink&&v===value)))throw Error("Duplicate entry for "+label);
    result.push([label,value]);
  }
  return result;
}
export function validate(obj){
  if(!obj||["title","welcome","links","answers"].some(k=>typeof obj[k]!=="string"||obj[k].length>40000)
    ||!obj.title.trim()||obj.title.length>80||obj.welcome.length>600)
    throw Error("Enter a title (1–80 characters) and a welcome up to 600 characters.");
  const lines=pairs=>pairs.map(pair=>pair.join(" | ")).join("\n");
  return {title:obj.title.trim(),welcome:obj.welcome.trim(),links:lines(rows(obj.links,true)),answers:lines(rows(obj.answers,false))};
}
export function unpack(raw,origin){
  const data=JSON.parse(raw);
  if(data.version!==1||scope(data.origin)!==scope(origin))throw Error("Use a version 1 preset from this community.");
  return validate(data.preset);
}
const ready=s=>s?.status==="ready"&&!!s.viewer&&!!s.origin&&(!bundle||scope(s.origin)===bundle.origin);
const key=s=>"potseeslc.community-presets.v1:"+JSON.stringify([bundle?.id,scope(s.origin),s.viewer]);
const shown={hidden:false},hidden={hidden:true};
const field={width:"100%",boxSizing:"border-box",font:"inherit",padding:6,borderRadius:6,background:"Canvas",color:"CanvasText"};
const grid={display:"grid",gap:8,minWidth:0,overflowWrap:"anywhere",fontSize:13};
export function apply(ctx){
  const R=ctx.react,h=R.createElement,sidebar=ctx.reflect.get("sidebarSections");
  const snapshot=()=>ctx.relay.snapshot(),subscribe=f=>ctx.relay.subscribe(f);
  if(!sidebar?.cardLifecycle)throw Error("Please update Buzz Desktop.");
  function Card(){
    const s=R.useSyncExternalStore(subscribe,snapshot);
    return ready(s)?h(Panel,{key:key(s),s}):null;
  }
  function Panel({s}){
    const current=()=>ready(snapshot())&&key(snapshot())===key(s);
    const [saved,setSaved]=R.useState(()=>{
      try{return unpack(localStorage.getItem(key(s)),s.origin)}catch{return bundle?.preset || template("General")}
    });
    const [draft,edit]=R.useState(null),[transfer,text]=R.useState(""),[error,warn]=R.useState(""),[choice,pick]=R.useState("");
    const button=(label,action)=>h("button",{key:label,type:"button",style:{...field,cursor:"pointer"},onClick:action},label);
    const alert=error&&h("div",{role:"alert"},error);
    const guard=fn=>()=>{if(current())try{warn("");fn()}catch(e){warn(e.message)}};
    if(draft){
      const input=(label,k,n,placeholder)=>h("label",null,label,h(n===1?"input":"textarea",{
        style:field,rows:n,placeholder,value:draft[k],onChange:e=>edit({...draft,[k]:e.target.value})}));
      return h("div",{style:grid},h("strong",null,s.origin),
        h("select",{style:field,"aria-label":"Start from template",value:"",onChange:e=>{edit(template(e.target.value));warn("");text("")}},
          h("option",{value:"",disabled:true},"Replace draft with…"),Object.keys(templates).map(n=>h("option",{key:n,value:n},n))),
        input("Title or emoji","title",1),input("Welcome","welcome",3),
        input("Channels · one per line","links",4,"Help | buzz://message?channel=…"),
        input("Quick answers · one per line","answers",4,"Question | Answer"),
        h("details",null,h("summary",null,"Share or import"),
          h("p",null,"Review channel IDs and text before sharing. Copy the generated text or paste a preset here."),
          button("Generate preset",guard(()=>text(JSON.stringify({version:1,origin:s.origin,preset:validate(draft)},null,2)))),
          h("textarea",{style:field,rows:5,"aria-label":"Preset JSON",value:transfer,onFocus:e=>e.target.select(),onChange:e=>text(e.target.value)}),
          button("Preview in editor",guard(()=>edit(unpack(transfer,s.origin))))),
        alert,button("Save",guard(()=>{const preset=validate(draft);
          localStorage.setItem(key(s),JSON.stringify({version:1,origin:s.origin,preset}));
          setSaved(preset);edit(null);pick("");text("")})),
        button("Cancel",()=>{edit(null);warn("");text("")}));
    }
    const answers=rows(saved.answers,false);
    return h("div",{style:grid},h("strong",null,saved.title),
      saved.welcome&&h("div",{style:{whiteSpace:"pre-wrap"}},saved.welcome),
      rows(saved.links,true).map(([label,channelId])=>button(label,async()=>{
        if(!current())return;
        try{warn("");await ctx.navigation.open({version:1,kind:"conversation",channelId,scope:{communityOrigin:s.origin,viewer:s.viewer}})}
        catch{warn("Check your connection and channel access.")}
      })),
      answers.length>0&&h("select",{style:field,value:choice,"aria-label":"Quick answers",onChange:e=>pick(e.target.value)},
        h("option",{value:""},"Quick answers…"),answers.map(([q])=>h("option",{key:q,value:q},q))),
      choice&&h("div",{role:"status"},answers.find(([q])=>q===choice)?.[1]),alert,
      button("Customize",()=>{warn("");edit(saved)}));
  }
  sidebar.registerCard({id:"presets",title:bundle?.preset.title || "Community Presets",icon:h("span",null,"✦"),
    state:{subscribe,snapshot:()=>ready(snapshot())?shown:hidden},component:Card});
}
