import { DurableObject } from "cloudflare:workers";

/** One per family. Holds the family's open sockets (hibernated) and stores nothing. */
export class FamilyHub extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });

    const [client, server] = Object.values(new WebSocketPair());

    this.ctx.acceptWebSocket(server);

    return new Response(null, { status: 101, webSocket: client });
  }

  poke(version: number): void {
    const message = JSON.stringify({ v: version });

    for (const socket of this.ctx.getWebSockets()) {
      try {
        socket.send(message);
      } catch {
        socket.close(1011, "send failed");
      }
    }
  }
}
