import React, { useState, useEffect, useMemo } from "react";
import { convertMdtToLocalTime } from "./ConvertMdtToLocalTime.jsx";

function isWithinRange(time, startHour, endHour, isOvernight) {
  const hour = time.getHours();
  if (isOvernight) {
    return hour >= startHour || hour < endHour;
  }
  return hour >= startHour && hour < endHour;
}

function parseHour24(timeStr) {
  const cleaned = timeStr.trim().toLowerCase();
  const match = cleaned.match(/^(\d{1,2})(?::\d{2})?\s*(am|pm)?$/);
  if (!match) return 0;

  let hour = parseInt(match[1], 10);
  const meridiem = match[2];

  if (meridiem === "pm" && hour < 12) hour += 12;
  if (meridiem === "am" && hour === 12) hour = 0;

  return hour;
}

function convertTimeRange(range, baseDate) {
  const [startStr, endStr] = range.split(" - ").map((s) => s.trim().toLowerCase());
  let endBaseDate = baseDate;

  const startHour24 = parseHour24(startStr);
  const endHour24 = parseHour24(endStr);

  // If the Alberta window crosses midnight (e.g. 8:00 pm - 2:00 am), advance end date by 1 day
  if (endHour24 < startHour24) {
    const nextDay = new Date(`${baseDate}T12:00:00Z`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    endBaseDate = nextDay.toISOString().split("T")[0];
  }

  const startLocal = convertMdtToLocalTime(startStr, baseDate);
  const endLocal = convertMdtToLocalTime(endStr, endBaseDate);

  const startLocalHour = parseInt(startLocal.split(":")[0], 10) || 0;
  const endLocalHour = parseInt(endLocal.split(":")[0], 10) || 0;

  // Evaluate overnight in the viewer's local timezone so timezone-shifted midnight crossings render accurately
  const isLocalOvernight =
    startLocalHour !== endLocalHour && endLocalHour < startLocalHour;

  return [startLocalHour, endLocalHour, isLocalOvernight];
}

export function LocalTimeSchedule({
  schedules,
  descriptions = {},
  format = "time",
}) {
  const [schedule, setSchedule] = useState([]);
  const daysOfWeek = ["Sun", "Mon", "Tues", "Wed", "Thur", "Fri", "Sat"];

  const rangeMap = useMemo(() => {
    const map = {};
    const baseDate = new Date();

    for (const [dayName, ranges] of Object.entries(schedules)) {
      const currentDay = baseDate.getDay();
      const targetDay = daysOfWeek.indexOf(dayName);
      const dayDiff = (targetDay - currentDay + 7) % 7;
      const dayDate = new Date(baseDate);
      dayDate.setDate(baseDate.getDate() + dayDiff);
      const dateStr = dayDate.toISOString().split("T")[0];

      map[dayName] = ranges.map((range) => convertTimeRange(range, dateStr));
    }
    return map;
  }, [schedules]);

  useEffect(() => {
    const updateSchedule = () => {
      const now = new Date();
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const timeFormatter = new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZoneName: "shortGeneric",
        timeZone,
      });

      const hourlySchedule = Array.from({ length: 24 }, (_, i) => {
        const scheduleTime = new Date(now);
        scheduleTime.setHours(i, 0, 0, 0);
        const formattedTime = timeFormatter.format(scheduleTime);

        const statuses = {};
        for (const [dayName, ranges] of Object.entries(rangeMap)) {
          statuses[dayName] = ranges.some(([start, end, isOvernight]) =>
            isWithinRange(scheduleTime, start, end, isOvernight)
          );
        }

        const isCurrent =
          Math.abs(scheduleTime.getHours() - now.getHours()) < 1 &&
          now.getMinutes() < 60;

        return { time: formattedTime, statuses, isCurrent };
      });

      setSchedule(hourlySchedule);
    };

    updateSchedule();
    const interval = setInterval(updateSchedule, 60000);
    return () => clearInterval(interval);
  }, [rangeMap, format]);

  const scheduleDisplay = useMemo(() => {
    const columnNames = Object.keys(schedules);
    const now = new Date();
    const currentDay = daysOfWeek[now.getDay()];

    return (
      <table
        style={{
          borderCollapse: "collapse",
          width: "95%",
          border: "1px solid #ccc",
          height: "90vh",
          fontSize: "small",
        }}
      >
        <caption style={{ fontSize: "smaller", color: "#666", padding: "5px" }}>
          Grey cells indicate available times
        </caption>
        <colgroup>
          <col style={{ width: "12%" }} />
          {columnNames.map((_, index) => (
            <col key={index} style={{ width: `${88 / columnNames.length}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th style={{ border: "1px solid #ccc" }}>Time</th>
            {columnNames.map((name, index) => (
              <th key={index} style={{ border: "1px solid #ccc" }}>
                <div>{name}</div>
                <div style={{ fontSize: "smaller", fontWeight: "normal" }}>
                  {descriptions[name] ? (
                    <ul>
                      {descriptions[name].split("\n").map((item, i) =>
                        item.trim() && <li key={i}>{item.replace(/^- /, "")}</li>
                      )}
                    </ul>
                  ) : ""}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {schedule.map(({ time, statuses, isCurrent }, index) => (
            <tr key={index}>
              <td
                style={{
                  border: "1px solid #ccc",
                  backgroundColor: "black",
                  width: "12%",
                  textAlign: "center",
                }}
              >
                {time}
              </td>
              {columnNames.map((columnName, colIndex) => {
                const isActive = statuses[columnName];
                const isCurrentCell = isCurrent && columnName === currentDay;
                const backgroundColor = isCurrentCell
                  ? "lightgrey"
                  : isActive
                    ? "grey"
                    : "black";

                return (
                  <td
                    key={colIndex}
                    style={{
                      border: isCurrentCell ? "3px dashed white" : "1px solid #ccc",
                      backgroundColor,
                      color: isActive || isCurrentCell ? "#000" : "#666",
                    }}
                  ></td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }, [schedule, format, schedules]);

  return <div>{scheduleDisplay}</div>;
}

export default LocalTimeSchedule;