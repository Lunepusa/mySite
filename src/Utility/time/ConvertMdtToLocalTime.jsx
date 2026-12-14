function parseTimeTo24Hour(timeStr) {
  const cleaned = String(timeStr).trim().toLowerCase();
  const match = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = match[2] ? parseInt(match[2], 10) : 0;
  const meridiem = match[3];

  if (meridiem === "pm" && hours < 12) hours += 12;
  if (meridiem === "am" && hours === 12) hours = 0;

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;

  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
  };
}

export function convertMdtToLocalTime(
  albertaTime,
  date = new Date().toISOString().split("T")[0],
  format = "time"
) {
  const formatOptionsMap = {
    time: {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZoneName: "shortGeneric",
    },
    date: { weekday: "short", month: "short", day: "2-digit", year: "numeric" },
    datetime: {
      weekday: "short",
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "shortGeneric",
    },
  };

  try {
    const dateStr =
      date instanceof Date
        ? date.toISOString().split("T")[0]
        : String(date).trim().split("T")[0];

    const parsedTime = parseTimeTo24Hour(albertaTime);
    if (!parsedTime) throw new Error("Invalid time");

    // Alberta is permanently on UTC-6 (year-round MDT / no seasonal clock changes)
    const albertaDate = new Date(
      `${dateStr}T${parsedTime.hours}:${parsedTime.minutes}:00-06:00`
    );

    if (isNaN(albertaDate.getTime())) throw new Error("Invalid date or time");

    const formatter = new Intl.DateTimeFormat("en-US", {
      ...formatOptionsMap[format],
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });

    let result = formatter.format(albertaDate);
    if (format === "datetime") {
      const parts = result.split(", ");
      result = `${parts[0]} - ${parts[1]}`;
    }
    return result;
  } catch (error) {
    console.error("Error converting time:", error);
    return "Invalid time";
  }
}

export const convertAlbertaToLocalTime = convertMdtToLocalTime;
export default convertMdtToLocalTime;