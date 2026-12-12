"use strict";

const STORAGE_KEY = "care10.highfort-deal-desk.v1";
const contactForm = document.querySelector("#contact-form");
const contactList = document.querySelector("#contact-list");
const feedback = document.querySelector("#feedback");
const dealForm = document.querySelector("#deal-form");
const contactSelect = document.querySelector("#deal-contact");
const dealList = document.querySelector("#deal-list");
const stages = ["Lead", "Qualified", "Offer"];
const currency = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
let state = { version: 1, contacts: [], deals: [] };
let storageReady = true;

function notify(message, error = false) {
  feedback.textContent = message;
  feedback.classList.toggle("error", error);
}

function validSavedState(data) {
  if (!data || data.version !== 1 || !Array.isArray(data.contacts) || !Array.isArray(data.deals)) {
    return false;
  }
  const validText = (value, limit) => typeof value === "string" && value.trim().length > 0 && value.length <= limit;
  const contactIds = new Set();
  for (const contact of data.contacts) {
    if (!contact || !validText(contact.id, 100) || contactIds.has(contact.id) ||
        !validText(contact.name, 100) || !validText(contact.email, 200)) {
      return false;
    }
    contactIds.add(contact.id);
  }
  const dealIds = new Set();
  for (const deal of data.deals) {
    if (!deal || !validText(deal.id, 100) || dealIds.has(deal.id) ||
        !contactIds.has(deal.contactId) || !validText(deal.aircraft, 100) ||
        !Number.isFinite(deal.valueCad) || deal.valueCad < 0 || deal.valueCad > 1000000000 ||
        !stages.includes(deal.stage)) {
      return false;
    }
    dealIds.add(deal.id);
  }
  return true;
}

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved !== null) {
    const parsed = JSON.parse(saved);
    if (!validSavedState(parsed)) {
      throw new Error("Saved data has invalid records or broken buyer links.");
    }
    state = parsed;
  }
} catch (error) {
  storageReady = false;
  console.error("Could not load Deal Desk data.", error);
  notify("Saved data could not be loaded. Nothing was overwritten.", true);
}

function save(nextState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    state = nextState;
    return true;
  } catch (error) {
    console.error("Could not save Deal Desk data.", error);
    notify("Could not save. Check browser storage and try again.", true);
    return false;
  }
}

function renderContacts() {
  const selectedContact = contactSelect.value;
  contactList.replaceChildren();
  contactSelect.replaceChildren(new Option("Choose a buyer", ""));
  if (state.contacts.length === 0) {
    const item = document.createElement("li");
    item.className = "empty";
    item.textContent = "No buyers yet.";
    contactList.append(item);
  }
  for (const contact of state.contacts) {
    const item = document.createElement("li");
    const dealTotal = state.deals.filter((deal) => deal.contactId === contact.id).length;
    item.textContent = `${contact.name} - ${contact.email} - ${dealTotal} deal${dealTotal === 1 ? "" : "s"}`;
    contactList.append(item);
    contactSelect.add(new Option(`${contact.name} (${contact.email})`, contact.id));
  }
  contactSelect.value = selectedContact;
  for (const control of contactForm.elements) {
    control.disabled = !storageReady;
  }
  for (const control of dealForm.elements) {
    control.disabled = !storageReady || state.contacts.length === 0;
  }
}

function renderDeals() {
  dealList.replaceChildren();
  document.querySelector("#deal-count").textContent = `(${state.deals.length})`;
  if (state.deals.length === 0) {
    const row = dealList.insertRow();
    const cell = row.insertCell();
    cell.colSpan = 5;
    cell.className = "empty";
    cell.textContent = "No deals yet.";
  }
  for (const deal of state.deals) {
    const contact = state.contacts.find((item) => item.id === deal.contactId);
    const row = dealList.insertRow();
    row.insertCell().textContent = contact.name;
    row.insertCell().textContent = deal.aircraft;
    const valueCell = row.insertCell();
    valueCell.className = "money";
    valueCell.textContent = currency.format(deal.valueCad);
    const reached = stages.indexOf(deal.stage);
    const progress = document.createElement("ol");
    progress.className = "progress";
    progress.setAttribute("aria-label", `Progress: ${stages.slice(0, reached + 1).join(", ")}`);
    stages.forEach((stage, index) => {
      const step = document.createElement("li");
      step.textContent = stage;
      if (index <= reached) {
        step.className = `done stage-${stage.toLowerCase()}`;
      }
      progress.append(step);
    });
    row.insertCell().append(progress);
    const select = document.createElement("select");
    select.className = `stage-select stage-${deal.stage.toLowerCase()}`;
    select.setAttribute("aria-label", `Stage for ${deal.aircraft}`);
    for (const stage of stages) {
      select.add(new Option(stage, stage));
    }
    select.value = deal.stage;
    select.addEventListener("change", () => {
      const nextState = {
        ...state,
        deals: state.deals.map((item) => item.id === deal.id ? { ...item, stage: select.value } : item),
      };
      if (save(nextState)) {
        notify(`${deal.aircraft} moved to ${select.value}.`);
      }
      renderDeals();
    });
    row.insertCell().append(select);
  }
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = contactForm.elements.name.value.trim();
  const email = contactForm.elements.email.value.trim().toLowerCase();
  if (!name || !email || !contactForm.reportValidity()) {
    notify("Enter a name and a valid email.", true);
    return;
  }
  if (state.contacts.some((contact) => contact.email.toLowerCase() === email)) {
    notify("A buyer with that email already exists.", true);
    return;
  }
  if (!storageReady) {
    return;
  }
  const contact = { id: crypto.randomUUID(), name, email };
  if (!save({ ...state, contacts: [...state.contacts, contact] })) {
    return;
  }
  contactForm.reset();
  renderContacts();
  notify(`Buyer saved: ${name}.`);
});

dealForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const contactId = dealForm.elements.contactId.value;
  const aircraft = dealForm.elements.aircraft.value.trim();
  const rawValue = dealForm.elements.valueCad.value;
  const valueCad = Number(rawValue);
  if (!dealForm.reportValidity() || !aircraft || rawValue === "" ||
      !Number.isFinite(valueCad) || valueCad < 0 ||
      !state.contacts.some((contact) => contact.id === contactId)) {
    notify("Choose a buyer, enter an aircraft and a price of 0 or more.", true);
    return;
  }
  if (!storageReady) {
    return;
  }
  const deal = { id: crypto.randomUUID(), contactId, aircraft, valueCad, stage: "Lead" };
  if (!save({ ...state, deals: [...state.deals, deal] })) {
    return;
  }
  dealForm.reset();
  renderContacts();
  renderDeals();
  const buyer = state.contacts.find((contact) => contact.id === contactId);
  notify(`Deal added: ${aircraft} for ${buyer.name}.`);
});

renderContacts();
renderDeals();

contactForm.addEventListener("invalid", () => {
  notify("Enter a name and a valid email.", true);
}, true);

dealForm.addEventListener("invalid", () => {
  notify("Choose a buyer, enter an aircraft and a price of 0 or more.", true);
}, true);
