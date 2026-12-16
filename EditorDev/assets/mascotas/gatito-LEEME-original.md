# Lost Adventurer · Trail Cat

A cream cat companion with cocoa ears, a patched back and a curled brown tail. This is a standalone 32 × 32 character pack. The traveler's movement samples appear in the browser preview for scale.

## Import
- **Individual frames** are in frames/action/direction, numbered from 01.
- **Strips** contain a single action and facing. Slice 32 × 32, left to right, zero margin and zero spacing.
- **Action sheets** put one facing in each row. The regular order is S, SE, E, NE, N, NW, W, SW. Groom uses S, SE, SW. Sleep uses E, W, indicating the side with the cat's head.
- **Packed atlas** trail-cat.png pairs with trail-cat.json. Rectangle coordinates start at the top left. Frame durations use milliseconds. The loop flag is per clip.
- Use nearest-neighbor texture filtering. Each transparent frame has the same ground pivot at (16, 29), measured from the tile's top left. Walk and run in place and apply travel in your game. Pounce includes its local jump arc.
- Pounce has takeoff on frame 04 and landing on frame 06. Paw swipe has contact on frame 04. The frame event fields in the JSON expose these cues.

## Animations

| Action | Facings | Frames | Milliseconds per frame | Playback |
| --- | --- | --- | --- | --- |
| Idle | 8 | 6 | 210, 145, 105, 110, 95, 210 | Loop |
| Walk | 8 | 8 | 90, 90, 90, 90, 90, 90, 90, 90 | Loop |
| Run | 8 | 6 | 72, 65, 68, 82, 70, 65 | Loop |
| Pounce | 8 | 8 | 105, 95, 65, 50, 62, 55, 95, 115 | One shot |
| Paw swipe | 8 | 6 | 105, 85, 53, 42, 78, 105 | One shot |
| Hurt | 8 | 4 | 55, 100, 75, 125 | One shot |
| Sniff | 8 | 6 | 130, 95, 120, 100, 145, 140 | One shot |
| Sit | 8 | 4 | 320, 180, 240, 260 | Loop |
| Wash face | 3 | 8 | 150, 110, 100, 85, 145, 125, 155, 170 | Loop |
| Sleep | 2 | 6 | 380, 250, 260, 360, 230, 280 | Loop |

## Preview and store media

Open preview/index.html in a browser. WASD and the arrow keys move the cat. Hold Shift to run. Space pounces, 1 swipes and 2 sniffs. Select any clip or individual frame using the inspector. Zoom 2× magnifies the forest view. Follow traveler switches movement control to the adventurer and lets the cat follow. Select a clip or turn off the follow button to return to direct cat control.

The itch folder contains a 630 × 500 cover, one still, two banners, three short GIFs and a labeled showcase. All character images were taken from the exported sprites. The forest and ground shadows belong to the presentation. The PNG character frames are transparent.
