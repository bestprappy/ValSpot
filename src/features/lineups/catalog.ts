/**
 * Maps, agents, and lineup categories ValSpot knows about.
 *
 * The slugs here are the folder names under public/lineups/, so they must
 * stay lowercase kebab-case and must never be renamed once images exist.
 * scripts/new-lineup.ts imports this file too, so keep it free of runtime
 * imports and non-erasable TypeScript syntax (enums, namespaces).
 */

export const MAPS = [
  { slug: "abyss", name: "Abyss" },
  { slug: "ascent", name: "Ascent" },
  { slug: "bind", name: "Bind" },
  { slug: "breeze", name: "Breeze" },
  { slug: "corrode", name: "Corrode" },
  { slug: "fracture", name: "Fracture" },
  { slug: "haven", name: "Haven" },
  { slug: "icebox", name: "Icebox" },
  { slug: "lotus", name: "Lotus" },
  { slug: "pearl", name: "Pearl" },
  { slug: "split", name: "Split" },
  { slug: "sunset", name: "Sunset" },
] as const;

/** Agent roles, in the order the role filter lists them. */
export const AGENT_ROLES = [
  { slug: "duelist", name: "Duelist" },
  { slug: "initiator", name: "Initiator" },
  { slug: "controller", name: "Controller" },
  { slug: "sentinel", name: "Sentinel" },
] as const;

export const AGENTS = [
  { slug: "astra", name: "Astra", role: "controller" },
  { slug: "breach", name: "Breach", role: "initiator" },
  { slug: "brimstone", name: "Brimstone", role: "controller" },
  { slug: "chamber", name: "Chamber", role: "sentinel" },
  { slug: "clove", name: "Clove", role: "controller" },
  { slug: "cypher", name: "Cypher", role: "sentinel" },
  { slug: "deadlock", name: "Deadlock", role: "sentinel" },
  { slug: "fade", name: "Fade", role: "initiator" },
  { slug: "gekko", name: "Gekko", role: "initiator" },
  { slug: "harbor", name: "Harbor", role: "controller" },
  { slug: "hush", name: "Hush", role: "duelist" },
  { slug: "iso", name: "Iso", role: "duelist" },
  { slug: "jett", name: "Jett", role: "duelist" },
  { slug: "kay-o", name: "KAY/O", role: "initiator" },
  { slug: "killjoy", name: "Killjoy", role: "sentinel" },
  { slug: "miks", name: "Miks", role: "controller" },
  { slug: "neon", name: "Neon", role: "duelist" },
  { slug: "omen", name: "Omen", role: "controller" },
  { slug: "phoenix", name: "Phoenix", role: "duelist" },
  { slug: "raze", name: "Raze", role: "duelist" },
  { slug: "reyna", name: "Reyna", role: "duelist" },
  { slug: "sage", name: "Sage", role: "sentinel" },
  { slug: "skye", name: "Skye", role: "initiator" },
  { slug: "sova", name: "Sova", role: "initiator" },
  { slug: "tejo", name: "Tejo", role: "initiator" },
  { slug: "veto", name: "Veto", role: "sentinel" },
  { slug: "viper", name: "Viper", role: "controller" },
  { slug: "vyse", name: "Vyse", role: "sentinel" },
  { slug: "waylay", name: "Waylay", role: "duelist" },
  { slug: "yoru", name: "Yoru", role: "duelist" },
] as const satisfies readonly {
  slug: string;
  name: string;
  role: (typeof AGENT_ROLES)[number]["slug"];
}[];

/**
 * Each agent's four abilities. The slug is the stored value in lineups.json
 * and names the icon: public/valorant-abilities-icon/<agent>-<ability>.png.
 * Like agent and map slugs, never rename one once lineups use it.
 */
