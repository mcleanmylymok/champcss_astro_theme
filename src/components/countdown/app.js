function parseLocalDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function addMonthsClamped(date, monthsToAdd) {
  const result = new Date(date);
  const originalDay = result.getDate();

  result.setDate(1);
  result.setMonth(result.getMonth() + monthsToAdd);

  const lastDayOfMonth = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0,
  ).getDate();

  result.setDate(Math.min(originalDay, lastDayOfMonth));
  return result;
}

document.querySelectorAll(".countdown").forEach((countdown) => {
  const targetDate = parseLocalDate(countdown.dataset.targetDate);
  const monthOutput = countdown.querySelector("[data-month]");
  const weeksOutput = countdown.querySelector("[data-weeks]");
  const daysOutput = countdown.querySelector("[data-days]");

  if (!targetDate) {
    console.error("Countdown needs a valid date in YYYY-MM-DD format.");
    return;
  }

  if (!monthOutput || !weeksOutput || !daysOutput) {
    console.error("Countdown is missing a months, weeks, or days output.");
    return;
  }

  let intervalId;

  function updateCountdown() {
    const now = new Date();

    if (targetDate <= now) {
      monthOutput.textContent = "0";
      weeksOutput.textContent = "0";
      daysOutput.textContent = "0";

      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
      return;
    }

    let months =
      (targetDate.getFullYear() - now.getFullYear()) * 12 +
      targetDate.getMonth() -
      now.getMonth();

    if (addMonthsClamped(now, months) > targetDate) {
      months -= 1;
    }

    const monthAnchor = addMonthsClamped(now, months);
    let remainingSeconds = Math.floor(
      (targetDate.getTime() - monthAnchor.getTime()) / 1000,
    );

    const weeks = Math.floor(remainingSeconds / 604800);
    remainingSeconds %= 604800;

    const days = Math.floor(remainingSeconds / 86400);

    monthOutput.textContent = String(months);
    weeksOutput.textContent = String(weeks);
    daysOutput.textContent = String(days);
  }

  updateCountdown();
  if (targetDate > new Date()) {
    intervalId = window.setInterval(updateCountdown, 1000);
  }
});
