# DCS contact audit

The source of record is the [live contact page](https://attestationonline.com/contact-us), cross-checked against the [homepage](https://attestationonline.com/), header, footer and WhatsApp links. The December 30, 2026 review used the current HTML in preference to older search snapshots. No calls, emails or messages were sent. Publication on the site does not establish that a line or mailbox still works.

## Channels

| Use | Published number | Evidence |
| --- | --- | --- |
| India calls and WhatsApp | +91 9645 455 504 | Both header links and the Trivandrum phone label |
| Additional India calls | +91 9645 455 580 | Header and two Kerala branches |
| UAE calls | +971 50 343 7297 | Header, contact page and Dubai footer |
| General WhatsApp | +91 9645 455 581 | Floating button and header |
| Quote enquiries | +91 9645 455 503 | Homepage introduction and Trivandrum WhatsApp |

The general inbox is [info@attestationonline.com](mailto:info@attestationonline.com). The homepage directs quote requests to [dcsattestation@gmail.com](mailto:dcsattestation@gmail.com). Several branch listings display `world@attestationonline.com` but open `worldattestations@gmail.com`. The data keeps both addresses separately so a link can open exactly the address it displays. Confirm which inbox receives customer enquiries before choosing either as a default.

The source links to [Facebook](https://m.facebook.com/dcs.attestation), [Instagram](https://www.instagram.com/dcsglobalattestation) and [Twitter/X](https://twitter.com/global_dcs). The Instagram link in the old structured data differs from the three visible links. The directory uses the visible profile.

## Live chat

The [contact menu](../components/floating-contact.tsx) lists WhatsApp first. It loads the original site's Tawk.to widget (`5f2119904eb6fc4a189b0f44/default`) only when a visitor chooses **Live chat**. If the widget fails to open, the menu still offers email, WhatsApp and calls to India and the UAE.

The existing Tawk.to account controls agent availability and the offline form. Check the [widget settings](https://help.tawk.to/article/change-how-the-widget-behaves-on-your-site) and confirm who monitors offline messages before launch. The browser test suite simulates the widget locally.

## Branch reconciliation

The complete postal addresses and channel mappings are in [lib/contacts.ts](../lib/contacts.ts). Display addresses are composed from the structured fields so corrections carry through to the website and structured data.

| Branch | Call | WhatsApp | Notes |
| --- | --- | --- | --- |
| Dubai, UAE | +971 50 343 7297 | — | Room 319, Al Hilal Bank Building. The old structured data used an India number in Dubai. |
| Trivandrum, India | +91 9645 455 504 | +91 9645 455 503 and +91 9947 686 806 | The old phone link dialled 5503 while displaying 5504. The header confirms the displayed 5504. |
| Delhi, India | +91 9544 437 722 | — | Both current locations on the site agree. The page spells the market “Sanker”. |
| Kottayam, India | +91 9645 455 581 | +91 9645 455 580 | Numbers differ by channel. |
| Chennai, India | +91 9645 455 581 | +971 56 889 4005 | Both old listings had a hidden CSS class. Confirm walk-in availability. |
| Muscat, Oman | — | +971 56 889 4005 and +91 9645 455 581 | The contact page gives the UAE WhatsApp, the footer gives the India WhatsApp. No street address is published. |
| Manama, Bahrain | — | +971 56 889 4005 and +91 9645 455 581 | The same two shared numbers appear here. |
| Thrissur, India | +91 9645 455 580 | — | An older commented-out number is omitted. |
| Kollam, India | +91 9645 455 580 | — | Current contact page and footer agree. |
| Wellington, New Zealand | — | — | The contact page and footer also list 429 S, Adelaide Road and [dcsglobale@gmail.com](mailto:dcsglobale@gmail.com). |

The old footer identified +91 9645 455 581 as a UAE number. It is retained as a shared WhatsApp and India call number. The separately published +971 50 343 7297 is the Dubai call number. Only explicitly published branch channels appear on each office record. General support can be offered separately where a branch has no local call or WhatsApp listing.

The header gives 9 am to 7 pm throughout the week. The footer adds Friday closures in the UAE, Sunday closures in India and holiday exceptions. Confirm opening hours per office before adding branch-specific hours or live open/closed indicators. Confirm Muscat’s street address before adding a map pin.
