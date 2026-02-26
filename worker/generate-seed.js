// generate-seed.js
// Run: node generate-seed.js > seed.sql
// Generates a complete seed.sql for the Orbit D1 (SQLite) database.

"use strict";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function pad(n, len = 3) {
  return String(n).padStart(len, "0");
}

function esc(s) {
  if (s === null || s === undefined) return "NULL";
  return "'" + String(s).replace(/'/g, "''") + "'";
}

function escOrNull(s) {
  if (s === null || s === undefined) return "NULL";
  return esc(s);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN(arr, n) {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
}

function isoDate(d) {
  return d.toISOString().replace("T", "T").slice(0, 19) + "Z";
}

function randomDateBetween(start, end) {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );
}

function daysAgo(n) {
  const d = new Date("2026-02-25T12:00:00Z");
  d.setDate(d.getDate() - n);
  return d;
}

const NOW = new Date("2026-02-25T12:00:00Z");

// ---------------------------------------------------------------------------
// Data pools
// ---------------------------------------------------------------------------

const FIRST_NAMES = [
  "James", "Emma", "Liam", "Olivia", "Noah", "Ava", "Ethan", "Sophia",
  "Lucas", "Mia", "Mason", "Isabella", "Logan", "Charlotte", "Alexander",
  "Amelia", "Sebastian", "Harper", "Jack", "Evelyn", "Owen", "Abigail",
  "Henry", "Emily", "Daniel", "Ella", "Matthew", "Scarlett", "Samuel", "Grace",
  "David", "Victoria", "Joseph", "Riley", "Carter", "Aria", "Michael", "Lily",
  "Benjamin", "Aurora", "William", "Chloe", "Elijah", "Penelope", "Ryan",
  "Layla", "Nathan", "Nora", "Caleb", "Zoey", "Andrew", "Hannah", "Dylan",
  "Lillian", "Luke", "Eleanor", "Christian", "Stella", "Isaac", "Natalie",
  "Gabriel", "Zoe", "Julian", "Leah", "Adrian", "Hazel", "Thomas", "Violet",
  "Christopher", "Aurora", "Joshua", "Savannah", "Aiden", "Audrey", "Connor",
  "Brooklyn", "Landon", "Bella", "Nicholas", "Claire", "Dominic", "Skylar",
  "Brandon", "Lucy", "Tyler", "Paisley", "Austin", "Anna", "Colton", "Caroline",
  "Robert", "Genesis", "Angel", "Aaliyah", "Jaxon", "Kennedy", "Kevin", "Kinsley",
  "Hiroshi", "Yuki", "Ravi", "Priya", "Wei", "Mei", "Carlos", "Maria",
  "Hans", "Ingrid", "Pierre", "Claire", "Sven", "Astrid", "Amir", "Noa",
  "Raj", "Ananya", "Kenji", "Sakura", "Luca", "Giulia", "Mateo", "Sofia",
  "Arjun", "Devi", "Takeshi", "Hana", "Friedrich", "Liesel", "Chen", "Lin",
  "Akira", "Yumi", "Marco", "Elena", "Pavel", "Katya", "Thiago", "Ana",
  "Henrik", "Elsa", "Ori", "Tamar", "Singh", "Deepa", "Kai", "Mina",
  "Diego", "Valentina", "Leo", "Iris", "Felix", "Clara", "Oscar", "Rosa",
  "Hugo", "Lena", "Max", "Nina", "Erik", "Eva", "Lars", "Freya",
  "Rory", "Sienna", "Finn", "Willow", "Jasper", "Ivy", "Miles", "Ruby",
  "Ezra", "Jade", "Asher", "Isla", "Theo", "Poppy", "Milo", "Olive",
  "Nico", "Vera", "Soren", "Maren", "Rowan", "Quinn", "Axel", "Wren",
  "Atlas", "Sage", "Bodhi", "Nova", "Zane", "Luna", "Caspian", "Stella",
  "Idris", "Amara", "Kenzo", "Suki", "Rafael", "Camila", "Ibrahim", "Fatima"
];

const LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller",
  "Davis", "Rodriguez", "Martinez", "Anderson", "Taylor", "Thomas", "Jackson",
  "White", "Harris", "Martin", "Thompson", "Robinson", "Clark", "Lewis",
  "Lee", "Walker", "Hall", "Allen", "Young", "King", "Wright", "Scott",
  "Green", "Baker", "Adams", "Nelson", "Hill", "Campbell", "Mitchell",
  "Roberts", "Carter", "Phillips", "Evans", "Turner", "Torres", "Parker",
  "Collins", "Edwards", "Stewart", "Flores", "Morris", "Nguyen", "Murphy",
  "Rivera", "Cook", "Rogers", "Morgan", "Peterson", "Cooper", "Reed",
  "Bailey", "Bell", "Gomez", "Kelly", "Howard", "Ward", "Cox", "Diaz",
  "Richardson", "Wood", "Watson", "Brooks", "Bennett", "Gray", "James",
  "Reyes", "Cruz", "Hughes", "Price", "Myers", "Long", "Foster", "Sanders",
  "Tanaka", "Yamamoto", "Watanabe", "Suzuki", "Patel", "Sharma", "Kumar",
  "Zhang", "Wang", "Li", "Muller", "Schmidt", "Weber", "Schneider",
  "Dubois", "Laurent", "Bernard", "Johansson", "Lindberg", "Cohen", "Levi",
  "Silva", "Santos", "Oliveira", "Tan", "Lim", "Fernandez", "Rossi",
  "Fischer", "Meyer", "Becker", "Nakamura", "Takahashi", "Ito", "Ishikawa",
  "Gupta", "Singh", "Reddy", "Chen", "Liu", "Huang", "Larsson", "Eriksson",
  "Goldberg", "Shapiro", "Costa", "Pereira", "Chandra", "Kimura", "Park"
];

const ROLES = [
  "CEO", "CTO", "VP of Engineering", "VP of Product", "VP of Sales",
  "Head of Customer Success", "Director of Engineering", "Director of Product",
  "Product Manager", "Senior Product Manager", "Engineering Manager",
  "Solutions Architect", "Technical Lead", "Head of Operations",
  "Chief Revenue Officer", "Chief Product Officer", "Head of Growth",
  "Customer Success Manager", "Account Executive", "Head of Data",
  "Director of Analytics", "Principal Engineer", "Staff Engineer",
  "Head of Design", "DevOps Lead", "Head of IT", "Chief Data Officer",
  "Director of Sales", "Marketing Director", "Head of Partnerships"
];

const TITLES = [...ROLES]; // same pool

const INDUSTRIES = [
  "SaaS", "FinTech", "HealthTech", "EdTech", "MarTech", "DevTools",
  "Cybersecurity", "E-commerce", "AI/ML", "Cloud Infrastructure",
  "Data Analytics", "HR Tech", "Legal Tech", "PropTech", "InsurTech",
  "Supply Chain", "Logistics", "Telecom", "Media & Entertainment",
  "CleanTech", "BioTech", "AgTech", "Retail Tech", "GovTech"
];

const PLAN_TIERS = ["free", "starter", "growth", "enterprise"];

const COMPANY_NAMES = [
  "NovaTech Solutions", "Meridian Labs", "Apex Cloud", "Stratos AI",
  "ClearPath Analytics", "Quantum Pulse", "Vantage Point Software",
  "Helix Data Systems", "Aether Technologies", "Cortex Digital",
  "Nimbus Works", "SilverLine Networks", "BlueShift Dynamics",
  "Prism Logic", "Orion Health", "Atlas Ventures", "Zenith Platforms",
  "Horizon Digital", "TerraSync Technologies", "Polaris Engineering",
  "Vertex AI", "Kinetic Labs", "Cirrus Cloud", "Beacon Analytics",
  "Forge Systems", "Pinnacle Software", "Spectrum Data", "Flux Robotics",
  "Ember Security", "Crestview Technologies", "Lunar Labs",
  "SkyBridge Solutions", "DeepCore AI", "Velocity Stack",
  "Pathfinder Digital", "Catalyst Platform", "Ironclad Systems",
  "Sapphire Analytics", "Redwood Data", "Equinox Software",
  "Spark Innovations", "Tidewater Tech", "Summit Engineering",
  "Riverstone Labs", "Northstar Cloud", "Basecamp Digital",
  "Elevate AI", "GridPoint Systems", "Keystone Networks",
  "Luminary Software", "Pacific Edge Tech", "Copper Hill Analytics",
  "Starweave Technologies", "Frostbyte Computing", "Windmill Data",
  "Obsidian Security", "GreenField Platforms", "Nexus Dynamics",
  "StoneArch Systems", "PulseWave AI", "Jetstream Analytics",
  "Cloudpeak Software", "TrueNorth Data", "Brightpath Solutions",
  "Arcadia Technologies", "Evergrow Labs", "Covalent Systems",
  "Railgun Technologies", "Mosaic Digital", "Daybreak Software",
  "Canopy Cloud", "Ridgeline Analytics", "Axiom Platforms",
  "CrystalBridge AI", "Peregrine Labs", "Harbourview Tech",
  "Oaktree Systems", "AuroraWave", "CrossPoint Data", "Sterling Logic"
];

