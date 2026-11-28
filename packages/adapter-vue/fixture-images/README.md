<!-- SPDX-License-Identifier: MIT-0 -->

# Fixture images

The images a story shows for a fixture's `{ image: <name> }` ([story matrix](../../../docs/spec/story-matrix.md#content)): `square.png` (256 by 256), `wide.png` (384 by 256) and `tall.png` (256 by 384). The fourth name, `missing`, has no file: the story sets the prop to an empty PNG, which never loads.

They're MIT-0 ([license terms](../../../docs/spec/licensing.md#what-fazon-writes-into-another-repository)): drawn by Fazon, with a gradient, a disc in the centre and a band along the edges, so cropping and rounding show. Made with ImageMagick 7, with the metadata left out so the files are the same each time:

```sh
gen() { # <name> <width> <height>
  w=$2 h=$3; r=$(( (w < h ? w : h) * 30 / 100 )); cx=$(( w / 2 )) cy=$(( h / 2 ))
  magick -size "${w}x${h}" gradient:'#5b7cfa-#f0a35e' \
    -fill '#fdf6ec' -draw "circle $cx,$cy $((cx + r)),$cy" \
    -fill '#2b3a67' -draw "circle $cx,$cy $((cx + r * 55 / 100)),$cy" \
    -stroke '#2b3a67' -strokewidth 12 -fill none -draw "rectangle 6,6 $((w - 7)),$((h - 7))" \
    -strip -define png:exclude-chunks=date,time -define png:compression-level=9 "PNG8:$1.png"
}
gen square 256 256; gen wide 384 256; gen tall 256 384
```
