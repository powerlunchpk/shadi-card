# Inshara & Moazam — Royal Wedding Invitation

A phone-first, zero-build royal wedding invitation built with pure HTML, CSS, and Vanilla JavaScript (ready for instant deployment on Vercel or GitHub Pages).

## Private Multi-Function Invite Links (Option 2)

Every guest group gets a private, non-guessable short link (`/i/<code>` on Vercel/local server, or `?i=<code>` on GitHub Pages) that displays **only** the function(s) they are invited to:

| Invite Group | Functions Shown | Dates (7:00 PM – 10:00 PM) | Private Path (Vercel / Local) | Query Fallback |
| --- | --- | --- | --- | --- |
| **Mehndi Only** | Mehndi | Thu, 14 Jan 2027 (Tanveer Palace) | `/i/m7k2` | `?i=m7k2` |
| **Baraat Only** | Baraat | Sat, 16 Jan 2027 (Castello by Topaz) | `/i/b4r9` | `?i=b4r9` |
| **Walima Only** | Walima | Sun, 17 Jan 2027 (Muzammil Grand Marquee) | `/i/w6n3` | `?i=w6n3` |
| **Mehndi + Baraat** | Mehndi & Baraat | 14 & 16 Jan 2027 | `/i/mb8q` | `?i=mb8q` |
| **Baraat + Walima** | Baraat & Walima | 16 & 17 Jan 2027 | `/i/bw5v` | `?i=bw5v` |
| **Mehndi + Walima** | Mehndi & Walima | 14 & 17 Jan 2027 | `/i/mw3t` | `?i=mw3t` |
| **All 3 Functions** | Mehndi, Baraat & Walima | 14, 16 & 17 Jan 2027 | `/i/f9x4` | `?i=f9x4` |

Visiting `/` or any guessed path (`/baraat`, `/mehndi`, `/all`) opens a **Private Wedding Invitation Gate** so guests cannot stumble into functions they were not invited to.

## Venues
- **Mehndi (14 Jan 2027 · 7–10 PM)**: Tanveer Palace, Main Harbanspura Road, Aziz Bhatti Town, Lahore (`https://share.google/pqfat1PWIfPeeAB5e`)
- **Baraat (16 Jan 2027 · 7–10 PM)**: Castello by Topaz, Garrison Golf & Country Club, New Airport Road, Cantt, Lahore (`https://share.google/nBP6vvkQIkYR3F1aq`)
- **Walima (17 Jan 2027 · 7–10 PM)**: Muzammil Grand Marquee, Lahore (`https://share.google/EelA4oKfeXP6kGrCk`)

## Local Preview
Run `OPEN-CARD.bat` (or `powershell -File preview.ps1 -Port 4173`) and open `http://localhost:4173/i/f9x4`.