// City data: [city, country, lat, lng]
// Distribution: US(30), UK(10), DE(8), AU(5), CA(5), JP(4), IN(4), BR(3), SG(3), FR(3), NL(2), IL(2), SE(1)
const CITY_DATA = [
  // US - 30
  ["San Francisco", "United States", 37.7749, -122.4194],
  ["New York", "United States", 40.7128, -74.0060],
  ["Austin", "United States", 30.2672, -97.7431],
  ["Seattle", "United States", 47.6062, -122.3321],
  ["Boston", "United States", 42.3601, -71.0589],
  ["Los Angeles", "United States", 34.0522, -118.2437],
  ["Chicago", "United States", 41.8781, -87.6298],
  ["Denver", "United States", 39.7392, -104.9903],
  ["Miami", "United States", 25.7617, -80.1918],
  ["Atlanta", "United States", 33.7490, -84.3880],
  ["Portland", "United States", 45.5155, -122.6789],
  ["San Diego", "United States", 32.7157, -117.1611],
  ["Raleigh", "United States", 35.7796, -78.6382],
  ["Nashville", "United States", 36.1627, -86.7816],
  ["Salt Lake City", "United States", 40.7608, -111.8910],
  ["Dallas", "United States", 32.7767, -96.7970],
  ["Minneapolis", "United States", 44.9778, -93.2650],
  ["Washington DC", "United States", 38.9072, -77.0369],
  ["Phoenix", "United States", 33.4484, -112.0740],
  ["Philadelphia", "United States", 39.9526, -75.1652],
  ["San Jose", "United States", 37.3382, -121.8863],
  ["Charlotte", "United States", 35.2271, -80.8431],
  ["Detroit", "United States", 42.3314, -83.0458],
  ["Columbus", "United States", 39.9612, -82.9988],
  ["Indianapolis", "United States", 39.7684, -86.1581],
  ["Pittsburgh", "United States", 40.4406, -79.9959],
  ["Richmond", "United States", 37.5407, -77.4360],
  ["Tampa", "United States", 27.9506, -82.4572],
  ["Boulder", "United States", 40.0150, -105.2705],
  ["Palo Alto", "United States", 37.4419, -122.1430],
  // UK - 10
  ["London", "United Kingdom", 51.5074, -0.1278],
  ["Manchester", "United Kingdom", 53.4808, -2.2426],
  ["Edinburgh", "United Kingdom", 55.9533, -3.1883],
  ["Bristol", "United Kingdom", 51.4545, -2.5879],
  ["Cambridge", "United Kingdom", 52.2053, 0.1218],
  ["Oxford", "United Kingdom", 51.7520, -1.2577],
  ["Birmingham", "United Kingdom", 52.4862, -1.8904],
  ["Leeds", "United Kingdom", 53.8008, -1.5491],
  ["Glasgow", "United Kingdom", 55.8642, -4.2518],
  ["Belfast", "United Kingdom", 54.5973, -5.9301],
  // Germany - 8
  ["Berlin", "Germany", 52.5200, 13.4050],
  ["Munich", "Germany", 48.1351, 11.5820],
  ["Hamburg", "Germany", 53.5511, 9.9937],
  ["Frankfurt", "Germany", 50.1109, 8.6821],
  ["Stuttgart", "Germany", 48.7758, 9.1829],
  ["Cologne", "Germany", 50.9375, 6.9603],
  ["Dusseldorf", "Germany", 51.2277, 6.7735],
  ["Dresden", "Germany", 51.0504, 13.7373],
  // Australia - 5
  ["Sydney", "Australia", -33.8688, 151.2093],
  ["Melbourne", "Australia", -37.8136, 144.9631],
  ["Brisbane", "Australia", -27.4698, 153.0251],
  ["Perth", "Australia", -31.9505, 115.8605],
  ["Adelaide", "Australia", -34.9285, 138.6007],
  // Canada - 5
  ["Toronto", "Canada", 43.6532, -79.3832],
  ["Vancouver", "Canada", 49.2827, -123.1207],
  ["Montreal", "Canada", 45.5017, -73.5673],
  ["Ottawa", "Canada", 45.4215, -75.6972],
  ["Calgary", "Canada", 51.0447, -114.0719],
  // Japan - 4
  ["Tokyo", "Japan", 35.6762, 139.6503],
  ["Osaka", "Japan", 34.6937, 135.5023],
  ["Kyoto", "Japan", 35.0116, 135.7681],
  ["Fukuoka", "Japan", 33.5904, 130.4017],
  // India - 4
  ["Bangalore", "India", 12.9716, 77.5946],
  ["Mumbai", "India", 19.0760, 72.8777],
  ["Hyderabad", "India", 17.3850, 78.4867],
  ["Pune", "India", 18.5204, 73.8567],
  // Brazil - 3
  ["Sao Paulo", "Brazil", -23.5505, -46.6333],
  ["Rio de Janeiro", "Brazil", -22.9068, -43.1729],
  ["Curitiba", "Brazil", -25.4284, -49.2733],
  // Singapore - 3
  ["Singapore", "Singapore", 1.3521, 103.8198],
  ["Singapore", "Singapore", 1.3000, 103.8000],
  ["Singapore", "Singapore", 1.3200, 103.8500],
  // France - 3
  ["Paris", "France", 48.8566, 2.3522],
  ["Lyon", "France", 45.7640, 4.8357],
  ["Toulouse", "France", 43.6047, 1.4442],
  // Netherlands - 2
  ["Amsterdam", "Netherlands", 52.3676, 4.9041],
  ["Rotterdam", "Netherlands", 51.9225, 4.4792],
  // Israel - 2
  ["Tel Aviv", "Israel", 32.0853, 34.7818],
  ["Haifa", "Israel", 32.7940, 34.9896],
  // Sweden - 1
  ["Stockholm", "Sweden", 59.3293, 18.0686],
];

const FEEDBACK_CATEGORIES = [
  "feature_request", "bug_report", "ux_improvement", "integration",
  "performance", "documentation", "billing", "security", "api",
  "mobile", "reporting", "onboarding", "workflow", "notification"
];

const FEEDBACK_STATUSES = ["new", "under_review", "planned", "in_progress", "shipped"];
const PRIORITIES = ["P0", "P1", "P2", "P3"];

const FEEDBACK_TITLES = [
  "Add dark mode support across the dashboard",
  "Bulk import contacts from CSV file",
  "Integrate with HubSpot CRM",
  "Add custom fields to company profiles",
  "Real-time collaboration on notes",
  "Advanced filtering for conversation search",
  "Export analytics data to PDF",
  "Webhook support for activity events",
  "Two-factor authentication for team members",
  "Custom dashboard widgets",
  "Mobile app push notifications",
  "API rate limit increase for enterprise",
  "Slack thread sync for conversations",
  "Automated health score alerts",
  "Calendar integration for meetings",
  "Role-based access control improvements",
  "Batch update company statuses",
  "AI-generated conversation summaries improvement",
  "Multi-language support for UI",
  "Custom email templates for outreach",
  "Improved search with fuzzy matching",
  "Kanban board view for feature requests",
  "Time zone display in team settings",
  "Conversation tagging and categorization",
  "Integration with Salesforce",
  "Enhanced audit log filtering",
  "Contact merge and deduplication tool",
  "Customizable notification digest",
  "API endpoint for bulk operations",
  "Advanced sentiment analysis tuning",
  "Drag-and-drop file upload in notes",
  "SSO with Okta and Azure AD",
  "Quarterly business review template",
  "Health score formula customization",
  "Conversation recording auto-transcription",
  "Custom company lifecycle stages",
  "Inline image support in notes",
  "Revenue impact analysis on features",
  "Cross-company trend analysis dashboard",
  "Enhanced permission granularity",
  "Scheduled report delivery via email",
  "Integration with Linear for issue tracking",
  "Keyboard shortcuts for power users",
  "Conversation playback speed control",
  "Company hierarchy and parent-child relationships",
  "Contact activity timeline view",
  "Auto-tagging for feedback items",
  "Custom branding for workspace",
  "Improved onboarding checklist",
  "Graph visualization for company relationships",
  "Bug: conversation list not loading after filter reset",
  "Bug: exported CSV has missing headers",
  "Bug: notification badge count incorrect",
  "Bug: date picker shows wrong timezone",
  "Bug: health score not updating after MRR change",
  "Bug: duplicate entries in activity feed",
  "Bug: search results not matching exact phrases",
  "Bug: avatar upload fails for PNG files larger than 2MB",
  "Bug: Slack integration disconnects after 24 hours",
  "Bug: conversation transcript truncated at 10000 chars",
  "Performance: dashboard loads slowly with 1000+ companies",
  "Performance: search indexing delay for new conversations",
  "Performance: activity feed pagination causes memory spike",
  "UX: confusing navigation between conversations and feedback",
  "UX: better empty states for new workspaces",
  "UX: improve color contrast for accessibility",
  "UX: add breadcrumbs to nested pages",
  "UX: keyboard navigation for dropdown menus",
  "Documentation: API reference for webhook payloads",
  "Documentation: migration guide from v1 to v2",
  "Security: add IP allowlist for API keys",
  "Security: session timeout configuration",
  "Billing: annual plan discount display",
  "Billing: invoice PDF download",
  "Mobile: responsive layout for tablet screens",
  "Mobile: offline mode for conversations",
  "Reporting: cohort analysis by signup date",
  "Reporting: churn prediction dashboard",
  "Reporting: NPS tracking over time",
  "Reporting: feature adoption metrics",
  "Workflow: automated follow-up reminders",
  "Workflow: conversation to feedback pipeline",
  "Workflow: team assignment rules",
  "Workflow: SLA tracking for responses",
  "Notification: digest email improvements",
  "Notification: in-app notification center",
  "Notification: custom alert rules",
  "Notification: mention notifications in notes",
  "Integration: Zendesk ticket sync",
  "Integration: Intercom chat import",
  "Integration: Google Calendar events",
  "Integration: Notion page sync",
  "Integration: Jira issue linking",
  "Integration: GitHub PR tracking",
  "Integration: Zoom recording import",
  "Integration: Microsoft Teams connector",
  "API: GraphQL endpoint support",
  "API: batch webhook delivery",
  "API: improved error responses",
  "API: SDK for Python and JavaScript",
  "Onboarding: guided product tour",
  "Onboarding: sample data import",
  "Onboarding: role-specific welcome flows",
  "Onboarding: video tutorials in-app"
];

