"use strict";

const STORAGE_KEY = "care10.highfort-deal-desk.v1";
const contactForm = document.querySelector("#contact-form");
const contactList = document.querySelector("#contact-list");
const feedback = document.querySelector("#feedback");
let state = { version: 1, contacts: [], deals: [] };
let storageReady = true;

function notify(message, error = false) {
  feedback.textContent = message;
  feedback.classList.toggle("error", error);
}

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved !== null) {
    const parsed = JSON.parse(saved);
    if (parsed.version !== 1 || !Array.isArray(parsed.contacts) || !Array.isArray(parsed.deals)) {
      throw new Error("Unrecognized saved-data format.");
    }
    state = parsed;
  }
} catch (error) {
  storageReady = false;
  console.error("Could not load Deal Desk data.", error);
  notify("Saved data could not be loaded. Nothing was overwritten. Check browser storage before continuing.", true);
}

function save(nextState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    state = nextState;
    return true;
  } catch (error) {
    console.error("Could not save Deal Desk data.", error);
    notify("Could not save. Allow browser storage or free space, then try again. Your form has been kept.", true);
    return false;
  }
}

function renderContacts() {
  contactList.replaceChildren();
  if (state.contacts.length === 0) {
    const item = document.createElement("li");
    item.className = "empty";
    item.textContent = "No contacts yet.";
    contactList.append(item);
  }
  for (const contact of state.contacts) {
    const item = document.createElement("li");
    item.textContent = `${contact.name} - ${contact.email}`;
    contactList.append(item);
  }
  for (const control of contactForm.elements) {
    control.disabled = !storageReady;
  }
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = contactForm.elements.name.value.trim();
  const email = contactForm.elements.email.value.trim().toLowerCase();
  if (!name || !email || !contactForm.reportValidity()) {
    notify("Enter a buyer name and a valid email address.", true);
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
  notify(`Contact saved: ${name}.`);
});

renderContacts();
