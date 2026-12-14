// ./Tags.jsx

import React, { useState, useEffect } from "react";
import { apiFetch } from "../../Profile/Auth.jsx";

// ──────────────────────────────────────────────────────────────────────────────
// Category display order (used by TagList's "By Category" view)
// ──────────────────────────────────────────────────────────────────────────────
export const CATEGORY_ORDER = [
  "Body Parts",
  "Clothing",
  "Toys",
  "Positions",
  "Actions",
  "Taboo",
  "Participants",
  "Roleplay",
  "Other / Meta",
];

// ──────────────────────────────────────────────────────────────────────────────
// Master tag table — one line per tag
// menuType: null | "standard" | "prep" (ready for future Menu.jsx integration)
// ──────────────────────────────────────────────────────────────────────────────
export const TAGS = [
  // Body Parts
  { tag: "full_body", category: "Body Parts", synonyms: ["whole body", "entire body"], menuType: null },
  { tag: "pussy", category: "Body Parts", synonyms: ["vagina", "cunt", "vulva", "labia", "clit"], menuType: null },
  { tag: "booty", category: "Body Parts", synonyms: ["ass", "butt", "rear", "bottom", "cheeks"], menuType: null },
  { tag: "asshole", category: "Body Parts", synonyms: ["anus", "anal", "butthole"], menuType: null },
  { tag: "tits", category: "Body Parts", synonyms: ["breasts", "boobs", "chest", "titties"], menuType: null },
  { tag: "cleavage", category: "Body Parts", synonyms: ["bosom", "cleavage line"], menuType: null },
  { tag: "tongue", category: "Body Parts", synonyms: ["mouth", "oral", "tongue out"], menuType: null },
  { tag: "feet", category: "Body Parts", synonyms: ["soles", "toes", "foot"], menuType: null },
  { tag: "hips", category: "Body Parts", synonyms: ["pelvis", "waist", "thighs"], menuType: null },
  { tag: "belly", category: "Body Parts", synonyms: ["stomach", "abdomen", "navel"], menuType: null },
  { tag: "painted_nails", category: "Body Parts", synonyms: ["manicure", "nail polish", "fingernails", "pedicure"], menuType: null },
  { tag: "lipstick", category: "Body Parts", synonyms: ["lip makeup", "lips", "red lip"], menuType: null },
  { tag: "bush", category: "Body Parts", synonyms: ["unshaved pussy"], menuType: null },
  { tag: "trimmed", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "shaved", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "face", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "eyes", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "arms", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "legs", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "hands", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "back", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "thighs", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "neck", category: "Body Parts", synonyms: [], menuType: null },
  { tag: "shoulders", category: "Body Parts", synonyms: [], menuType: null },

  // Clothing
  { tag: "lingerie", category: "Clothing", synonyms: ["undergarments", "intimates"], menuType: "standard" },
  { tag: "maid", category: "Clothing", synonyms: ["maid outfit", "french maid", "servant uniform"], menuType: null },
  { tag: "hucow", category: "Clothing", synonyms: ["cow print", "cow bikini", "cow costume"], menuType: null },
  { tag: "babydoll", category: "Clothing", synonyms: ["nightgown", "sheer dress", "baby doll dress"], menuType: null },
  { tag: "2_piece_set", category: "Clothing", synonyms: ["bikini", "two piece", "bra and panties"], menuType: null },
  { tag: "nylons", category: "Clothing", synonyms: ["pantyhose", "stockings", "hosiery"], menuType: null },
  { tag: "thigh_highs", category: "Clothing", synonyms: ["thigh high stockings", "knee highs", "overknee"], menuType: null },
  { tag: "fishnets", category: "Clothing", synonyms: ["fishnet stockings", "net stockings", "mesh"], menuType: null },
  { tag: "heels", category: "Clothing", synonyms: ["high heels", "stiletto", "pumps"], menuType: null },
  { tag: "gloves", category: "Clothing", synonyms: ["long gloves", "opera gloves", "fingerless gloves"], menuType: null },
  { tag: "robe", category: "Clothing", synonyms: ["bathrobe", "silk robe"], menuType: null },
  { tag: "office", category: "Clothing", synonyms: ["business suit", "office lady", "secretary outfit"], menuType: null },
  { tag: "sundress", category: "Clothing", synonyms: ["summer dress", "floral dress", "light dress"], menuType: null },
  { tag: "mini_skirt", category: "Clothing", synonyms: ["short skirt", "micro skirt", "pleated skirt"], menuType: null },
  { tag: "day_clothes", category: "Clothing", synonyms: ["day clothes", "casual clothes"], menuType: "standard" },
  { tag: "body_jewelry", category: "Clothing", synonyms: ["piercing", "nipple piercing", "belly ring", "body chains"], menuType: null },
  { tag: "nude", category: "Clothing", synonyms: [], menuType: "standard" },
  { tag: "non_nude", category: "Clothing", synonyms: ["non nude", "non-nude", "clothed"], menuType: null },
  { tag: "corset", category: "Clothing", synonyms: [], menuType: null },
  { tag: "garter", category: "Clothing", synonyms: [], menuType: null },
  { tag: "bodysuit", category: "Clothing", synonyms: [], menuType: null },
  { tag: "swimsuit", category: "Clothing", synonyms: [], menuType: null },
  { tag: "latex", category: "Clothing", synonyms: [], menuType: null },
  { tag: "leather", category: "Clothing", synonyms: [], menuType: null },
  { tag: "Wet_look", category: "Clothing", synonyms: ["pleather", "faux latex"], menuType: null },
  { tag: "uniform", category: "Clothing", synonyms: [], menuType: null },
  { tag: "cosplay_outfit", category: "Clothing", synonyms: [], menuType: null },

  // Toys
  { tag: "toys", category: "Toys", synonyms: ["sex toy", "adult toy"], menuType: "standard" },
  { tag: "dildo", category: "Toys", synonyms: ["phallus", "dong", "fake penis"], menuType: null },
  { tag: "vibrator", category: "Toys", synonyms: ["vibe", "buzz toy", "massager"], menuType: null },
  { tag: "realistic_dildo", category: "Toys", synonyms: ["realistic penis"], menuType: null },
  { tag: "squirting_dildo", category: "Toys", synonyms: ["ejaculating dildo", "cum dildo", "squirting toy"], menuType: null },
  { tag: "large_dildo", category: "Toys", synonyms: ["giant dildo", "monster dildo"], menuType: null },
  { tag: "lovense", category: "Toys", synonyms: ["lush", "remote vibe"], menuType: "standard" },
  { tag: "nipple_clamps", category: "Toys", synonyms: ["nipple clamp", "tit clamp"], menuType: null },
  { tag: "suction_toy", category: "Toys", synonyms: ["suction vibrator", "clit sucker", "nipple sucker"], menuType: null },
  { tag: "bullet_vibrator", category: "Toys", synonyms: ["bullet vibe", "small vibrator", "pocket rocket"], menuType: null },
  { tag: "egg_vibrator", category: "Toys", synonyms: ["egg vibe", "insertable vibe", "g-spot egg"], menuType: null },
  { tag: "butt_plug", category: "Toys", synonyms: [], menuType: null },
  { tag: "anal_beads", category: "Toys", synonyms: [], menuType: null },
  { tag: "cock_ring", category: "Toys", synonyms: [], menuType: null },
  { tag: "fleshlight", category: "Toys", synonyms: [], menuType: null },
  { tag: "strap-on", category: "Toys", synonyms: ["pegging"], menuType: "standard" },
  { tag: "sybian", category: "Toys", synonyms: [], menuType: null },
  { tag: "sex_machine", category: "Toys", synonyms: ["sex machine", "fucking machine", "x-machine"], menuType: "prep" },
  { tag: "hitachi_wand", category: "Toys", synonyms: [], menuType: null },
  { tag: "prostate_massager", category: "Toys", synonyms: [], menuType: null },

  // Positions
  { tag: "riding", category: "Positions", synonyms: ["cowgirl", "reverse cowgirl", "on top"], menuType: "standard" },
  { tag: "doggy_style", category: "Positions", synonyms: ["doggy", "from behind", "bent over"], menuType: "standard" },
  { tag: "missionary", category: "Positions", synonyms: ["missionary position", "face to face"], menuType: "standard" },
  { tag: "mating_press", category: "Positions", synonyms: ["pressed missionary"], menuType: null },
  { tag: "standing", category: "Positions", synonyms: ["standing sex", "upright"], menuType: null },
  { tag: "kneeling", category: "Positions", synonyms: ["on knees"], menuType: null },
  { tag: "seated_lean", category: "Positions", synonyms: ["leaning against wall", "wall sit"], menuType: null },
  { tag: "double_penetration_ass_and_pussy", category: "Positions", synonyms: ["dp", "double penetration", "vaginal and anal"], menuType: null },
  { tag: "double_penetration_2_in_one", category: "Positions", synonyms: ["double vaginal", "double anal", "two in one"], menuType: null },
  { tag: "spitroast", category: "Positions", synonyms: ["spitroast position", "threeway spitroast"], menuType: null },
  { tag: "69", category: "Positions", synonyms: [], menuType: null },
  { tag: "from_below", category: "Positions", synonyms: ["upskirt"], menuType: null },
  { tag: "close_up", category: "Positions", synonyms: [], menuType: null },
  { tag: "top_down", category: "Positions", synonyms: [], menuType: null },

  // Actions
  { tag: "vaginal_penetration", category: "Actions", synonyms: ["vaginal sex", "pussy penetration", "insertion vaginal"], menuType: null },
  { tag: "anal_penetration", category: "Actions", synonyms: ["anal sex", "ass penetration", "backdoor"], menuType: "prep" },
  { tag: "masturbation", category: "Actions", synonyms: ["solo masturbation", "self pleasure", "jerking off"], menuType: null },
  { tag: "tit_job", category: "Actions", synonyms: ["titfuck", "boobjob"], menuType: "standard" },
  { tag: "shimmy", category: "Actions", synonyms: ["tit bounce", "boob shake"], menuType: null },
  { tag: "twerk", category: "Actions", synonyms: ["twerking", "booty shake", "ass dance"], menuType: null },
  { tag: "dance", category: "Actions", synonyms: ["dancing", "strip dance", "pole dance"], menuType: null },
  { tag: "blowjob", category: "Actions", synonyms: ["oral sex", "bj", "fellatio"], menuType: "standard" },
  { tag: "orgasm", category: "Actions", synonyms: ["cumming", "climax", "orgasming"], menuType: null },
  { tag: "ramble", category: "Actions", synonyms: ["talking", "rambling", "ramblefap"], menuType: "standard" },
  { tag: "pole_dance", category: "Actions", synonyms: ["stripper pole"], menuType: null },
  { tag: "bondage", category: "Actions", synonyms: ["bondage play", "tied up", "restrained", "self bondage"], menuType: "prep" },
  { tag: "rope", category: "Actions", synonyms: ["shibari", "rope bondage"], menuType: null },
  { tag: "cuffs", category: "Actions", synonyms: ["handcuffs", "wrist cuffs", "ankle cuffs"], menuType: null },
  { tag: "chains", category: "Actions", synonyms: [], menuType: null },
  { tag: "gag", category: "Actions", synonyms: [], menuType: null },
  { tag: "blindfold", category: "Actions", synonyms: ["blindfolded", "eyes covered"], menuType: null },
  { tag: "piss_drinking", category: "Actions", synonyms: ["piss drink", "urine drink", "piss swallow"], menuType: null },
  { tag: "dirty_talk", category: "Actions", synonyms: [], menuType: null },
  { tag: "spanking", category: "Actions", synonyms: ["spank", "paddling", "impact"], menuType: null },
  { tag: "fingering", category: "Actions", synonyms: [], menuType: null },
  { tag: "handjob", category: "Actions", synonyms: [], menuType: null },
  { tag: "footjob", category: "Actions", synonyms: [], menuType: null },
  { tag: "rimming", category: "Actions", synonyms: [], menuType: null },
  { tag: "creampie", category: "Actions", synonyms: [], menuType: null },
  { tag: "cumshot", category: "Actions", synonyms: [], menuType: null },
  { tag: "squirting", category: "Actions", synonyms: [], menuType: null },
  { tag: "edging", category: "Actions", synonyms: [], menuType: "standard" },
  { tag: "tease", category: "Actions", synonyms: ["teasing"], menuType: "standard" },
  { tag: "striptease", category: "Actions", synonyms: [], menuType: null },
  { tag: "humiliation", category: "Actions", synonyms: [], menuType: "standard" },
  { tag: "degradation", category: "Actions", synonyms: [], menuType: null },
  { tag: "cuckold", category: "Actions", synonyms: [], menuType: null },
  { tag: "bdsm", category: "Actions", synonyms: [], menuType: null },
  { tag: "femdom", category: "Actions", synonyms: [], menuType: "standard" },
  { tag: "maledom", category: "Actions", synonyms: [], menuType: null },
  { tag: "submissive", category: "Actions", synonyms: ["sub"], menuType: "standard" },
  { tag: "switch", category: "Actions", synonyms: [], menuType: null },
  { tag: "food", category: "Actions", synonyms: ["sploshing", "sitophilia"], menuType: null },
  { tag: "messy", category: "Actions", synonyms: ["WAM", "fake cum", "oil"], menuType: "prep" },

  // Taboo
  { tag: "taboo", category: "Taboo", synonyms: ["taboo play", "forbidden"], menuType: null },
  { tag: "incest", category: "Taboo", synonyms: ["taboo1", "incest roleplay"], menuType: "prep" },
  { tag: "scat", category: "Taboo", synonyms: ["taboo2", "scat play", "feces", "poop"], menuType: null },
  { tag: "fart", category: "Taboo", synonyms: ["taboo3", "farting", "gas play", "eproctophilia"], menuType: "prep" },
  { tag: "cnc", category: "Taboo", synonyms: ["taboo4", "consensual non-consent", "rape play", "forced", "dubcon", "taboo5", "dubious consent", "dubcon play", "reluctant"], menuType: "prep" },
  { tag: "race_play", category: "Taboo", synonyms: ["Taboo6", "raceplay", "racial roleplay", "black new world order", "bnwo play", "racial supremacy"], menuType: null },
  { tag: "bnwo", category: "Taboo", synonyms: [], menuType: null },
  { tag: "age_play", category: "Taboo", synonyms: [], menuType: null },
  { tag: "blackmail_fetish", category: "Taboo", synonyms: ["blackmail"], menuType: "prep" },
  { tag: "blood", category: "Taboo", synonyms: [], menuType: "prep" },
  { tag: "breathplay", category: "Taboo", synonyms: ["breath play"], menuType: "prep" },
  { tag: "hypno", category: "Taboo", synonyms: ["Taboo7", "hypnosis", "mind control", "trance"], menuType: null },
  { tag: "somno", category: "Taboo", synonyms: ["taboo8", "somnophilia", "sleep play", "unconscious"], menuType: "prep" },
  { tag: "piss", category: "Taboo", synonyms: ["pissing", "watersports", "golden shower"], menuType: "prep" },
  { tag: "fantasy_dildo", category: "Taboo", synonyms: ["Taboo9", "monster", "monster dildo", "dragon dildo", "alien dildo"], menuType: "standard" },
  { tag: "knotted_dildo", category: "Taboo", synonyms: ["knot dildo", "taboo10", "werewolf dildo"], menuType: "standard" },
  { tag: "tentacle", category: "Taboo", synonyms: ["tentacle toy", "hentai toy", "octopus dildo"], menuType: "standard" },

  // Participants
  { tag: "lunepusa_f", category: "Participants", synonyms: ["lunepusa", "solo1"], menuType: null },
  { tag: "katya_luv_tf", category: "Participants", synonyms: ["katya luv", "katya", "solo2"], menuType: null },
  { tag: "lilytheelf_tf", category: "Participants", synonyms: ["lily the elf", "lily", "solo3"], menuType: null },
  { tag: "solo", category: "Participants", synonyms: ["single", "alone"], menuType: null },
  { tag: "threesome", category: "Participants", synonyms: ["3way"], menuType: null },
  { tag: "duo", category: "Participants", synonyms: ["couple", "2person"], menuType: null },
  { tag: "group", category: "Participants", synonyms: [], menuType: null },
  { tag: "orgy", category: "Participants", synonyms: [], menuType: null },
  { tag: "gangbang", category: "Participants", synonyms: [], menuType: null },
  { tag: "lesbian", category: "Participants", synonyms: [], menuType: null },
  { tag: "gay", category: "Participants", synonyms: [], menuType: null },
  { tag: "straight", category: "Participants", synonyms: [], menuType: null },
  { tag: "bisexual", category: "Participants", synonyms: [], menuType: null },
  { tag: "trans", category: "Participants", synonyms: [], menuType: null },
  { tag: "cis", category: "Participants", synonyms: [], menuType: null },

  // Roleplay
  { tag: "roleplay", category: "Roleplay", synonyms: ["rp", "role playing", "fantasy play"], menuType: "standard" },
  { tag: "mommy", category: "Roleplay", synonyms: ["mommy dom", "mother roleplay", "maternal"], menuType: null },
  { tag: "nurse", category: "Roleplay", synonyms: ["nurse outfit", "medical roleplay"], menuType: null },
  { tag: "nun", category: "Roleplay", synonyms: ["nun costume", "religious roleplay"], menuType: null },
  { tag: "slave", category: "Roleplay", synonyms: ["slave play", "submissive", "servant"], menuType: null },
  { tag: "pet", category: "Roleplay", synonyms: ["petplay", "kitty", "puppy"], menuType: null },
  { tag: "master", category: "Roleplay", synonyms: ["master dom", "dominant", "owner"], menuType: null },
  { tag: "costume", category: "Roleplay", synonyms: ["cosplay", "costume play", "character cosplay"], menuType: null },
  { tag: "teacher", category: "Roleplay", synonyms: [], menuType: null },
  { tag: "student", category: "Roleplay", synonyms: [], menuType: null },
  { tag: "police", category: "Roleplay", synonyms: [], menuType: null },
  { tag: "prisoner", category: "Roleplay", synonyms: [], menuType: null },
  { tag: "vampire", category: "Roleplay", synonyms: [], menuType: null },
  { tag: "succubus", category: "Roleplay", synonyms: [], menuType: null },
    { tag: "monster", category: "Roleplay", synonyms: ["werewolf"], menuType: null },
  { tag: "cheating", category: "Roleplay", synonyms: ["NTR", "infidelity"], menuType: null },

  // Other / Meta
  { tag: "delete", category: "Other / Meta", synonyms: ["nopost", "remove"], menuType: null, internal: true },
  { tag: "photo", category: "Other / Meta", synonyms: ["picture", "pic"], menuType: null },
  { tag: "video", category: "Other / Meta", synonyms: ["vid"], menuType: null },
  { tag: "hidden", category: "Other / Meta", synonyms: ["hide"], menuType: null, internal: true },
  { tag: "multiple_camera_angles", category: "Other / Meta", synonyms: ["multiple camera angles", "extra camera angle", "multi angle"], menuType: "prep" },
  { tag: "edited", category: "Other / Meta", synonyms: ["editing", "custom editing"], menuType: "prep" },
  { tag: "under1min", category: "Other / Meta", synonyms: ["mini", "teaser", "preview", "snippet", "under1", "under 1 min"], menuType: null },
  { tag: "1to5min", category: "Other / Meta", synonyms: ["clip", "short", "1-5", "1-5min", "1-5mins", "1 to 5"], menuType: null },
  { tag: "5to10min", category: "Other / Meta", synonyms: ["5-10", "5-10min", "5 to 10", "scene", "medium"], menuType: null },
  { tag: "over10min", category: "Other / Meta", synonyms: ["long", "full", "fulllength", "full length", "feature", "10min", "over10", "over 10"], menuType: null },
];