const FEATURE_NAMES = [
  "Dark Mode", "CSV Bulk Import", "HubSpot Integration",
  "Custom Fields", "Real-time Collaboration", "Advanced Search Filters",
  "PDF Export", "Webhook Events API", "Two-Factor Authentication",
  "Custom Dashboard Widgets", "Mobile Push Notifications",
  "Enterprise API Limits", "Slack Thread Sync", "Health Score Alerts",
  "Calendar Integration", "Granular RBAC", "Batch Status Updates",
  "Enhanced AI Summaries", "Multi-language UI", "Custom Email Templates",
  "Fuzzy Search", "Kanban Board View", "Timezone Display",
  "Conversation Tagging", "Salesforce Integration", "Audit Log Filtering",
  "Contact Deduplication", "Custom Notification Digest",
  "Bulk API Operations", "Sentiment Analysis Tuning",
  "Drag-Drop File Upload", "SSO (Okta / Azure AD)",
  "QBR Templates", "Custom Health Scores",
  "Auto-Transcription", "Custom Lifecycle Stages",
  "Inline Images in Notes", "Revenue Impact Analysis",
  "Trend Analysis Dashboard", "Granular Permissions"
];

const CONVERSATION_TITLES = [
  "Quarterly Business Review - Q4 2025",
  "Product Roadmap Discussion",
  "Onboarding Kickoff Call",
  "Technical Integration Planning",
  "Customer Success Check-in",
  "Feature Request Deep Dive",
  "Renewal Discussion",
  "Executive Sponsor Meeting",
  "Support Escalation Review",
  "Partnership Exploration",
  "Data Migration Planning",
  "User Training Session",
  "Feedback Collection Call",
  "Expansion Opportunity Discussion",
  "Billing and Contract Review",
  "API Integration Walkthrough",
  "Product Demo - New Features",
  "Health Score Review",
  "Team Onboarding Session",
  "Strategic Planning Meeting",
  "Churn Risk Assessment",
  "Workflow Optimization Discussion",
  "Security Compliance Review",
  "Custom Integration Scoping",
  "Monthly Status Update",
  "Year-End Review Meeting",
  "POC Evaluation Call",
  "Success Metrics Review",
  "Implementation Timeline Review",
  "Go-Live Readiness Check",
  "Post-Launch Retrospective",
  "Analytics Dashboard Walkthrough",
  "User Adoption Review",
  "Account Strategy Session",
  "Competitive Landscape Discussion",
  "Platform Architecture Review",
  "Incident Post-Mortem",
  "Release Planning Session",
  "Budget Approval Call",
  "Stakeholder Alignment Meeting"
];

const QUOTE_TEMPLATES = [
  "We absolutely love the new {feature} functionality. It has saved our team at least {hours} hours per week.",
  "The {feature} feature is exactly what we''ve been waiting for. Our team adopted it within the first week.",
  "I have to say, the onboarding experience was incredibly smooth. {name} made it effortless.",
  "Our biggest pain point right now is {pain}. If you could address that, we''d be willing to upgrade.",
  "We''ve been evaluating {competitor} as well, but your {feature} gives you a clear edge.",
  "The dashboard performance has improved dramatically since last quarter. Great work on that.",
  "We need better {feature} support before we can roll this out to our entire organization.",
  "The ROI we''ve seen from using Orbit is remarkable. We''ve reduced churn by {percent}% this quarter.",
  "I wish the {feature} was more customizable. Right now it doesn''t quite fit our workflow.",
  "Your customer support team is outstanding. {name} resolved our issue in under an hour.",
  "We''re planning to increase our seat count from {seats1} to {seats2} next quarter.",
  "The AI summaries are a game-changer for our team. We no longer have to take manual notes.",
  "Integration with {tool} would be a dealbreaker for us. We rely on it heavily.",
  "The pricing is competitive, but we''d love to see a discount for annual billing.",
  "We''ve consolidated three tools into Orbit. The all-in-one approach really works for us.",
  "Our executive team wants to see more detailed analytics before committing to enterprise.",
  "The mobile experience needs work. Half our team uses tablets in the field.",
  "We ran into some issues with {feature}, but support helped us resolve it quickly.",
  "Compared to our previous tool, Orbit''s search functionality is leagues ahead.",
  "We''d recommend Orbit to any B2B SaaS company managing customer relationships.",
  "The conversation recording quality is excellent. Transcription accuracy is around {percent}%.",
  "We need SSO support before we can get security approval from our IT department.",
  "The health score feature has completely changed how we prioritize customer outreach.",
  "I''d love to see more granular permissions. Right now it''s too all-or-nothing.",
  "The webhook API has been rock solid. We haven''t had a single missed event.",
  "Our NPS went from {nps1} to {nps2} since we started using Orbit to track feedback.",
  "The custom fields feature would unlock so many use cases for our team.",
  "We''re seeing about {percent}% adoption across our customer success team.",
  "The quarterly review templates save us hours of preparation time each cycle.",
  "Real-time collaboration on notes would be huge for our distributed team.",
  "The data export options are limited. We need more flexibility for compliance reporting.",
  "I can''t imagine going back to spreadsheets after using the analytics dashboard.",
  "The Slack integration is fantastic. Our team lives in Slack and this keeps everything in sync.",
  "We had some initial concerns about data security, but your SOC 2 compliance put us at ease.",
  "The bulk import tool saved us weeks of manual data entry during migration.",
  "Our account manager {name} has been phenomenal. Best customer experience we''ve had.",
  "The API documentation could use more examples. Our developers struggled with authentication.",
  "We''re excited about the roadmap. The upcoming features align perfectly with our needs.",
  "The sentiment analysis accuracy has been surprisingly good. Maybe {percent}% accurate.",
  "We need better reporting on feature adoption. Right now we''re flying blind.",
  "The kanban view for feature requests would transform our product planning process.",
  "Orbit has become our single source of truth for all customer intelligence.",
  "The auto-tagging for conversations saves us significant manual categorization work.",
  "We love the product, but the learning curve for new team members is a bit steep.",
  "The notification system needs work. Too many alerts and no way to customize them.",
  "Your competitive advantage is the AI-powered insights. Nobody else does it this well.",
  "We''re considering expanding Orbit to our sales team in addition to customer success.",
  "The conversation search is powerful but could use natural language query support.",
  "Data freshness is critical for us. The sync delay with Attio needs to be shorter.",
  "We were able to identify three at-risk accounts using the health score alerts last month."
];

const PAIN_POINTS = [
  "the lack of custom fields", "slow dashboard loading", "limited search capabilities",
  "missing Salesforce integration", "no dark mode", "poor mobile experience",
  "limited API rate limits", "no SSO support", "manual data entry",
  "inconsistent notification delivery", "lack of granular permissions",
  "missing bulk operations", "no real-time collaboration", "limited export options"
];

const COMPETITOR_NAMES = ["Gainsight", "ChurnZero", "Vitally", "Planhat", "Totango", "CustomerOS"];
const TOOL_NAMES = ["Salesforce", "HubSpot", "Jira", "Linear", "Notion", "Intercom", "Zendesk", "Slack"];
const TEAM_MEMBER_NAMES_HELPER = ["Sarah", "Alex", "Jordan", "Casey", "Morgan", "Taylor", "Jamie", "Riley"];

function generateQuoteText() {
  let tpl = pick(QUOTE_TEMPLATES);
  tpl = tpl.replace("{feature}", pick(["search", "dashboard", "analytics", "health score", "AI summary", "conversation recording", "webhook", "custom fields", "reporting", "notification", "integration", "onboarding"]));
  tpl = tpl.replace("{pain}", pick(PAIN_POINTS));
  tpl = tpl.replace("{competitor}", pick(COMPETITOR_NAMES));
  tpl = tpl.replace("{tool}", pick(TOOL_NAMES));
  tpl = tpl.replace("{name}", pick(TEAM_MEMBER_NAMES_HELPER));
  tpl = tpl.replace("{hours}", String(randomInt(2, 15)));
  tpl = tpl.replace("{percent}", String(randomInt(15, 95)));
  tpl = tpl.replace("{seats1}", String(randomInt(10, 50)));
  tpl = tpl.replace("{seats2}", String(randomInt(60, 200)));
  tpl = tpl.replace("{nps1}", String(randomInt(20, 40)));
  tpl = tpl.replace("{nps2}", String(randomInt(50, 80)));
  return tpl;
}

const SENTIMENT_VALUES = ["positive", "negative", "neutral", "mixed"];
const TOPIC_TAGS_POOL = [
  "pricing", "onboarding", "performance", "features", "integrations",
  "support", "security", "analytics", "reporting", "mobile",
  "api", "ux", "reliability", "scalability", "customization",
  "roadmap", "billing", "training", "adoption", "churn"
];

