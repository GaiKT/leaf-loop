# The AI proposes, a Grower confirms

Quick Record lets a Grower type (later, say) what they did in one sentence. The farm's self-hosted model only maps that sentence onto the items that are open right now: open Tasks from the earliest overdue one through two days ahead, and today's open Routines, each listed under a short reference (`c1`, `c2` …) with no ids and no people. Its reply is a list of `{ ref, kind, count?, kg?, reading?, date? }` that a pure validator checks against those candidates; an unknown reference, a kind that doesn't match, a value out of range or a future date becomes a "ไม่แน่ใจ" card instead of a guess.

Nothing is written until a Grower presses ยืนยัน on a card, and that press goes through the same domain functions as the normal Sow, Harvest and Routine forms (same checks, same points, same Daily Quest). A Transplant is never recorded from a card at all, because it needs Table choices; the card opens the Transplant form with the count filled in.

We chose this over letting the model write directly, or auto-saving when it seems confident, because a wrong record (a harvest on the wrong Table, a sow counted twice) costs more to notice and undo than one tap costs to confirm, and because the model's output then can never reach the database by a path the forms don't also guard. The sentence itself is sent only to the farm's own model and is never stored or logged; server-function argument logging is turned off in development for the same reason.

Consequences: Quick Record needs AI to be configured; without it the sheet falls back to today's open Tasks as links. Model mistakes cost a tap to dismiss or correct, never a bad row.
