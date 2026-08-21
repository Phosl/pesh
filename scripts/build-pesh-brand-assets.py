#!/usr/bin/env python3
"""Build the PESH traced wordmark pack, brand book and language brochures.

The source wordmark is the 902 x 563 transparent PNG published by PESH Studio
on the artist's legacy Cargo portfolio. The generated mark is deliberately
labelled as a traced draft pending artist approval; it is not declared to be
the official master logo.

Run from the repository root:

    PYTHONPATH=/tmp/pesh-pdf-deps python3 scripts/build-pesh-brand-assets.py --verify

The --verify pass uses pdftoppm/pdfinfo, extracts PDF text and writes contact
sheets below tmp/pdfs plus a machine-readable QA manifest in output/pdf.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import shutil
import subprocess
import urllib.request
import zipfile
from pathlib import Path
from typing import Iterable, Sequence

import numpy as np
from bidi.algorithm import get_display
from fontTools.merge import Merger
from fontTools.ttLib import TTFont as FontToolsTTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageOps
from pypdf import PdfReader, PdfWriter
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[1]
VERSION = "v1-2026-08"
STATUS = "DRAFT / APPROVAL PENDING"

PACK_DIR = ROOT / "brand" / f"pesh-logo-pack-{VERSION}"
BRAND_SYSTEM_DIR = ROOT / "brand" / f"pesh-brand-system-{VERSION}"
OUTPUT_PDF_DIR = ROOT / "output" / "pdf"
OUTPUT_BRAND_DIR = ROOT / "output" / "brand"
PUBLIC_DIR = ROOT / "public" / "downloads" / "pesh"
QA_DIR = ROOT / "tmp" / "pdfs"
MEDIA_CACHE_DIR = ROOT / "tmp" / "pesh-pdf-media-cache"

WORDMARK_URL = (
    "https://freight.cargo.site/w/902/i/"
    "F2854150973250691022337476066459/pesh-logo-01.png"
)
WORDMARK_PAGE = "https://pesh-studio.com/header"
WORDMARK_TMP = Path("/tmp/pesh-official-wordmark-v2.png")
WORDMARK_REFERENCE = PACK_DIR / "reference" / "pesh-cargo-source-902x563.png"
WORDMARK_SOURCE_ID = "brand-source-pesh-cargo-wordmark-902x563"

BLACK = "#090908"
PURE_BLACK = BLACK
IVORY = "#F3F0E7"
RED = "#D70E17"
GREY = "#5D5B56"
PALE_GREY = "#D7D3CA"

PAGE_BRANDBOOK = landscape(A4)
PAGE_BROCHURE = A4

PDF_NAMES = {
    "wordmark": f"pesh-wordmark-{VERSION}.pdf",
    "brandbook": f"pesh-brandbook-{VERSION}.pdf",
    "brochure_en": f"pesh-brochure-en-{VERSION}.pdf",
    "brochure_it": f"pesh-brochure-it-{VERSION}.pdf",
    "brochure_he": f"pesh-brochure-he-{VERSION}.pdf",
}
ZIP_NAME = f"pesh-logo-pack-{VERSION}.zip"
SITE_URL = "https://pesh-studio.com/"
INSTAGRAM_URL = "https://www.instagram.com/pesh_studio/"


MEDIA = {
    "massif": {
        "id": "media-massif-frankfurt-2025-context",
        "path": ROOT / "public/media/preview/massif-frankfurt-2025.jpg",
        "credit": "PESH Studio archive - photographer to be confirmed",
        "source": "https://pesh-studio.com/page-1-copy-copy",
    },
    "bueina": {
        "id": "media-bueina-nujidat-2024-context",
        "path": ROOT / "public/media/preview/bueina-nujidat-2024.jpg",
        "credit": "PESH Studio archive - photographer to be confirmed",
        "source": "https://pesh-studio.com/page-1",
    },
    "imagine": {
        "id": "media-imagine-frankfurt-context",
        "path": ROOT / "public/media/preview/imagine-frankfurt.jpg",
        "credit": "Murals Art Frankfurt",
        "source": "https://muralsartfrankfurt.de/imagine.html",
    },
    "imagine_process": {
        "id": "media-greek-house-frankfurt-2021-process",
        "path": ROOT / "public/media/preview/greek-house-frankfurt-2021.jpg",
        "credit": "PESH Studio archive - photographer to be confirmed",
        "source": "https://pesh-studio.com/page-2",
    },
    "sirkin": {
        "id": "media-sirkin-21-context",
        "path": ROOT / "public/media/preview/sirkin-21.jpg",
        "credit": "Pesh Visuals / Public1",
        "source": "https://www.thisispublic.net/artist-page-peshhh",
    },
    "haifa": {
        "id": "media-haifa-2024-context",
        "path": ROOT / "public/media/preview/haifa-2024.jpg",
        "credit": "PESH Studio archive - photographer to be confirmed",
        "source": "https://pesh-studio.com/page-5",
    },
    "yad": {
        "id": "media-yad-haruzim-context",
        "path": ROOT / "public/media/preview/yad-haruzim.jpg",
        "credit": "Pesh Visuals / Public1",
        "source": "https://www.thisispublic.net/artist-page-peshhh",
    },
    "fresh": {
        "id": "media-fresh-paint-2018-context",
        "path": ROOT / "public/media/preview/fresh-paint-2018.jpg",
        "credit": "PESH Studio archive - photographer to be confirmed",
        "source": "https://pesh-studio.com/page-3",
    },
    "ceramic_1": {
        "id": "media-ceramic-wall-01",
        "path": ROOT / "public/media/preview/ceramic-wall-01.jpg",
        "credit": "PESH",
        "source": "https://www.instagram.com/p/DaseLoHjNwt/",
    },
    "ceramic_2": {
        "id": "media-ceramic-wall-02",
        "path": ROOT / "public/media/preview/ceramic-wall-02.jpg",
        "credit": "PESH",
        "source": "https://www.instagram.com/p/DaseLoHjNwt/",
    },
    "ceramic_3": {
        "id": "media-ceramic-wall-03",
        "path": ROOT / "public/media/preview/ceramic-wall-03.jpg",
        "credit": "PESH",
        "source": "https://www.instagram.com/p/DaseLoHjNwt/",
    },
    "ceramic_process": {
        "id": "media-ceramic-wall-process",
        "path": ROOT / "public/media/preview/ceramic-wall-process.jpg",
        "credit": "PESH",
        "source": "https://www.instagram.com/p/DaseLoHjNwt/",
    },
    "mdf": {
        "id": "media-studio-mdf-2018",
        "path": ROOT / "public/media/preview/studio-mdf.jpg",
        "credit": "PESH",
        "source": "https://www.instagram.com/p/Bo7wn39hMAO/",
    },
}

MEDIA_RENDER_PATHS: dict[str, Path] = {}


PROFILE = {
    "en": {
        "language": "English",
        "artist": "Artist profile",
        "practice": "Practice",
        "works": "Selected works",
        "commission": "Commission a work",
        "commission_body": (
            "Tell the studio about the space, location, dimensions, budget and "
            "timing. The website stores a draft locally; it does not place an order."
        ),
        "bio": (
            "PESH is a multidisciplinary artist working across murals, painting, "
            "sculpture and installation. Born in Ukraine and raised in Israel, he "
            "develops a consistent language of geometric form and color across "
            "studio works and large-scale interventions in public space."
        ),
        "practice_body": (
            "PESH engages with architecture as both surface and structure. Western "
            "minimalist poster design and Soviet constructivism inform geometric "
            "systems and carefully calibrated color relationships. Works begin in "
            "the studio through reduction and precise adjustment, then respond to "
            "each site's scale, proportion and material."
        ),
        "view_project": "View the project",
        "rights": "Preview images - final reuse rights and photographer credits pending.",
        "contact": "Commissions and studio enquiries",
        "cta": "pesh-studio.com  /  @pesh_studio",
        "facts_pending": "Title, dimensions and exact materials require artist approval.",
    },
    "it": {
        "language": "Italiano",
        "artist": "Profilo dell'artista",
        "practice": "Pratica",
        "works": "Opere selezionate",
        "commission": "Commissiona un'opera",
        "commission_body": (
            "Racconta allo studio lo spazio, il luogo, le dimensioni, il budget e le "
            "tempistiche. Il sito salva una bozza nel browser; non effettua ordini."
        ),
        "bio": (
            "PESH e un artista multidisciplinare che lavora tra murales, pittura, "
            "scultura e installazione. Nato in Ucraina e cresciuto in Israele, "
            "sviluppa un linguaggio coerente di forme geometriche e colore, dalle "
            "opere in studio agli interventi di grande scala nello spazio pubblico."
        ),
        "practice_body": (
            "PESH considera l'architettura insieme come superficie e struttura. Il "
            "design occidentale del manifesto minimalista e il costruttivismo "
            "sovietico informano sistemi geometrici e rapporti cromatici calibrati. "
            "Le opere nascono in studio tramite riduzione e regolazioni precise, poi "
            "rispondono alla scala, alle proporzioni e alla materia del luogo."
        ),
        "view_project": "Guarda il progetto",
        "rights": "Immagini preview - diritti d'uso e crediti fotografici finali in attesa.",
        "contact": "Commissioni e richieste allo studio",
        "cta": "pesh-studio.com  /  @pesh_studio",
        "facts_pending": "Titolo, dimensioni e materiali esatti richiedono approvazione.",
    },
    "he": {
        "language": "עברית",
        "artist": "פרופיל האמן",
        "practice": "הפרקטיקה",
        "works": "עבודות נבחרות",
        "commission": "הזמנת עבודה",
        "commission_body": (
            "ספרו לסטודיו על החלל, המקום, המידות, התקציב ולוחות הזמנים. "
            "האתר שומר טיוטה בדפדפן בלבד ואינו מבצע הזמנה."
        ),
        "bio": (
            "PESH הוא אמן רב-תחומי הפועל בציורי קיר, ציור, פיסול ומיצב. "
            "הוא נולד באוקראינה וגדל בישראל, ומפתח שפה עקבית של צורה "
            "גאומטרית וצבע, מעבודות סטודיו ועד התערבויות רחבות היקף במרחב הציבורי."
        ),
        "practice_body": (
            "PESH מתייחס לאדריכלות הן כמשטח והן כמבנה. עיצוב כרזות "
            "מינימליסטי מערבי וקונסטרוקטיביזם סובייטי משפיעים על מערכות "
            "גאומטריות ועל יחסי צבע מכוילים. העבודות מתחילות בסטודיו בתהליך "
            "של צמצום והתאמות מדויקות, ומגיבות לקנה המידה, לפרופורציות ולחומר של המקום."
        ),
        "view_project": "לפרויקט המלא",
        "rights": "תמונות לתצוגה מקדימה - זכויות שימוש וקרדיטים סופיים ממתינים לאישור.",
        "contact": "הזמנות ופניות לסטודיו",
        "cta": "pesh-studio.com  /  @pesh_studio",
        "facts_pending": "השם, המידות והחומרים המדויקים ממתינים לאישור האמן.",
    },
}


WORKS = {
    "bueina": {
        "title": {"en": "Olive Tree", "it": "Ulivo", "he": "עץ הזית"},
        "meta": {
            "en": "Mifal HaPais building, Bu'eina-Nujidat, Israel / 2024",
            "it": "Edificio Mifal HaPais, Bu'eina-Nujidat, Israele / 2024",
            "he": "מבנה מפעל הפיס, בועיינה-נוג'ידאת, ישראל / 2024",
        },
        "body": {
            "en": (
                "Olive branches and fruit move across a civic facade. Green and earth "
                "tones echo the Lower Galilee landscape, while elements drawn from Arab "
                "architecture weave the work into its setting."
            ),
            "it": (
                "Rami e frutti d'ulivo attraversano una facciata civica. I verdi e i toni "
                "della terra richiamano la Bassa Galilea, mentre elementi dell'architettura "
                "araba intrecciano l'opera al suo contesto."
            ),
            "he": (
                "ענפי זית ופירותיהם נפרשים על חזית ציבורית. גוני ירוק ואדמה "
                "מהדהדים את נוף הגליל התחתון, ואלמנטים מן האדריכלות הערבית "
                "שוזרים את היצירה בסביבתה."
            ),
        },
    },
    "imagine": {
        "title": {"en": "Imagine", "it": "Imagine", "he": "Imagine"},
        "meta": {
            "en": "Alte Gasse, Frankfurt am Main / 2021",
            "it": "Alte Gasse, Francoforte sul Meno / 2021",
            "he": "Alte Gasse, פרנקפורט / 2021",
        },
        "body": {
            "en": (
                "Shapes, textures and color turn a large house facade in Frankfurt's "
                "Innenstadt into a message of shared possibility. Architecture remains "
                "visible and active inside the composition."
            ),
            "it": (
                "Forme, texture e colore trasformano una grande facciata nel centro di "
                "Francoforte in un messaggio di possibilita condivisa. L'architettura "
                "resta visibile e attiva dentro la composizione."
            ),
            "he": (
                "צורות, מרקמים וצבע הופכים חזית גדולה במרכז פרנקפורט למסר של "
                "אפשרות משותפת. האדריכלות נשארת גלויה ופעילה בתוך הקומפוזיציה."
            ),
        },
    },
    "sirkin": {
        "title": {"en": "Sirkin 21", "it": "Sirkin 21", "he": "סירקין 21"},
        "meta": {
            "en": "Talpiot Market, Haifa, Israel / 2024",
            "it": "Mercato Talpiot, Haifa, Israele / 2024",
            "he": "שוק תלפיות, חיפה, ישראל / 2024",
        },
        "body": {
            "en": (
                "A three-storey composition is woven between windows, balconies and "
                "industrial geometry. Blue, red and yellow forms make the existing "
                "architecture part of the artwork."
            ),
            "it": (
                "Una composizione di tre piani si intreccia tra finestre, balconi e "
                "geometria industriale. Forme blu, rosse e gialle rendono "
                "l'architettura esistente parte dell'opera."
            ),
            "he": (
                "קומפוזיציה בת שלוש קומות נשזרת בין חלונות, מרפסות וגאומטריה "
                "תעשייתית. צורות בכחול, אדום וצהוב הופכות את האדריכלות הקיימת "
                "לחלק מן היצירה."
            ),
        },
    },
    "yad": {
        "title": {"en": "Yad Haruzim 4", "it": "Yad Haruzim 4", "he": "יד חרוצים 4"},
        "meta": {
            "en": "Talpiyot, Jerusalem / 2024",
            "it": "Talpiyot, Gerusalemme / 2024",
            "he": "תלפיות, ירושלים / 2024",
        },
        "body": {
            "en": (
                "Geometric shapes and figurative elements form a vivid composition "
                "designed to meet the life of the surrounding public space."
            ),
            "it": (
                "Forme geometriche ed elementi figurativi costruiscono una composizione "
                "vivace, pensata per incontrare la vita dello spazio pubblico circostante."
            ),
            "he": (
                "צורות גאומטריות ודימויים פיגורטיביים יוצרים קומפוזיציה צבעונית "
                "שנועדה לפגוש את החיים במרחב הציבורי שסביבה."
            ),
        },
    },
    "fresh": {
        "title": {"en": "Fresh Paint 2018", "it": "Fresh Paint 2018", "he": "צבע טרי 2018"},
        "meta": {
            "en": "Tel Aviv Fairgrounds / 2018 / 1,700 m2",
            "it": "Centro Fieristico di Tel Aviv / 2018 / 1.700 m2",
            "he": "מרכז הירידים, תל אביב / 2018 / 1,700 מ״ר",
        },
        "body": {
            "en": (
                "PESH and UNTAY of the Prettimess Collective joined several pavilion "
                "facades into one continuous mural carrying a message of hope and freedom. "
                "Curated by Yifat Gurion and Raz Shapira-Feinberg."
            ),
            "it": (
                "PESH e UNTAY del Prettimess Collective hanno unito piu facciate in un "
                "murale continuo dedicato a speranza e liberta. Curatela di Yifat Gurion "
                "e Raz Shapira-Feinberg."
            ),
            "he": (
                "PESH ו-UNTAY מקולקטיב Prettimess חיברו כמה חזיתות ביתנים לציור "
                "קיר רציף הנושא מסר של תקווה וחופש. אוצרות: יפעת גוריון ורז שפירא-פיינברג."
            ),
        },
    },
    "ceramic": {
        "title": {
            "en": "Ceramic Wall Study",
            "it": "Studio per parete in ceramica",
            "he": "עבודת קיר מקרמיקה",
        },
        "meta": {
            "en": "Studio work / details pending approval",
            "it": "Opera di studio / dettagli in attesa di approvazione",
            "he": "עבודת סטודיו / הפרטים ממתינים לאישור",
        },
        "body": {
            "en": (
                "Shaped ceramic units form an architectural figure through shifts of "
                "surface, relief and glaze. The editorial title, dimensions and exact "
                "materials remain to be confirmed by the artist."
            ),
            "it": (
                "Moduli ceramici sagomati formano una figura architettonica attraverso "
                "variazioni di superficie, rilievo e smalto. Titolo editoriale, dimensioni "
                "e materiali esatti restano da confermare."
            ),
            "he": (
                "יחידות קרמיקה מעוצבות יוצרות דמות אדריכלית באמצעות שינויי פני "
                "שטח, תבליט וזיגוג. השם העריכתי, המידות והחומרים המדויקים עדיין לאישור."
            ),
        },
    },
    "mdf": {
        "title": {"en": "Spray on MDF", "it": "Spray su MDF", "he": "ספריי על MDF"},
        "meta": {
            "en": "Studio work / 2018",
            "it": "Opera di studio / 2018",
            "he": "עבודת סטודיו / 2018",
        },
        "body": {
            "en": (
                "Cut MDF elements overlap into a compact wall object, carrying recurring "
                "shapes, plants and architectural steps beyond the flat painted surface."
            ),
            "it": (
                "Elementi in MDF sagomato si sovrappongono in un oggetto a parete, "
                "portando forme ricorrenti, piante e gradini oltre la superficie dipinta."
            ),
            "he": (
                "חלקי MDF חתוכים חופפים ויוצרים אובייקט קיר קומפקטי, שמוציא צורות "
                "חוזרות, צמחים ומדרגות אדריכליות מעבר לפני השטח המצוירים."
            ),
        },
    },
}


SOURCE_URLS = [
    "https://pesh-studio.com/",
    "https://www.thisispublic.net/artist-page-peshhh",
    "https://muralsartfrankfurt.de/imagine.html",
    "https://www.wallart.org.il/artworks/pesh-%D7%9E%D7%A7%D7%91%D7%A5-%D7%A6%D7%99%D7%95%D7%A8%D7%99%D7%9D/",
    "https://www.wallart.org.il/artworks/%D7%A2%D7%A5-%D7%94%D7%96%D7%99%D7%AA-6/",
    "https://www.mako.co.il/living-home-styling/accessories/Article-8efb6c49e49b261006.htm",
    "https://www.instagram.com/p/DaseLoHjNwt/",
    "https://www.instagram.com/p/Bo7wn39hMAO/",
]
SOURCE_LABELS = [
    "PESH official portfolio - pesh-studio.com",
    "Public1 - PESH artist page",
    "Murals Art Frankfurt - Imagine",
    "Wall Art Israel - PESH Jerusalem works",
    "Wall Art Israel - Olive Tree",
    "Mako Living - Fresh Paint 2018",
    "Instagram - ceramic work",
    "Instagram - Spray on MDF",
]


def ensure_directories() -> None:
    for directory in (
        PACK_DIR / "svg",
        PACK_DIR / "pdf",
        PACK_DIR / "png",
        PACK_DIR / "reference",
        BRAND_SYSTEM_DIR / "fonts",
        BRAND_SYSTEM_DIR / "licenses",
        OUTPUT_PDF_DIR,
        OUTPUT_BRAND_DIR,
        PUBLIC_DIR,
        QA_DIR,
        MEDIA_CACHE_DIR,
    ):
        directory.mkdir(parents=True, exist_ok=True)


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def ensure_wordmark_source() -> Path:
    if WORDMARK_REFERENCE.exists():
        return WORDMARK_REFERENCE
    if WORDMARK_TMP.exists():
        shutil.copyfile(WORDMARK_TMP, WORDMARK_REFERENCE)
        return WORDMARK_REFERENCE

    request = urllib.request.Request(
        WORDMARK_URL,
        headers={
            "User-Agent": "Mozilla/5.0 PESH brand asset builder",
            "Referer": "https://pesh-studio.com/",
        },
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        WORDMARK_REFERENCE.write_bytes(response.read())
    return WORDMARK_REFERENCE


def trace_mask(source: Path, threshold: int = 96) -> tuple[Image.Image, np.ndarray]:
    image = Image.open(source).convert("RGBA")
    pixels = np.asarray(image)
    alpha = pixels[:, :, 3]
    luminance = pixels[:, :, :3].mean(axis=2)
    mask = (alpha >= threshold) & (luminance < 128)
    return image, mask


def trace_pixel_boundaries(mask: np.ndarray) -> list[list[tuple[int, int]]]:
    height, width = mask.shape
    outgoing: dict[tuple[int, int], tuple[int, int]] = {}
    for y, x in zip(*np.nonzero(mask)):
        x = int(x)
        y = int(y)
        if y == 0 or not mask[y - 1, x]:
            outgoing[(x, y)] = (x + 1, y)
        if x == width - 1 or not mask[y, x + 1]:
            outgoing[(x + 1, y)] = (x + 1, y + 1)
        if y == height - 1 or not mask[y + 1, x]:
            outgoing[(x + 1, y + 1)] = (x, y + 1)
        if x == 0 or not mask[y, x - 1]:
            outgoing[(x, y + 1)] = (x, y)

    seen: set[tuple[int, int]] = set()
    loops: list[list[tuple[int, int]]] = []
    for start in outgoing:
        if start in seen:
            continue
        point = start
        loop: list[tuple[int, int]] = []
        while point not in seen:
            seen.add(point)
            loop.append(point)
            point = outgoing[point]
        if len(loop) >= 3:
            loops.append(loop)
    return loops


def point_segment_distance(
    point: tuple[int, int], start: tuple[int, int], end: tuple[int, int]
) -> float:
    x, y = point
    x1, y1 = start
    x2, y2 = end
    length_sq = (x2 - x1) ** 2 + (y2 - y1) ** 2
    if length_sq == 0:
        return math.hypot(x - x1, y - y1)
    amount = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / length_sq
    amount = max(0.0, min(1.0, amount))
    px = x1 + amount * (x2 - x1)
    py = y1 + amount * (y2 - y1)
    return math.hypot(x - px, y - py)


def simplify_polyline(
    points: Sequence[tuple[int, int]], tolerance: float
) -> list[tuple[int, int]]:
    if len(points) <= 2:
        return list(points)
    distances = [
        point_segment_distance(point, points[0], points[-1])
        for point in points[1:-1]
    ]
    if not distances:
        return list(points)
    maximum = max(distances)
    index = distances.index(maximum) + 1
    if maximum <= tolerance:
        return [points[0], points[-1]]
    left = simplify_polyline(points[: index + 1], tolerance)
    right = simplify_polyline(points[index:], tolerance)
    return left[:-1] + right


def simplify_closed_loop(
    loop: Sequence[tuple[int, int]], tolerance: float = 0.75
) -> list[tuple[int, int]]:
    left_index = min(range(len(loop)), key=lambda i: (loop[i][0], loop[i][1]))
    right_index = max(range(len(loop)), key=lambda i: (loop[i][0], -loop[i][1]))
    if left_index > right_index:
        left_index, right_index = right_index, left_index
    first = loop[left_index : right_index + 1]
    second = loop[right_index:] + loop[: left_index + 1]
    return simplify_polyline(first, tolerance)[:-1] + simplify_polyline(second, tolerance)[:-1]


def polygon_area(loop: Sequence[tuple[int, int]]) -> float:
    return sum(
        x1 * y2 - x2 * y1
        for (x1, y1), (x2, y2) in zip(loop, loop[1:] + loop[:1])
    ) / 2.0


def svg_path_data(loops: Sequence[Sequence[tuple[int, int]]]) -> str:
    parts: list[str] = []
    for loop in loops:
        first = loop[0]
        parts.append(f"M {first[0]} {first[1]}")
        parts.extend(f"L {x} {y}" for x, y in loop[1:])
        parts.append("Z")
    return " ".join(parts)


def render_vector_mask(
    loops: Sequence[Sequence[tuple[int, int]]],
    source_size: tuple[int, int],
    target_width: int,
) -> Image.Image:
    source_width, source_height = source_size
    target_height = round(target_width * source_height / source_width)
    supersample = 4 if target_width <= 1024 else 3
    scale = target_width * supersample / source_width
    high_size = (target_width * supersample, target_height * supersample)
    rendered = Image.new("L", high_size, 0)
    draw = ImageDraw.Draw(rendered)
    for loop in sorted(loops, key=lambda item: abs(polygon_area(item)), reverse=True):
        points = [(round(x * scale), round(y * scale)) for x, y in loop]
        draw.polygon(points, fill=255 if polygon_area(loop) > 0 else 0)
    return rendered.resize((target_width, target_height), Image.Resampling.LANCZOS)


def mask_iou(mask: np.ndarray, loops: Sequence[Sequence[tuple[int, int]]]) -> float:
    height, width = mask.shape
    output = Image.new("1", (width, height), 0)
    draw = ImageDraw.Draw(output)
    for loop in sorted(loops, key=lambda item: abs(polygon_area(item)), reverse=True):
        draw.polygon(loop, fill=1 if polygon_area(loop) > 0 else 0)
    vector_mask = np.asarray(output, dtype=bool)
    intersection = np.logical_and(mask, vector_mask).sum()
    union = np.logical_or(mask, vector_mask).sum()
    return float(intersection / union)


def create_wordmark_overlay_proof(
    mask: np.ndarray, loops: Sequence[Sequence[tuple[int, int]]]
) -> dict:
    height, width = mask.shape
    vector_image = Image.new("1", (width, height), 0)
    vector_draw = ImageDraw.Draw(vector_image)
    for loop in sorted(loops, key=lambda item: abs(polygon_area(item)), reverse=True):
        vector_draw.polygon(loop, fill=1 if polygon_area(loop) > 0 else 0)
    vector_mask = np.asarray(vector_image, dtype=bool)

    source_only = np.logical_and(mask, np.logical_not(vector_mask))
    vector_only = np.logical_and(vector_mask, np.logical_not(mask))
    common = np.logical_and(mask, vector_mask)

    header = 48
    proof = Image.new("RGB", (width * 2, height + header), IVORY)
    overlay = Image.new("RGBA", (width, height), IVORY)
    source_layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    source_layer.putalpha(Image.fromarray(mask.astype(np.uint8) * 145))
    vector_layer = Image.new("RGBA", (width, height), (*tuple(int(RED[i : i + 2], 16) for i in (1, 3, 5)), 0))
    vector_layer.putalpha(Image.fromarray(vector_mask.astype(np.uint8) * 145))
    overlay = Image.alpha_composite(overlay, source_layer)
    overlay = Image.alpha_composite(overlay, vector_layer)
    proof.paste(overlay.convert("RGB"), (0, header))

    difference = np.full((height, width, 3), tuple(int(IVORY[i : i + 2], 16) for i in (1, 3, 5)), dtype=np.uint8)
    difference[common] = (9, 9, 8)
    difference[source_only] = (215, 14, 23)
    difference[vector_only] = (0, 126, 101)
    proof.paste(Image.fromarray(difference), (width, header))
    draw = ImageDraw.Draw(proof)
    draw.rectangle((0, 0, width * 2, header), fill=BLACK)
    draw.text((18, 16), "OVERLAY: SOURCE BLACK + TRACE RED", fill=IVORY)
    draw.text((width + 18, 16), "DIFF: COMMON BLACK / SOURCE RED / TRACE GREEN", fill=IVORY)

    proof_dir = OUTPUT_BRAND_DIR / "qa"
    proof_dir.mkdir(parents=True, exist_ok=True)
    path = proof_dir / f"pesh-wordmark-overlay-{VERSION}.png"
    proof.save(path, optimize=True)
    return {
        "path": str(path.relative_to(ROOT)),
        "sourceOnlyPixels": int(source_only.sum()),
        "traceOnlyPixels": int(vector_only.sum()),
        "differencePixels": int(np.logical_xor(mask, vector_mask).sum()),
    }


def write_svg(path: Path, path_data: str, color: str) -> None:
    content = f"""<?xml version=\"1.0\" encoding=\"UTF-8\"?>