export const AGENT_ABILITIES = {
  astra: [
    { slug: "gravity-well", name: "Gravity Well" },
    { slug: "nova-pulse", name: "Nova Pulse" },
    { slug: "nebula", name: "Nebula" },
    { slug: "cosmic-divide", name: "Cosmic Divide" },
  ],
  breach: [
    { slug: "aftershock", name: "Aftershock" },
    { slug: "flashpoint", name: "Flashpoint" },
    { slug: "fault-line", name: "Fault Line" },
    { slug: "rolling-thunder", name: "Rolling Thunder" },
  ],
  brimstone: [
    { slug: "stim-beacon", name: "Stim Beacon" },
    { slug: "incendiary", name: "Incendiary" },
    { slug: "sky-smoke", name: "Sky Smoke" },
    { slug: "orbital-strike", name: "Orbital Strike" },
  ],
  chamber: [
    { slug: "trademark", name: "Trademark" },
    { slug: "headhunter", name: "Headhunter" },
    { slug: "rendezvous", name: "Rendezvous" },
    { slug: "tour-de-force", name: "Tour De Force" },
  ],
  clove: [
    { slug: "pick-me-up", name: "Pick-Me-Up" },
    { slug: "meddle", name: "Meddle" },
    { slug: "ruse", name: "Ruse" },
    { slug: "not-dead-yet", name: "Not Dead Yet" },
  ],
  cypher: [
    { slug: "trapwire", name: "Trapwire" },
    { slug: "cyber-cage", name: "Cyber Cage" },
    { slug: "spycam", name: "Spycam" },
    { slug: "neural-theft", name: "Neural Theft" },
  ],
  deadlock: [
    { slug: "gravnet", name: "GravNet" },
    { slug: "sonic-sensor", name: "Sonic Sensor" },
    { slug: "barrier-mesh", name: "Barrier Mesh" },
    { slug: "annihilation", name: "Annihilation" },
  ],
  fade: [
    { slug: "prowler", name: "Prowler" },
    { slug: "seize", name: "Seize" },
    { slug: "haunt", name: "Haunt" },
    { slug: "nightfall", name: "Nightfall" },
  ],
  gekko: [
    { slug: "mosh-pit", name: "Mosh Pit" },
    { slug: "wingman", name: "Wingman" },
    { slug: "dizzy", name: "Dizzy" },
    { slug: "thrash", name: "Thrash" },
  ],
  harbor: [
    { slug: "storm-surge", name: "Storm Surge" },
    { slug: "cove", name: "Cove" },
    { slug: "high-tide", name: "High Tide" },
    { slug: "reckoning", name: "Reckoning" },
  ],
  hush: [
    { slug: "displacement", name: "Displacement" },
    { slug: "flashbulb", name: "Flashbulb" },
    { slug: "flow", name: "Flow" },
    { slug: "suspension", name: "Suspension" },
  ],
  iso: [
    { slug: "contingency", name: "Contingency" },
    { slug: "undercut", name: "Undercut" },
    { slug: "double-tap", name: "Double Tap" },
    { slug: "kill-contract", name: "Kill Contract" },
  ],
  jett: [
    { slug: "cloudburst", name: "Cloudburst" },
    { slug: "updraft", name: "Updraft" },
    { slug: "tailwind", name: "Tailwind" },
    { slug: "blade-storm", name: "Blade Storm" },
  ],
  "kay-o": [
    { slug: "frag-ment", name: "FRAG/ment" },
    { slug: "flash-drive", name: "FLASH/drive" },
    { slug: "zero-point", name: "ZERO/point" },
    { slug: "null-cmd", name: "NULL/cmd" },
  ],
  killjoy: [
    { slug: "nanoswarm", name: "Nanoswarm" },
    { slug: "alarmbot", name: "Alarmbot" },
    { slug: "turret", name: "Turret" },
    { slug: "lockdown", name: "Lockdown" },
  ],
  miks: [
    { slug: "bassquake", name: "Bassquake" },
    { slug: "harmonize", name: "Harmonize" },
    { slug: "m-pulse", name: "M-Pulse" },
    { slug: "waveform", name: "Waveform" },
  ],
  neon: [
    { slug: "fast-lane", name: "Fast Lane" },
    { slug: "relay-bolt", name: "Relay Bolt" },
    { slug: "high-gear", name: "High Gear" },
    { slug: "overdrive", name: "Overdrive" },
  ],
  omen: [
    { slug: "shrouded-step", name: "Shrouded Step" },
    { slug: "paranoia", name: "Paranoia" },
    { slug: "dark-cover", name: "Dark Cover" },
    { slug: "from-the-shadows", name: "From the Shadows" },
  ],
  phoenix: [
    { slug: "blaze", name: "Blaze" },
    { slug: "curveball", name: "Curveball" },
    { slug: "hot-hands", name: "Hot Hands" },
    { slug: "run-it-back", name: "Run It Back" },
  ],
  raze: [
    { slug: "boom-bot", name: "Boom Bot" },
    { slug: "blast-pack", name: "Blast Pack" },
    { slug: "paint-shells", name: "Paint Shells" },
    { slug: "showstopper", name: "Showstopper" },
  ],
  reyna: [
    { slug: "leer", name: "Leer" },
    { slug: "devour", name: "Devour" },
    { slug: "dismiss", name: "Dismiss" },
    { slug: "empress", name: "Empress" },
  ],
  sage: [
    { slug: "barrier-orb", name: "Barrier Orb" },
    { slug: "slow-orb", name: "Slow Orb" },
    { slug: "healing-orb", name: "Healing Orb" },
    { slug: "resurrection", name: "Resurrection" },
  ],
  skye: [
    { slug: "regrowth", name: "Regrowth" },
    { slug: "trailblazer", name: "Trailblazer" },
    { slug: "guiding-light", name: "Guiding Light" },
    { slug: "seekers", name: "Seekers" },
  ],
  sova: [
    { slug: "owl-drone", name: "Owl Drone" },
    { slug: "shock-bolt", name: "Shock Bolt" },
    { slug: "recon-bolt", name: "Recon Bolt" },
    { slug: "hunter-s-fury", name: "Hunter's Fury" },
  ],
  tejo: [
    { slug: "stealth-drone", name: "Stealth Drone" },
    { slug: "special-delivery", name: "Special Delivery" },
    { slug: "guided-salvo", name: "Guided Salvo" },
    { slug: "armageddon", name: "Armageddon" },
  ],
  veto: [
    { slug: "crosscut", name: "Crosscut" },
    { slug: "chokehold", name: "Chokehold" },
    { slug: "interceptor", name: "Interceptor" },
    { slug: "evolution", name: "Evolution" },
  ],
  viper: [
    { slug: "snake-bite", name: "Snake Bite" },
    { slug: "poison-cloud", name: "Poison Cloud" },
    { slug: "toxic-screen", name: "Toxic Screen" },
    { slug: "viper-s-pit", name: "Viper's Pit" },
  ],
  vyse: [
    { slug: "razorvine", name: "Razorvine" },
    { slug: "shear", name: "Shear" },
    { slug: "arc-rose", name: "Arc Rose" },
    { slug: "steel-garden", name: "Steel Garden" },
  ],
  waylay: [
    { slug: "saturate", name: "Saturate" },
    { slug: "lightspeed", name: "Lightspeed" },
    { slug: "refract", name: "Refract" },
    { slug: "convergent-paths", name: "Convergent Paths" },
  ],
  yoru: [
    { slug: "fakeout", name: "Fakeout" },
    { slug: "blindside", name: "Blindside" },
    { slug: "gatecrash", name: "Gatecrash" },
    { slug: "dimensional-drift", name: "Dimensional Drift" },
  ],
} as const satisfies Record<
  (typeof AGENTS)[number]["slug"],
  readonly { slug: string; name: string }[]
>;

/**
 * Maps that can be browsed on the site. Each one needs
 * public/maps/valorant-maps-minimap/<slug>-minimap.png and
 * public/maps/valorant-maps-splash/<slug>-splash.png.
 */
export const PLAYABLE_MAPS = [
  "abyss",
  "ascent",
  "bind",
  "breeze",
  "corrode",
  "fracture",
  "haven",
  "icebox",
  "lotus",
  "pearl",
  "split",
  "sunset",
] as const satisfies readonly MapSlug[];

/**
 * - attack: lineups thrown while attacking (entry, post-plant)
 * - defense: lineups thrown while defending (retake, stall)
 * - setup: utility placed before the round starts (Killjoy, Cypher, Vyse setups)
 */
export const LINEUP_CATEGORIES = ["attack", "defense", "setup"] as const;

export type MapSlug = (typeof MAPS)[number]["slug"];
export type AgentSlug = (typeof AGENTS)[number]["slug"];
export type AgentRole = (typeof AGENT_ROLES)[number]["slug"];
export type LineupCategory = (typeof LINEUP_CATEGORIES)[number];
export interface AgentAbility {
  slug: string;
  name: string;
}
