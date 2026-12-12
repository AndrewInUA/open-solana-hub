import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isoDateTime, parseEvent, buildAboutEvent } from "./build-news.mjs";

describe("isoDateTime", () => {
  it("turns a YAML Date into an ISO calendar date", () => {
    const end = new Date(Date.UTC(2026, 7, 27));
    assert.equal(isoDateTime(end), "2026-08-27");
    assert.equal(String(end).slice(0, 10).includes("-"), false);
  });

  it("keeps a datetime that already includes an offset", () => {
    assert.equal(
      isoDateTime("2026-08-26T08:00:00+02:00"),
      "2026-08-26T08:00:00+02:00"
    );
  });

  it("reads date-only strings", () => {
    assert.equal(isoDateTime("2026-08-24"), "2026-08-24");
  });
});

describe("event structured data", () => {
  it("fills the fields Google Search Console flags, on the event and its parent", () => {
    const event = parseEvent({
      event: {
        name: "Solana Summit Serbia 2026",
        description: "Two days of talks. Admission is free.",
        start: new Date(Date.UTC(2026, 7, 26)),
        end: "2026-08-27T19:00:00+02:00",
        venue: "Sava Congress Center",
        street: "Milentija Popovića 9",
        postal_code: "11070",
        city: "Belgrade",
        country: "RS",
        url: "https://solanasummit.rs/",
        organizer: "Superteam Balkan",
        offer_url: "https://luma.com/solana-summit-serbia",
        offer_price: 0,
        offer_currency: "EUR",
        offer_availability: "SoldOut",
        super_event: "Belgrade Blockchain Week",
        super_description: "A city-wide week of crypto events.",
        super_start: new Date(Date.UTC(2026, 7, 24)),
        super_end: new Date(Date.UTC(2026, 7, 30)),
        super_url: "https://belgradeblockchainweek.com/",
        super_offer_url: "https://belgradeblockchainweek.com/",
        super_offer_price: 0,
        super_offer_currency: "EUR",
        super_offer_availability: "SoldOut",
      },
    });

    const image = {
      "@type": "ImageObject",
      url: "https://www.opensolanahub.com/content/media/summit-serbia-2026-card.jpg",
      width: 1200,
      height: 630,
    };
    const about = buildAboutEvent(event, { description: "fallback", image });

    assert.equal(about.startDate, "2026-08-26");
    assert.equal(about.endDate, "2026-08-27T19:00:00+02:00");
    assert.equal(about.description, "Two days of talks. Admission is free.");
    assert.equal(about.image, image);
    assert.equal(about.eventStatus, "https://schema.org/EventScheduled");
    assert.equal(about.offers.price, 0);
    assert.equal(about.offers.priceCurrency, "EUR");
    assert.equal(about.offers.availability, "https://schema.org/SoldOut");
    assert.equal(about.offers.url, "https://luma.com/solana-summit-serbia");
    assert.equal(about.location.address.streetAddress, "Milentija Popovića 9");
    assert.equal(about.location.address.postalCode, "11070");

    assert.equal(about.superEvent.startDate, "2026-08-24");
    assert.equal(about.superEvent.endDate, "2026-08-30");
    assert.equal(about.superEvent.description, "A city-wide week of crypto events.");
    assert.equal(about.superEvent.image, image);
    assert.equal(about.superEvent.eventStatus, "https://schema.org/EventScheduled");
    assert.equal(about.superEvent.location.name, "Belgrade");
    assert.equal(about.superEvent.offers.price, 0);
    assert.equal(about.superEvent.offers.availability, "https://schema.org/SoldOut");
    assert.equal(JSON.stringify(about).includes("Aug "), false);
  });

  it("does not invent a ticket price when none was provided", () => {
    const event = parseEvent({
      event: { name: "Office hours", start: "2026-09-01", city: "Belgrade" },
    });
    const about = buildAboutEvent(event, {
      description: "A public meetup.",
      image: "https://www.opensolanahub.com/assets/open-solana-hub-logo.png",
    });
    assert.equal(about.description, "A public meetup.");
    assert.equal(about.offers, undefined);
    assert.equal(about.endDate, undefined);
  });
});
