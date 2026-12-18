A row of train windows had no animation, yet the renderer was still sending instance tables and bone palettes to the GPU every frame. Drawing the windows again made sense. Uploading the same data again did not.

## Compare the data that would actually be sent

Each draw chunk keeps its last complete instance table and bone palette. An upload can be skipped only when the packed float bits match. A layout change refreshes bone offsets; a failed write forces a full retry. Animated doors still upload a palette when their bones move.

## Two scenes, not one score

On an M3 Max, six alternating pairs of Minecraft clients each drew 128 stationary C25K windows and 128 animated DFH2 doors. For the windows, median allocation per frame fell by about 54% and mean render-thread CPU time by about 13%. A separate counter run recorded no instance or bone uploads in 14,782 warmed static renders.

That is not a 13% FPS gain. The hidden test windows skipped buffer swaps, and render-thread CPU time was roughly flat for the moving doors. Tail intervals did not improve uniformly when frames crossing a game tick were examined separately. The result worth keeping is narrower: unchanged data no longer has to make the trip.
