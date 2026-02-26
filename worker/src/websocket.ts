import type { Env } from "./types.js";

// ---------------------------------------------------------------------------
// Constants for simulated data
// ---------------------------------------------------------------------------
const COMPANY_NAMES = [
  "Acme Corp", "Globex Industries", "Initech", "Soylent Corp", "Umbrella Corp",
  "Wayne Enterprises", "Stark Industries", "Pied Piper", "Hooli", "Raviga Capital",
  "Massive Dynamic", "Cyberdyne Systems", "Weyland-Yutani", "Tyrell Corp", "Aperture Science",
  "Sterling Cooper", "Dunder Mifflin", "Los Pollos Hermanos", "Prestige Worldwide", "Vandelay Industries",
];

const ACTOR_NAMES = [
  "Sarah Chen", "Marcus Johnson", "Priya Patel", "Alex Rivera", "Emma Thompson",
  "David Kim", "Olivia Nakamura", "James O'Brien", "Maria Garcia", "Lucas Weber",
];

const EVENT_TYPES = [
  "conversation_added", "feedback_submitted", "health_changed",
  "note_created", "quote_starred", "deal_updated",
];

const ACTIVITY_TEMPLATES = [
  { type: "conversation_added", template: "recorded a new conversation with {company}" },
  { type: "feedback_submitted", template: "submitted feedback from {company}" },
  { type: "health_changed", template: "updated health score for {company}" },
  { type: "note_created", template: "created a note about {company}" },
  { type: "quote_starred", template: "starred a quote from {company}" },
  { type: "deal_updated", template: "updated deal status for {company}" },
  { type: "conversation_added", template: "imported Granola transcript for {company}" },
  { type: "feedback_submitted", template: "added feature request from {company}" },
  { type: "health_changed", template: "flagged {company} as at-risk" },
  { type: "note_created", template: "documented meeting notes for {company}" },
];

const TYPING_USERS = ["Sarah Chen", "Marcus Johnson", "Priya Patel"];

// ---------------------------------------------------------------------------
// Attachment shape for WebSocket tags (Hibernation API)
// ---------------------------------------------------------------------------
interface WSAttachment {
  channels: string[];
}

// ---------------------------------------------------------------------------
// Durable Object: WebSocketDO
// ---------------------------------------------------------------------------
export class WebSocketDO implements DurableObject {
  private alarmCounter = 0;

  constructor(
    private state: DurableObjectState,
    private env: Env,
  ) {}

