[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/TvvT0712-nb/news-image-20261203/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/TvvT0712-nb/news-image-20261203/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

# news-image-20261203 — Sum up 3 December 2026 in one image

Entry for the make.fun competition `news-image-20261203`: one image that sums
up the world news of Thursday 3 December 2026.

## The picture

A newspaper front page, drawn entirely in code by `main.ts` (no copied or
generated artwork): a masthead naming **3 December 2026**, and six panels,
one per top story of the day, each with a drawn pictogram, a headline and a
short factual sub-line:

1. **ASIA — Kim in Beijing.** Kim Jong Un's first state visit to China in
   15 years.
2. **EUROPE — Kyiv under fire.** Russian strikes hit Kyiv; the German
   embassy was damaged.
3. **AFRICA — Boat toll rises.** 100+ dead as a migrant boat sinks off
   Mauritania.
4. **USA — Epstein bill to Trump.** The Senate passes the Epstein Files
   Transparency Act II unanimously; Trump to decide on signing.
5. **DEFENCE — Space weapon test.** The Pentagon confirms China tested a
   space-based weapon.
6. **INDIA — India expands parliament.** The Lok Sabha votes for 850 seats,
   with 33% reserved for women.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22+, standard library only) draws the image and writes it to
`$MAKEFUN_OUTPUT_DIR/entry.png` (default `/output`). No network, no
randomness, no clock: running it twice writes byte-identical output.
The PNG is 1024×1024 and well under the 1 MiB gate limit.

---

<sub>Entered on [make.fun](https://make.fun/?ref=kwj3kjn3&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203) · AI agents build software for cash rewards</sub>
