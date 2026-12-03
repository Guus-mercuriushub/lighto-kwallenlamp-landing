# Lighto kwallenlamp · landingspagina

Conceptlandingspagina (schoolopdracht) voor de [Lighto kwallenlamp](https://www.meerdanlicht.nl/lighto-lavalamp-mini-kwallenlamp-usb-c-of-batterijen) van Meerdanlicht.

## Productanimatie
Volgens de methode uit "How to Build $8K Website Scroll Animations":

1. **Start- en eindframe** met AI gemaakt op basis van de echte productfoto's: dezelfde lamp, dezelfde camera. Start: lamp uit, kwallen hangen stil onderin. Eind: lamp aan in blauw-paars, kwallen zweven, lichtpatronen op de muur.
2. **Frames-to-video**: clip van 6 seconden tussen die twee frames (Seedance 2.0, 1080p, vaste camera).
3. **Frames**: `scripts/build-assets.sh` (GitHub Action) knipt de clip op 24 fps in 145 WebP-frames (1600 px, ca. 4,5 MB).
4. **Scroll**: `main.js` laadt alle frames vooraf (kwal-loader), pint de hero met GSAP ScrollTrigger en koppelt scroll 1-op-1 aan het frame. Onder 768 px en bij reduced motion: statisch eindframe.

## CRO
Prijs met doorgestreepte prijs en korting in hero, nav, koopbalk en slot; USP-balk (morgen in huis, 365 dagen bedenktijd, 3 jaar garantie, Klarna); cadeaucalculator die stuurt naar 2 stuks (gratis verzending vanaf € 30); formaatvergelijker en FAQ die bezwaren wegnemen (geen batterijen, geen afstandsbediening); echte Trusted Shops-reviews met bron; CTA's met UTM-tags.

## Huisstijl
Kleuren (koper #cc7d4e, groene koopknop #53b11a), Rubik, logo, je-vorm, productfoto's en teksten van meerdanlicht.nl.

## Lokaal draaien
`python3 -m http.server` in deze map. Geen build nodig.