const NOTE_TEMPLATES = [
  {
    title: "Account Strategy Notes",
    html: "<h2>Account Strategy</h2><p>Key priorities for this account:</p><ul><li>Increase product adoption across teams</li><li>Secure executive sponsor for renewal</li><li>Address outstanding feature requests</li></ul><p>Next steps: Schedule QBR within two weeks.</p>",
    md: "## Account Strategy\n\nKey priorities for this account:\n- Increase product adoption across teams\n- Secure executive sponsor for renewal\n- Address outstanding feature requests\n\nNext steps: Schedule QBR within two weeks."
  },
  {
    title: "Meeting Follow-up",
    html: "<h2>Meeting Follow-up</h2><p>Discussed integration timeline and data migration plan. Customer is eager to go live by end of Q1.</p><p><strong>Action items:</strong></p><ol><li>Send API documentation</li><li>Schedule technical deep dive</li><li>Prepare custom pricing proposal</li></ol>",
    md: "## Meeting Follow-up\n\nDiscussed integration timeline and data migration plan. Customer is eager to go live by end of Q1.\n\n**Action items:**\n1. Send API documentation\n2. Schedule technical deep dive\n3. Prepare custom pricing proposal"
  },
  {
    title: "Health Score Analysis",
    html: "<h2>Health Score Analysis</h2><p>Current score: <strong>72/100</strong></p><p>Score dropped by 8 points this month due to decreased login frequency. Support ticket volume has also increased.</p><p>Recommendation: proactive outreach to understand blockers.</p>",
    md: "## Health Score Analysis\n\nCurrent score: **72/100**\n\nScore dropped by 8 points this month due to decreased login frequency. Support ticket volume has also increased.\n\nRecommendation: proactive outreach to understand blockers."
  },
  {
    title: "Competitive Intelligence",
    html: "<h2>Competitive Intel</h2><p>Customer mentioned evaluating <em>Gainsight</em> during our last call. Key differentiators they care about:</p><ul><li>AI-powered conversation analysis</li><li>Simpler pricing model</li><li>Better Slack integration</li></ul><p>We should emphasize our roadmap advantages in the next meeting.</p>",
    md: "## Competitive Intel\n\nCustomer mentioned evaluating *Gainsight* during our last call. Key differentiators they care about:\n- AI-powered conversation analysis\n- Simpler pricing model\n- Better Slack integration\n\nWe should emphasize our roadmap advantages in the next meeting."
  },
  {
    title: "Renewal Risk Assessment",
    html: "<h2>Renewal Risk</h2><p><strong>Risk Level: Medium</strong></p><p>Contract expires in 45 days. Champion has moved to a different role. Need to identify new internal advocate.</p><p>Mitigations:</p><ul><li>Schedule intro call with new point of contact</li><li>Prepare value realization report</li><li>Offer early renewal incentive</li></ul>",
    md: "## Renewal Risk\n\n**Risk Level: Medium**\n\nContract expires in 45 days. Champion has moved to a different role. Need to identify new internal advocate.\n\nMitigations:\n- Schedule intro call with new point of contact\n- Prepare value realization report\n- Offer early renewal incentive"
  },
  {
    title: "Product Feedback Summary",
    html: "<h2>Product Feedback Summary</h2><p>Consolidated feedback from last three conversations:</p><ol><li><strong>Dark mode</strong> - highly requested by engineering teams</li><li><strong>Bulk import</strong> - needed for migration from legacy system</li><li><strong>Custom dashboards</strong> - executive visibility requirements</li></ol><p>All feedback items logged in the backlog.</p>",
    md: "## Product Feedback Summary\n\nConsolidated feedback from last three conversations:\n1. **Dark mode** - highly requested by engineering teams\n2. **Bulk import** - needed for migration from legacy system\n3. **Custom dashboards** - executive visibility requirements\n\nAll feedback items logged in the backlog."
  },
  {
    title: "Expansion Opportunity",
    html: "<h2>Expansion Opportunity</h2><p>Customer is growing their CS team from 5 to 15 people. This represents a <strong>3x seat expansion</strong>.</p><p>They also expressed interest in the enterprise tier for SSO and advanced analytics.</p><p>Estimated ARR impact: $45,000 additional.</p>",
    md: "## Expansion Opportunity\n\nCustomer is growing their CS team from 5 to 15 people. This represents a **3x seat expansion**.\n\nThey also expressed interest in the enterprise tier for SSO and advanced analytics.\n\nEstimated ARR impact: $45,000 additional."
  },
  {
    title: "Technical Requirements",
    html: "<h2>Technical Requirements</h2><p>Integration requirements gathered from the engineering team:</p><ul><li>REST API with OAuth 2.0 authentication</li><li>Webhook support for real-time events</li><li>Data export in CSV and JSON formats</li><li>Rate limit of at least 1000 req/min</li></ul><p>Target go-live: March 2026.</p>",
    md: "## Technical Requirements\n\nIntegration requirements gathered from the engineering team:\n- REST API with OAuth 2.0 authentication\n- Webhook support for real-time events\n- Data export in CSV and JSON formats\n- Rate limit of at least 1000 req/min\n\nTarget go-live: March 2026."
  },
  {
    title: "Onboarding Checklist Review",
    html: "<h2>Onboarding Checklist</h2><p>Progress update for onboarding:</p><ul><li>[x] Initial setup complete</li><li>[x] Data import finished</li><li>[x] Team invitations sent</li><li>[ ] Custom integrations configured</li><li>[ ] Training sessions scheduled</li></ul><p>80% complete. Expected to finish by end of week.</p>",
    md: "## Onboarding Checklist\n\nProgress update for onboarding:\n- [x] Initial setup complete\n- [x] Data import finished\n- [x] Team invitations sent\n- [ ] Custom integrations configured\n- [ ] Training sessions scheduled\n\n80% complete. Expected to finish by end of week."
  },
  {
    title: "Quarterly Business Review Prep",
    html: "<h2>QBR Preparation</h2><p>Materials to prepare:</p><ol><li>Usage analytics report</li><li>ROI calculation spreadsheet</li><li>Feature adoption breakdown</li><li>Roadmap preview slides</li></ol><p>Key talking points:</p><ul><li>Highlight 40% increase in team adoption</li><li>Showcase new AI features launched this quarter</li><li>Discuss upcoming integration capabilities</li></ul>",
    md: "## QBR Preparation\n\nMaterials to prepare:\n1. Usage analytics report\n2. ROI calculation spreadsheet\n3. Feature adoption breakdown\n4. Roadmap preview slides\n\nKey talking points:\n- Highlight 40% increase in team adoption\n- Showcase new AI features launched this quarter\n- Discuss upcoming integration capabilities"
  }
];

const NOTE_TAGS_POOL = [
  "strategy", "follow-up", "renewal", "onboarding", "technical",
  "competitive", "expansion", "feedback", "qbr", "risk",
  "action-items", "executive", "product", "support", "billing"
];