  async fetch(request: Request): Promise<Response> {
    const upgradeHeader = request.headers.get("Upgrade");
    if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
      return new Response("Expected WebSocket upgrade", { status: 426 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    // Accept the WebSocket using the Hibernation API
    this.state.acceptWebSocket(server);

    // Initialize attachment with empty channel list
    const attachment: WSAttachment = { channels: [] };
    server.serializeAttachment(attachment);

    // Ensure the alarm is set for broadcasting
    const currentAlarm = await this.state.storage.getAlarm();
    if (!currentAlarm) {
      await this.state.storage.setAlarm(Date.now() + 3000);
    }

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    try {
      const raw = typeof message === "string" ? message : new TextDecoder().decode(message);
      const msg = JSON.parse(raw);
      const attachment = (ws.deserializeAttachment() as WSAttachment) || { channels: [] };

      switch (msg.type) {
        case "subscribe":
          if (msg.channel && !attachment.channels.includes(msg.channel)) {
            attachment.channels.push(msg.channel);
            ws.serializeAttachment(attachment);

            // Send ack
            ws.send(JSON.stringify({
              type: "subscribed",
              channel: msg.channel,
              timestamp: new Date().toISOString(),
            }));
          }
          break;

        case "unsubscribe":
          if (msg.channel) {
            attachment.channels = attachment.channels.filter((ch: string) => ch !== msg.channel);
            ws.serializeAttachment(attachment);

            ws.send(JSON.stringify({
              type: "unsubscribed",
              channel: msg.channel,
              timestamp: new Date().toISOString(),
            }));
          }
          break;

        case "ping":
          ws.send(JSON.stringify({ type: "pong", timestamp: new Date().toISOString() }));
          break;
      }
    } catch {
      // Ignore malformed messages
    }
  }

  async webSocketClose(ws: WebSocket, _code: number, _reason: string, _wasClean: boolean): Promise<void> {
    ws.close();
  }

  async webSocketError(ws: WebSocket, _error: unknown): Promise<void> {
    ws.close();
  }

  async alarm(): Promise<void> {
    this.alarmCounter++;

    const sockets = this.state.getWebSockets();

    // -----------------------------------------------------------------------
    // Channel: activity — new activity feed items every 5-8 seconds
    // We fire on every alarm (3s) but randomize to simulate 5-8s intervals
    // -----------------------------------------------------------------------
    if (this.alarmCounter % 2 === 0 || Math.random() < 0.3) {
      const activity = this.generateActivityEvent();
      this.broadcast(sockets, "activity", {
        type: "activity_event",
        data: activity,
      });
    }

    // -----------------------------------------------------------------------
    // Channel: health-updates — company health score changes every 15-30 seconds
    // -----------------------------------------------------------------------
    if (this.alarmCounter % 6 === 0 || (this.alarmCounter % 4 === 0 && Math.random() < 0.4)) {
      const company = COMPANY_NAMES[Math.floor(Math.random() * COMPANY_NAMES.length)];
      const oldScore = Math.floor(Math.random() * 40) + 40; // 40-80
      const delta = Math.floor(Math.random() * 21) - 10; // -10 to +10
      const newScore = Math.max(0, Math.min(100, oldScore + delta));

      this.broadcast(sockets, "health-updates", {
        type: "health_update",
        data: {
          companyId: crypto.randomUUID(),
          companyName: company,
          oldScore,
          newScore,
          delta: newScore - oldScore,
          timestamp: new Date().toISOString(),
        },
      });
    }

    // -----------------------------------------------------------------------
    // Channel: typing — typing indicators (simulated)
    // -----------------------------------------------------------------------
    if (Math.random() < 0.25) {
      const user = TYPING_USERS[Math.floor(Math.random() * TYPING_USERS.length)];
      const contexts = ["notes", "feedback", "ai-query"];
      const context = contexts[Math.floor(Math.random() * contexts.length)];

      this.broadcast(sockets, "typing", {
        type: "typing_indicator",
        data: {
          user,
          context,
          isTyping: true,
          timestamp: new Date().toISOString(),
        },
      });

      // Simulate stop typing after a short delay (handled in the next alarm cycle)
    }

    // Schedule next alarm if there are still connected clients
    if (sockets.length > 0) {
      await this.state.storage.setAlarm(Date.now() + 3000);
    }
  }

  private broadcast(sockets: WebSocket[], channel: string, message: unknown): void {
    const data = JSON.stringify(message);
    for (const ws of sockets) {
      try {
        const attachment = (ws.deserializeAttachment() as WSAttachment) || { channels: [] };
        if (attachment.channels.includes(channel)) {
          ws.send(data);
        }
      } catch {
        // Socket may have been closed
      }
    }
  }

  private generateActivityEvent() {
    const template = ACTIVITY_TEMPLATES[Math.floor(Math.random() * ACTIVITY_TEMPLATES.length)];
    const company = COMPANY_NAMES[Math.floor(Math.random() * COMPANY_NAMES.length)];
    const actor = ACTOR_NAMES[Math.floor(Math.random() * ACTOR_NAMES.length)];

    return {
      id: crypto.randomUUID(),
      eventType: template.type,
      entityType: template.type.split("_")[0],
      entityId: crypto.randomUUID(),
      companyName: company,
      actorName: actor,
      description: template.template.replace("{company}", company),
      metadata: this.generateMetadata(template.type, company),
      createdAt: new Date().toISOString(),
    };
  }

  private generateMetadata(eventType: string, company: string): Record<string, unknown> {
    switch (eventType) {
      case "conversation_added":
        return {
          title: `Q1 Review with ${company}`,
          source: ["granola", "manual", "recording"][Math.floor(Math.random() * 3)],
          durationMinutes: Math.floor(Math.random() * 45) + 15,
        };
      case "feedback_submitted":
        return {
          title: ["API improvements needed", "Dashboard customization request", "Mobile app feature", "Better reporting"][Math.floor(Math.random() * 4)],
          priority: ["P0", "P1", "P2", "P3"][Math.floor(Math.random() * 4)],
          category: ["product", "ux", "performance", "integration"][Math.floor(Math.random() * 4)],
        };
      case "health_changed":
        const oldScore = Math.floor(Math.random() * 40) + 40;
        const newScore = oldScore + (Math.floor(Math.random() * 21) - 10);
        return {
          old_score: oldScore,
          new_score: Math.max(0, Math.min(100, newScore)),
          reason: ["engagement_drop", "support_ticket", "renewal_approaching", "expansion_signal"][Math.floor(Math.random() * 4)],
        };
      case "note_created":
        return {
          title: [`Meeting notes: ${company}`, "Follow-up action items", "Strategy discussion", "Quarterly review"][Math.floor(Math.random() * 4)],
          wordCount: Math.floor(Math.random() * 500) + 100,
        };
      case "quote_starred":
        return {
          quotePreview: [
            "We really need better API documentation...",
            "The dashboard has been incredibly useful...",
            "Integration with our existing tools would be a game-changer...",
            "Our team loves the real-time notifications...",
          ][Math.floor(Math.random() * 4)],
          sentiment: ["positive", "neutral", "negative"][Math.floor(Math.random() * 3)],
        };
      case "deal_updated":
        return {
          stage: ["prospect", "negotiation", "closed_won", "renewal"][Math.floor(Math.random() * 4)],
          value: Math.floor(Math.random() * 50000) + 5000,
        };
      default:
        return {};
    }
  }
}
