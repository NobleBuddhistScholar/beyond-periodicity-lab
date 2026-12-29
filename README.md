# Beyond Periodicity

[Open the interactive project page](https://noblebuddhistscholar.github.io/beyond-periodicity-lab/) · [Original ECCV paper](https://www.ecva.net/papers/eccv_2022/papers_ECCV/papers/136930139.pdf) · [Authors' implementation](https://github.com/samgregoost/Beyond_periodicity)

An independent course project on the paper by Sameera Ramasinghe and Simon Lucey. We explore image fitting in Section 4.1 using small coordinate networks and add a checkerboard interpolation experiment. This site has no dependencies on remote scripts, fonts or image hosts.

## Read the results

Open index.html in a modern browser, or serve this directory with `python -m http.server 8000`. Use the divider, move the activation slider, replay saved checkpoints and switch the table between training budgets. The MP4 is silent and annotated in English. The CSV contains scores for every run at every checkpoint. Frame strips are ordered by the step list in results.js. Static pages use the images as rendered previews. Metrics use the floating-point predictions before display quantization.

## Reproduce

Extract [reproduction.zip](reproduction.zip) into its own folder and run the following from that folder. Use Python 3.12 in a fresh virtual environment. Equipment used for the included run was a Windows CPU. No GPU, dataset download, network calls during training or pretrained weights are needed.

```sh
python -m pip install -r requirements.txt
python experiment/train.py
python experiment/film.py
```

The first script checks gradients, trains three seeds on each of three images for six activation settings and creates runs/ and assets/. Seeds 7, 23 and 61 share the same initial weights and sample order across settings for each seed. Seed 7 also produces display strips and final parameter archives. Run `python experiment/train.py --export` to rebuild metric files from the included JSON logs. Regenerating all image strips requires training. Small numerical differences across hardware or BLAS versions can grow during optimization. The video renderer uses Arial, Georgia and Consolas on Windows, with DejaVu fonts on Linux. It reads the regenerated strips and CSV.

Every run uses three hidden layers of 64 units, no positional encoding, an RGB output, a batch of 384 drawn with replacement and 12,000 Adam updates. Half the 144 by 96 coordinates train the network. The remainder measure interpolation within that same image. We inspected the 3,000-update pilot and then extended the schedule for every setting. The best width was selected descriptively on this sweep. We made no separate test-set or 3D evaluation.

## Image credits

All original inputs come from [scikit-image 0.24.0](https://scikit-image.org/docs/0.24.x/api/skimage.data.html). Coffee is by Rachel Michetti (CC0), Chelsea by Stefan van der Walt (CC0), and Rocket by SpaceX (public domain). The plots, illustrations, code, video and measurements are part of this educational study, developed with AI assistance. No original paper figures or model checkpoints were reused.

