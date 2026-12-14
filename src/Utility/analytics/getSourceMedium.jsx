export const getSourceMedium = (queryParam) => {
  const mappings = {
    twitterbio: { source: "twitter", medium: "bio" },
    twitterdm: { source: "twitter", medium: "dm" },
    // ... paste your remaining predefined shorthands here
    twittersd: { source: "twitter", medium: "sugardaddy" },
    twittered: { source: "twitter", medium: "sugardaddy" },
  };

  if (mappings[queryParam]) {
    return mappings[queryParam];
  }

  const hasSeparator = queryParam.includes("-") || queryParam.includes("_");
  const separator = queryParam.includes("-") ? "-" : "_";
  const parts = queryParam.split(separator);

  if (hasSeparator && parts.length === 2) {
    const [source, medium] = parts;
    if (source && medium) {
      return { source: source.toLowerCase(), medium: medium.toLowerCase() };
    }
  }

  if (!hasSeparator && queryParam && queryParam !== "none") {
    return { source: queryParam.toLowerCase(), medium: "unknown" };
  }

  return { source: "unknown", medium: "unknown" };
};

export default getSourceMedium;