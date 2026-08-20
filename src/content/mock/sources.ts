import type { SourceRecord } from "@/domain/content";

const accessedAt = "2026-08-20";

export const sources = {
  public1: {
    id: "source-public1-pesh",
    label: "PESH artist page",
    publisher: "Public1",
    url: "https://www.thisispublic.net/artist-page-peshhh",
    kind: "artist",
    accessedAt,
  },
  imagineFrankfurt: {
    id: "source-murals-art-frankfurt-imagine",
    label: "Pesh – Imagine",
    publisher: "Murals Art Frankfurt",
    url: "https://muralsartfrankfurt.de/imagine.html",
    kind: "institution",
    accessedAt,
  },
  ceramicInstagram: {
    id: "source-instagram-ceramic-2026",
    label: "Ceramic work, July 2026",
    publisher: "PESH / Instagram",
    url: "https://www.instagram.com/p/DaseLoHjNwt/",
    kind: "social",
    accessedAt,
  },
  studioMdfInstagram: {
    id: "source-instagram-studio-mdf-2018",
    label: "Spray paint on MDF, October 2018",
    publisher: "PESH / Instagram",
    url: "https://www.instagram.com/p/Bo7wn39hMAO/",
    kind: "social",
    accessedAt,
  },
  paamonim: {
    id: "source-paamonim-hotel-wall",
    label: "Wall Paintings by Lior Bentov",
    publisher: "Paamonim Jerusalem Hotel",
    url: "https://www.paamonimhotel.co.il/en/wall-paintings-by-lior-bentov/",
    kind: "institution",
    accessedAt,
  },
  rahatWallArt: {
    id: "source-wallart-rahat",
    label: "Shapes and Colors",
    publisher: "Survey of Wall Art in Israel",
    url: "https://www.wallart.org.il/artworks/%D7%A6%D7%95%D7%A8%D7%95%D7%AA-%D7%95%D7%A6%D7%91%D7%A2%D7%99%D7%9D/",
    kind: "institution",
    accessedAt,
  },
  ynetProfile: {
    id: "source-ynet-pesh-profile-2022",
    label: "From Paris City Hall to the walls of Jerusalem",
    publisher: "Ynet",
    url: "https://www.ynet.co.il/architecture/article/b1thzyi99",
    kind: "editorial",
    accessedAt,
  },
  identitiesExhibition: {
    id: "source-identities-exhibition",
    label: "Identities exhibition handout",
    publisher: "Jewish Federation of Cleveland",
    url: "https://www.jewishcleveland.org/galleries/Arts_Photos/FINAL_EXHIBIT_HANDOUT.pdf",
    kind: "institution",
    accessedAt,
  },
} as const satisfies Readonly<Record<string, SourceRecord>>;