const MEDIA_TYPES = [
  { ext: "png", mime: "image/png", prefix: "screenshot" },
  { ext: "jpg", mime: "image/jpeg", prefix: "photo" },
  { ext: "mp4", mime: "video/mp4", prefix: "recording" },
  { ext: "pdf", mime: "application/pdf", prefix: "document" },
  { ext: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", prefix: "report" },
  { ext: "csv", mime: "text/csv", prefix: "export" },
];

const EVENT_TYPES = [
  "conversation.created", "conversation.updated", "feedback.created",
  "feedback.status_changed", "company.created", "company.health_changed",
  "contact.created", "note.created", "note.updated",
  "feature_request.created", "feature_request.voted",
  "integration.synced", "team_member.invited", "team_member.joined",
  "api_key.created", "media.uploaded", "ai_query.run",
  "company.status_changed", "contact.updated", "workspace.settings_updated"
];

const ENTITY_TYPES = [
  "conversation", "feedback", "company", "contact", "note",
  "feature_request", "integration", "team_member", "api_key",
  "media", "ai_query", "workspace"
];

const AUDIT_ACTIONS = [
  "login", "logout", "create_company", "update_company", "delete_company",
  "create_contact", "update_contact", "create_conversation", "update_conversation",
  "create_feedback", "update_feedback", "create_note", "update_note",
  "create_feature_request", "vote_feature_request", "upload_media",
  "create_api_key", "revoke_api_key", "update_settings", "invite_team_member",
  "remove_team_member", "enable_integration", "disable_integration",
  "run_ai_query", "export_data", "change_role", "update_notification_prefs"
];

const USER_AGENTS = [
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
  "Mozilla/5.0 (X11; Linux x86_64; rv:123.0) Gecko/20100101 Firefox/123.0",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0"
];

const AI_QUERIES = [
  { q: "Which companies have the highest churn risk this quarter?", s: "Identified 5 companies with health scores below 40 and declining engagement metrics." },
  { q: "What are the most requested features across all conversations?", s: "Dark mode (23 mentions), CSV import (18), HubSpot integration (15), and custom fields (14) lead the list." },
  { q: "Show me sentiment trends for enterprise customers over the last 6 months", s: "Enterprise sentiment improved from 0.62 to 0.78 average, driven by Q3 feature releases." },
  { q: "Which accounts mentioned competitor products in recent conversations?", s: "12 accounts referenced competitors: 5 mentioned Gainsight, 4 mentioned Vitally, 3 mentioned ChurnZero." },
  { q: "What common themes appear in negative feedback from the last 30 days?", s: "Top themes: performance issues (8), missing integrations (6), mobile experience (5), pricing concerns (4)." },
  { q: "Identify expansion opportunities based on usage patterns", s: "7 accounts showing strong adoption signals: high login frequency, growing seat count, and feature exploration." },
  { q: "Summarize all feedback related to the API and developer experience", s: "22 feedback items related to API: rate limits (7), documentation (6), authentication (5), error handling (4)." },
  { q: "Which customer success managers have the healthiest book of business?", s: "Sarah Chen leads with avg health score 82, followed by Alex Rivera at 78 and Jordan Patel at 75." },
  { q: "What is the average time to first value for new customers?", s: "Average TTFV is 12 days. Companies with dedicated onboarding reach it in 7 days vs 18 without." },
  { q: "Show correlation between conversation frequency and health score", s: "Strong positive correlation (r=0.72). Accounts with 3+ monthly conversations average 81 health score vs 58." },
  { q: "List all companies in Japan with MRR above $5000", s: "Found 3 companies: Stratos AI (Tokyo, $8,500), Vertex AI (Osaka, $6,200), Kinetic Labs (Fukuoka, $5,800)." },
  { q: "What percentage of feature requests are currently in progress?", s: "15% in progress, 25% planned, 35% under review, 20% new, 5% shipped." },
  { q: "Identify patterns in support escalations over the past quarter", s: "Integration-related issues account for 40% of escalations, followed by performance (25%) and billing (15%)." },
  { q: "Which industries have the highest retention rate?", s: "FinTech (95%), SaaS (92%), and DevTools (90%) lead retention. Media (78%) and Retail (80%) trail." },
  { q: "Generate a summary of all conversations with Apex Cloud this month", s: "3 conversations this month covering renewal terms, API integration requirements, and team expansion plans." },
  { q: "What is our current NPS based on recent conversation sentiment?", s: "Estimated NPS is 42 based on sentiment analysis. Promoters: 55%, Passives: 32%, Detractors: 13%." },
  { q: "Show revenue at risk from churning companies", s: "Total MRR at risk: $47,500 across 8 companies with churned or declining status." },
  { q: "Compare feature request volume between enterprise and growth tier", s: "Enterprise: 156 requests (avg 3.2 per company), Growth: 89 requests (avg 1.8 per company)." },
  { q: "What are the top 5 reasons customers upgrade to enterprise?", s: "SSO requirements (32%), advanced analytics (28%), API limits (22%), custom fields (12%), priority support (6%)." },
  { q: "Analyze conversation patterns by time of day and day of week", s: "Peak: Tuesday-Thursday 10am-2pm UTC. Lowest: weekends and Mondays before 9am. Enterprise prefers mornings." }
];

const TRANSCRIPT_TEMPLATES = [
  (company, contact, csm) => `${csm}: Hi ${contact}, thanks for joining today. I wanted to check in on how things are going with Orbit.\n\n${contact}: Thanks ${csm}. Overall the team has been really happy with the product. We''ve been using the conversation tracking features heavily and it''s made a big difference in how we manage customer relationships.\n\n${csm}: That''s great to hear. Are there any areas where you feel we could improve?\n\n${contact}: Actually yes. We''ve been struggling with the search functionality. When we have hundreds of conversations, it''s hard to find specific topics quickly. A more advanced filtering system would be incredibly helpful.\n\n${csm}: That''s valuable feedback. We actually have some improvements to search on our roadmap for next quarter. I''ll make sure your input is captured. Anything else on your mind?`,

  (company, contact, csm) => `${csm}: Welcome everyone. Today we''re doing the quarterly business review for ${company}. ${contact}, can you start us off with your team''s perspective?\n\n${contact}: Sure. This quarter has been a real turning point for us. We went from about 40% adoption to nearly 85% across the customer success team. The AI summaries have been a game-changer.\n\n${csm}: Those are impressive numbers. What drove that increase?\n\n${contact}: Honestly, the onboarding improvements you rolled out last month. The guided setup made it so much easier for new team members to get started. Before that, we were spending hours training each person.\n\n${csm}: Wonderful. Let''s look at the metrics dashboard and review your key health indicators for the quarter.`,

  (company, contact, csm) => `${csm}: Hi ${contact}. I wanted to discuss the integration requirements we talked about last week.\n\n${contact}: Yes, this is a priority for us. We need the Orbit API to sync with our internal data warehouse. The main requirements are real-time webhook events and batch data export capabilities.\n\n${csm}: We can definitely support webhooks for all major events. For batch export, we have a CSV export today but we''re building out a more robust API endpoint. What volume are you looking at?\n\n${contact}: We process about 50,000 events per day across all our customer touchpoints. We need something that can handle that scale without rate limiting issues.\n\n${csm}: Got it. Let me loop in our solutions engineering team to scope this properly. We want to make sure the architecture is solid from day one.`,

  (company, contact, csm) => `${csm}: Thanks for making time today, ${contact}. I know you mentioned some concerns about the pricing structure in your last email.\n\n${contact}: Yes, we love the product but as we scale to more teams, the per-seat pricing becomes a challenge. We''re looking at bringing on about 30 more users next quarter.\n\n${csm}: I understand. For that scale, our enterprise plan might actually be more cost-effective. It includes unlimited seats and you''d also get SSO, advanced analytics, and priority support.\n\n${contact}: That sounds interesting. Can you send over a comparison? We''d also need to understand the migration path from our current growth plan.\n\n${csm}: Absolutely. I''ll prepare a detailed proposal with the migration plan and have it to you by end of this week. We''ll also include a custom onboarding package for the new users.`,

  (company, contact, csm) => `${csm}: ${contact}, I noticed your team''s health score dipped a bit this month. I wanted to check in and see if everything is okay.\n\n${contact}: Thanks for reaching out proactively. We''ve had some team changes recently. Our main power user left and the replacement is still getting up to speed. That probably explains the lower engagement.\n\n${csm}: That makes sense. Would it be helpful if we scheduled a refresher training session for the new team member? We can also assign a dedicated success engineer for the transition period.\n\n${contact}: That would be extremely helpful. Also, we''ve been wanting to explore the analytics dashboard more deeply. Any chance you could do a deep-dive session on the reporting capabilities?\n\n${csm}: Of course. Let me set up two sessions - one for onboarding the new team member and another for the analytics deep-dive. I''ll send calendar invites by end of day.`,

  (company, contact, csm) => `${csm}: Good morning ${contact}. Today we''re reviewing the feature requests your team has submitted and discussing prioritization.\n\n${contact}: Great. Our top priority remains the Salesforce integration. We have our entire pipeline in Salesforce and manually transferring data to Orbit is eating up hours each week.\n\n${csm}: I have good news on that front. Salesforce integration is now in active development and we''re targeting a beta release in about 6 weeks. We''d love for ${company} to be one of our beta testers.\n\n${contact}: That''s fantastic news! We''d absolutely love to be in the beta. Is there anything we need to prepare on our end?\n\n${csm}: I''ll send over the beta requirements document. Mainly you''ll need API credentials from Salesforce and we''ll need to do a field mapping exercise together. Shall we schedule that for next week?`,

  (company, contact, csm) => `${csm}: ${contact}, congratulations on the successful go-live! How has the first week been?\n\n${contact}: It''s been smoother than expected honestly. The data migration went well and most of the team is already logging conversations daily.\n\n${csm}: That''s exactly what we like to hear. What was the biggest surprise in the first week?\n\n${contact}: I think the AI-generated summaries exceeded our expectations. The quality of the summaries is really high and it''s saving our CSMs about 20 minutes per conversation in note-taking time.\n\n${csm}: That''s a great metric. Over a month, that really adds up. Let''s capture some of these early wins for your internal stakeholders. It''ll help with driving further adoption across the organization.`,

  (company, contact, csm) => `${csm}: Hi ${contact}. I wanted to follow up on the renewal discussion from last month.\n\n${contact}: Right. So our contract is up in 60 days. The team is happy with the product but our CFO is asking for a multi-year discount. Is that something we can discuss?\n\n${csm}: Absolutely. For a 2-year commitment, we can offer a 15% discount, and for 3 years, 20%. Both would include price lock guarantees.\n\n${contact}: The 2-year option at 15% sounds reasonable. Can you also include the advanced analytics add-on? We''ve been wanting that but couldn''t justify the additional cost on a monthly basis.\n\n${csm}: I''ll work with our billing team to put together a custom package. The analytics add-on bundled with a 2-year deal is definitely something we can make work. I''ll have a formal proposal to you by Thursday.`
];

// ---------------------------------------------------------------------------
// Generate all data
// ---------------------------------------------------------------------------

const lines = [];
function out(s) { lines.push(s); }

// Deterministic seed for reproducibility
let _seed = 42;
function seededRandom() {
  _seed = (_seed * 16807 + 0) % 2147483647;
  return (_seed - 1) / 2147483646;
}
// Override Math.random for deterministic output
Math.random = seededRandom;

// ---- Companies ----
const companies = [];
for (let i = 1; i <= 80; i++) {
  const id = `comp-${pad(i)}`;
  const name = COMPANY_NAMES[i - 1];
  const domain = name.toLowerCase().replace(/[^a-z0-9]+/g, "") + ".com";
  const logo_url = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;
  const industry = pick(INDUSTRIES);
  const plan_tier = pick(PLAN_TIERS);
  const health_score = randomInt(20, 98);
  const mrr = randomInt(500, 25000);
  const cityInfo = CITY_DATA[i - 1]; // 80 cities
  const city = cityInfo[0];
  const country = cityInfo[1];
  const latitude = cityInfo[2];
  const longitude = cityInfo[3];
  const employee_count = randomInt(10, 5000);
  const founded_year = randomInt(2005, 2023);
  const statusPool = ["active", "active", "active", "active", "active", "churned", "prospect"];
  const status = pick(statusPool);
  const created_at = isoDate(randomDateBetween(daysAgo(365), daysAgo(30)));
  const updated_at = isoDate(randomDateBetween(new Date(created_at), NOW));

  companies.push({
    id, name, domain, logo_url, industry, plan_tier, health_score, mrr,
    country, city, latitude, longitude, employee_count, founded_year,
    status, created_at, updated_at
  });
}

// ---- Contacts ----
const contacts = [];
const usedEmails = new Set();
for (let i = 1; i <= 200; i++) {
  const id = `cont-${pad(i)}`;
  const first = pick(FIRST_NAMES);
  const last = pick(LAST_NAMES);
  const fullName = `${first} ${last}`;
  const comp = companies[i % companies.length];
  let emailBase = `${first.toLowerCase()}.${last.toLowerCase()}@${comp.domain}`;
  // Deduplicate
  let emailSuffix = "";
  while (usedEmails.has(emailBase + emailSuffix)) {
    emailSuffix = String(randomInt(1, 999));
  }
  const email = emailBase + emailSuffix;
  usedEmails.add(email);
  const role = pick(ROLES);
  const title = role;
  const avatar_url = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random`;
  const phone = Math.random() > 0.3 ? `+1-${randomInt(200,999)}-${randomInt(100,999)}-${randomInt(1000,9999)}` : null;
  const linkedin_url = Math.random() > 0.2 ? `https://linkedin.com/in/${first.toLowerCase()}${last.toLowerCase()}${randomInt(1,99)}` : null;
  const is_primary = i % companies.length < 2 ? 1 : 0; // roughly first contact per company
  const created_at = isoDate(randomDateBetween(new Date(comp.created_at), daysAgo(5)));
  const last_contacted_at = Math.random() > 0.2 ? isoDate(randomDateBetween(daysAgo(30), NOW)) : null;

  contacts.push({
    id, name: fullName, email, role, title, company_id: comp.id,
    avatar_url, phone, linkedin_url, is_primary, last_contacted_at, created_at
  });
}

// ---- Team Members ----
const TEAM_MEMBERS_DATA = [
  { name: "Sarah Chen", email: "sarah.chen@orbit.app", role: "admin" },
  { name: "Alex Rivera", email: "alex.rivera@orbit.app", role: "admin" },
  { name: "Jordan Patel", email: "jordan.patel@orbit.app", role: "editor" },
  { name: "Casey Thompson", email: "casey.thompson@orbit.app", role: "editor" },
  { name: "Morgan Lee", email: "morgan.lee@orbit.app", role: "editor" },
  { name: "Taylor Kim", email: "taylor.kim@orbit.app", role: "editor" },
  { name: "Jamie Santos", email: "jamie.santos@orbit.app", role: "viewer" },
  { name: "Riley Foster", email: "riley.foster@orbit.app", role: "viewer" },
];

const teamMembers = [];
for (let i = 0; i < TEAM_MEMBERS_DATA.length; i++) {
  const tm = TEAM_MEMBERS_DATA[i];
  const id = `tm-${pad(i + 1)}`;
  const invited_at = isoDate(daysAgo(randomInt(60, 300)));
  const joined_at = isoDate(randomDateBetween(new Date(invited_at), daysAgo(30)));
  const last_active_at = isoDate(randomDateBetween(daysAgo(7), NOW));
  const avatar_url = `https://ui-avatars.com/api/?name=${encodeURIComponent(tm.name)}&background=random`;

  teamMembers.push({
    id, name: tm.name, email: tm.email, role: tm.role,
    avatar_url, invited_at, joined_at, last_active_at
  });
}

// ---- Conversations ----
const conversations = [];
for (let i = 1; i <= 150; i++) {
  const id = `conv-${pad(i)}`;
  const comp = companies[i % companies.length];
  const compContacts = contacts.filter(c => c.company_id === comp.id);
  const mainContact = compContacts.length > 0 ? compContacts[0] : contacts[0];
  const csm = pick(teamMembers).name.split(" ")[0];
  const title = pick(CONVERSATION_TITLES) + ` - ${comp.name}`;
  const source = pick(["granola", "granola", "granola", "manual", "recording"]);
  const video_url = source === "recording" ? `https://storage.orbit.app/recordings/conv-${pad(i)}.mp4` : null;
  const duration_seconds = randomInt(300, 3600);
  const tplFn = pick(TRANSCRIPT_TEMPLATES);
  const transcript_text = tplFn(comp.name, mainContact.name.split(" ")[0], csm);
  const ai_summary = `Discussion with ${comp.name} covering ${pick(["product roadmap", "renewal terms", "feature requests", "integration requirements", "onboarding progress", "health score review", "expansion plans", "support issues"])}. Key outcome: ${pick(["scheduled follow-up meeting", "agreed on action items", "identified upsell opportunity", "resolved technical blocker", "aligned on timeline", "captured critical feedback"])}. Sentiment was ${pick(["predominantly positive", "mixed with concerns", "cautiously optimistic", "highly engaged", "neutral but constructive"])}.`;
  const sentiment_score = randomFloat(-1, 1);
  const participant_ids = JSON.stringify(compContacts.slice(0, Math.min(3, compContacts.length)).map(c => c.id));
  const recorded_at = isoDate(randomDateBetween(daysAgo(180), daysAgo(1)));
  const created_at = recorded_at;

  conversations.push({
    id, title, company_id: comp.id, source, video_url, duration_seconds,
    transcript_text, ai_summary, sentiment_score, participant_ids,
    recorded_at, created_at
  });
}

// ---- Conversation Quotes ----
const conversationQuotes = [];
for (let i = 1; i <= 400; i++) {
  const id = `quote-${pad(i)}`;
  const conv = conversations[i % conversations.length];
  const compContacts = contacts.filter(c => c.company_id === conv.company_id);
  const speaker = compContacts.length > 0 ? pick(compContacts) : contacts[0];
  const quote_text = generateQuoteText();
  const timestamp_seconds = randomInt(30, conv.duration_seconds);
  const sentiment = pick(SENTIMENT_VALUES);
  const tags = JSON.stringify(pickN(TOPIC_TAGS_POOL, randomInt(1, 4)));
  const is_starred = Math.random() > 0.8 ? 1 : 0;
  const created_at = conv.created_at;

  conversationQuotes.push({
    id, conversation_id: conv.id, company_id: conv.company_id,
    quote_text, speaker_name: speaker.name, timestamp_seconds,
    sentiment, topic_tags: tags, is_starred, created_at
  });
}

// ---- Feedback Items ----
const feedbackItems = [];
for (let i = 1; i <= 120; i++) {
  const id = `fb-${pad(i)}`;
  const title = FEEDBACK_TITLES[(i - 1) % FEEDBACK_TITLES.length];
  const description = `Detailed description for: ${title}. This was reported by a customer who needs this functionality to improve their workflow. Priority based on frequency of requests and business impact.`;
  const status = pick(FEEDBACK_STATUSES);
  const priority = pick(PRIORITIES);
  const category = pick(FEEDBACK_CATEGORIES);
  const comp = companies[i % companies.length];
  const compContacts = contacts.filter(c => c.company_id === comp.id);
  const contact_id = compContacts.length > 0 ? compContacts[0].id : null;
  const vote_count = randomInt(1, 45);
  const theme_tags = JSON.stringify(pickN(TOPIC_TAGS_POOL, randomInt(1, 3)));
  const created_at = isoDate(randomDateBetween(daysAgo(180), daysAgo(1)));
  const updated_at = isoDate(randomDateBetween(new Date(created_at), NOW));

  feedbackItems.push({
    id, title, description, status, priority, category,
    company_id: comp.id, contact_id, vote_count, theme_tags,
    created_at, updated_at
  });
}

// ---- Feature Requests ----
const featureRequests = [];
for (let i = 1; i <= 40; i++) {
  const id = `fr-${pad(i)}`;
  const name = FEATURE_NAMES[i - 1];
  const description = `Aggregated feature request for ${name}. This encompasses multiple customer requests and feedback items related to this capability. Implementation would impact customer retention and expansion.`;
  const status = pick(FEEDBACK_STATUSES);
  const priority = pick(PRIORITIES);
  const impact_score = randomInt(1, 10);
  const effort_score = randomInt(1, 10);
  const mention_count = randomInt(3, 50);
  const first_requested_at = isoDate(randomDateBetween(daysAgo(365), daysAgo(60)));
  const quarters = ["Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026", null, null];
  const target_quarter = pick(quarters);
  const created_at = first_requested_at;
  const updated_at = isoDate(randomDateBetween(new Date(created_at), NOW));

  featureRequests.push({
    id, name, description, status, priority, impact_score, effort_score,
    mention_count, first_requested_at, target_quarter, created_at, updated_at
  });
}

// ---- Feature Request Votes ----
const featureRequestVotes = [];
for (let i = 1; i <= 200; i++) {
  const id = `frv-${pad(i)}`;
  const fr = featureRequests[i % featureRequests.length];
  const comp = companies[i % companies.length];
  const fb = feedbackItems.length > 0 ? feedbackItems[i % feedbackItems.length] : null;
  const feedback_item_id = Math.random() > 0.3 && fb ? fb.id : null;
  const created_at = isoDate(randomDateBetween(new Date(fr.created_at), NOW));

  featureRequestVotes.push({
    id, feature_request_id: fr.id, company_id: comp.id,
    feedback_item_id, created_at
  });
}

// ---- Notes ----
const notes = [];
for (let i = 1; i <= 100; i++) {
  const id = `note-${pad(i)}`;
  const tpl = NOTE_TEMPLATES[(i - 1) % NOTE_TEMPLATES.length];
  const comp = companies[i % companies.length];
  const compContacts = contacts.filter(c => c.company_id === comp.id);
  const contact_id = compContacts.length > 0 && Math.random() > 0.4 ? compContacts[0].id : null;
  const author = pick(teamMembers);
  const tags = JSON.stringify(pickN(NOTE_TAGS_POOL, randomInt(1, 4)));
  const is_pinned = Math.random() > 0.85 ? 1 : 0;
  const created_at = isoDate(randomDateBetween(daysAgo(180), daysAgo(1)));
  const updated_at = isoDate(randomDateBetween(new Date(created_at), NOW));

  notes.push({
    id, title: tpl.title + ` - ${comp.name}`,
    content_html: tpl.html, content_markdown: tpl.md,
    company_id: comp.id, contact_id,
    author_name: author.name, tags, is_pinned,
    created_at, updated_at
  });
}

// ---- Media Files ----
const mediaFiles = [];
for (let i = 1; i <= 60; i++) {
  const id = `media-${pad(i)}`;
  const mt = pick(MEDIA_TYPES);
  const original_name = `${mt.prefix}-${randomInt(1000, 9999)}.${mt.ext}`;
  const filename = `${id}-${original_name}`;
  const size_bytes = randomInt(50000, 50000000);
  const url = `https://storage.orbit.app/files/${filename}`;
  const thumbnail_url = mt.mime.startsWith("image") ? `https://storage.orbit.app/thumbs/${filename}` : null;
  const comp = companies[i % companies.length];
  const conv = Math.random() > 0.5 ? conversations[i % conversations.length] : null;
  const tags = JSON.stringify(pickN(["screenshot", "document", "recording", "report", "export", "presentation", "diagram", "mockup"], randomInt(1, 3)));
  const uploaded_by = pick(teamMembers).name;
  const created_at = isoDate(randomDateBetween(daysAgo(120), daysAgo(1)));

  mediaFiles.push({
    id, filename, original_name, mime_type: mt.mime, size_bytes,
    url, thumbnail_url, company_id: comp.id,
    conversation_id: conv ? conv.id : null,
    tags, uploaded_by, created_at
  });
}

// ---- Activity Feed ----
const activityFeed = [];
for (let i = 1; i <= 500; i++) {
  const id = `act-${pad(i)}`;
  const event_type = pick(EVENT_TYPES);
  const entity_type = pick(ENTITY_TYPES);
  const entity_id = `${entity_type.replace("_", "-")}-${pad(randomInt(1, 50))}`;
  const comp = Math.random() > 0.1 ? companies[i % companies.length] : null;
  const actor = pick(teamMembers);
  const metadata = JSON.stringify({
    action: event_type,
    details: `${event_type.replace(".", " ")} event`,
    timestamp: isoDate(randomDateBetween(daysAgo(30), NOW))
  });
  const created_at = isoDate(randomDateBetween(daysAgo(30), NOW));

  activityFeed.push({
    id, event_type, entity_type, entity_id,
    company_id: comp ? comp.id : null,
    actor_name: actor.name, metadata, created_at
  });
}

// ---- Workspace Settings ----
const workspaceSettings = [{
  id: "ws-001",
  name: "Orbit Workspace",
  logo_url: "https://ui-avatars.com/api/?name=Orbit&background=6366f1&color=fff",
  timezone: "America/New_York",
  date_format: "YYYY-MM-DD",
  default_language: "en",
  created_at: isoDate(daysAgo(365)),
  updated_at: isoDate(daysAgo(2))
}];

// ---- Integrations ----
const integrations = [
  {
    id: "int-001", name: "attio", enabled: 1,
    config: JSON.stringify({ api_key: "attio_sk_***", workspace_id: "ws_abc123", sync_interval: 300 }),
    last_synced_at: isoDate(daysAgo(0)),
    created_at: isoDate(daysAgo(200)),
    updated_at: isoDate(daysAgo(1))
  },
  {
    id: "int-002", name: "granola", enabled: 1,
    config: JSON.stringify({ api_key: "gra_***", auto_import: true, default_source: "granola" }),
    last_synced_at: isoDate(daysAgo(0)),
    created_at: isoDate(daysAgo(180)),
    updated_at: isoDate(daysAgo(1))
  },
  {
    id: "int-003", name: "slack", enabled: 1,
    config: JSON.stringify({ bot_token: "xoxb-***", channel_id: "C0123456789", notify_on: ["conversation.created", "feedback.created"] }),
    last_synced_at: isoDate(daysAgo(0)),
    created_at: isoDate(daysAgo(150)),
    updated_at: isoDate(daysAgo(1))
  }
];

// ---- API Keys ----
const apiKeys = [
  {
    id: "apikey-001", name: "Production API Key", key_prefix: "orb_prod_",
    created_by: "sarah.chen@orbit.app",
    last_used_at: isoDate(daysAgo(0)),
    expires_at: isoDate(new Date("2027-01-01T00:00:00Z")),
    created_at: isoDate(daysAgo(200))
  },
  {
    id: "apikey-002", name: "Development API Key", key_prefix: "orb_dev_",
    created_by: "alex.rivera@orbit.app",
    last_used_at: isoDate(daysAgo(1)),
    expires_at: isoDate(new Date("2026-12-31T00:00:00Z")),
    created_at: isoDate(daysAgo(150))
  },
  {
    id: "apikey-003", name: "CI/CD Pipeline Key", key_prefix: "orb_ci_",
    created_by: "jordan.patel@orbit.app",
    last_used_at: isoDate(daysAgo(0)),
    expires_at: null,
    created_at: isoDate(daysAgo(90))
  }
];

// ---- Notification Preferences ----
const notificationPreferences = teamMembers.map((tm, i) => ({
  id: `notpref-${pad(i + 1)}`,
  user_email: tm.email,
  email_enabled: Math.random() > 0.2 ? 1 : 0,
  slack_enabled: Math.random() > 0.3 ? 1 : 0,
  digest_frequency: pick(["daily", "weekly", "never"]),
  notify_new_conversation: Math.random() > 0.3 ? 1 : 0,
  notify_feedback: Math.random() > 0.3 ? 1 : 0,
  notify_health_change: Math.random() > 0.4 ? 1 : 0,
  notify_ai_insight: Math.random() > 0.5 ? 1 : 0,
  created_at: tm.invited_at,
  updated_at: isoDate(randomDateBetween(daysAgo(30), NOW))
}));

// ---- Audit Log ----
const auditLog = [];
for (let i = 1; i <= 200; i++) {
  const id = `audit-${pad(i)}`;
  const action = pick(AUDIT_ACTIONS);
  const actor = pick(teamMembers);
  const ip_address = `${randomInt(10, 200)}.${randomInt(0, 255)}.${randomInt(0, 255)}.${randomInt(1, 254)}`;
  const user_agent = pick(USER_AGENTS);
  const metadata = JSON.stringify({ action, target_id: `entity-${pad(randomInt(1, 100))}`, source: "web" });
  const created_at = isoDate(randomDateBetween(daysAgo(90), NOW));

  auditLog.push({
    id, action, actor_email: actor.email, ip_address,
    user_agent, metadata, created_at
  });
}

// ---- AI Queries ----
const aiQueries = AI_QUERIES.map((aq, i) => ({
  id: `aiq-${pad(i + 1)}`,
  query_text: aq.q,
  last_response_summary: aq.s,
  is_saved: Math.random() > 0.4 ? 1 : 0,
  run_count: randomInt(1, 25),
  last_run_at: isoDate(randomDateBetween(daysAgo(30), NOW)),
  created_by: pick(teamMembers).email,
  created_at: isoDate(randomDateBetween(daysAgo(90), daysAgo(1)))
}));


// ---------------------------------------------------------------------------
// SQL Output
// ---------------------------------------------------------------------------

out("-- ==========================================================================");
out("-- Orbit Seed Data");
out(`-- Generated: ${NOW.toISOString()}`);
out("-- ==========================================================================");
out("");
out("PRAGMA foreign_keys = OFF;");
out("");

// DROP TABLEs (reverse dependency order)
out("-- DROP TABLES (reverse dependency order)");
const TABLE_ORDER = [
  "ai_queries", "audit_log", "notification_preferences", "api_keys",
  "integrations", "workspace_settings", "activity_feed", "media_files",
  "notes", "feature_request_votes", "feature_requests", "feedback_items",
  "conversation_quotes", "conversations", "contacts", "companies", "team_members"
];
TABLE_ORDER.forEach(t => out(`DROP TABLE IF EXISTS ${t};`));
out("");

// CREATE TABLEs
out("-- ==========================================================================");
out("-- CREATE TABLES");
out("-- ==========================================================================");
out("");

out(`CREATE TABLE companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  domain TEXT NOT NULL,
  logo_url TEXT,
  industry TEXT NOT NULL,
  plan_tier TEXT NOT NULL,
  health_score INTEGER NOT NULL DEFAULT 50,
  mrr REAL NOT NULL DEFAULT 0,
  country TEXT NOT NULL,
  city TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  employee_count INTEGER NOT NULL DEFAULT 0,
  founded_year INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE contacts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  title TEXT NOT NULL,
  company_id TEXT NOT NULL REFERENCES companies(id),
  avatar_url TEXT,
  phone TEXT,
  linkedin_url TEXT,
  is_primary INTEGER NOT NULL DEFAULT 0,
  last_contacted_at TEXT,
  created_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE conversations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  company_id TEXT NOT NULL REFERENCES companies(id),
  source TEXT NOT NULL DEFAULT 'manual',
  video_url TEXT,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  transcript_text TEXT NOT NULL DEFAULT '',
  ai_summary TEXT,
  sentiment_score REAL NOT NULL DEFAULT 0,
  participant_ids TEXT NOT NULL DEFAULT '[]',
  recorded_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE conversation_quotes (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id),
  company_id TEXT NOT NULL REFERENCES companies(id),
  quote_text TEXT NOT NULL,
  speaker_name TEXT NOT NULL,
  timestamp_seconds INTEGER NOT NULL DEFAULT 0,
  sentiment TEXT NOT NULL DEFAULT 'neutral',
  topic_tags TEXT NOT NULL DEFAULT '[]',
  is_starred INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE feedback_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  priority TEXT NOT NULL DEFAULT 'P2',
  category TEXT NOT NULL DEFAULT 'feature_request',
  company_id TEXT NOT NULL REFERENCES companies(id),
  contact_id TEXT REFERENCES contacts(id),
  vote_count INTEGER NOT NULL DEFAULT 0,
  theme_tags TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE feature_requests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  priority TEXT NOT NULL DEFAULT 'P2',
  impact_score INTEGER NOT NULL DEFAULT 0,
  effort_score INTEGER NOT NULL DEFAULT 0,
  mention_count INTEGER NOT NULL DEFAULT 0,
  first_requested_at TEXT NOT NULL,
  target_quarter TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE feature_request_votes (
  id TEXT PRIMARY KEY,
  feature_request_id TEXT NOT NULL REFERENCES feature_requests(id),
  company_id TEXT NOT NULL REFERENCES companies(id),
  feedback_item_id TEXT REFERENCES feedback_items(id),
  created_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content_html TEXT NOT NULL DEFAULT '',
  content_markdown TEXT NOT NULL DEFAULT '',
  company_id TEXT REFERENCES companies(id),
  contact_id TEXT REFERENCES contacts(id),
  author_name TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  is_pinned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE media_files (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  company_id TEXT REFERENCES companies(id),
  conversation_id TEXT REFERENCES conversations(id),
  tags TEXT NOT NULL DEFAULT '[]',
  uploaded_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE activity_feed (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  company_id TEXT,
  actor_name TEXT NOT NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE workspace_settings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  logo_url TEXT,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  date_format TEXT NOT NULL DEFAULT 'YYYY-MM-DD',
  default_language TEXT NOT NULL DEFAULT 'en',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE team_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'viewer',
  avatar_url TEXT,
  invited_at TEXT NOT NULL,
  joined_at TEXT,
  last_active_at TEXT
);`);
out("");

out(`CREATE TABLE integrations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 0,
  config TEXT NOT NULL DEFAULT '{}',
  last_synced_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE api_keys (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  created_by TEXT NOT NULL,
  last_used_at TEXT,
  expires_at TEXT,
  created_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE notification_preferences (
  id TEXT PRIMARY KEY,
  user_email TEXT NOT NULL,
  email_enabled INTEGER NOT NULL DEFAULT 1,
  slack_enabled INTEGER NOT NULL DEFAULT 0,
  digest_frequency TEXT NOT NULL DEFAULT 'daily',
  notify_new_conversation INTEGER NOT NULL DEFAULT 1,
  notify_feedback INTEGER NOT NULL DEFAULT 1,
  notify_health_change INTEGER NOT NULL DEFAULT 1,
  notify_ai_insight INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE audit_log (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  user_agent TEXT NOT NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);`);
out("");

out(`CREATE TABLE ai_queries (
  id TEXT PRIMARY KEY,
  query_text TEXT NOT NULL,
  last_response_summary TEXT,
  is_saved INTEGER NOT NULL DEFAULT 0,
  run_count INTEGER NOT NULL DEFAULT 0,
  last_run_at TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);`);
out("");

// ---------------------------------------------------------------------------
// INSERT statements
// ---------------------------------------------------------------------------

out("-- ==========================================================================");
out("-- INSERT DATA");
out("-- ==========================================================================");
out("");

// Helper to build INSERT
function insertRow(table, obj) {
  const cols = Object.keys(obj);
  const vals = cols.map(c => {
    const v = obj[c];
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "number") return String(v);
    return esc(String(v));
  });
  return `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${vals.join(", ")});`;
}

