import { nanoid } from "nanoid";
import { ClientConfig } from "../config";
import {
  DeltaMsg,
  ErrorMsg,
  InboundMsg,
  OutboundMsg,
  SnapshotMsg,
  WelcomeMsg,
} from "./types";

export type ConnectionInfo = {
  minIntervalMs?: number;
  features?: { reauth?: boolean };
};

export type TokenInfo = {
  accessToken: string;
  exp: number; // epoch seconds
};

export type ViewportBBox = {
  west: number;
  south: number;
  east: number;
  north: number;
  zoom: number;
};

export class RealtimeClient {
  private ws?: WebSocket;
  private token?: TokenInfo;
  private cfg: ClientConfig;
  private pendingSub?: { id: string; bbox: ViewportBBox; h3?: string[] };
  private activeSub?: { id: string; bbox: ViewportBBox; h3?: string[] };
  private onMsg: (m: InboundMsg) => void;
  private onOpenClose: (state: {
    open: boolean;
    info?: ConnectionInfo;
  }) => void;
  private reconnectAttempts = 0;
  private pingTimer?: number;
  private welcomed = false;

  constructor(
    cfg: ClientConfig,
    handlers: {
      onMsg: (m: InboundMsg) => void;
      onOpenClose: (state: { open: boolean; info?: ConnectionInfo }) => void;
    }
  ) {
    this.cfg = cfg;
    this.onMsg = handlers.onMsg;
    this.onOpenClose = handlers.onOpenClose;
  }

  setConfig(cfg: ClientConfig) {
    this.cfg = cfg;
  }

  async connect() {
    await this.ensureToken();
    await this.openSocket();
  }

  disconnect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.close(1000, "client disconnect");
    }
    if (this.pingTimer) window.clearInterval(this.pingTimer);
    this.ws = undefined;
  }

  isOpen() {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  getActiveSubscriptionId() {
    return this.activeSub?.id;
  }

  async ensureToken(force = false) {
    const nowSec = Math.floor(Date.now() / 1000);
    if (!force && this.token && this.token.exp - nowSec > 60) return this.token;
    this.token = await this.fetchToken();
    return this.token;
  }

  async reauth() {
    await this.ensureToken(true);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const msg = {
        type: "reauth",
        accessToken: this.token!.accessToken,
      } as OutboundMsg;
      this.ws.send(JSON.stringify(msg));
    } else {
      await this.openSocket();
    }
  }

  private async openSocket() {
    if (!this.token) await this.ensureToken();
    const url = new URL(this.cfg.gatewayUrl);
    if (!this.cfg.useSubprotocol)
      url.searchParams.set("access_token", this.token!.accessToken);

    const protocols = this.cfg.useSubprotocol
      ? ["jwt", this.token!.accessToken]
      : undefined;
    try {
      this.ws = new WebSocket(url.toString(), protocols);
    } catch (e) {
      // Fallback to query param token if subprotocol format is not accepted by the browser
      url.searchParams.set("access_token", this.token!.accessToken);
      this.ws = new WebSocket(url.toString());
    }

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.onOpenClose({ open: true });
      this.welcomed = false;
      this.sendHello();
      this.pingTimer = window.setInterval(() => this.ping(), 15000);
    };
    this.ws.onclose = async () => {
      if (this.pingTimer) window.clearInterval(this.pingTimer);
      this.onOpenClose({ open: false });
      await this.backoffReconnect();
    };
    this.ws.onmessage = (e) => this.handleInbound(e.data);
  }

  private async backoffReconnect() {
    const base = 500;
    const max = 8000;
    const jitter = Math.random() * 200;
    const delay = Math.min(max, base * 2 ** this.reconnectAttempts) + jitter;
    this.reconnectAttempts++;
    await new Promise((r) => setTimeout(r, delay));
    await this.ensureToken();
    await this.openSocket();
  }

  private sendHello() {
    const hello = {
      type: "hello",
      clientVersion: this.cfg.clientVersion,
      city: this.cfg.city,
      routes: this.cfg.routes,
      capabilities: this.cfg.capabilities,
      time: Date.now(),
    } as const;
    this.ws?.send(JSON.stringify(hello));
  }

  private ping() {
    const msg = { type: "ping", t: Date.now() } as const;
    this.ws?.send(JSON.stringify(msg));
  }

  subscribeViewport(bbox: ViewportBBox, h3?: string[]) {
    const id = this.activeSub?.id ?? nanoid();
    this.pendingSub = { id, bbox, h3 };
    if (this.ws?.readyState === WebSocket.OPEN && this.welcomed)
      this.sendSubscribe(this.pendingSub);
  }

  private sendSubscribe(sub: {
    id: string;
    bbox: ViewportBBox;
    h3?: string[];
  }) {
    const msg: OutboundMsg = {
      type: "subscribe",
      subscriptionId: sub.id,
      ...(sub.h3?.length ? { cells: { h3: sub.h3 } } : { bbox: sub.bbox }),
      zoom: sub.bbox.zoom,
    };
    this.ws?.send(JSON.stringify(msg));
    this.activeSub = sub;
  }

  unsubscribe() {
    if (!this.activeSub) return;
    const msg: OutboundMsg = {
      type: "unsubscribe",
      subscriptionId: this.activeSub.id,
    };
    this.ws?.send(JSON.stringify(msg));
    this.activeSub = undefined;
  }

  private handleInbound(raw: string) {
    let m: InboundMsg;
    try {
      m = JSON.parse(raw);
    } catch (e) {
      console.warn("bad message", raw);
      return;
    }
    if (m.type === "welcome") {
      const w = m as WelcomeMsg;
      this.onOpenClose({
        open: true,
        info: { minIntervalMs: w.minIntervalMs, features: w.features },
      });
      this.welcomed = true;
      if (this.pendingSub) {
        this.sendSubscribe(this.pendingSub);
      } else if (this.activeSub) {
        this.sendSubscribe(this.activeSub);
      }
    }
    this.onMsg(m);
  }

  private async fetchToken(): Promise<TokenInfo> {
    const base = this.cfg.authUrl.replace(/\/$/, "");
    let url = "";
    let body: any = { tenant: this.cfg.tenant };
    if (this.cfg.authFlow === "anonymous") {
      url = `${base}/auth/anonymous`;
      body.cities = [this.cfg.city];
    } else if (this.cfg.authFlow === "client_credentials") {
      url = `${base}/auth/token`;
      body = {
        grant_type: "client_credentials",
        tenant: this.cfg.tenant,
        cities: [this.cfg.city],
        client_id: (window as any).AUTH_CLIENT_ID ?? "demo-client",
        client_secret: (window as any).AUTH_CLIENT_SECRET ?? "demo-secret",
        scope: "realtime:read",
      };
    } else {
      url = `${base}/auth/login`;
      body = {
        email: (window as any).AUTH_EMAIL ?? "user@example.com",
        password: (window as any).AUTH_PASSWORD ?? "password",
        tenant: this.cfg.tenant,
        cities: [this.cfg.city],
      };
    }
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`auth failed: ${res.status}`);
    const json = (await res.json()) as {
      access_token: string;
      expires_in?: number;
    };
    const accessToken = json.access_token;
    // Decode JWT exp if possible, otherwise fallback to now+expires_in
    let exp = 0;
    try {
      const payload = JSON.parse(atob(accessToken.split(".")[1]));
      exp = payload.exp;
    } catch (_) {
      const nowSec = Math.floor(Date.now() / 1000);
      exp = nowSec + (json.expires_in || 3600);
    }
    return { accessToken, exp };
  }
}
