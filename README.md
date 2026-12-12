# Highfort Deal Desk

A small, independent CARE10 portfolio prototype by Michael Onyejide, Computer
Programming, targeted at Highfort Jets. It is not an official Highfort product.

## Aircraft-sales challenge

A broker needs to keep the buyer and aircraft opportunity together instead of
losing the connection across separate notes. This single-page tracker links
each aircraft deal to a saved buyer and makes its current sales stage visible.

## Run it

Open `index.html` in a current desktop browser. There is no installation,
server, account or build step. Keep the four project files in the same folder.

## What it does

- Add a fictional buyer name and email.
- Create an aircraft deal linked to a saved buyer, with an estimated CAD value.
- Move each deal through Lead, Qualified and Offer using its stage selector.
- Restore contacts, linked deals, values and stages after a page refresh.
- Display storage failures instead of claiming an unsaved contact was saved.

Only fictional data belongs here. Data stays in this browser profile on this
device; the repository contains no contact database.

## Try the complete workflow

1. Save **Alex Morgan**, email **alex.morgan@example.test** (fictional).
2. Select that buyer, enter **Citation XLS** and estimated value **4500000**.
3. Create the deal; it starts at **Lead**.
4. Change its stage to **Qualified**, then **Offer**.
5. Refresh. The saved buyer, aircraft, **CAD $4,500,000.00** and **Offer** remain.

The stage selector can move in either direction when a conversation changes.
Values are estimates, not quotes, and must be between CAD 0 and CAD
1,000,000,000 with at most two decimal places. Required fields, negative values
and duplicate contact emails are rejected. Zero is allowed for an unpriced lead.

## Design and limits

Plain HTML, CSS and JavaScript keep the app runnable by opening a file. There
are no dependencies, external fonts, analytics or network requests. Deals store
a contact ID rather than a copied buyer name, so the relationship is explicit.
User-entered text is rendered as text, not executable HTML.

`localStorage` uses the key `care10.highfort-deal-desk.v1`. Storage for `file:`
pages varies between browsers; test in the same browser and keep the same file
location. Moving the folder, using another profile, private browsing or clearing
browser data may make records unavailable. This is not a shared CRM or backup.

Invalid saved records, including deals with missing buyer links, are detected
before rendering. The app shows a warning, disables entry and leaves the stored
data untouched rather than overwriting it. Storage-write failures keep the form
and do not claim success.

Outside this prototype: accounts, team sharing, real customer data, document
handling and automatic pricing. The next improvement would be a shared database
with broker sign-in. The original charter demo and the larger Altimeter/AETHER
project are separate and are not included here.

## Browser checks

The portfolio evidence is kept outside this repository. It covers the complete
fictional buyer/deal/Offer workflow, refresh persistence, required-field and
negative-value rejection. Additional checks exercise duplicate emails, safe text
display, corrupt saved data and blocked storage writes.

During testing, an invalid saved deal with a missing buyer link caused a
rendering error. Record and relationship validation now catches it before the
page renders; the regression was retested without overwriting the invalid data.