out("-- companies");
companies.forEach(c => out(insertRow("companies", c)));
out("");

out("-- contacts");
contacts.forEach(c => out(insertRow("contacts", c)));
out("");

out("-- conversations");
conversations.forEach(c => out(insertRow("conversations", c)));
out("");

out("-- conversation_quotes");
conversationQuotes.forEach(c => out(insertRow("conversation_quotes", c)));
out("");

out("-- feedback_items");
feedbackItems.forEach(c => out(insertRow("feedback_items", c)));
out("");

out("-- feature_requests");
featureRequests.forEach(c => out(insertRow("feature_requests", c)));
out("");

out("-- feature_request_votes");
featureRequestVotes.forEach(c => out(insertRow("feature_request_votes", c)));
out("");

out("-- notes");
notes.forEach(c => out(insertRow("notes", c)));
out("");

out("-- media_files");
mediaFiles.forEach(c => out(insertRow("media_files", c)));
out("");

out("-- activity_feed");
activityFeed.forEach(c => out(insertRow("activity_feed", c)));
out("");

out("-- workspace_settings");
workspaceSettings.forEach(c => out(insertRow("workspace_settings", c)));
out("");

out("-- team_members");
teamMembers.forEach(c => out(insertRow("team_members", c)));
out("");

out("-- integrations");
integrations.forEach(c => out(insertRow("integrations", c)));
out("");