// ──────────────────────────────────────────────────────────────────────────────
// Derived lookup structures (built once on load for fast O(1) lookups)
// ──────────────────────────────────────────────────────────────────────────────
export const CANONICAL_TAGS = TAGS.map((entry) => entry.tag);

export const TAG_BY_NAME = Object.fromEntries(
  TAGS.map((entry) => [entry.tag, entry])
);

export const SYNONYM_MAP = {};
TAGS.forEach(({ tag, synonyms }) => {
  synonyms.forEach((syn) => {
    SYNONYM_MAP[syn] = tag;
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Cached tag usage counts (fetched once)
// ──────────────────────────────────────────────────────────────────────────────
let cachedTagCounts = null;
let tagCountsPromise = null;

export const fetchTagCountsOnce = async () => {
  if (cachedTagCounts) return cachedTagCounts;
  if (tagCountsPromise) return tagCountsPromise;

  tagCountsPromise = apiFetch("/tag-stats")
    .then((res) => {
      if (!res.ok) throw new Error("Failed to fetch tag counts");
      return res.json();
    })
    .then((data) => {
      cachedTagCounts = data;
      return data;
    })
    .catch((err) => {
      console.error(err);
      return {};
    });

  return tagCountsPromise;
};

// ──────────────────────────────────────────────────────────────────────────────
// Fast lowercase lookup: synonym or canonical → canonical tag
// ──────────────────────────────────────────────────────────────────────────────
const LOWERCASE_MAP = {};
Object.keys(SYNONYM_MAP).forEach((syn) => {
  LOWERCASE_MAP[syn.toLowerCase()] = SYNONYM_MAP[syn];
});
CANONICAL_TAGS.forEach((tag) => {
  LOWERCASE_MAP[tag.toLowerCase()] = tag;
});

/**
 * Search tags by synonym or partial match
 * Returns sorted list of matching canonical tags
 */
export const searchTags = (query) => {
  if (!query) return [];
  const lower = query.toLowerCase().trim();

  const results = new Set();

  // Exact synonym match (highest priority)
  if (LOWERCASE_MAP[lower]) {
    results.add(LOWERCASE_MAP[lower]);
  }

  // Partial match on canonical tags
  CANONICAL_TAGS.forEach((tag) => {
    if (tag.toLowerCase().includes(lower)) {
      results.add(tag);
    }
  });

  // Partial match on synonyms → map to canonical
  Object.keys(SYNONYM_MAP).forEach((syn) => {
    if (syn.toLowerCase().includes(lower)) {
      results.add(SYNONYM_MAP[syn]);
    }
  });

  // Sort: exact → prefix matches → alphabetical
  return Array.from(results).sort((a, b) => {
    const aLower = a.toLowerCase();
    const bLower = b.toLowerCase();

    if (LOWERCASE_MAP[lower] === a) return -1;
    if (LOWERCASE_MAP[lower] === b) return 1;

    if (aLower.startsWith(lower) && !bLower.startsWith(lower)) return -1;
    if (!aLower.startsWith(lower) && bLower.startsWith(lower)) return 1;

    return aLower.localeCompare(bLower);
  });
};

/**
 * Normalize any tag list → deduped canonical tags only
 */
export const normalizeTags = (tags) => {
  if (!Array.isArray(tags)) return [];
  const set = new Set();
  tags.forEach((t) => {
    const lower = t.toLowerCase().trim();
    const canonical = LOWERCASE_MAP[lower];
    if (canonical) set.add(canonical);
  });
  return Array.from(set);
};

/**
 * Return the complete list of canonical tags
 */
export const getAllTags = () => CANONICAL_TAGS;

// ──────────────────────────────────────────────────────────────────────────────
// Interactive tag editor with autocomplete and save callback
// ──────────────────────────────────────────────────────────────────────────────
export const TagSelect = ({ initialTags = "", onSave, placeholder = "Type to add tags..." }) => {
  const [localTags, setLocalTags] = useState(
    initialTags.split(",").map((t) => t.trim()).filter((t) => t)
  );
  const [dateValue, setDateValue] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);
  const [counts, setCounts] = useState({});

  useEffect(() => {
    fetchTagCountsOnce().then(setCounts);
  }, []);

  // Sync local state when initialTags changes (important for edit reuse)
  useEffect(() => {
    const freshTags = initialTags
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    setLocalTags(freshTags);
  }, [initialTags]);

  // Update suggestions as user types
  useEffect(() => {
    if (inputValue.trim()) {
      const results = searchTags(inputValue);
      setFilteredSuggestions(results.filter((tag) => !localTags.includes(tag)));
    } else {
      setFilteredSuggestions([]);
    }
  }, [inputValue, localTags]);

  const addTag = (tag) => {
    tag = tag.trim();
    if (tag && !localTags.includes(tag)) {
      setLocalTags([...localTags, tag]);
    }
    setInputValue("");
  };

  const removeTag = (tagToRemove) => {
    setLocalTags(localTags.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      addTag(inputValue.trim());
    } else if (e.key === "Enter" && filteredSuggestions.length > 0) {
      e.preventDefault();
      addTag(filteredSuggestions[0]);
    }
  };

  const handleDateChange = (e) => {
    // Only allow numbers
    setDateValue(e.target.value.replace(/\D/g, ""));
  };

  const handleSave = () => {
    // Validation: 8 digit check
    if (dateValue.length > 0 && dateValue.length !== 8) {
      alert("Date must be exactly 8 digits.");
      return;
    }
    onSave(localTags.join(","), dateValue);
    setDateValue("");
  };

  return (
    <div style={{ maxWidth: "500px" }}>
      {/* Currently selected tags (removable pills) */}
      <div style={{ window: "fitContent" }}>
        {localTags.map((tag) => (
          <span
            key={tag}
            style={{
              display: "inline-block",
              background: "#000000",
              color: "#fff",
              margin: "1%",
              borderRadius: "10%",
              width: "fitContent",
            }}
          >
            {tag}
            <span
              style={{
                cursor: "pointer",
                fontWeight: "bold",
              }}
              onClick={() => removeTag(tag)}
            >
              x
            </span>
          </span>
        ))}
      </div>

      {/* Input field */}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Tag Search"
        style={{
          width: "100%",
          padding: ".5%",
          background: "#222",
          border: "1px solid #444",
          color: "#fff",
          borderRadius: "4%",
        }}
      />

      {/* Suggestion dropdown */}
      {filteredSuggestions.length > 0 && (
        <div
          style={{
            maxHeight: "10vh",
            overflowY: "auto",
            background: "#222",
            border: "1px solid #444",
            borderTop: "none",
            borderRadius: "4%",
          }}
        >
          {filteredSuggestions.map((tag) => (
            <div
              key={tag}
              style={{
                padding: "1%",
                margin: "1%",
                cursor: "pointer",
                background: "#333",
              }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => addTag(tag)}
            >
              {tag}({counts[tag] || 0})
            </div>
          ))}
        </div>
      )}

      {/* New: Date Input field */}
      <input
        type="text"
        inputMode="numeric"
        maxLength={8}
        value={dateValue}
        onChange={handleDateChange}
        placeholder="YYYYMMDD"
        style={{
          width: "100%",
          padding: ".5%",
          marginTop: "1%",
          background: "#222",
          border: "1px solid #444",
          color: "#fff",
          borderRadius: "4%",
        }}
      />

      {/* Save button */}
      <button
        onClick={handleSave}
        style={{
          marginTop: "1%",
          padding: "1%",
          background: "#0066cc",
          color: "white",
          border: "none",
          borderRadius: "4%",
          cursor: "pointer",
        }}
      >
        Save tags & date
      </button>
    </div>
  );
};

export const getTagsArray = (tagInput) => {
  if (!tagInput) return [];
  if (Array.isArray(tagInput)) return tagInput;
  if (typeof tagInput === "string") {
    return tagInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
  }
  return [];
};

/**
 * Clickable tag list with usage counts + lounge search links (sorted rarest first)
 */
export const ClickableTags = ({
  tags = "",
  emptyText = "None set",
  sortByCount = true,
}) => {
  const tagArray = getTagsArray(tags);
  const [counts, setCounts] = useState(() => cachedTagCounts || {});

  useEffect(() => {
    fetchTagCountsOnce().then(setCounts);
  }, []);

  if (tagArray.length === 0) {
    return <span style={{ color: "#666" }}>{emptyText}</span>;
  }

  const displayedTags = sortByCount
    ? [...tagArray].sort((a, b) => {
        const diff = (counts[a] || 0) - (counts[b] || 0);
        return diff !== 0 ? diff : a.localeCompare(b);
      })
    : tagArray;

  return (
    <div style={{ margin: 0, lineHeight: "1.1" }}>
      {displayedTags.map((tag) => (
        <span
          key={tag}
          style={{
            display: "inline-block",
            margin: "2px",
            padding: "1px 5px",
            border: "1px dashed #7abdff",
            borderRadius: "6px",
            lineHeight: "1.1",
            verticalAlign: "top",
          }}
        >
          <small style={{ lineHeight: "1.1" }}>
            <a
              href={`/lounge#${encodeURIComponent(tag)}`}
              style={{
                color: "#7abdff",
                textDecoration: "none",
                height: "auto",
                lineHeight: "1.1",
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.location.href = `/lounge#${encodeURIComponent(tag)}`;
              }}
            >
              {tag} ({counts[tag] || 0})
            </a>
          </small>
        </span>
      ))}
    </div>
  );
};

/**
 * Public tag directory ordered by CATEGORY_ORDER, excluding internal tags
 */
export const getPublicTagDirectory = (counts = {}) => {
  const publicTags = TAGS.filter((entry) => !entry.internal);

  const grouped = new Map(CATEGORY_ORDER.map((cat) => [cat, []]));
  publicTags.forEach((entry) => {
    if (!grouped.has(entry.category)) {
      grouped.set(entry.category, []);
    }
    grouped.get(entry.category).push({
      tag: entry.tag,
      category: entry.category,
      count: counts[entry.tag] || 0,
      synonyms: entry.synonyms,
      menuType: entry.menuType,
    });
  });

  return Array.from(grouped.values()).flat();
};
