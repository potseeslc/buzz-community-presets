import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {unpack} from "./plugin.js";
const [file,id,out]=process.argv.slice(2);
if(!out||!/^([a-z][a-z0-9-]*\.)+[a-z][a-z0-9-]*$/.test(id)||id.length>64||id==="potseeslc.community-presets")
  throw Error("Usage: node build.mjs preset.json org.community-name new-folder");
const raw=readFileSync(file,"utf8");
const origin=JSON.parse(raw).origin.replace(/^wss:/,"https:").replace(/^ws:/,"http:");
if(!/^https?:/.test(origin)||new URL(origin).origin!==origin)throw Error("Invalid community origin");
const preset=unpack(raw,origin);
const source=readFileSync(new URL("./plugin.js",import.meta.url),"utf8");
if(!source.includes("const bundle = null;"))throw Error("Missing template");
const js=source.replace("const bundle = null;",()=>"const bundle = "+JSON.stringify({id,origin,preset})+";");
mkdirSync(out);
writeFileSync(out+"/plugin.js",js);
writeFileSync(out+"/manifest.json",JSON.stringify({id,name:preset.title,apiVersion:1,description:"Community sidebar for "+origin},null,2)+"\n");
