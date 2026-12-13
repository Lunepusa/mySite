// ──────────────────────────────────────────────────────────────────────────────
// 1. CONTROL PANEL (VARIABLES)
// ──────────────────────────────────────────────────────────────────────────────
export const QTY = {
  CONTENT_PERMINUTE: 3.0,
  PREPOST_HOURLY: 20.0,
  DISCUSSION_HOURLY: 10.0,
  EDITING_HOURLY: 20.0,
  LUBE_COST: 2.0,
  CONDOM_COST: 1.0,
  PANTYHOSE_COST: 5.0,
  MARKUP_RATE: 0.5,
  DISCOUNT_RATE: 0.25,
  VIDEO_MIN: 3,
  VIDEO_MAX: 15,
  PHOTO_MIN: 5,
  PHOTO_MAX: 20,
  VIDRATING_MAX: 5,
  CALL_MIN: 5,
  CALL_MAX: 30,
  SEXTING_MIN: 15,
  SEXTING_MAX: 60,
  CHATTING_MIN: 1,
  CHATTING_MAX: 30,
  BASE_DISCUSSION: 15,
  BASE_SETUP_VID: 30,
  BASE_SETUP_PIC: 15,
  BASE_SETUP_CALL: 60,
  BASE_SETUP_SEXT: 0,
  BASE_SETUP_VID_RATING: 15,
  BASE_DISC_TEXT_RATING: 30,
  BASE_DISC_CHATTING: 6,
  EXTRA_PREP_TAG_MINS: 30,
};

export const BLURBS = {
  INTRO:
    "My content is raw, unedited, and feels like you just asked your girlfriend to do a thing for you to enjoy. No studio polish: just me, my phone, and way too many toys and lingerie.",
  CUSTOMS:
    "Use the builder below or DM me your fantasy. I film when the mood strikes, so there’s no set schedule or upfront payment*. I'll message you when it’s done; pay then, and then I’ll send the files, plus anything else I made if I got inspired~",
  LIVE: "I only do live calls and sexting when I can give you my full attention and really have fun. Join my VIP mailer to catch me when I'm in the mood. Payment required upfront.",
  RATING:
    "Detailed ratings, same-day turnaround typically. message me first to confirm. Payment required upfront.",
  CHATTING:
    "Extremely casual, text only, asynchronous, no performance, replies when I have time between other things.",
    MEETS: 
    "Rules:\n1. Protection required for everything\n2. $100 deposit required 6-24 hrs prior to our meeting\n3. Likely no same-day meets\n4. Tell me ahead of time if you want to do any specific kink or activity so I can confirm I am capable"
};

// ──────────────────────────────────────────────────────────────────────────────
// 2. THE QTY ENGINE
// ──────────────────────────────────────────────────────────────────────────────
export const calculatePrice = ({
  discussionQty = 0,
  prePostQty = 0,
  contentQty = 0,
  editingQty = 0,
  consumables = 0,
  markupQty = 0,
  discountQty = 0,
}) => {
  const base =
    discussionQty * (QTY.DISCUSSION_HOURLY / 60) +
    prePostQty * (QTY.PREPOST_HOURLY / 60) +
    contentQty * QTY.CONTENT_PERMINUTE +
    editingQty * (QTY.EDITING_HOURLY / 60) +
    consumables;

  let currentMarkupBase = base;
  let totalMarkup = 0;
  for (let i = 0; i < markupQty; i++) {
    const amt = currentMarkupBase * QTY.MARKUP_RATE;
    totalMarkup += amt;
    currentMarkupBase += amt;
  }

  let currentDiscountBase = base;
  let totalDiscount = 0;
  for (let i = 0; i < discountQty; i++) {
    const amt = currentDiscountBase * QTY.DISCOUNT_RATE;
    totalDiscount += amt;
    currentDiscountBase -= amt;
  }

  const finalPrice = base + totalMarkup - totalDiscount;
  return Math.round(finalPrice);
};

// ──────────────────────────────────────────────────────────────────────────────
// 3. PRE-CALCULATED MIN / MAX RANGES
// ──────────────────────────────────────────────────────────────────────────────

