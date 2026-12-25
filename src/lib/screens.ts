// Plain screens of every project, whole and never cropped, shown in the case study without a device around them.
// Written by Practice/portfolio-shots/plain/export.py. Each project is rows of columns of pictures; a row's pictures share one height.
export type Screen = { src: string; width: number; height: number; alt: string; phone?: boolean };
export const SCREENS: Record<string, Screen[][][]> = {
  "dlp-africa": [
    [[{ src: "/projects/screens/dlp-africa-home.webp", width: 1400, height: 1097, alt: "DLP Africa's Konvo AI page: Never let another customer call go unanswered" }]],
    [[{ src: "/projects/screens/dlp-africa-two.webp", width: 1400, height: 982, alt: "DLP Africa's products page: Explore the products" }], [{ src: "/projects/screens/dlp-africa-phone.webp", width: 780, height: 1307, alt: "DLP Africa's home page on a phone", phone: true }]],
    [[{ src: "/projects/screens/dlp-africa-phone-two.webp", width: 780, height: 1535, alt: "DLP Africa's contact page on a phone", phone: true }], [{ src: "/projects/screens/dlp-africa-three.webp", width: 1400, height: 1066, alt: "DLP Africa's Spider CRM page" }]],
  ],
  "baton": [
    [[{ src: "/projects/screens/baton-home.webp", width: 2200, height: 1980, alt: "Baton's home page: Edit the website your developer built" }]],
    [[{ src: "/projects/screens/baton-two.webp", width: 1600, height: 1022, alt: "Baton's editor, with a headline being recoloured on the live page" }], [{ src: "/projects/screens/baton-phone.webp", width: 780, height: 1600, alt: "Baton's home page on a phone", phone: true }]],
    [[{ src: "/projects/screens/baton-phone-two.webp", width: 780, height: 2868, alt: "Baton's history on a phone: Made a mistake? Go back in one click", phone: true }], [{ src: "/projects/screens/baton-three.webp", width: 1600, height: 935, alt: "Baton's home page: Made for the people who run the website" }]],
  ],
  "the-initial": [
    [[{ src: "/projects/screens/the-initial-home.webp", width: 2200, height: 1299, alt: "The Initial's home page" }]],
    [[{ src: "/projects/screens/the-initial-two.webp", width: 1400, height: 976, alt: "The Initial's results: Built, run, proven and handed over" }], [{ src: "/projects/screens/the-initial-phone.webp", width: 780, height: 1367, alt: "The Initial's home page on a phone", phone: true }]],
    [[{ src: "/projects/screens/the-initial-phone-two.webp", width: 780, height: 1367, alt: "The Initial's page for agencies on a phone", phone: true }], [{ src: "/projects/screens/the-initial-three.webp", width: 1400, height: 970, alt: "The Initial's report page: The Experimentation Puzzle" }]],
  ],
  "leadopo": [
    [[{ src: "/projects/screens/leadopo-home.webp", width: 2200, height: 1375, alt: "Leadopo's English home page: We generate converting leads" }]],
    [[{ src: "/projects/screens/leadopo-two.webp", width: 1600, height: 1000, alt: "Leadopo's Czech home page" }], [{ src: "/projects/screens/leadopo-phone.webp", width: 780, height: 1480, alt: "Leadopo's English home page on a phone", phone: true }]],
    [[{ src: "/projects/screens/leadopo-phone-two.webp", width: 780, height: 1540, alt: "Leadopo's Czech home page on a phone", phone: true }], [{ src: "/projects/screens/leadopo-three.webp", width: 1600, height: 1000, alt: "Leadopo's HubSpot page" }]],
  ],
  "bookedez": [
    [[{ src: "/projects/screens/bookedez-artist.webp", width: 750, height: 1788, alt: "BookedEZ, the artist's page with the Book now button", phone: true }], [{ src: "/projects/screens/bookedez-requests.webp", width: 750, height: 1660, alt: "BookedEZ, the requests waiting for an event", phone: true }], [{ src: "/projects/screens/bookedez-post.webp", width: 750, height: 2042, alt: "BookedEZ, the form to post an event", phone: true }]],
  ],
  "triadra": [
    [[{ src: "/projects/screens/triadra-home.webp", width: 2200, height: 1663, alt: "Triadra's home page: Security reviews, answered" }]],
    [[{ src: "/projects/screens/triadra-two.webp", width: 1600, height: 1028, alt: "Triadra: One team, one review" }, { src: "/projects/screens/triadra-three.webp", width: 1600, height: 1238, alt: "Triadra: Fast answers, full control" }], [{ src: "/projects/screens/triadra-phone.webp", width: 780, height: 2710, alt: "Triadra's home page on a phone", phone: true }], [{ src: "/projects/screens/triadra-phone-two.webp", width: 780, height: 3378, alt: "Triadra's shared review on a phone", phone: true }]],
  ],
  "duefold": [
    [[{ src: "/projects/screens/duefold-home.webp", width: 2200, height: 1793, alt: "Duefold's home page: Get paid on time. Never chase an invoice again" }]],
    [[{ src: "/projects/screens/duefold-two.webp", width: 1600, height: 1093, alt: "Duefold: Careful with your clients, by default" }, { src: "/projects/screens/duefold-three.webp", width: 1600, height: 1000, alt: "Duefold: Live in five minutes and getting paid within days" }], [{ src: "/projects/screens/duefold-phone.webp", width: 780, height: 2512, alt: "Duefold's home page on a phone", phone: true }], [{ src: "/projects/screens/duefold-phone-two.webp", width: 780, height: 2664, alt: "Duefold's three steps on a phone", phone: true }]],
  ],
  "again": [
    [[{ src: "/projects/screens/again-home.webp", width: 2200, height: 1375, alt: "Again's home page: Same lift. A bit more" }]],
    [[{ src: "/projects/screens/again-two.webp", width: 1600, height: 1000, alt: "Again's home page four weeks in: 70 kilos" }], [{ src: "/projects/screens/again-phone.webp", width: 780, height: 1688, alt: "Again's home page on a phone", phone: true }]],
    [[{ src: "/projects/screens/again-phone-two.webp", width: 780, height: 2216, alt: "Again's rules for the next weight on a phone", phone: true }], [{ src: "/projects/screens/again-three.webp", width: 1600, height: 1000, alt: "Again: The logo is the button, with the app on a phone and a watch" }]],
  ],
  "unmown": [
    [[{ src: "/projects/screens/unmown-home.webp", width: 2200, height: 1375, alt: "Unmown's home page: Leave it alone" }]],
    [[{ src: "/projects/screens/unmown-two.webp", width: 1600, height: 1611, alt: "Unmown: Three seeds to start with" }], [{ src: "/projects/screens/unmown-phone.webp", width: 780, height: 1688, alt: "Unmown's home page on a phone", phone: true }]],
    [[{ src: "/projects/screens/unmown-phone-two.webp", width: 780, height: 1688, alt: "The end of Unmown's home page on a phone: Nothing to do for 250 days", phone: true }], [{ src: "/projects/screens/unmown-three.webp", width: 1600, height: 1000, alt: "Unmown: In September we come round once" }]],
  ],
  "before-rain": [
    [[{ src: "/projects/screens/before-rain-van.webp", width: 2100, height: 900, alt: "The lettering for the Before Rain van: Fixed in March. Dry in June." }]],
    [[{ src: "/projects/screens/before-rain-card.webp", width: 1600, height: 1128, alt: "The Before Rain letterbox card: Your gutters are full" }], [{ src: "/projects/screens/before-rain-banner.webp", width: 1600, height: 1100, alt: "The Before Rain banner: Roofs, gutters and damp" }]],
  ],
  "butterside": [
    [[{ src: "/projects/screens/butterside-board.webp", width: 2200, height: 1100, alt: "The Butterside billboard: Some days land butter side down" }]],
    [[{ src: "/projects/screens/butterside-cover.webp", width: 780, height: 1092, alt: "The Butterside booklet cover: Your home cover, in plain words", phone: true }], [{ src: "/projects/screens/butterside-claim.webp", width: 780, height: 1628, alt: "The Butterside claim screen: It landed butter side down", phone: true }]],
  ],
  "oyevane": [
    [[{ src: "/projects/screens/oyevane-home.webp", width: 2200, height: 1375, alt: "Oyevane's home page, with its name across a cobalt gown" }]],
    [[{ src: "/projects/screens/oyevane-two.webp", width: 1600, height: 1000, alt: "Oyevane: the Full Turn gown in its cobalt room" }], [{ src: "/projects/screens/oyevane-phone.webp", width: 780, height: 1688, alt: "Oyevane's collection page on a phone: From straight to a full turn", phone: true }]],
    [[{ src: "/projects/screens/oyevane-phone-two.webp", width: 780, height: 1526, alt: "Oyevane: the Half Turn top on a phone", phone: true }], [{ src: "/projects/screens/oyevane-three.webp", width: 1600, height: 991, alt: "Oyevane: the first two rooms of the collection" }]],
  ],
};