<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 902 563\" role=\"img\" aria-labelledby=\"title desc\">
  <title id=\"title\">PESH traced wordmark draft</title>
  <desc id=\"desc\">Vector trace of the handmade PESH wordmark, pending artist approval.</desc>
  <path d=\"{path_data}\" fill=\"{color}\" fill-rule=\"evenodd\"/>
</svg>
"""
    path.write_text(content, encoding="utf-8")


def set_static_font_names(path: Path, family: str, style: str, weight: int) -> None:
    font = FontToolsTTFont(path)
    name_table = font["name"]
    name_table.names = [
        record
        for record in name_table.names
        if record.nameID not in {1, 2, 4, 6, 16, 17}
    ]
    full_name = f"{family} {style}"
    postscript_name = f"{family.replace(' ', '')}-{style.replace(' ', '')}"
    for platform_id, encoding_id, language_id in ((3, 1, 0x409), (1, 0, 0)):
        name_table.setName(family, 1, platform_id, encoding_id, language_id)
        name_table.setName(style, 2, platform_id, encoding_id, language_id)
        name_table.setName(full_name, 4, platform_id, encoding_id, language_id)
        name_table.setName(postscript_name, 6, platform_id, encoding_id, language_id)
        name_table.setName(family, 16, platform_id, encoding_id, language_id)
        name_table.setName(style, 17, platform_id, encoding_id, language_id)
    font["OS/2"].usWeightClass = weight
    font["OS/2"].fsSelection &= ~0x20
    font["OS/2"].fsSelection &= ~0x40
    if weight >= 700:
        font["OS/2"].fsSelection |= 0x20
        font["head"].macStyle |= 0x1
    else:
        font["OS/2"].fsSelection |= 0x40
        font["head"].macStyle &= ~0x1
    font.save(path)


def build_static_font(
    source_dir: Path,
    prefix: str,
    subsets: Sequence[str],
    weight: int,
    destination: Path,
    family: str,
    style: str,
) -> None:
    temporary_dir = MEDIA_CACHE_DIR / "font-parts"
    temporary_dir.mkdir(parents=True, exist_ok=True)
    parts: list[Path] = []
    for subset in subsets:
        source = source_dir / f"{prefix}-{subset}-wght-normal.woff2"
        if not source.exists():
            raise FileNotFoundError(source)
        part = temporary_dir / f"{prefix}-{subset}-{weight}.ttf"
        font = FontToolsTTFont(source)
        font = instantiateVariableFont(font, {"wght": weight}, inplace=False)
        font.flavor = None
        font.save(part)
        parts.append(part)
    merged = Merger().merge([str(part) for part in parts])
    merged.save(destination)
    set_static_font_names(destination, family, style, weight)


def build_and_register_fonts() -> None:
    instrument_dir = ROOT / "node_modules/@fontsource-variable/instrument-sans/files"
    noto_dir = ROOT / "node_modules/@fontsource-variable/noto-sans-hebrew/files"
    font_dir = BRAND_SYSTEM_DIR / "fonts"
    specifications = [
        (
            instrument_dir,
            "instrument-sans",
            ("latin", "latin-ext"),
            400,
            font_dir / "InstrumentSans-Regular.ttf",
            "Instrument Sans",
            "Regular",
            "PeshSans",
        ),
        (
            instrument_dir,
            "instrument-sans",
            ("latin", "latin-ext"),
            500,
            font_dir / "InstrumentSans-Medium.ttf",
            "Instrument Sans",
            "Medium",
            "PeshSansMedium",
        ),
        (
            instrument_dir,
            "instrument-sans",
            ("latin", "latin-ext"),
            700,
            font_dir / "InstrumentSans-Bold.ttf",
            "Instrument Sans",
            "Bold",
            "PeshSansBold",
        ),
        (
            noto_dir,
            "noto-sans-hebrew",
            ("latin", "latin-ext", "hebrew"),
            400,
            font_dir / "NotoSansHebrew-Regular.ttf",
            "Noto Sans Hebrew",
            "Regular",
            "PeshHebrew",
        ),
        (
            noto_dir,
            "noto-sans-hebrew",
            ("latin", "latin-ext", "hebrew"),
            700,
            font_dir / "NotoSansHebrew-Bold.ttf",
            "Noto Sans Hebrew",
            "Bold",
            "PeshHebrewBold",
        ),
    ]
    for source_dir, prefix, subsets, weight, destination, family, style, reportlab_name in specifications:
        build_static_font(source_dir, prefix, subsets, weight, destination, family, style)
        pdfmetrics.registerFont(TTFont(reportlab_name, str(destination)))

    licenses = {
        "InstrumentSans-LICENSE.txt": ROOT / "node_modules/@fontsource-variable/instrument-sans/LICENSE",
        "NotoSansHebrew-LICENSE.txt": ROOT / "node_modules/@fontsource-variable/noto-sans-hebrew/LICENSE",
    }
    for name, source in licenses.items():
        shutil.copy2(source, BRAND_SYSTEM_DIR / "licenses" / name)
    (BRAND_SYSTEM_DIR / "README.md").write_text(
        "# PESH brand-system font build\n\n"
        "Static TTF instances are generated from the installed Fontsource variable "
        "WOFF2 packages with fontTools. Instrument Sans is embedded in Latin PDFs; "
        "Noto Sans Hebrew is embedded for Hebrew/RTL content. See `licenses/`.\n",
        encoding="utf-8",
    )


def prepare_media_cache() -> None:
    if MEDIA_CACHE_DIR.exists():
        shutil.rmtree(MEDIA_CACHE_DIR)
    MEDIA_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    MEDIA_RENDER_PATHS.clear()
    for key, item in MEDIA.items():
        source = Path(item["path"])
        if not source.exists():
            raise FileNotFoundError(source)
        destination = MEDIA_CACHE_DIR / f"{key}.jpg"
        with Image.open(source) as image:
            converted = image.convert("RGB")
            converted.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
            converted.save(destination, "JPEG", quality=76, optimize=True, progressive=True)
        MEDIA_RENDER_PATHS[key] = destination


def add_pdf_metadata(path: Path, title: str, subject: str, media_ids: Sequence[str]) -> None:
    reader = PdfReader(str(path))
    writer = PdfWriter()
    writer.clone_document_from_reader(reader)
    existing = {key: str(value) for key, value in (reader.metadata or {}).items()}
    existing.update(
        {
            "/Title": title,
            "/Author": "PESH Studio",
            "/Subject": subject,
            "/Keywords": "PESH, portfolio, murals, ceramics, draft, approval pending",
            "/DocumentStatus": STATUS,
            "/Version": VERSION,
            "/SourceMediaIDs": ",".join(media_ids),
        }
    )
    writer.add_metadata(existing)
    temporary = path.with_suffix(".metadata.pdf")
    with temporary.open("wb") as handle:
        writer.write(handle)
    os.replace(temporary, path)


def create_pdf_canvas(path: Path, page_size: tuple[float, float]) -> canvas.Canvas:
    return canvas.Canvas(
        str(path),
        pagesize=page_size,
        pageCompression=1,
        invariant=1,
        pdfVersion=(1, 7),
    )


def set_fill(pdf: canvas.Canvas, color: str) -> None:
    pdf.setFillColor(HexColor(color))


def set_stroke(pdf: canvas.Canvas, color: str) -> None:
    pdf.setStrokeColor(HexColor(color))


def draw_wordmark(
    pdf: canvas.Canvas,
    loops: Sequence[Sequence[tuple[int, int]]],
    x: float,
    y: float,
    width: float,
    color: str,
) -> None:
    scale = width / 902.0
    height = 563.0 * scale
    path = pdf.beginPath()
    for loop in loops:
        start_x, start_y = loop[0]
        path.moveTo(x + start_x * scale, y + height - start_y * scale)
        for point_x, point_y in loop[1:]:
            path.lineTo(x + point_x * scale, y + height - point_y * scale)
        path.close()
    set_fill(pdf, color)
    pdf.drawPath(path, fill=1, stroke=0, fillMode=0)


def draw_image_contain(
    pdf: canvas.Canvas,
    media_key: str,
    x: float,
    y: float,
    width: float,
    height: float,
    background: str = BLACK,
    show_credit: bool = True,
) -> None:
    item = MEDIA[media_key]
    path = MEDIA_RENDER_PATHS.get(media_key, Path(item["path"]))
    if not path.exists():
        raise FileNotFoundError(path)
    set_fill(pdf, background)
    pdf.rect(x, y, width, height, fill=1, stroke=0)
    with Image.open(path) as image:
        image_width, image_height = image.size
    scale = min(width / image_width, height / image_height)
    rendered_width = image_width * scale
    rendered_height = image_height * scale
    image_x = x + (width - rendered_width) / 2
    image_y = y + (height - rendered_height) / 2
    pdf.drawImage(
        ImageReader(str(path)),
        image_x,
        image_y,
        width=rendered_width,
        height=rendered_height,
        preserveAspectRatio=True,
        mask="auto",
    )
    if show_credit:
        set_fill(pdf, IVORY)
        pdf.setFont("PeshSans", 5.8)
        pdf.drawString(x + 6, y + 5, f"{item['credit']} / preview-only")


def wrap_ltr(text: str, font: str, size: float, max_width: float) -> list[str]:
    words: list[str] = []
    for token in text.split():
        if pdfmetrics.stringWidth(token, font, size) <= max_width:
            words.append(token)
            continue
        fragment = ""
        for character in token:
            candidate = fragment + character
            if fragment and pdfmetrics.stringWidth(candidate, font, size) > max_width:
                words.append(fragment)
                fragment = character
            else:
                fragment = candidate
        if fragment:
            words.append(fragment)
    lines: list[str] = []
    current: list[str] = []
    for word in words:
        candidate = " ".join(current + [word])
        if current and pdfmetrics.stringWidth(candidate, font, size) > max_width:
            lines.append(" ".join(current))
            current = [word]
        else:
            current.append(word)
    if current:
        lines.append(" ".join(current))
    return lines


def wrap_rtl(text: str, font: str, size: float, max_width: float) -> list[str]:
    words = text.split()
    logical_lines: list[str] = []
    current: list[str] = []
    for word in words:
        candidate = " ".join(current + [word])
        visual = get_display(candidate)
        if current and pdfmetrics.stringWidth(visual, font, size) > max_width:
            logical_lines.append(" ".join(current))
            current = [word]
        else:
            current.append(word)
    if current:
        logical_lines.append(" ".join(current))
    return [get_display(line) for line in logical_lines]


def draw_paragraph(
    pdf: canvas.Canvas,
    text: str,
    x: float,
    top: float,
    max_width: float,
    font: str = "PeshSans",
    size: float = 11,
    leading: float | None = None,
    color: str = BLACK,
    rtl: bool = False,
    max_lines: int | None = None,
) -> float:
    leading = leading or size * 1.38
    lines = wrap_rtl(text, font, size, max_width) if rtl else wrap_ltr(text, font, size, max_width)
    if max_lines is not None:
        lines = lines[:max_lines]
    set_fill(pdf, color)
    pdf.setFont(font, size)
    cursor = top
    for line in lines:
        if rtl:
            pdf.drawRightString(x + max_width, cursor, line)
        else:
            pdf.drawString(x, cursor, line)
        cursor -= leading
    return cursor


def draw_link_paragraph(
    pdf: canvas.Canvas,
    text: str,
    url: str,
    x: float,
    top: float,
    max_width: float,
    font: str = "PeshSans",
    size: float = 7,
    leading: float | None = None,
    color: str = GREY,
    rtl: bool = False,
) -> float:
    leading = leading or size * 1.38
    lines = wrap_rtl(text, font, size, max_width) if rtl else wrap_ltr(text, font, size, max_width)
    set_fill(pdf, color)
    pdf.setFont(font, size)
    cursor = top
    for line in lines:
        line_width = pdfmetrics.stringWidth(line, font, size)
        if rtl:
            line_x = x + max_width - line_width
            pdf.drawRightString(x + max_width, cursor, line)
        else:
            line_x = x
            pdf.drawString(x, cursor, line)
        pdf.linkURL(
            url,
            (line_x, cursor - 2, line_x + line_width, cursor + size + 2),
            relative=0,
            thickness=0,
        )
        cursor -= leading
    return cursor


def draw_link_line(
    pdf: canvas.Canvas,
    text: str,
    url: str,
    x: float,
    y: float,
    font: str,
    size: float,
    color: str,
    rtl: bool = False,
) -> None:
    rendered = get_display(text) if rtl else text
    set_fill(pdf, color)
    pdf.setFont(font, size)
    line_width = pdfmetrics.stringWidth(rendered, font, size)
    if rtl:
        pdf.drawRightString(x, y, rendered)
        left = x - line_width
    else:
        pdf.drawString(x, y, rendered)
        left = x
    pdf.linkURL(url, (left, y - 3, left + line_width, y + size + 3), relative=0, thickness=0)


def draw_label(
    pdf: canvas.Canvas,
    text: str,
    x: float,
    y: float,
    color: str = RED,
    rtl: bool = False,
) -> None:
    set_fill(pdf, color)
    font = "PeshHebrewBold" if rtl else "PeshSansBold"
    pdf.setFont(font, 7.5)
    rendered = get_display(text) if rtl else text.upper()
    if rtl:
        pdf.drawRightString(x, y, rendered)
    else:
        pdf.drawString(x, y, rendered)


def draw_heading(
    pdf: canvas.Canvas,
    text: str,
    x: float,
    y: float,
    size: float = 31,
    color: str = BLACK,
    rtl: bool = False,
) -> None:
    set_fill(pdf, color)
    font = "PeshHebrewBold" if rtl else "PeshSansBold"
    pdf.setFont(font, size)
    rendered = get_display(text) if rtl else text
    if rtl:
        pdf.drawRightString(x, y, rendered)
    else:
        pdf.drawString(x, y, rendered)


def draw_wrapped_heading(
    pdf: canvas.Canvas,
    text: str,
    x: float,
    top: float,
    max_width: float,
    size: float = 29,
    color: str = BLACK,
    rtl: bool = False,
) -> float:
    font = "PeshHebrewBold" if rtl else "PeshSansBold"
    lines = wrap_rtl(text, font, size, max_width) if rtl else wrap_ltr(text, font, size, max_width)
    leading = size * 1.06
    set_fill(pdf, color)
    pdf.setFont(font, size)
    cursor = top
    for line in lines:
        if rtl:
            pdf.drawRightString(x + max_width, cursor, line)
        else:
            pdf.drawString(x, cursor, line)
        cursor -= leading
    return cursor


def draw_grid(pdf: canvas.Canvas, width: float, height: float, dark: bool = False) -> None:
    color = "#202020" if dark else "#DAD5CB"
    set_stroke(pdf, color)
    pdf.setLineWidth(0.28)
    margin = 32
    usable = width - margin * 2
    for index in range(13):
        x = margin + usable * index / 12
        pdf.line(x, margin, x, height - margin)
    for index in range(9):
        y = margin + (height - margin * 2) * index / 8
        pdf.line(margin, y, width - margin, y)


def draw_footer(
    pdf: canvas.Canvas,
    page_number: int,
    page_count: int,
    page_size: tuple[float, float],
    dark: bool = False,
    language: str = "EN",
) -> None:
    width, _ = page_size
    color = PALE_GREY if dark else GREY
    set_fill(pdf, color)
    pdf.setFont("PeshSans", 6.5)
    pdf.drawString(32, 18, f"PESH / {language} / {VERSION}")
    pdf.drawCentredString(width / 2, 18, STATUS)
    pdf.drawRightString(width - 32, 18, f"{page_number:02d} / {page_count:02d}")


def page_background(pdf: canvas.Canvas, page_size: tuple[float, float], color: str) -> None:
    width, height = page_size
    set_fill(pdf, color)
    pdf.rect(0, 0, width, height, fill=1, stroke=0)


def finish_page(
    pdf: canvas.Canvas,
    page_number: int,
    page_count: int,
    page_size: tuple[float, float],
    dark: bool,
    language: str,
) -> None:
    draw_footer(pdf, page_number, page_count, page_size, dark=dark, language=language)
    pdf.showPage()


def build_wordmark_pdf(
    loops: Sequence[Sequence[tuple[int, int]]], path: Path
) -> None:
    page_size = (902.0, 563.0)
    pdf = create_pdf_canvas(path, page_size)
    pdf.setTitle("PESH traced wordmark - approval pending")
    draw_wordmark(pdf, loops, 0, 0, 902, PURE_BLACK)
    pdf.save()
    add_pdf_metadata(
        path,
        "PESH traced wordmark - approval pending",
        "Vector trace from the legacy PESH Studio Cargo PNG; not an approved official master.",
        [WORDMARK_SOURCE_ID],
    )


def brandbook_title_page(
    pdf: canvas.Canvas, loops: Sequence[Sequence[tuple[int, int]]]
) -> None:
    width, height = PAGE_BRANDBOOK
    page_background(pdf, PAGE_BRANDBOOK, BLACK)
    draw_grid(pdf, width, height, dark=True)
    draw_wordmark(pdf, loops, 44, height - 300, 560, IVORY)
    draw_label(pdf, "Brand system / English", 44, 96, color=RED)
    draw_heading(pdf, "Identity for architecture, public space and studio work", 44, 60, 14, IVORY)
    draw_image_contain(pdf, "massif", width - 250, 58, 206, 205, background=BLACK)
    finish_page(pdf, 1, 16, PAGE_BRANDBOOK, True, "EN")


def build_brandbook(
    path: Path, loops: Sequence[Sequence[tuple[int, int]]], provenance: dict
) -> None:
    width, height = PAGE_BRANDBOOK
    pdf = create_pdf_canvas(path, PAGE_BRANDBOOK)
    pdf.setTitle("PESH Brandbook v1")
    brandbook_title_page(pdf, loops)

    # 02 - status and provenance
    page_background(pdf, PAGE_BRANDBOOK, IVORY)
    draw_grid(pdf, width, height)
    draw_label(pdf, "02 / Status", 44, height - 48)
    draw_heading(pdf, "A faithful trace, not a final master", 44, height - 94, 30)
    draw_wordmark(pdf, loops, 44, 195, 490, BLACK)
    set_stroke(pdf, RED)
    pdf.setLineWidth(1)
    pdf.rect(44, 195, 490, 285, fill=0, stroke=1)
    y = draw_paragraph(
        pdf,
        "The handmade irregularities of the 902 x 563 Cargo PNG are retained. "
        "The path is a production trace for private review and must be replaced "
        "when PESH supplies an approved vector master.",
        574,
        height - 142,
        220,
        size=11,
    )
    draw_link_paragraph(
        pdf,
        f"Source: {WORDMARK_PAGE}",
        WORDMARK_PAGE,
        574,
        y - 18,
        220,
        size=8,
        color=GREY,
    )
    draw_paragraph(
        pdf,
        f"Source SHA-256: {provenance['sourceSha256']}",
        574,
        y - 62,
        220,
        size=7,
        color=GREY,
    )
    finish_page(pdf, 2, 16, PAGE_BRANDBOOK, False, "EN")

    # 03 - artist
    page_background(pdf, PAGE_BRANDBOOK, BLACK)
    draw_label(pdf, "03 / Essence", 44, height - 48)
    draw_heading(pdf, "A multidisciplinary practice", 44, height - 92, 26, IVORY)
    draw_paragraph(pdf, PROFILE["en"]["bio"], 44, height - 145, 330, size=13, leading=19, color=IVORY)
    draw_paragraph(
        pdf,
        "Documented projects include Frankfurt, Paris, New York and Jerusalem.",
        44,
        205,
        330,
        size=10,
        color=PALE_GREY,
    )
    draw_image_contain(pdf, "yad", 415, 64, width - 459, height - 118, background=BLACK)
    finish_page(pdf, 3, 16, PAGE_BRANDBOOK, True, "EN")

    # 04 - practice
    page_background(pdf, PAGE_BRANDBOOK, IVORY)
    draw_label(pdf, "04 / Practice", 44, height - 48)
    draw_image_contain(pdf, "imagine", 44, 72, 420, 425, background=BLACK)
    draw_heading(pdf, "Architecture is both", 500, height - 92, 25)
    draw_heading(pdf, "surface and structure", 500, height - 122, 25)
    draw_paragraph(
        pdf, PROFILE["en"]["practice_body"], 500, height - 176, 292, size=11.5, leading=17
    )
    draw_paragraph(
        pdf,
        "The building remains legible. Windows, edges, balconies and material "
        "interruptions are active parts of the final image.",
        500,
        225,
        292,
        size=10,
        color=GREY,
    )
    finish_page(pdf, 4, 16, PAGE_BRANDBOOK, False, "EN")

    # 05 - principles
    page_background(pdf, PAGE_BRANDBOOK, BLACK)
    draw_grid(pdf, width, height, dark=True)
    draw_label(pdf, "05 / Principles", 44, height - 48)
    draw_heading(pdf, "Editorial, alive, controlled", 44, height - 92, 34, IVORY)
    principles = [
        ("01", "Work first", "Let the artwork carry the color and emotional weight."),
        ("02", "Architecture visible", "Show the full site before any controlled detail."),
        ("03", "Black as field", "Use near-black as a quiet, structural background."),
        ("04", "Project accents", "Borrow only two or three colors from each work."),
        ("05", "Motion with restraint", "Move frames and type; never distort the artwork."),
    ]
    for index, (number, title, body) in enumerate(principles):
        x = 44 + index * 154
        draw_label(pdf, number, x, 390, color=RED)
        draw_heading(pdf, title, x, 352, 16, IVORY)
        draw_paragraph(pdf, body, x, 320, 132, size=9.5, leading=14, color=PALE_GREY)
    for index, media_key in enumerate(("bueina", "sirkin", "ceramic_1")):
        draw_image_contain(pdf, media_key, 44 + index * 258, 58, 236, 175, background=BLACK)
    finish_page(pdf, 5, 16, PAGE_BRANDBOOK, True, "EN")

    # 06 - construction
    page_background(pdf, PAGE_BRANDBOOK, IVORY)
    draw_label(pdf, "06 / Wordmark", 44, height - 48)
    draw_heading(pdf, "Preserve the hand", 44, height - 92, 34)
    set_stroke(pdf, PALE_GREY)
    pdf.setLineWidth(0.45)
    for x in range(44, 798, 22):
        pdf.line(x, 106, x, 460)
    for y in range(106, 461, 22):
        pdf.line(44, y, 798, y)
    draw_wordmark(pdf, loops, 56, 118, 730, BLACK)
    set_stroke(pdf, RED)
    pdf.setLineWidth(0.8)
    scale = 730 / 902
    bound_x0, bound_y0, bound_x1, bound_y1 = provenance["activeBounds"]
    pdf.rect(
        56 + bound_x0 * scale,
        118 + (563 - bound_y1) * scale,
        (bound_x1 - bound_x0) * scale,
        (bound_y1 - bound_y0) * scale,
        fill=0,
        stroke=1,
    )
    draw_paragraph(
        pdf,
        "Red outline: traced active bounds. The rounded endpoints, uneven baseline "
        "and changing stroke widths belong to the source and must not be normalized.",
        540,
        86,
        252,
        size=8.5,
        color=GREY,
    )
    finish_page(pdf, 6, 16, PAGE_BRANDBOOK, False, "EN")

    # 07 - variants
    page_background(pdf, PAGE_BRANDBOOK, IVORY)
    draw_label(pdf, "07 / Wordmark", 44, height - 48)
    draw_heading(pdf, "Three controlled variants", 44, height - 92, 34)
    cards = [
        (BLACK, IVORY, "Ivory on black"),
        (IVORY, BLACK, "Black on ivory"),
        (RED, IVORY, "Ivory on red"),
    ]
    for index, (background, mark, title) in enumerate(cards):
        x = 44 + index * 258
        set_fill(pdf, background)
        pdf.rect(x, 170, 236, 270, fill=1, stroke=0)
        draw_wordmark(pdf, loops, x + 13, 235, 210, mark)
        draw_label(pdf, title, x, 145, color=BLACK)
    draw_paragraph(
        pdf,
        "The red mark itself is available in the pack, but should be used as a deliberate "
        "signal rather than a default replacement for artwork color.",
        44,
        102,
        750,
        size=9.5,
        color=GREY,
    )
    finish_page(pdf, 7, 16, PAGE_BRANDBOOK, False, "EN")

    # 08 - clear space
    page_background(pdf, PAGE_BRANDBOOK, BLACK)
    draw_label(pdf, "08 / Wordmark", 44, height - 48)
    draw_heading(pdf, "Clear space is already architectural", 44, height - 92, 32, IVORY)
    set_stroke(pdf, "#3A3A3A")
    pdf.setLineWidth(0.5)
    pdf.rect(72, 138, 696, 330, fill=0, stroke=1)
    draw_wordmark(pdf, loops, 72, 138, 696, IVORY)
    set_stroke(pdf, RED)
    pdf.setLineWidth(1)
    pdf.line(72, 122, 97, 122)
    pdf.line(72, 117, 72, 127)
    pdf.line(97, 117, 97, 127)
    draw_label(pdf, "x = one primary stroke", 104, 119, color=RED)
    draw_paragraph(
        pdf,
        "Draft minimums: 120 px digital width and 28 mm print width. Never crop inside "
        "the original 902 x 563 artboard or place type within one primary stroke.",
        430,
        108,
        338,
        size=9,
        color=PALE_GREY,
    )
    finish_page(pdf, 8, 16, PAGE_BRANDBOOK, True, "EN")

    # 09 - core color
    page_background(pdf, PAGE_BRANDBOOK, IVORY)
    draw_label(pdf, "09 / Color", 44, height - 48)
    draw_heading(pdf, "A quiet core", 44, height - 92, 34)
    swatches = [
        (BLACK, "Near black", BLACK),
        (IVORY, "Warm ivory", IVORY),
        (RED, "Signal red", RED),
    ]
    for index, (color, name, value) in enumerate(swatches):
        x = 44 + index * 258
        set_fill(pdf, color)
        pdf.rect(x, 180, 236, 250, fill=1, stroke=0)
        text_color = IVORY if color != IVORY else BLACK
        draw_heading(pdf, name, x + 14, 150, 15, BLACK)
        draw_label(pdf, value, x + 14, 126, color=GREY)
        draw_wordmark(pdf, loops, x + 20, 250, 196, text_color)
    draw_paragraph(
        pdf,
        "Core colors build the editorial frame. They do not recolor the artwork. "
        "Project palettes enter as small rules, metadata and navigation cues.",
        44,
        86,
        750,
        size=9.5,
        color=GREY,
    )
    finish_page(pdf, 9, 16, PAGE_BRANDBOOK, False, "EN")

    # 10 - project palettes
    page_background(pdf, PAGE_BRANDBOOK, BLACK)
    draw_label(pdf, "10 / Color", 44, height - 48)
    draw_heading(pdf, "Color belongs to each work", 44, height - 92, 34, IVORY)
    projects = [
        ("bueina", "Olive Tree", ["#007953", "#FF7565", "#E6E8DD"]),
        ("sirkin", "Sirkin 21", ["#1767A5", RED, "#EFBF1F"]),
        ("massif", "Pace e salute", ["#13815B", RED, "#F0D51E"]),
    ]
    for index, (media_key, title, colors) in enumerate(projects):
        x = 44 + index * 258
        draw_image_contain(pdf, media_key, x, 225, 236, 210, background=BLACK)
        draw_heading(pdf, title, x, 194, 16, IVORY)
        for color_index, color in enumerate(colors):
            set_fill(pdf, color)
            pdf.rect(x + color_index * 78, 146, 72, 26, fill=1, stroke=0)
            draw_label(pdf, color, x + color_index * 78, 129, color=PALE_GREY)
    finish_page(pdf, 10, 16, PAGE_BRANDBOOK, True, "EN")

    # 11 - typography
    page_background(pdf, PAGE_BRANDBOOK, IVORY)
    draw_grid(pdf, width, height)
    draw_label(pdf, "11 / Typography", 44, height - 48)
    draw_heading(pdf, "One editorial voice, three scripts", 44, height - 92, 34)
    draw_heading(pdf, "Instrument Sans", 44, 410, 38)
    draw_paragraph(
        pdf,
        "Digital Latin specification / regular, medium and bold. Keep hierarchy "
        "through scale and spacing rather than decorative styles.",
        44,
        378,
        334,
        size=10,
        color=GREY,
    )
    draw_heading(pdf, "Noto Sans Hebrew", 438, 410, 38)
    draw_paragraph(
        pdf,
        "Digital Hebrew specification / complete RTL composition. Mirror layout "
        "logic, not the artwork itself.",
        438,
        378,
        334,
        size=10,
        color=GREY,
    )
    draw_heading(pdf, "Architecture / public space / studio", 44, 255, 26)
    draw_heading(pdf, "אדריכלות / מרחב ציבורי / סטודיו", 772, 198, 25, rtl=True)
    draw_paragraph(
        pdf,
        "This PDF embeds static Instrument Sans and Noto Sans Hebrew instances generated "
        "from the installed Fontsource variable packages. Web production uses the same families.",
        44,
        112,
        728,
        size=8.5,
        color=GREY,
    )
    finish_page(pdf, 11, 16, PAGE_BRANDBOOK, False, "EN")

    # 12 - photography
    page_background(pdf, PAGE_BRANDBOOK, BLACK)
    draw_label(pdf, "12 / Photography", 44, height - 48)
    draw_heading(pdf, "Show the work in context", 44, height - 92, 34, IVORY)
    draw_image_contain(pdf, "bueina", 44, 150, 470, 325, background=BLACK)
    draw_image_contain(pdf, "imagine_process", 548, 150, 246, 325, background=BLACK)
    draw_paragraph(
        pdf,
        "First frame: full architecture. Later frames may use controlled details. "
        "No filters, recoloring, synthetic extension, removed context or text placed "
        "over the artwork. Every image carries localized alt text and final credit.",
        44,
        112,
        750,
        size=9.5,
        color=PALE_GREY,
    )
    finish_page(pdf, 12, 16, PAGE_BRANDBOOK, True, "EN")

    # 13 - motion
    page_background(pdf, PAGE_BRANDBOOK, IVORY)
    draw_label(pdf, "13 / Motion", 44, height - 48)
    draw_heading(pdf, "Move the frame, not the artwork", 44, height - 92, 34)
    frames = [
        (44, "Still", "Poster image and type only."),
        (302, "Light", "A restrained 4-6% pan or push."),
        (560, "Full", "Spatial grid reveals the image."),
    ]
    for x, title, body in frames:
        draw_image_contain(pdf, "massif", x, 220, 236, 210, background=BLACK, show_credit=False)
        draw_heading(pdf, title, x, 190, 16)
        draw_paragraph(pdf, body, x, 165, 220, size=9, color=GREY)
    set_stroke(pdf, RED)
    pdf.setLineWidth(2)
    pdf.line(302, 444, 538, 444)
    pdf.line(560, 448, 796, 448)
    draw_paragraph(
        pdf,
        "Never warp, repaint, parallax-separate or generatively complete the artwork. "
        "Reduced-motion users receive the still composition.",
        44,
        95,
        750,
        size=9.5,
        color=GREY,
    )
    finish_page(pdf, 13, 16, PAGE_BRANDBOOK, False, "EN")

    # 14 - misuse
    page_background(pdf, PAGE_BRANDBOOK, IVORY)
    draw_grid(pdf, width, height)
    draw_label(pdf, "14 / Misuse", 44, height - 48)
    draw_heading(pdf, "Do not polish away the character", 44, height - 92, 32)
    draw_wordmark(pdf, loops, 44, 270, 330, BLACK)
    draw_label(pdf, "Approved direction / preserve source geometry", 44, 248, color=GREY)
    misuses = [
        ("01", "Do not typeset", "The trace is not a font replacement."),
        ("02", "Do not smooth", "Keep rounded ends and uneven strokes."),
        ("03", "Do not distort", "No stretch, skew, warp or perspective."),
        ("04", "Do not decorate", "No shadow, outline, glow or texture."),
        ("05", "Do not chase color", "Artwork palettes do not recolor the mark."),
        ("06", "Do not crowd", "Keep one primary stroke of clear space."),
    ]
    for index, (number, title, body) in enumerate(misuses):
        column = index % 2
        row = index // 2
        x = 430 + column * 190
        y = 430 - row * 116
        draw_label(pdf, number, x, y, color=RED)
        draw_heading(pdf, title, x, y - 30, 14)
        draw_paragraph(pdf, body, x, y - 54, 166, size=8.5, leading=13, color=GREY)
    finish_page(pdf, 14, 16, PAGE_BRANDBOOK, False, "EN")

    # 15 - grid and social
    page_background(pdf, PAGE_BRANDBOOK, BLACK)
    draw_grid(pdf, width, height, dark=True)
    draw_label(pdf, "15 / Grid + social", 44, height - 48)
    draw_heading(pdf, "One system across formats", 44, height - 92, 32, IVORY)
    social_cards = [
        ("bueina", "Feed / 4:5", "Full work first"),
        ("sirkin", "Story / 9:16", "Black gutter + metadata"),
        ("fresh", "Reel / photo-motion", "Frame moves; artwork does not"),
    ]
    for index, (media_key, title, rule) in enumerate(social_cards):
        x = 44 + index * 258
        set_stroke(pdf, "#343432")
        pdf.rect(x, 130, 236, 330, fill=0, stroke=1)
        draw_image_contain(pdf, media_key, x + 12, 214, 212, 220, background=BLACK, show_credit=False)
        draw_heading(pdf, title, x + 12, 185, 15, IVORY)
        draw_paragraph(pdf, rule, x + 12, 160, 212, size=8.5, color=PALE_GREY)
        set_fill(pdf, ("#007953", "#1767A5", "#28A8AA")[index])
        pdf.rect(x + 12, 142, 46, 3, fill=1, stroke=0)
    draw_paragraph(
        pdf,
        "Twelve-column desktop grid; mirrored reading order for Hebrew. Social crops "
        "must retain a full-context frame before any detail. No text sits on the artwork.",
        44,
        101,
        750,
        size=9,
        color=PALE_GREY,
    )
    finish_page(pdf, 15, 16, PAGE_BRANDBOOK, True, "EN")

    # 16 - RTL, accessibility and file inventory
    page_background(pdf, PAGE_BRANDBOOK, IVORY)
    draw_grid(pdf, width, height)
    draw_label(pdf, "16 / Release system", 44, height - 48)
    draw_heading(pdf, "RTL / accessibility / file inventory", 44, height - 92, 30)
    columns = [44, 302, 560]
    draw_heading(pdf, "RTL", columns[0], 438, 18)
    draw_heading(pdf, "עברית מימין לשמאל", columns[0] + 220, 406, 16, rtl=True)
    draw_paragraph(
        pdf,
        "Mirror the editorial grid and reading order. Never mirror the artwork, "
        "wordmark or photographic site. Proof mixed Latin, numbers and Hebrew.",
        columns[0],
        372,
        220,
        size=9,
        leading=14,
        color=GREY,
    )
    draw_heading(pdf, "Accessibility", columns[1], 438, 18)
    accessibility = [
        "Localized alt text and visible credits",
        "WCAG AA contrast; never color alone",
        "Keyboard focus and semantic order",
        "Reduced-motion still composition",
        "Captions for spoken or timed media",
    ]
    cursor = 400
    for item in accessibility:
        set_fill(pdf, RED)
        pdf.circle(columns[1] + 3, cursor + 2, 2, fill=1, stroke=0)
        draw_paragraph(pdf, item, columns[1] + 14, cursor + 5, 206, size=8.3, color=GREY)
        cursor -= 38
    draw_heading(pdf, "File inventory", columns[2], 438, 18)
    inventory = [
        "3 SVG color variants",
        "1 vector PDF",
        "9 transparent PNG exports",
        "README + usage + provenance",
        "4 public PDFs + 1 logo ZIP",
        "Source and rights status retained",
    ]
    cursor = 400
    for item in inventory:
        draw_label(pdf, "+", columns[2], cursor, color=RED)
        draw_paragraph(pdf, item, columns[2] + 14, cursor + 4, 206, size=8.3, color=GREY)
        cursor -= 34

    draw_label(pdf, "Primary sources / clickable", 44, 182, color=RED)
    for index, (source_label, source) in enumerate(zip(SOURCE_LABELS, SOURCE_URLS)):
        column = index % 2
        row = index // 2
        source_x = 44 + column * 388
        source_y = 158 - row * 27
        draw_link_paragraph(
            pdf,
            source_label,
            source,
            source_x,
            source_y,
            356,
            size=8.2,
            leading=11,
            color=GREY,
        )
    draw_paragraph(
        pdf,
        "Release gate: artist approval, original image files, final rights and credits, "
        "fact sign-off, and multilingual proof. Demo prices and availability stay private.",
        44,
        45,
        750,
        size=7.4,
        color=RED,
    )
    finish_page(pdf, 16, 16, PAGE_BRANDBOOK, False, "EN")

    pdf.save()
    media_ids = [WORDMARK_SOURCE_ID, *[item["id"] for item in MEDIA.values()]]
    add_pdf_metadata(path, "PESH Brandbook v1", "English brand system draft", media_ids)


def brochure_text_style(lang: str) -> tuple[str, str, bool]:
    if lang == "he":
        return "PeshHebrew", "PeshHebrewBold", True
    return "PeshSans", "PeshSansBold", False


def brochure_split_page(
    pdf: canvas.Canvas,
    lang: str,
    page_number: int,
    label: str,
    title: str,
    meta: str,
    body: str,
    media_key: str,
    accent: str,
) -> None:
    width, height = PAGE_BROCHURE
    rtl = lang == "he"
    body_font, bold_font, _ = brochure_text_style(lang)
    page_background(pdf, PAGE_BROCHURE, IVORY)
    image_x = 30 if rtl else 304
    text_x = 304 if rtl else 30
    text_width = 261
    draw_image_contain(pdf, media_key, image_x, 86, 261, height - 132, background=BLACK)
    label_x = text_x + text_width if rtl else text_x
    draw_label(pdf, label, label_x, height - 54, color=accent, rtl=rtl)
    heading_bottom = draw_wrapped_heading(
        pdf,
        title,
        text_x,
        height - 110,
        text_width,
        size=29,
        color=BLACK,
        rtl=rtl,
    )
    meta_bottom = draw_paragraph(
        pdf,
        meta,
        text_x,
        heading_bottom - 4,
        text_width,
        font=body_font,
        size=8.5,
        leading=13,
        color=GREY,
        rtl=rtl,
    )
    draw_paragraph(
        pdf,
        body,
        text_x,
        min(height - 218, meta_bottom - 24),
        text_width,
        font=body_font,
        size=11.5,
        leading=18,
        color=BLACK,
        rtl=rtl,
    )
    set_fill(pdf, accent)
    pdf.rect(text_x if not rtl else text_x + text_width - 54, 112, 54, 4, fill=1, stroke=0)
    draw_paragraph(
        pdf,
        PROFILE[lang]["rights"],
        text_x,
        92,
        text_width,
        font=body_font,
        size=6.8,
        leading=10,
        color=GREY,
        rtl=rtl,
    )
    finish_page(pdf, page_number, 12, PAGE_BROCHURE, False, lang.upper())


def build_brochure(
    path: Path,
    lang: str,
    loops: Sequence[Sequence[tuple[int, int]]],
) -> None:
    width, height = PAGE_BROCHURE
    rtl = lang == "he"
    body_font, bold_font, _ = brochure_text_style(lang)
    profile = PROFILE[lang]
    pdf = create_pdf_canvas(path, PAGE_BROCHURE)
    pdf.setTitle(f"PESH portfolio brochure {lang.upper()}")

    # 01 - cover
    page_background(pdf, PAGE_BROCHURE, BLACK)
    draw_image_contain(pdf, "massif", 30, 58, width - 60, 430, background=BLACK)
    draw_wordmark(pdf, loops, 30, 560, width - 60, IVORY)
    title = {
        "en": "Murals / studio / commissions",
        "it": "Murales / studio / commissioni",
        "he": "ציורי קיר / סטודיו / הזמנות",
    }[lang]
    if rtl:
        draw_heading(pdf, title, width - 30, 530, 15, IVORY, rtl=True)
    else:
        draw_heading(pdf, title, 30, 530, 15, IVORY)
    draw_label(pdf, profile["language"], width - 30 if rtl else 30, 505, color=RED, rtl=rtl)
    finish_page(pdf, 1, 12, PAGE_BROCHURE, True, lang.upper())

    # 02 - profile
    page_background(pdf, PAGE_BROCHURE, IVORY)
    draw_grid(pdf, width, height)
    anchor = width - 30 if rtl else 30
    draw_label(pdf, "02", anchor, height - 54, rtl=rtl)
    draw_heading(pdf, profile["artist"], anchor, height - 112, 33, rtl=rtl)
    draw_paragraph(
        pdf,
        profile["bio"],
        304 if rtl else 30,
        height - 185,
        261,
        font=body_font,
        size=13,
        leading=21,
        rtl=rtl,
    )
    draw_image_contain(pdf, "yad", 30 if rtl else 304, 92, 261, 445, background=BLACK)
    finish_page(pdf, 2, 12, PAGE_BROCHURE, False, lang.upper())

    # 03 - practice
    page_background(pdf, PAGE_BROCHURE, BLACK)
    image_x = 30 if not rtl else 304
    text_x = 304 if not rtl else 30
    draw_image_contain(pdf, "imagine_process", image_x, 68, 261, height - 118, background=BLACK)
    anchor = text_x + 261 if rtl else text_x
    draw_label(pdf, "03", anchor, height - 54, rtl=rtl)
    draw_heading(pdf, profile["practice"], anchor, height - 112, 33, IVORY, rtl=rtl)
    draw_paragraph(
        pdf,
        profile["practice_body"],
        text_x,
        height - 185,
        261,
        font=body_font,
        size=12,
        leading=19,
        color=IVORY,
        rtl=rtl,
    )
    finish_page(pdf, 3, 12, PAGE_BROCHURE, True, lang.upper())

    # 04-10 - works
    pages = [
        (4, "MURAL / CIVIC", "bueina", "#007953"),
        (5, "MURAL / FACADE", "imagine", "#DF5F45"),
        (6, "MURAL / MARKET", "sirkin", "#1767A5"),
        (7, "MURAL / PUBLIC SPACE", "yad", "#EFC52C"),
        (8, "COLLABORATION", "fresh", "#28A8AA"),
        (9, "STUDIO / CERAMIC", "ceramic", "#C47A3C"),
        (10, "STUDIO / OBJECT", "mdf", RED),
    ]
    media_for_work = {
        "bueina": "bueina",
        "imagine": "imagine",
        "sirkin": "haifa",
        "yad": "yad",
        "fresh": "fresh",
        "ceramic": "ceramic_1",
        "mdf": "mdf",
    }
    for page_number, label, work_key, accent in pages:
        work = WORKS[work_key]
        brochure_split_page(
            pdf,
            lang,
            page_number,
            label,
            work["title"][lang],
            work["meta"][lang],
            work["body"][lang],
            media_for_work[work_key],
            accent,
        )

    # 11 - selected projects and brief
    page_background(pdf, PAGE_BROCHURE, IVORY)
    draw_grid(pdf, width, height)
    anchor = width - 30 if rtl else 30
    draw_label(pdf, "11", anchor, height - 54, rtl=rtl)
    draw_heading(pdf, profile["works"], anchor, height - 112, 31, rtl=rtl)
    selected = [
        ("Pace e salute", "Frankfurt / 2025 / 20 x 75 m"),
        (WORKS["bueina"]["title"][lang], WORKS["bueina"]["meta"][lang]),
        (WORKS["sirkin"]["title"][lang], WORKS["sirkin"]["meta"][lang]),
        (WORKS["yad"]["title"][lang], WORKS["yad"]["meta"][lang]),
        (WORKS["imagine"]["title"][lang], WORKS["imagine"]["meta"][lang]),
        (WORKS["fresh"]["title"][lang], WORKS["fresh"]["meta"][lang]),
    ]
    cursor = height - 170
    list_x = 304 if rtl else 30
    for title, meta in selected:
        draw_heading(pdf, title, list_x + 261 if rtl else list_x, cursor, 15, rtl=rtl)
        cursor = draw_paragraph(
            pdf,
            meta,
            list_x,
            cursor - 22,
            261,
            font=body_font,
            size=7.5,
            leading=11,
            color=GREY,
            rtl=rtl,
        ) - 18
    commission_x = 30 if rtl else 304
    draw_heading(
        pdf,
        profile["commission"],
        commission_x + 261 if rtl else commission_x,
        height - 170,
        24,
        rtl=rtl,
    )
    draw_paragraph(
        pdf,
        profile["commission_body"],
        commission_x,
        height - 222,
        261,
        font=body_font,
        size=11,
        leading=18,
        rtl=rtl,
    )
    fields = {
        "en": ["Space", "Location", "Dimensions", "Budget", "Timing", "Contact"],
        "it": ["Spazio", "Luogo", "Dimensioni", "Budget", "Tempistiche", "Contatto"],
        "he": ["חלל", "מקום", "מידות", "תקציב", "לוחות זמנים", "פרטי קשר"],
    }[lang]
    cursor = height - 390
    for field in fields:
        draw_label(
            pdf,
            field,
            commission_x + 261 if rtl else commission_x,
            cursor,
            color=RED,
            rtl=rtl,
        )
        set_stroke(pdf, PALE_GREY)
        pdf.line(commission_x, cursor - 10, commission_x + 261, cursor - 10)
        cursor -= 48
    finish_page(pdf, 11, 12, PAGE_BROCHURE, False, lang.upper())

    # 12 - contact and source gate
    page_background(pdf, PAGE_BROCHURE, BLACK)
    draw_wordmark(pdf, loops, 30, 520, width - 60, IVORY)
    anchor = width - 30 if rtl else 30
    draw_heading(pdf, profile["contact"], anchor, 475, 28, IVORY, rtl=rtl)
    contact_font = "PeshHebrewBold" if rtl else "PeshSansBold"
    draw_link_line(
        pdf,
        "pesh-studio.com",
        SITE_URL,
        anchor,
        432,
        contact_font,
        16,
        RED,
        rtl=rtl,
    )
    draw_link_line(
        pdf,
        "@pesh_studio",
        INSTAGRAM_URL,
        anchor,
        404,
        contact_font,
        13,
        IVORY,
        rtl=rtl,
    )
    draw_paragraph(
        pdf,
        profile["commission_body"],
        304 if rtl else 30,
        370,
        261,
        font=body_font,
        size=11,
        leading=18,
        color=IVORY,
        rtl=rtl,
    )
    draw_paragraph(
        pdf,
        profile["rights"],
        304 if rtl else 30,
        246,
        261,
        font=body_font,
        size=8,
        leading=13,
        color=RED,
        rtl=rtl,
    )
    source_heading = {"en": "Primary sources", "it": "Fonti principali", "he": "מקורות עיקריים"}[lang]
    source_x = 30 if rtl else 304
    draw_heading(pdf, source_heading, source_x + 261 if rtl else source_x, 370, 17, IVORY, rtl=rtl)
    cursor = 337
    for source_label, source in zip(SOURCE_LABELS[:5], SOURCE_URLS[:5]):
        cursor = draw_link_paragraph(
            pdf,
            source_label,
            source,
            source_x,
            cursor,
            261,
            font="PeshSans",
            size=8,
            leading=12,
            color=PALE_GREY,
            rtl=False,
        ) - 6
    finish_page(pdf, 12, 12, PAGE_BROCHURE, True, lang.upper())

    pdf.save()
    media_ids = [
        WORDMARK_SOURCE_ID,
        *[
            MEDIA[key]["id"]
            for key in (
                "massif",
                "bueina",
                "imagine",
                "imagine_process",
                "sirkin",
                "haifa",
                "yad",
                "fresh",
                "ceramic_1",
                "mdf",
            )
        ],
    ]
    add_pdf_metadata(
        path,
        f"PESH Portfolio Brochure {lang.upper()} v1",
        f"{PROFILE[lang]['language']} portfolio brochure - {STATUS}",
        media_ids,
    )


def write_pack_documents(source_sha: str, provenance: dict) -> None:
    readme = f"""# PESH wordmark pack {VERSION}

