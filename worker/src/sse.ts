import { Hono } from "hono";
import type { Env } from "./types.js";

const sse = new Hono<{ Bindings: Env }>();

// ---------------------------------------------------------------------------
// Constants for realistic SSE activity simulation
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

interface ActivityTemplate {
  eventType: string;
  descriptions: string[];
}

const TEMPLATES: ActivityTemplate[] = [
  {
    eventType: "conversation_added",
    descriptions: [
      "recorded a new conversation with {company}",
      "imported Granola transcript for {company}",
      "added a meeting recording with {company}",
      "transcribed a call with {company}",
    ],
  },
  {
    eventType: "feedback_submitted",
    descriptions: [
      "submitted new feedback from {company}",
      "created a feature request from {company}",
      "logged a product suggestion from {company}",
      "reported an issue from {company}",
    ],
  },
  {
    eventType: "health_changed",
    descriptions: [
      "updated health score for {company}",
      "flagged {company} as at-risk",
      "improved health rating for {company}",
      "adjusted risk level for {company}",
    ],
  },
  {
    eventType: "note_created",
    descriptions: [
      "created a note about {company}",
      "documented meeting notes for {company}",
      "added follow-up notes for {company}",
      "wrote a strategy memo about {company}",
    ],
  },
  {
    eventType: "quote_starred",
    descriptions: [
      "starred a quote from {company} conversation",
      "highlighted a key insight from {company}",
      "bookmarked a customer quote from {company}",
      "pinned an important statement from {company}",
    ],
  },
  {
    eventType: "deal_updated",
    descriptions: [
      "updated deal status for {company}",
      "moved {company} to the next pipeline stage",
      "closed a deal with {company}",
      "updated renewal forecast for {company}",
    ],
  },
];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDelay(): number {
  // Random delay between 3000-8000ms
  return Math.floor(Math.random() * 5000) + 3000;
}

function generateSSEEvent(): { eventType: string; company: string; actor: string; description: string; id: string; metadata: Record<string, unknown> } {
  const template = randomItem(TEMPLATES);
  const company = randomItem(COMPANY_NAMES);
  const actor = randomItem(ACTOR_NAMES);
  const descriptionTemplate = randomItem(template.descriptions);
  const description = descriptionTemplate.replace("{company}", company);

  let metadata: Record<string, unknown> = {};

  switch (template.eventType) {
    case "conversation_added":
      metadata = {
        source: randomItem(["granola", "manual", "recording"]),
        durationMinutes: Math.floor(Math.random() * 45) + 15,
        sentiment: +(Math.random() * 2 - 1).toFixed(2),
      };
      break;
    case "feedback_submitted":
      metadata = {
        priority: randomItem(["P0", "P1", "P2", "P3"]),
        category: randomItem(["product", "ux", "performance", "integration", "billing"]),
        title: randomItem([
          "API rate limiting improvements",
          "Dashboard export functionality",
          "Mobile responsive design",
          "Webhook reliability",
          "SSO configuration options",
          "Custom report builder",
          "Bulk import tool",
        ]),
      };
      break;
    case "health_changed": {
      const oldScore = Math.floor(Math.random() * 40) + 40;
      const delta = Math.floor(Math.random() * 21) - 10;
      metadata = {
        oldScore,
        newScore: Math.max(0, Math.min(100, oldScore + delta)),
        reason: randomItem(["engagement_drop", "support_ticket", "renewal_approaching", "expansion_signal", "nps_change"]),
      };
      break;
    }
    case "note_created":
      metadata = {
        title: randomItem([
          `Q1 planning with ${company}`,
          "Action items follow-up",
          "Strategic review notes",
          "Customer feedback synthesis",
          "Expansion opportunity analysis",
        ]),
        isPinned: Math.random() < 0.2,
      };
      break;
    case "quote_starred":
      metadata = {
        quotePreview: randomItem([
          "We really need better API documentation for our team...",
          "The dashboard has saved us hours of manual work every week...",
          "Integration with our CRM would be a game-changer for us...",
          "Our team loves the real-time collaboration features...",
          "We'd like to see more granular permission controls...",
          "The onboarding experience was seamless...",
        ]),
        sentiment: randomItem(["positive", "neutral", "negative"]),
      };
      break;
    case "deal_updated":
      metadata = {
        stage: randomItem(["prospect", "qualification", "proposal", "negotiation", "closed_won", "renewal"]),
        value: Math.floor(Math.random() * 50000) + 5000,
        currency: "USD",
      };
      break;
  }

  return {
    eventType: template.eventType,
    company,
    actor,
    description,
    id: crypto.randomUUID(),
    metadata,
  };
}

// ---------------------------------------------------------------------------
// SSE endpoint
// ---------------------------------------------------------------------------
sse.get("/sse/activity", async (c) => {
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();

  // Write initial connection event
  const writeSSE = async (eventType: string, data: unknown) => {
    const payload = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;
    await writer.write(encoder.encode(payload));
  };

  // Start streaming in the background
  const streamActivity = async () => {
    try {
      // Send connection established event
      await writeSSE("connected", {
        message: "SSE connection established",
        timestamp: new Date().toISOString(),
      });

      // Send activity events at random intervals
      let running = true;
      let eventCount = 0;
      const maxEvents = 1000; // Safety limit

      while (running && eventCount < maxEvents) {
        const delay = randomDelay();
        await new Promise((resolve) => setTimeout(resolve, delay));

        try {
          const event = generateSSEEvent();
          await writeSSE("activity", {
            ...event,
            timestamp: new Date().toISOString(),
          });
          eventCount++;

          // Occasionally send a heartbeat
          if (eventCount % 5 === 0) {
            await writeSSE("heartbeat", {
              timestamp: new Date().toISOString(),
              eventsSent: eventCount,
            });
          }
        } catch {
          // Client disconnected
          running = false;
        }
      }
    } catch {
      // Stream closed
    } finally {
      try {
        await writer.close();
      } catch {
        // Already closed
      }
    }
  };

  // Fire and forget the streaming loop
  streamActivity();

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
      "Access-Control-Allow-Origin": "*",
      "X-Accel-Buffering": "no",
    },
  });
});

export { sse };
