# Example views

What `view(content, state)` returns for the prototype's three samples. Tests build these states and compare.
Writing is left out: only `progress` changes the view, apart from `pieces[].where`, which is `here` for every
written piece below because the text is in the same browser.

| File | Sample | `progress` |
|---|---|---|
| `empty.json` | Start empty | `emptyState()`: companion `scout`, place `arc`, nothing else |
| `week-4.json` | Week 4 | place `wrk`; written `ARC-P1`, `FLD-P1`, `QUE-P1`; all five floors written; hours `[1, 1, 2, 2, 0]`; choices `arc` `ARC-B`, `fld` `FLD-B`, `que` `QUE-B` |
| `finished.json` | Finished | place `tes`; all 12 pieces and five floors written; hours `[1, 1, 2, 3, 3]`; walk `{0: works, 1: change, 2: works, 3: works, 4: works}`; joins J1 cracked, J2 to J3 holds, J4 cracked; sort S1, S2, S5 open, S3, S4 not |

In the finished sample the prototype had placeholder text for `WRK-P2`. Here it counts as written, so that every
place is finished.