Status: **{STATUS}**

This pack contains a vector trace of the handmade PESH wordmark published on
the artist's legacy Cargo portfolio. It is a production draft for private
review, not a declaration that the traced file is the approved official logo.
Replace it when PESH supplies or approves a vector master.

## Provenance

- Source page: {WORDMARK_PAGE}
- Source asset: {WORDMARK_URL}
- Retrieved canvas: 902 x 563 px, transparent PNG
- Source SHA-256: `{source_sha}`
- Source alpha bounds: x {provenance['sourceAlphaBounds'][0]}-{provenance['sourceAlphaBounds'][2]}, y {provenance['sourceAlphaBounds'][1]}-{provenance['sourceAlphaBounds'][3]}
- Traced active bounds: x {provenance['activeBounds'][0]}-{provenance['activeBounds'][2]}, y {provenance['activeBounds'][1]}-{provenance['activeBounds'][3]}
- Trace: alpha/luminance threshold 96, pixel boundary tracing, RDP 0.75 px
- Fidelity check (binary IoU): {provenance['binaryIoU']:.6f}

The source reference is retained in `reference/` for audit. Its presence does
not grant additional publication rights.

## Contents

- `svg/`: black, ivory and red path-only SVG files
- `pdf/`: black vector PDF on an unpainted page
- `png/`: transparent 512, 1024 and 2048 px exports in all three colors
- `USAGE.md`: draft application rules
- `PROVENANCE.json`: machine-readable trace record
- `MANIFEST.json`: sizes and SHA-256 hashes

