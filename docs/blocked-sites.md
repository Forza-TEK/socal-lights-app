# Sites that refuse automated visitors

Checked 2026-10-31. These sites answer **403 Access Denied** to our honest bot requests (User-Agent `SoCalLightsBot`, with a contact URL), even for `robots.txt`. The Whittier sites are behind Akamai bot protection (`server: AkamaiGHost`), which turns away cloud and data-center traffic whatever the User-Agent. Anthropic's own fetch tool is refused too. Setting the cloud network to Full does not help: the block is on the site's side.

**Rule: never try to get around it** (no spoofed browsers, no proxies, no retries after a 403). Log the host here and use another route.

## Routes that work
1. **Partner and second-hand pages that list the same events:** chambers of commerce, business associations, museums, historical societies, libraries, school districts, Patch, local papers, Macaroni Kid editions (the Norwalk edition covers Whittier), MomsLA, SceneOC. These are often easier to read and are public.
2. **Search-result snippets.** A web search often shows the page's title, date and place without loading it. Use them to find a date, then confirm on a page that loads.
3. **Last year's page pattern.** A search snippet for a blocked page can show last year's date. If an event repeats on a known pattern and no 2026 page exists, add it as `expected` with the date estimated from prior years and say so in the blurb (see `docs/updating-events.md`).
4. **Ask the city.** Email the events or IT contact and ask for (a) an events feed (iCal/RSS) or monthly event list, or (b) to allow `SoCalLightsBot` through. The owner sends it; the reply (a feed URL, or a PDF) is then added to this file.
5. **Photos only: the same event on the owner's other official site.** When the event page blocks us, the photo usually exists on a sister page (a parent company's holiday or events site, the city's official events page). Find it with a normal web search, look at the image, credit stays the event's own site. Full steps: docs/sweep-methods.md section 5.1. Example: Irvine Spectrum Nightly Tree Lighting (irvinespectrumcenter.com blocks us; holiday.irvinecompanyretail.com has the photo, migration 0232).
6. **A person opens the page.** The owner opens the page in a normal browser and pastes the text or a screenshot into the chat. That is allowed and works every time.

## Email to send (owner's address; edit the greeting)
> Subject: Events feed for SoCalLights.app (free community events map)
>
> Hello, I run SoCalLights.app, a free public map of holiday, Halloween and community events across Southern California. We would like to list your city's events (tree lighting, parades, Halloween and holiday events) and link back to your pages. Your website currently blocks our automated reader (403 Access Denied, Akamai), so we cannot see your calendar. Could you either (1) send us an iCal/RSS feed or a monthly events list, or (2) allow our reader, identified as "SoCalLightsBot (+https://socallights.app)", through your site protection? Either would help your events reach more people. Thank you! Rey D'Angelo, info@socallights.app

## Blocked hosts
Bot = our scheduled, unattended cloud runs. Chrome = the owner's own Chrome driven by Claude in Chrome (checked 2026-10-30; see `docs/browser-pass.md`).

