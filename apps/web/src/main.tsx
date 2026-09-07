import React,{useEffect,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import Editor from "@monaco-editor/react";
import * as Y from "yjs";
import "./style.css";

const projectFiles:Record<string,string>={
"src/app.ts":`import express from "express";

const app = express();

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "CollabX" });
});

app.listen(3000, () => {
  console.log("CollabX is ready");
});`,
"src/api.ts":`export async function getProjects() {
  const response = await fetch("/api/projects");
  return response.json();
}`,
"src/database.ts":`export const database = {
  provider: "PostgreSQL",
  status: "connected"
};`,
"tests/app.test.ts":`describe("CollabX", () => {
  it("collaborates in real time", () => {
    expect(true).toBe(true);
  });
});`,
"README.md":"# CollabX\n\nCollaborate and build together."
};

function App(){
 const [file,setFile]=useState("src/app.ts");
 const [value,setValue]=useState(projectFiles["src/app.ts"]);
 const [connected,setConnected]=useState(false);
 const doc=useRef(new Y.Doc());
 const text=useRef(doc.current.getText("editor"));
 const ws=useRef<WebSocket|null>(null);
 const remote=useRef(false);

 useEffect(()=>{
   const socketUrl=import.meta.env.VITE_WS_URL||`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}`;
   const socket=new WebSocket(`${socketUrl}/collab?room=demo`);
   socket.binaryType="arraybuffer"; ws.current=socket;
   socket.onopen=()=>setConnected(true);
   socket.onclose=()=>setConnected(false);
   socket.onmessage=e=>{remote.current=true;Y.applyUpdate(doc.current,new Uint8Array(e.data));setValue(text.current.toString());remote.current=false;};
   const observe=()=>setValue(text.current.toString());
   text.current.observe(observe);
   if(text.current.length===0) text.current.insert(0,projectFiles["src/app.ts"]);
   return()=>{text.current.unobserve(observe);socket.close();doc.current.destroy()};
 },[]);

 function change(next:string){
   const current=text.current.toString();
   if(current===next)return;
   remote.current=true;text.current.delete(0,current.length);text.current.insert(0,next);remote.current=false;
   setValue(next);
   if(ws.current?.readyState===WebSocket.OPEN) ws.current.send(Y.encodeStateAsUpdate(doc.current));
 }
 function openFile(name:string){
   setFile(name);
   const next=projectFiles[name]??"";
   remote.current=true;text.current.delete(0,text.current.length);text.current.insert(0,next);remote.current=false;setValue(next);
 }
 return <div className="app">
  <header><div className="brand">⚡ <b>CollabX</b></div><div className="crumb">My Workspace <span>/</span> <b>CollabX Demo</b></div><div className="actions"><span className={connected?"live":"offline"}>● {connected?"LIVE":"OFFLINE"}</span><span>⌁</span><div className="avatar">H</div></div></header>
  <main>
   <aside className="explorer"><div className="label">EXPLORER</div><div className="folder">⌄ 📁 collabx-demo</div>{Object.keys(projectFiles).map(x=><button key={x} onClick={()=>openFile(x)} className={x===file?"selected":""}>◈ {x}</button>)}<button className="new">＋ New file</button><div className="bottom"><div className="label">WORKSPACE</div><p>◉ Settings</p><p>↗ Share project</p></div></aside>
   <section className="center"><div className="tabs"><div className="tab">◈ {file} <i>●</i></div><span>Synced</span></div><div className="editor"><Editor theme="vs-dark" language={file.endsWith(".ts")?"typescript":"markdown"} value={value} onChange={v=>change(v??"")} options={{minimap:{enabled:false},fontSize:14,lineHeight:23,padding:{top:16},automaticLayout:true,smoothScrolling:true}} /></div><footer><span>main</span><span>•</span><span>UTF-8</span><span>•</span><span>{file.endsWith(".ts")?"TypeScript":"Markdown"}</span><em/> <span>{connected?"🟢":"⚪"} 3 collaborators</span></footer></section>
   <aside className="side"><div className="label">COLLABORATORS <small>3</small></div>{[["H","Hardik","Editing"],["R","Rahul","Editing"],["A","Aman","Viewing"]].map((p,i)=><div className="person" key={p[1]}><b className={"p"+i}>{p[0]}</b><div><strong>{p[1]}</strong><small>{p[2]}{i===0?" · You":""}</small></div><i>●</i></div>)}<hr/><div className="label">ACTIVITY</div><div className="activity"><b>Rahul</b> joined the workspace<small>2 min ago</small></div><div className="activity"><b>Hardik</b> edited <span>{file}</span><small>just now</small></div><hr/><div className="label">PROJECT</div><div className="card"><strong>CollabX Demo</strong><small>3 collaborators · private</small><button>Share project</button></div></aside>
  </main>
 </div>
}
createRoot(document.getElementById("root")!).render(<React.StrictMode><App/></React.StrictMode>);
