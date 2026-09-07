import express from "express";
import cors from "cors";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import * as Y from "yjs";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  .split(",").map(origin => origin.trim()).filter(Boolean);

app.disable("x-powered-by");
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req,res)=>res.json({ok:true,service:"collabx-api",version:"1.0.0"}));
app.get("/ready", (_req,res)=>res.json({ok:true,service:"collabx-api"}));
app.get("/api/projects", (_req,res)=>res.json([
  {id:"demo",name:"CollabX Demo",visibility:"private",members:3}
]));

const server=createServer(app);
const wss=new WebSocketServer({server,path:"/collab"});
const rooms=new Map<string,Set<WebSocket>>();
const docs=new Map<string,Y.Doc>();

function getDoc(id:string){
  let doc=docs.get(id);
  if(!doc){doc=new Y.Doc();docs.set(id,doc);}
  return doc;
}
function broadcast(id:string,sender:WebSocket,data:Uint8Array){
  for(const peer of rooms.get(id)??[])
    if(peer!==sender && peer.readyState===WebSocket.OPEN) peer.send(data);
}

wss.on("connection",(ws,req)=>{
  const url=new URL(req.url??"/collab","http://localhost");
  const room=url.searchParams.get("room")||"demo";
  if(!rooms.has(room)) rooms.set(room,new Set());
  rooms.get(room)!.add(ws);
  const doc=getDoc(room);
  ws.send(Y.encodeStateAsUpdate(doc));

  ws.on("message",raw=>{
    try{
      const update=new Uint8Array(raw as Buffer);
      Y.applyUpdate(doc,update);
      broadcast(room,ws,update);
    }catch{ws.close(1003,"Invalid update");}
  });
  ws.on("close",()=>{
    const set=rooms.get(room);
    set?.delete(ws);
    if(set?.size===0) rooms.delete(room);
  });
});

const shutdown = (signal: string) => {
  console.log(`${signal} received, shutting down`);
  wss.close(() => server.close(() => process.exit(0)));
  for (const client of wss.clients) client.close(1001, "Server shutting down");
};

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
server.listen(port, "0.0.0.0", () => console.log(`CollabX API on :${port}`));
