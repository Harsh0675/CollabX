# Architecture

Clients connect to the API over HTTP and the collaboration service over WebSocket.

Each room has a Yjs document. The collaboration server applies valid CRDT updates and broadcasts them to peers.

For production horizontal scaling:
- authenticate the WebSocket handshake
- persist Yjs snapshots/updates
- use Redis Pub/Sub between collaboration instances
- use room-aware routing
- add rate limiting and audit logs
