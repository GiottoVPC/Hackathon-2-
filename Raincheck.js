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
  const [deadlineLabel, deadline] = deadlines[deadlineIndex];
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

function generate() {
  const poolSizes = [reasons.length, places.length, deadlines.length];
  let next;
  do {
    next = poolSizes.map((size) => Math.floor(Math.random() * size));
  } while (next.every((value, index) => value === selection[index]));
  selection = next;
  render(true);
}

byId("generate").addEventListener("click", generate);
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