Core colors: black `{PURE_BLACK}`, ivory `{IVORY}`, red `{RED}`.
"""
    usage = f"""# PESH wordmark usage - {STATUS}

1. Preserve the original 902 x 563 artboard; it already contains clear space.
2. Draft minimum width: 120 px digital or 28 mm print.
3. Use black on light surfaces, ivory on dark surfaces and red only as a
   deliberate signal.
4. Do not redraw, smooth, typeset, skew, outline, add effects or normalize the
   uneven baseline and hand-drawn stroke widths.
5. Do not place text or graphics inside one primary-stroke width around the
   artboard.
6. Do not recolor artworks to match the logo. Project color belongs to the work.
7. Obtain PESH approval before public use; replace this trace when an approved
   SVG master becomes available.
"""
    (PACK_DIR / "README.md").write_text(readme, encoding="utf-8")
    (PACK_DIR / "USAGE.md").write_text(usage, encoding="utf-8")
    (PACK_DIR / "PROVENANCE.json").write_text(
        json.dumps(provenance, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def build_pack_manifest() -> dict:
    files = []
    for path in sorted(PACK_DIR.rglob("*")):
        if path.is_file() and path.name != "MANIFEST.json":
            files.append(
                {
                    "path": str(path.relative_to(PACK_DIR)),
                    "bytes": path.stat().st_size,
                    "sha256": sha256_file(path),
                }
            )
    manifest = {
        "version": VERSION,
        "status": STATUS,
        "sourceMediaIds": [WORDMARK_SOURCE_ID],
        "files": files,
    }
    (PACK_DIR / "MANIFEST.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return manifest


def create_reproducible_zip(path: Path) -> None:
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for source in sorted(PACK_DIR.rglob("*")):
            if not source.is_file():
                continue
            relative = Path(PACK_DIR.name) / source.relative_to(PACK_DIR)
            info = zipfile.ZipInfo(str(relative), date_time=(2026, 8, 21, 12, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, source.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def build_logo_pack(
    source: Path,
    loops: Sequence[Sequence[tuple[int, int]]],
    path_data: str,
    mask: np.ndarray,
) -> tuple[dict, Path]:
    source_image = Image.open(source).convert("RGBA")
    colors = {"black": PURE_BLACK, "ivory": IVORY, "red": RED}
    for name, color in colors.items():
        write_svg(PACK_DIR / "svg" / f"pesh-wordmark-{name}-{VERSION}.svg", path_data, color)

    for width in (512, 1024, 2048):
        alpha = render_vector_mask(loops, source_image.size, width)
        for name, color in colors.items():
            rgb = tuple(int(color[index : index + 2], 16) for index in (1, 3, 5))
            output = Image.new("RGBA", alpha.size, rgb + (0,))
            output.putalpha(alpha)
            output.save(
                PACK_DIR / "png" / f"pesh-wordmark-{name}-{width}px-{VERSION}.png",
                optimize=True,
            )

    source_sha = sha256_file(source)
    nonzero_y, nonzero_x = np.nonzero(mask)
    source_alpha_bounds = list(source_image.getchannel("A").getbbox() or (0, 0, 902, 563))
    overlay_proof = create_wordmark_overlay_proof(mask, loops)
    provenance = {
        "id": WORDMARK_SOURCE_ID,
        "status": STATUS,
        "officialMaster": False,
        "sourcePage": WORDMARK_PAGE,
        "sourceUrl": WORDMARK_URL,
        "accessedAt": "2026-08-21",
        "sourceDimensions": list(source_image.size),
        "sourceSha256": source_sha,
        "trace": {
            "alphaThreshold": 96,
            "luminanceMaximum": 128,
            "simplification": "Ramer-Douglas-Peucker",
            "tolerancePx": 0.75,
            "pathCount": len(loops),
            "pointCount": sum(len(loop) for loop in loops),
        },
        "viewBox": [0, 0, 902, 563],
        "sourceAlphaBounds": source_alpha_bounds,
        "activeBounds": [
            int(nonzero_x.min()),
            int(nonzero_y.min()),
            int(nonzero_x.max() + 1),
            int(nonzero_y.max() + 1),
        ],
        "binaryIoU": mask_iou(mask, loops),
        "overlayProof": overlay_proof,
        "rightsStatus": "artist-source / approval pending",
    }
    write_pack_documents(source_sha, provenance)
    return provenance, source


def copy_final_pdf(source: Path, public: bool = True) -> None:
    shutil.copy2(source, OUTPUT_PDF_DIR / source.name)
    if public:
        shutil.copy2(source, PUBLIC_DIR / source.name)


def output_pdf_metadata(path: Path) -> dict:
    reader = PdfReader(str(path))
    metadata = reader.metadata or {}
    media_ids = [item for item in str(metadata.get("/SourceMediaIDs", "")).split(",") if item]
    first_box = reader.pages[0].mediabox
    width = float(first_box.width)
    height = float(first_box.height)
    return {
        "file": path.name,
        "bytes": path.stat().st_size,
        "sha256": sha256_file(path),
        "pages": len(reader.pages),
        "pageSizePt": [round(width, 2), round(height, 2)],
        "orientation": "landscape" if width > height else "portrait",
        "title": str(metadata.get("/Title", "")),
        "status": str(metadata.get("/DocumentStatus", "")),
        "version": str(metadata.get("/Version", "")),
        "sourceMediaIds": media_ids,
    }


def extract_link_targets(reader: PdfReader) -> list[str]:
    targets: list[str] = []
    for page in reader.pages:
        for annotation_ref in page.get("/Annots", []):
            annotation = annotation_ref.get_object()
            if str(annotation.get("/Subtype", "")) != "/Link":
                continue
            action = annotation.get("/A")
            if action is None:
                continue
            action = action.get_object()
            uri = action.get("/URI")
            if uri:
                targets.append(str(uri))
    return targets


def create_contact_sheet(images: Sequence[Path], destination: Path, columns: int = 4) -> None:
    thumbnail_width = 260
    thumbnail_height = 360
    label_height = 24
    rows = math.ceil(len(images) / columns)
    sheet = Image.new(
        "RGB",
        (columns * thumbnail_width, rows * (thumbnail_height + label_height)),
        "#B9B6AF",
    )
    draw = ImageDraw.Draw(sheet)
    for index, path in enumerate(images):
        with Image.open(path).convert("RGB") as page:
            contained = ImageOps.contain(page, (thumbnail_width - 12, thumbnail_height - 12))
        cell_x = (index % columns) * thumbnail_width
        cell_y = (index // columns) * (thumbnail_height + label_height)
        x = cell_x + (thumbnail_width - contained.width) // 2
        y = cell_y + (thumbnail_height - contained.height) // 2
        sheet.paste(contained, (x, y))
        draw.rectangle(
            (cell_x, cell_y + thumbnail_height, cell_x + thumbnail_width, cell_y + thumbnail_height + label_height),
            fill=BLACK,
        )
        draw.text((cell_x + 8, cell_y + thumbnail_height + 5), f"PAGE {index + 1:02d}", fill=IVORY)
    sheet.save(destination, quality=92)


def verify_pdfs(
    pdf_paths: Sequence[Path],
    expected_pages: dict[str, int],
    visual_pass: bool = False,
) -> dict:
    if QA_DIR.exists():
        shutil.rmtree(QA_DIR)
    QA_DIR.mkdir(parents=True, exist_ok=True)
    results = []
    defects: list[str] = []

    for pdf_path in pdf_paths:
        destination = QA_DIR / pdf_path.stem
        destination.mkdir(parents=True, exist_ok=True)
        prefix = destination / "page"
        subprocess.run(
            ["pdftoppm", "-png", "-r", "110", str(pdf_path), str(prefix)],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        page_images = sorted(destination.glob("page-*.png"))
        expected = expected_pages[pdf_path.name]
        if len(page_images) != expected:
            defects.append(
                f"{pdf_path.name}: expected {expected} rendered pages, got {len(page_images)}"
            )

        reader = PdfReader(str(pdf_path))
        if len(reader.pages) != expected:
            defects.append(f"{pdf_path.name}: PDF page count is {len(reader.pages)}, expected {expected}")
        extracted = "\n\n".join(page.extract_text() or "" for page in reader.pages)
        text_path = QA_DIR / f"{pdf_path.stem}.txt"
        text_path.write_text(extracted, encoding="utf-8")
        if pdf_path.name != PDF_NAMES["wordmark"] and STATUS not in extracted:
            defects.append(f"{pdf_path.name}: missing visible draft status in extracted text")
        if any(token in extracted for token in ("Lorem ipsum", "[[", "TODO")):
            defects.append(f"{pdf_path.name}: placeholder token found in extracted text")

        info = subprocess.run(
            ["pdfinfo", str(pdf_path)],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        ).stdout
        (QA_DIR / f"{pdf_path.stem}.pdfinfo.txt").write_text(info, encoding="utf-8")
        fonts = subprocess.run(
            ["pdffonts", str(pdf_path)],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        ).stdout
        (QA_DIR / f"{pdf_path.stem}.pdffonts.txt").write_text(fonts, encoding="utf-8")
        if pdf_path.name != PDF_NAMES["wordmark"] and "InstrumentSans" not in fonts.replace(" ", ""):
            defects.append(f"{pdf_path.name}: Instrument Sans is not embedded")
        if pdf_path.name in {PDF_NAMES["brandbook"], PDF_NAMES["brochure_he"]} and "NotoSansHebrew" not in fonts.replace(" ", ""):
            defects.append(f"{pdf_path.name}: Noto Sans Hebrew is not embedded")

        link_targets = extract_link_targets(reader)
        if pdf_path.name == PDF_NAMES["brandbook"]:
            expected_targets = {WORDMARK_PAGE, *SOURCE_URLS}
        elif pdf_path.name in {
            PDF_NAMES["brochure_en"],
            PDF_NAMES["brochure_it"],
            PDF_NAMES["brochure_he"],
        }:
            expected_targets = {SITE_URL, INSTAGRAM_URL, *SOURCE_URLS[:5]}
        else:
            expected_targets = set()
        missing_targets = sorted(expected_targets - set(link_targets))
        if missing_targets:
            defects.append(f"{pdf_path.name}: missing link targets {missing_targets}")
        if pdf_path.name == PDF_NAMES["wordmark"] and link_targets:
            defects.append(f"{pdf_path.name}: artwork-only vector PDF must not contain links")

        create_contact_sheet(page_images, QA_DIR / f"{pdf_path.stem}-contact-sheet.jpg")
        metadata = output_pdf_metadata(pdf_path)
        if metadata["status"] != STATUS:
            defects.append(
                f"{pdf_path.name}: /DocumentStatus is {metadata['status']!r}, expected {STATUS!r}"
            )
        brochure_media_ids = [
            WORDMARK_SOURCE_ID,
            *[
                MEDIA[key]["id"]
                for key in (
                    "massif",
                    "bueina",
                    "imagine",
                    "imagine_process",
                    "sirkin",
                    "haifa",
                    "yad",
                    "fresh",
                    "ceramic_1",
                    "mdf",
                )
            ],
        ]
        if pdf_path.name == PDF_NAMES["wordmark"]:
            expected_media_ids = [WORDMARK_SOURCE_ID]
        elif pdf_path.name == PDF_NAMES["brandbook"]:
            expected_media_ids = [WORDMARK_SOURCE_ID, *[item["id"] for item in MEDIA.values()]]
        else:
            expected_media_ids = brochure_media_ids
        if metadata["sourceMediaIds"] != expected_media_ids:
            defects.append(
                f"{pdf_path.name}: sourceMediaIds do not match the expected provenance inventory"
            )
        metadata.update(
            {
                "renderedPages": len(page_images),
                "extractedTextCharacters": len(extracted),
                "linkCount": len(link_targets),
                "linkTargets": sorted(set(link_targets)),
                "fontAudit": str((QA_DIR / f"{pdf_path.stem}.pdffonts.txt").relative_to(ROOT)),
                "contactSheet": str((QA_DIR / f"{pdf_path.stem}-contact-sheet.jpg").relative_to(ROOT)),
            }
        )
        results.append(metadata)

    qa = {
        "version": VERSION,
        "status": STATUS,
        "renderEngine": "pdftoppm 110 dpi",
        "artifacts": results,
        "automatedDefects": defects,
        "visualInspection": (
            "passed by manual contact-sheet inspection"
            if visual_pass
            else "pending manual contact-sheet inspection"
        ),
    }
    return qa


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--verify", action="store_true", help="Render and inspect PDF structures")
    parser.add_argument(
        "--visual-pass",
        action="store_true",
        help="Record that the generated contact sheets were manually inspected",
    )
    args = parser.parse_args()

    ensure_directories()
    prepare_media_cache()
    build_and_register_fonts()
    source = ensure_wordmark_source()
    source_image, mask = trace_mask(source)
    raw_loops = trace_pixel_boundaries(mask)
    loops = [simplify_closed_loop(loop) for loop in raw_loops]
    path_data = svg_path_data(loops)
    provenance, _ = build_logo_pack(source, loops, path_data, mask)

    wordmark_pdf = PACK_DIR / "pdf" / PDF_NAMES["wordmark"]
    build_wordmark_pdf(loops, wordmark_pdf)
    copy_final_pdf(wordmark_pdf, public=False)
    public_wordmark = PUBLIC_DIR / PDF_NAMES["wordmark"]
    if public_wordmark.exists():
        public_wordmark.unlink()

    brandbook_path = OUTPUT_PDF_DIR / PDF_NAMES["brandbook"]
    build_brandbook(brandbook_path, loops, provenance)
    shutil.copy2(brandbook_path, PUBLIC_DIR / brandbook_path.name)

    brochure_paths = []
    for lang in ("en", "it", "he"):
        path = OUTPUT_PDF_DIR / PDF_NAMES[f"brochure_{lang}"]
        build_brochure(path, lang, loops)
        shutil.copy2(path, PUBLIC_DIR / path.name)
        brochure_paths.append(path)

    build_pack_manifest()
    zip_path = OUTPUT_BRAND_DIR / ZIP_NAME
    create_reproducible_zip(zip_path)
    shutil.copy2(zip_path, PUBLIC_DIR / ZIP_NAME)

    pdf_paths = [
        OUTPUT_PDF_DIR / PDF_NAMES["wordmark"],
        brandbook_path,
        *brochure_paths,
    ]
    expected_pages = {
        PDF_NAMES["wordmark"]: 1,
        PDF_NAMES["brandbook"]: 16,
        PDF_NAMES["brochure_en"]: 12,
        PDF_NAMES["brochure_it"]: 12,
        PDF_NAMES["brochure_he"]: 12,
    }

    qa = {
        "version": VERSION,
        "status": STATUS,
        "artifacts": [output_pdf_metadata(path) for path in pdf_paths],
        "logoZip": {
            "file": zip_path.name,
            "bytes": zip_path.stat().st_size,
            "sha256": sha256_file(zip_path),
            "sourceMediaIds": [WORDMARK_SOURCE_ID],
        },
        "automatedDefects": [],
        "visualInspection": "not run; invoke with --verify",
    }
    if args.verify:
        qa = verify_pdfs(pdf_paths, expected_pages, visual_pass=args.visual_pass)
        qa["logoZip"] = {
            "file": zip_path.name,
            "bytes": zip_path.stat().st_size,
            "sha256": sha256_file(zip_path),
            "sourceMediaIds": [WORDMARK_SOURCE_ID],
        }
    public_contract = [
        PUBLIC_DIR / PDF_NAMES["brandbook"],
        PUBLIC_DIR / PDF_NAMES["brochure_en"],
        PUBLIC_DIR / PDF_NAMES["brochure_it"],
        PUBLIC_DIR / PDF_NAMES["brochure_he"],
        PUBLIC_DIR / ZIP_NAME,
    ]
    public_total = sum(path.stat().st_size for path in public_contract)
    qa["publicMediaKit"] = {
        "files": [path.name for path in public_contract],
        "totalBytes": public_total,
        "targetBytes": 25_000_000,
    }
    if public_total >= 25_000_000:
        qa["automatedDefects"].append(
            f"public media kit is {public_total} bytes; target is below 25000000 bytes"
        )
    qa["wordmarkTrace"] = {
        "sourceSha256": provenance["sourceSha256"],
        "binaryIoU": provenance["binaryIoU"],
        "overlayProof": provenance["overlayProof"],
    }
    qa_path = OUTPUT_PDF_DIR / f"pesh-pdf-qa-{VERSION}.json"
    qa_path.write_text(json.dumps(qa, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(qa, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