// Min Calculations
export const picMin = calculatePrice({
  discussionQty: QTY.BASE_DISCUSSION,
  prePostQty: QTY.BASE_SETUP_PIC,
  contentQty: QTY.PHOTO_MIN * 0.5,
});
export const vidMin = calculatePrice({
  discussionQty: QTY.BASE_DISCUSSION,
  prePostQty: QTY.BASE_SETUP_VID,
  contentQty: QTY.VIDEO_MIN,
});
export const sextMin = calculatePrice({
  discussionQty: QTY.SEXTING_MIN * 0.5,
  prePostQty: QTY.BASE_SETUP_SEXT,
  contentQty: QTY.SEXTING_MIN * 0.5,
});
export const callMin = calculatePrice({
  discussionQty: 0,
  prePostQty: QTY.BASE_SETUP_CALL,
  contentQty: QTY.CALL_MIN,
  markupQty: 1,
});
export const txtRating = calculatePrice({
  discussionQty: QTY.BASE_DISC_TEXT_RATING,
});
export const vidRating = calculatePrice({
  discussionQty: QTY.BASE_DISCUSSION,
  prePostQty: QTY.BASE_SETUP_VID_RATING,
  contentQty: QTY.VIDRATING_MAX,
  markupQty: 1,
  discountQty: 1,
});
export const chatting = calculatePrice({
  discussionQty: 6,
});

// Max Calculations (Assuming max of 2 extra prep tags for calculation purposes)
export const maxExtraPrepTime = 2 * QTY.EXTRA_PREP_TAG_MINS;
export const picMax = calculatePrice({
  discussionQty: QTY.BASE_DISCUSSION,
  prePostQty: QTY.BASE_SETUP_PIC + Math.max(2, Math.floor((QTY.PHOTO_MAX * 0.5) / 2.5)),
  contentQty: QTY.PHOTO_MAX * 0.5,
  markupQty: 1,
});
export const vidMax = calculatePrice({
  discussionQty: QTY.BASE_DISCUSSION,
  prePostQty: QTY.BASE_SETUP_VID + Math.max(2, Math.floor(QTY.VIDEO_MAX / 2.5)),
  contentQty: QTY.VIDEO_MAX,
  markupQty: 1,
});
export const sextMax = calculatePrice({
  discussionQty: QTY.SEXTING_MIN * 0.5,
  prePostQty: QTY.BASE_SETUP_SEXT + Math.max(2, Math.floor((QTY.SEXTING_MAX * 0.5) / 2.5)),
  contentQty: QTY.SEXTING_MAX * 0.5,
  markupQty: 1,
});
export const callMax = calculatePrice({
  discussionQty: 0,
  prePostQty: QTY.BASE_SETUP_CALL + Math.max(2, Math.floor(QTY.CALL_MAX / 2.5)),
  contentQty: QTY.CALL_MAX,
  markupQty: 1,
});
export const vidRatingMax = calculatePrice({
  discussionQty: QTY.BASE_DISCUSSION,
  prePostQty: QTY.BASE_SETUP_VID_RATING + Math.max(2, Math.floor((QTY.VIDRATING_MAX * 0.5) / 2.5)),
  contentQty: 5,
  markupQty: 1,
  discountQty: 1,
});

// Max no extra prep time Calculations
export const picvanMax = calculatePrice({
  discussionQty: QTY.BASE_DISCUSSION,
  prePostQty: QTY.BASE_SETUP_PIC,
  contentQty: QTY.PHOTO_MAX * 0.5,
  markupQty: 0,
});
export const vidvanMax = calculatePrice({
  discussionQty: QTY.BASE_DISCUSSION,
  prePostQty: QTY.BASE_SETUP_VID,
  contentQty: QTY.VIDEO_MAX,
  markupQty: 0,
});
export const sextvanMax = calculatePrice({
  discussionQty: QTY.SEXTING_MIN * 0.5,
  prePostQty: QTY.BASE_SETUP_SEXT,
  contentQty: QTY.SEXTING_MAX * 0.5,
  markupQty: 0,
});
export const callvanMax = calculatePrice({
  discussionQty: 0,
  prePostQty: QTY.BASE_SETUP_CALL,
  contentQty: QTY.CALL_MAX,
  markupQty: 1,
});