out("-- api_keys");
apiKeys.forEach(c => out(insertRow("api_keys", c)));
out("");

out("-- notification_preferences");
notificationPreferences.forEach(c => out(insertRow("notification_preferences", c)));
out("");

out("-- audit_log");
auditLog.forEach(c => out(insertRow("audit_log", c)));
out("");

out("-- ai_queries");
aiQueries.forEach(c => out(insertRow("ai_queries", c)));
out("");

// ---------------------------------------------------------------------------
// CREATE INDEXES
// ---------------------------------------------------------------------------

out("-- ==========================================================================");
out("-- INDEXES");
out("-- ==========================================================================");
out("");

out("CREATE INDEX idx_companies_status ON companies(status);");
out("CREATE INDEX idx_companies_country ON companies(country);");
out("CREATE INDEX idx_companies_plan_tier ON companies(plan_tier);");
out("CREATE INDEX idx_companies_health_score ON companies(health_score);");
out("CREATE INDEX idx_companies_industry ON companies(industry);");
out("");
out("CREATE INDEX idx_contacts_company_id ON contacts(company_id);");
out("CREATE INDEX idx_contacts_email ON contacts(email);");
out("CREATE INDEX idx_contacts_is_primary ON contacts(is_primary);");
out("");
out("CREATE INDEX idx_conversations_company_id ON conversations(company_id);");
out("CREATE INDEX idx_conversations_source ON conversations(source);");
out("CREATE INDEX idx_conversations_recorded_at ON conversations(recorded_at);");
out("CREATE INDEX idx_conversations_sentiment_score ON conversations(sentiment_score);");
out("");
out("CREATE INDEX idx_conversation_quotes_conversation_id ON conversation_quotes(conversation_id);");
out("CREATE INDEX idx_conversation_quotes_company_id ON conversation_quotes(company_id);");
out("CREATE INDEX idx_conversation_quotes_sentiment ON conversation_quotes(sentiment);");
out("CREATE INDEX idx_conversation_quotes_is_starred ON conversation_quotes(is_starred);");
out("");
out("CREATE INDEX idx_feedback_items_company_id ON feedback_items(company_id);");
out("CREATE INDEX idx_feedback_items_status ON feedback_items(status);");
out("CREATE INDEX idx_feedback_items_priority ON feedback_items(priority);");
out("CREATE INDEX idx_feedback_items_category ON feedback_items(category);");
out("CREATE INDEX idx_feedback_items_contact_id ON feedback_items(contact_id);");
out("");
out("CREATE INDEX idx_feature_requests_status ON feature_requests(status);");
out("CREATE INDEX idx_feature_requests_priority ON feature_requests(priority);");
out("");
out("CREATE INDEX idx_feature_request_votes_feature_request_id ON feature_request_votes(feature_request_id);");
out("CREATE INDEX idx_feature_request_votes_company_id ON feature_request_votes(company_id);");
out("");
out("CREATE INDEX idx_notes_company_id ON notes(company_id);");
out("CREATE INDEX idx_notes_contact_id ON notes(contact_id);");
out("CREATE INDEX idx_notes_is_pinned ON notes(is_pinned);");
out("");
out("CREATE INDEX idx_media_files_company_id ON media_files(company_id);");
out("CREATE INDEX idx_media_files_conversation_id ON media_files(conversation_id);");
out("CREATE INDEX idx_media_files_mime_type ON media_files(mime_type);");
out("");
out("CREATE INDEX idx_activity_feed_event_type ON activity_feed(event_type);");
out("CREATE INDEX idx_activity_feed_entity_type ON activity_feed(entity_type);");
out("CREATE INDEX idx_activity_feed_company_id ON activity_feed(company_id);");
out("CREATE INDEX idx_activity_feed_created_at ON activity_feed(created_at);");
out("");
out("CREATE INDEX idx_audit_log_action ON audit_log(action);");
out("CREATE INDEX idx_audit_log_actor_email ON audit_log(actor_email);");
out("CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);");
out("");
out("CREATE INDEX idx_ai_queries_is_saved ON ai_queries(is_saved);");
out("CREATE INDEX idx_ai_queries_created_by ON ai_queries(created_by);");
out("");
out("CREATE INDEX idx_notification_preferences_user_email ON notification_preferences(user_email);");
out("");

out("PRAGMA foreign_keys = ON;");
out("");
out("-- ==========================================================================");
out("-- Seed complete.");
out("-- ==========================================================================");

// Output
console.log(lines.join("\n"));
