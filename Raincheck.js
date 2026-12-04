const reasons = [
  ["Misdelivered package", "pick up a misdelivered package"],
  ["Borrowed fog machine", "return a borrowed fog machine"],
  ["Lost keys", "collect my lost keys"],
  ["Cake mix-up", "sort out a cake mix-up"],
  ["Runaway shopping cart", "retrieve a runaway shopping cart"],
  ["Stranded sourdough starter", "rescue a stranded sourdough starter"],
  ["Mystery envelope", "sign for a mystery envelope"],
  ["Surprise delivery", "meet a very impatient delivery driver"],
  ["Umbrella mix-up", "swap back a borrowed umbrella"],
  ["Extremely overdue book", "return an extremely overdue library book"],
  ["Mislabeled storage box", "claim a mislabeled storage box"],
  ["Houseplant handoff", "pick up a friend's houseplant"],
  ["Wrong suitcase", "trade back a suitcase I took by mistake"],
  ["Costume fitting", "make it to a last-minute costume fitting"],
  ["Rogue rental scooter", "return a rogue rental scooter"],
  ["Missing spare key", "track down a missing spare key"]
];
const reasonDescriptors = [
  "misdelivered", "borrowed", "misplaced", "mysterious", "slightly damp",
  "overenthusiastic", "unclaimed", "wobbly", "sentimental", "glitter-covered",
  "sleepy", "time-sensitive", "musical", "wayward", "disputed", "fragile",
  "confused", "fussy", "lonely", "overdue"
];
const reasonObjects = [
  "accordion", "alarm clock", "apron", "aquarium", "birdhouse", "blueberry pie",
  "board game", "book cart", "bottle cap", "bicycle bell", "cactus",
  "ceramic goose", "chess set", "coat rack", "compass", "cookie tin", "desk fan",
  "dollhouse", "drum kit", "envelope", "garden gnome", "hammock", "hourglass",
  "kettle", "lantern", "mailbox", "marble", "miniature train", "muffin tray",
  "old map", "parasol", "pocket watch", "quilt", "rubber duck", "snow globe"
];
const titleCase = (value) => value.replace(/\b\w/g, (letter) => letter.toUpperCase());
reasons.push(...reasonDescriptors.flatMap((descriptor) => reasonObjects.map((object) => [
  `The ${titleCase(`${descriptor} ${object}`)}`,
  `check on my ${descriptor} ${object}`
])));
const places = [
  "Moonbeam Parcel Depot", "Velvet Turnip Pavilion", "Widdershins Station",
  "North Pickle Junction", "Silver Kettle Arcade", "Cloudberry Exchange",
  "Thistlewick Annex", "Half-Past Hall", "West Button Market",
  "Blue Lantern Depot", "Crooked Compass Court", "Marigold Terminal",
  "Spare Sock Plaza", "Copper Acorn Center", "Juniper Clock Tower", "Gossamer Crossing"
];
const deadlines = [
  ["Closes in 20 minutes", "before it closes in 20 minutes"],
  ["15-minute window", "within the next 15 minutes"],
  ["By 6:30 p.m.", "by 6:30 p.m. sharp"],
  ["Before the last bus", "before the last bus leaves"],
  ["By the top of the hour", "by the top of the hour"],
  ["Before sunset", "before sunset"],
  ["30-minute window", "within the next half hour"],
  ["Before the evening shift", "before the evening shift starts"],
  ["By 8 p.m.", "by 8 p.m. tonight"],
  ["Before closing", "before closing time"]
];

const byId = (id) => document.getElementById(id);
const excuse = byId("excuse");
const helpDialog = byId("help-dialog");
const copyDialog = byId("copy-dialog");
let selection = [0, 0, 0];
let message = "";
let copyFeedback;

function render(animate = false) {
  const [reasonIndex, placeIndex, deadlineIndex] = selection;
  const [reasonLabel, reason] = reasons[reasonIndex];
  const place = places[placeIndex];
  const customTime = byId("custom-time").value;
  const [deadlineLabel, deadline] = customTime
    ? formatCustomDeadline(customTime)
    : deadlines[deadlineIndex];
  const highlight = (value) => {
    const span = document.createElement("span");
    span.textContent = value;
    return span;
  };

  message = `Sorry, I can’t make it. I have to ${reason} at ${place} ${deadline}.`;
  excuse.replaceChildren("“Sorry, I can’t make it. I have to ", highlight(reason),
    " at ", highlight(place), " ", highlight(deadline), ".”");
  byId("reason").textContent = reasonLabel;
  byId("location").textContent = place;
  byId("deadline").textContent = deadlineLabel;

  clearTimeout(copyFeedback);
  byId("copy-label").textContent = "Copy excuse";
  byId("status").textContent = "";
  if (animate) {
    excuse.classList.remove("fresh");
    requestAnimationFrame(() => requestAnimationFrame(() => excuse.classList.add("fresh")));
  }
}

function formatCustomDeadline(time) {
  const [hour, minute] = time.split(":").map(Number);
  const displayHour = hour % 12 || 12;
  const period = hour < 12 ? "a.m." : "p.m.";
  const formattedTime = `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
  return [`By ${formattedTime}`, `by ${formattedTime}`];
}

function generate() {
  const poolSizes = [reasons.length, places.length, deadlines.length];
  const held = [...document.querySelectorAll(".hold")].map((button) => button.getAttribute("aria-pressed") === "true");
  if (held.every(Boolean)) {
    byId("status").textContent = "All three pieces are held. Unhold at least one to generate a new excuse.";
    return;
  }
  selection = selection.map((current, index) => {
    if (held[index]) return current;
    const size = poolSizes[index];
    const next = Math.floor(Math.random() * (size - 1));
    return next >= current ? next + 1 : next;
  });
  render(true);
}

byId("generate").addEventListener("click", generate);
byId("custom-time").addEventListener("input", () => render());
document.querySelectorAll(".hold").forEach((button) => {
  button.addEventListener("click", () => {
    const isHeld = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(isHeld));
    button.textContent = isHeld ? "Held" : "Hold";
    button.setAttribute("aria-label", `${isHeld ? "Release" : "Hold"} ${button.dataset.piece}`);
    byId("status").textContent = "";
  });
});
byId("help").addEventListener("click", () => helpDialog.showModal());
byId("copy").addEventListener("click", async () => {
  const textToCopy = message;
  try {
    await navigator.clipboard.writeText(textToCopy);
    if (textToCopy === message) {
      byId("copy-label").textContent = "Copied!";
      byId("status").textContent = "Excuse copied to clipboard.";
      clearTimeout(copyFeedback);
      copyFeedback = setTimeout(() => { byId("copy-label").textContent = "Copy excuse"; }, 1800);
    }
  } catch {
    const manualCopy = byId("manual-copy");
    manualCopy.value = textToCopy;
    if (!copyDialog.open) copyDialog.showModal();
    manualCopy.focus();
    manualCopy.select();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.code !== "Space" || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.defaultPrevented || helpDialog.open || copyDialog.open ||
      event.target !== document.body) return;
  event.preventDefault();
  generate();
});

render();
