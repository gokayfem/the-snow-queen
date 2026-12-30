# The Snow Queen · Northern Lights Edition

[Open the book](https://gokayfem.github.io/the-snow-queen/) · [Watch the film](https://gokayfem.github.io/the-snow-queen/watch/) · [Vertical trailer](https://gokayfem.github.io/the-snow-queen/watch/#trailer) · [Explore the Atelier](https://gokayfem.github.io/the-snow-queen/atelier/)

[![Gerda rides north beneath the aurora](cover.jpg)](https://gokayfem.github.io/the-snow-queen/#26)

Hans Christian Andersen’s winter tale unfolds in 40 animated miniatures. Turn the pages yourself or play the story automatically. Select a miniature for a close-up, drag to look around and tap for snow. Save a framed still or export a 10.5-second animated postcard in browsers with H.264 encoding.

The eight-minute film has English subtitles and a chapter for each page. Select **Explore this scene** in the player to open the matching miniature. The Atelier shows all 43 models, including 17 characters with performances you can pause, scrub or slow down.

## Build and test

The editable source, asset credits, keyboard controls and film rendering instructions are in [source](source/README.md).

```sh
cd source
npm ci
npm run build
npm run pages
npm test
```

The offline build is in `source/output`. Keep the two HTML files together. The Pages build refreshes the book and Atelier at the repository root. Serve the root over HTTP locally to test the site. The standalone player and its media are in `watch/`. The earlier edition remains available [here](https://gokayfem.github.io/the-snow-queen/classic/).

## Video mirrors

[Full film on fal](https://v3b.fal.media/files/b/0ab796c8/MTYgWCzPJXO-W2Jn30Tof_The-Snow-Queen-Northern-Lights.mp4) · [Vertical trailer on fal](https://v3b.fal.media/files/b/0ab796b4/hNVZVmjWUATfjZgAznVuC_Northern-Lights.mp4)

## Citation

If you use this repository in your work, please cite it using the BibTeX below or the [citation metadata](CITATION.cff). Please also cite any third-party work you use.

Repository maintained by [Gökay Aydoğan](https://www.researchgate.net/profile/Goekay-Aydogan-2) at [fal.ai](https://fal.ai) ([ORCID](https://orcid.org/0000-0002-2343-9433) · [gokay@fal.ai](mailto:gokay@fal.ai)).

<details>
<summary>📚 <i>BibTeX</i></summary>

```bibtex
@misc{aydogan2026thesnowqueen,
  author       = {Gökay Aydoğan},
  title        = {{The Snow Queen · Northern Lights Edition}},
  year         = {2026},
  howpublished = {\url{https://github.com/gokayfem/the-snow-queen}},
  note         = {GitHub repository, fal.ai},
  url          = {https://github.com/gokayfem/the-snow-queen}
}
```

</details>