| Host | Bot | Chrome (2026-10-30) | Alternate sources | Ask sent? |
|---|---|---|---|---|
| irvinespectrumcenter.com | 403 (2026-11-11, WebFetch and curl) | not tried | holiday.irvinecompanyretail.com has the same event and its photo (photo used, migration 0232) | no |
| lajollachristmasparade.com | no connection (2026-11-16, curl and Grok's own browser, 2 tries) | n/a | the parade's page on lajolla.com or the city events calendar | no |
| missionbayparadeoflights.org | no connection (2026-11-16, curl and Grok's browser, 2 tries) | n/a | San Diego Bay or sandiego.org listing | no |
| thegardensonelpaseo.com | no connection (2026-11-16, curl and Grok's browser) | n/a | the Palm Desert / El Paseo business association events page | no |
| sdbowlgames.org | no connection (2026-11-16, curl and Grok's browser) | n/a | the bowl game's page on sandiego.org | no |
| highdesertsecondchance.org / .com | no connection (2026-11-16, curl and Grok's browser) | n/a | the organizer's social page, read by a person | no |
| cityofwhittier.org, whittierprcs.org | Akamai 403 (also robots.txt) | loads; 2026 events found (tree lighting Dec 1, Cookies with Santa Dec 5); no 2026 parade page | whittierchamber.com events, whittiermuseum.org, Macaroni Kid Norwalk, Patch | no |
| santamonica.com | 403 | loads (search `?mySearch=<word>&page-num=1`, event pages `/event/<slug>/`) | chambers, local papers, Patch | no |
| cityofhawthorne.org | 403 | loads; calendar has no seasonal events Nov-Jan | chambers, local papers | no |
| weho.org | 403 | loads; Halloween Carnaval page under `/community/events-in-the-city/`; no Nov-Jan calendar page found | chambers, local papers | no |
| culvercity.gov | 403 (some pages) | loads; events directory shows only the Veterans flag display | chambers, local papers | no |
| cityofinglewood.org | 403 | loads (`/calendar.aspx?view=list&year=2026&month=11`) | chambers, local papers | no |
| carlsbadca.gov | 403 | loads (Parks & Recreation special events pages list Dec 5 Holiday at the Rancho) | carlsbad-village.com, visitcarlsbad.com | no |
| chulavistaca.gov | 403 | loads (`/residents/advanced-components/site-content/city-calendar/-curm-12/-cury-2026`) | chambers, local papers | no |
| cityofperris.org | 403 | home page loads; full calendar page not found; Veterans Celebration Nov 7 lists only "Downtown D Street" | local papers | no |
| eastvaleca.gov | 403 | home page loads; "Full Calendar" opens a calendarwiz.com RSS feed that Chrome needs a site permission to read (not granted yet) | local papers | no |
| lacounty.gov, parks.lacounty.gov | 403 or no connection | home loads; events page errors (eventON setting), no events found | LA County Parks flyers via news | no |
| cityoflahabra.org / lahabraca.gov | no connection | lahabraca.gov home loads; no events page found | Brea/La Habra papers | no |
| westminster-ca.gov, cityoffullerton.com | 403 (2026-11-01 sweep, bot fetch) | not tried | search snippets, Sun News/Fullerton Observer, chambers | no |
| barstowca.org | 403 Akamai (2026-11-07 sweep) | not tried | bosd3.sbcounty.gov event listings, barstow.edu | no |
| hgcity.org, bellgardens.org, downeyca.org | 403 (2026-11-12 sweep, WebFetch) | not tried | search snippets, Macaroni Kid Lakewood edition | no |
| Axios, Macaroni Kid (some editions) | 403 | not tried | same event on the organizer's own page | n/a |

Sites that **do** load: rivlib.libcal.com, library.sbcounty.gov (see `docs/sweep-methods.md`), santafesprings.gov, pico-rivera.org, norwalkca.gov, cityoflamirada.org, lahabraheights.org, whittierchamber.com, whittiermuseum.org.

Added 2026-11-01 (group 17 sweep): montclairca.gov (WebFetch 403; cityofmontclair.org pages load via search).

Added 2026-11-08 (group 14 sweep): rivcodistrict2.org (WebFetch 403), norco.ca.us event pages (403 via curl and WebFetch), cityofperris.org Calendar/Event pages and eastvaleca.gov showpublisheddocument (403), cpo.soar.com (not reachable from the sweep session).

Added 2026-11-13 (group 7 sweep): cityoflancasterca.org (WebFetch 403), scvnews.com (WebFetch 403). visitlancastercity.com pages from search 404.

Added 2026-11-14 (venue pass): exploretock.com (Tock event pages for wineries such as BOTTAIA and Malibu Wines: Cloudflare challenge, 403; use temeculawines.org event pages instead), bottaiawinery.com (403). Not reachable from the session: orfilawines.com (Escondido, igloo village; no response), so Orfila December events are not on the map. WebFetch could not resolve most hosts that day; curl with the honest SoCalLightsBot agent loaded the rest.

Added 2026-11-15 (hotel and resort pass): event.marriott.com (Marriott/Ritz-Carlton event ticket pages: Cloudflare challenge, 403); use the hotel's own `ritzcarlton.com/.../experiences/holidays` page (loads for the bot) and the public Eventbrite listing. visitcrestline.org (Visit Crestline: Cloudflare challenge, 403; found 2026-11-13).

Added 2026-11-16 (data audit): oldpasadena.org, citadeloutlets.com, musiccenter.org (403 to the bot); missionsjc.com, danapointharbor.com, southernoakslights.com (connection closed on the bot); facebook.com event pages (robots.txt disallows the bot, so only Grok's own browser reads them); thecraftmap.com (429). Their events stay as they are until Grok or the owner reads the page in a normal browser.

## Dec 2026 additions (checked 2026-12-11)
Grok's browser could open these; so can the owner's own browser. Our unattended cloud runs cannot: the sites refuse traffic from cloud and data-center addresses, whatever the User-Agent. This is the site's protection, not a fault in our reader, and the rule above still holds: no spoofed browsers, no proxies, no retries.

| Host | What our bot gets (curl, honest UA, 2026-12-11) | Alternate source | Ask sent? |
|---|---|---|---|
| costamesaca.gov, hermosabeach.gov, manhattanbeach.gov, monroviaca.gov, nationalcityca.gov, lagunabeachcity.net, elsegundorecparks.gov, pvestates.org, cityofcalabasas.com | 403, `server: AkamaiGHost` (Akamai bot protection) | Grok's real-browser pass; chamber and Patch listings; the owner pastes the page | no |
| imperial.ca.gov, axs.com | 403 from Cloudflare | Grok's browser pass; Imperial Valley press and chambers | no |
| chabadsb.org, jewishpv.com, chabadofthevalley.com, jewishmalibu.com, chabadirvine.org | 403, `cf-mitigated: challenge` (Cloudflare "Just a moment") | fedfinder.org lead source, Grok's browser pass | no |
| cityofmenifee.us, cityofimperial.org | root answers 301 (not blocked); Grok saw 500 for Menifee | retry later; Grok's browser pass | no |
| timesofsandiego.com, bakersfield.com | not blocked from here (301 / 200); Grok saw a paywall on bakersfield.com | search snippets | no |

**The fix that works is the city's cooperation:** the email in this file asks each city to allow `SoCalLightsBot`. The owner sends it; list the nine Akamai cities first (they carry the most events). Until a city says yes, Grok's browser pass reads those pages and Claude publishes what it finds.

## Dec 17, 2026 additions (from Grok's run)
outerspatial.com (429), chinohillsonline.com (no response), ojaivalleynews.com (429, intermittent), oldtownsandiego.org (tribe feed returns bad JSON), temeculaonice.com, sandiego.gov, yelp.com (fetch errors; read only in Grok's browser pass). chulavistaca.gov is already listed above. Same rule: no spoofing, no retries.

## Dec 18, 2026 additions (from Grok's run)
pendleton.usmc-mccs.org (the Del Mar Beach Polar Bear Plunge page renders an empty body: header and footer only). Read in Grok's browser pass or use the base's public listings. Same rule: no spoofing, no retries.

## Dec 21, 2026 additions (from Grok's run)
www.pennypickles.org (broken TLS: the certificate is for `*.secureserversites.net`; fails curl, Firecrawl and Grok's browser, likely a hosting mistake). Recheck later; do not disable certificate checks. southernoakslights.com loads in Grok's browser, so it is not blocked there.

## Dec 22, 2026 additions (from Grok's run)
baywaterlights.com (`ERR_SSL_PROTOCOL_ERROR` in curl, Firecrawl and Grok's browser). pendleton.usmc-mccs.org again, on the Polar Plunge activity page (403 to curl, outdated-browser page in Firecrawl, header and footer only in Grok's browser). Recheck later; do not disable certificate checks, no spoofing. monrovianow.com and sunstonewinery.com load in Grok's browser, so they are not blocked there.

## Left over from older Grok notes (added 2026-12-22)
coronadoflowershow.org, thewineryrestaurants.com, billysatthebeach.net, www.newportbeachca.gov (403); chabadnewportbeach.com, snow-valley.com (no response). www.tustinca.org answered 200 on 2026-12-22 (it gave 502 on Dec 16), so it is not listed. Same rule: no spoofing, no retries.

## Dec 23, 2026 additions (from Grok's run)
visitwestvalley.org (`ERR_SSL_PROTOCOL_ERROR` in Grok's browser, Ice at Canoga Park page). Recheck later; do not disable certificate checks.

Added 2026-12-24 (Grok intake): rumorosasd.com (Akamai 403 to the bot; loads in Grok's browser), temeculavalleyspotlight.com (does not resolve, also times out in Grok's browser). Same rule: no spoofing, no retries.

Added 2026-12-31 (Grok intake): lomalinda-ca.gov (City of Loma Linda; Cloudflare Error 1034, Edge IP Restricted, in both Firecrawl and Grok's browser). Same rule: no spoofing, no retries.
