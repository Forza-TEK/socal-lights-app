// Monetization settings. Everything is OFF until a value is filled in; no secrets belong here (these are public links).
export const SITE = {
  // Tip jar. Cash App: "https://cash.app/$yourcashtag". Leave "" to hide the donate button.
  donateUrl: "https://cash.app/$RelaxationMeditation",
  donateLabel: "Tip with Cash App",

  // Amazon Associates tracking id (looks like "socallights-20"). Leave "" to hide the Shop tab.
  amazonTag: "socallightsap-20",
  // Shop results are sorted by price, high to low ("price-desc-rank"), and the search words get this extra word to favor higher-end products. Blank either one to turn it off.
  shopSort: "price-desc-rank",
  shopHighEnd: "premium",
  // Shop tab: the seasons that have a shop. The categories and Amazon search words themselves are in shop-data.js, loaded only when someone opens the Shop tab.
  shopSeasons: ["halloween", "christmas", "newyear", "valentines", "spring", "summer"],

  // Ticket affiliate programs, by the host of the event link. Two kinds of rule:
  //   { "eventbrite.com": { param: "aff", value: "socallights" } }                       adds a tracking parameter
  //   { "ticketmaster.com": { template: "https://ticketmaster.evyy.net/c/ID/CAMPAIGN/4272?u={url}" } }  wraps the link in a network deep link ({url} = the event link)
  // Empty = links are left untouched.
  ticketAffiliates: {},

  contactEmail: "info@socallights.app",
};
