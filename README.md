# Highfort Deal Desk

I’m building a larger application for jet brokers. For my CARE10 portfolio at St. Lawrence College, I focused on one part of its CRM for Highfort Jets. Deal Desk gives brokers **better organization and better tracking** by keeping each buyer, aircraft, estimated price, and deal stage together on one page.

When a buyer asks about a jet, a broker needs to remember which aircraft they discussed, the estimated price and how far the conversation got.

## Run it

Keep the project files in the same folder and open `index.html` in your browser. There’s nothing to install.

## How it works

Save a buyer, then select them under **New deal**. Enter the aircraft model and estimated price in Canadian dollars. If you don’t have a price yet, enter `0`. Each deal starts at **Lead**.

| Stage | When to use it |
| --- | --- |
| Lead | The buyer has asked about the aircraft. |
| Qualified | The broker has confirmed the buyer’s budget, timeline and aircraft requirements. |
| Offer | The buyer is preparing an offer or has already made one. |

You can move a deal forward or back if the conversation changes. The colour-coded stage indicator shows where it stands.

## Try it

1. Add **Alex Morgan** as a buyer with the email `alex.morgan@example.test`.
2. Under **New deal**, select Alex, enter **Citation XLS** and set the estimated price to `4500000`.
3. Click **Add deal**, then move it from **Lead** to **Qualified** and finally to **Offer**.
4. Refresh the page. You should still see Alex’s Citation XLS deal at **Offer** with a value of **$4,500,000.00 CAD**.

## How it saves data

I used plain HTML, CSS and JavaScript so the project can run by opening a single file. Each deal stores the buyer’s contact ID, which keeps the aircraft linked to the right person even if two buyers have the same name.

The app saves records in the browser using `localStorage`. Use sample contacts and open the app from the same folder and browser profile each time. Clearing browser data can erase your records. For a version that several brokers could use together, I’d add sign-in and a shared database.

## Testing

I checked the buyer-to-offer workflow, refreshed the page to confirm the deal was still there, and tested blank fields, negative prices and duplicate emails.

One bug showed up when a saved deal pointed to a buyer who no longer existed. The pipeline crashed while trying to display the buyer’s name. The app now checks those links before loading the pipeline. If it finds a broken link, it shows a warning and leaves the saved records untouched.
