export const standardActivities = [
  "Sex Toy",
  "Specific Outfit",
  "Roleplay",
  "Femdom (I Dominate)",
  "Doggystyle",
  "Ramblefap",
  "lovense(not x-machine)",
  "Lingerie",
  "Day Clothes",
  "Nude",
  "Submissive (I Submit)",
  "Humiliation",
  "Pegging / Strap-On",
  "Riding",
  "Missionary",
  "Blowjob",
  "Tit Job",
  "Edging",
  "Teasing",
];

export const prepActivities = [
  "Extra Camera Angle",
  "self Bondage",
  "Piss",
  "Anal",
  "Fake Cum",
  "oil",
  "Editing",
  "Custom Editing",
  "Sex Machine",
];

export const getDynamicPlaceholder = (selectedTags = []) => {
  const prompts = [
    "Describe your fantasy... any preference on vertical or horizontal video?",
  ];
  if (selectedTags.includes("Specific Outfit"))
    prompts.push("What exact outfit are you picturing?");
  if (selectedTags.includes("Sex Toy"))
    prompts.push(
      "Which toy or style of toy should I use? realistic, fantasy, vibrating",
    );
  if (selectedTags.includes("Roleplay"))
    prompts.push("What is the scenario/setting?");
  if (selectedTags.includes("Femdom (I Dominate)"))
    prompts.push(
      "what are your top 3 kinks?(ex. sph) what are your hard limits?(ex. pegging)",
    );
  if (selectedTags.includes("lovense(not x-machine)"))
    prompts.push(
      "any preference on which lovense? do you want to make me a custom pattern?",
    );
  if (selectedTags.includes("Sex Machine"))
    prompts.push(
      "does NOT require 'lovense'Do you want to make me a custom pattern?",
    );
  if (selectedTags.includes("Extra Camera Angle"))
    prompts.push(
      "Does NOT require 'custom editing'. Were you thinking a cut to a different angles, or having 2 angles on screen at once?",
    );
  if (selectedTags.includes("Custom Editing"))
    prompts.push(
      "What sort of editing do you want to see? Voiceover, background music? greenscreen?(I dont have much experience with that one)",
    );
  if (prompts.length === 1)
    prompts.push(
      "What should I wear? what should I use? What exactly do you want to happen?",
    );
  return prompts.join(" ");
};