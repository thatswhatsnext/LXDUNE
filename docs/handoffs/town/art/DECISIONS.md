# A town for 24 learners
**River Commons · Direction E · Approved artwork · 29 December 2026**

## Visual decisions
The river connects two neighbourhoods. A curved timber bridge follows the existing route. Sage clearings, warm outlines and shared ground shadows give the buildings a common setting. Each empty plot anticipates the finished silhouette. Braces and incomplete roofs distinguish construction in greyscale.

Model Hall uses five independent storeys with five windows each. Use the included `art/hall/windows.json` for the new centres. Testing House keeps independent wall, roof, window and door repairs. Learners 10 and 23 use wheelchairs. The three companions and the 21-hex layout remain unchanged.

## Palette and integration
Merge `art/palette.json` over the original palette by key. Retain the base colours. Each pair lists light then dark. Apply the existing fill and stroke classes when assembling the SVGs. Sage and cream separate ground from building sites. Deeper teal distinguishes the river from the sea. Pale plans stand out on dark mist. Clay, plum, moss and gold distinguish roofs, progress and lit windows.

## Label geometry
Keep the ten code-rendered labels at their original positions in the 464 × 640 viewBox. The table gives x, y and width in map units. Each pill is 27 high with radius 13.5. Text begins at x + 29 with baseline y + 19 and weight 600. Keep key details between local y −26 and +28 where labels overlap.

| Place | x / y / width | Place | x / y / width |
|---|---|---|---|
| Testing House | 122 / 114 / 156 | Lantern | 84 / 195 / 104 |
| Open Gate | 203.5 / 195 / 121 | Signal Tower | 4 / 276 / 147 |
| Assay Office | 155 / 276 / 147 | Model Hall | 135 / 438 / 130 |
| Question House | 54 / 519 / 164 | Workshop | 222 / 519 / 113 |
| Archive | 20 / 600 / 104 | Field Station | 128 / 600 / 156 |

## Validation and remaining work
The kit checker found 81 of 81 SVGs with no faults. The largest standard sample used 62,630 of 110,000 characters. The two 336 × 464 PNGs show the finished sample rendered from the checker SVGs. Browser typography may vary.

The opening crowd overlaps at the Archive. The Assay Office label covers the upper bridge entrance. At 336 px wide, the existing 17-unit type renders at 12.3 px, below the 13 px target. Test 18 units with the longest labels and review crowd placement in Moodle before changing the layout. No game code changed. The checker does not certify contrast or silhouette recognition.

## Change after approval

29 December 2026, approved by Steve: unwritten Model Hall storeys use a new colour, `hallplan`. Light is unchanged (`#f6e9cd`); dark is `#726a55`, so that a written storey can be told from an unwritten one without colour.
