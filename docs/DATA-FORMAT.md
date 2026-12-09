# Data format

## Protocols (`src/data/protocols/*.js`)

Each file adds entries to the global `P`, keyed like `a1`, `c7`, `j18`.

```js
c2: {
  code: 'C-2', name: 'Diarrhea', s: 'Gastrointestinal',
  act: 'Activity modification text',
  pre: 'Optional note shown on the intake step',
  fn:  'Optional action note appended when a red flag is checked',
  fl:  [['Red flag label', 'Optional explanation']],      // any one = Provider Now
  dps: [ /* decision points, evaluated in order */ ],
  tx:  '<p>Minor-care treatment HTML</p>',
  noMC: true            // optional: protocol has no minor-care treatment
}
```

Decision points (`dps`):

| field | meaning |
|---|---|
| `id`, `t` | identifier and heading |
| `it` | checkbox items `[label, note?]` |
| `n` | how many boxes must be checked to hit (default 1) |
| `L` | level on hit: 2 = AEM Now, 3 = Provider Now |
| `w` | reason text shown with the result |
| `inv` | inverse: hits when **nothing** is checked |
| `radio`, `rt`, `ri` | single-choice exam finding instead of checkboxes |
| `test` | rapid strep step |
| `ref`, `href` | send the Soldier to another protocol (`href` = keys) |
| `pre`, `nt`, `mask` | note before, note after, mask reminder |

`walk()` in `02-engine.js` applies the rules: abnormal vitals or pain 7+ is Provider Now,
any red flag is Provider Now, then decision points are checked in order, first hit wins.
Levels: 1 Minor care, 2 AEM Now, 3 Provider Now.

## Medications (`src/data/medications.js`)

One object per drug in `MD`:

`c` category, `n` name, `t` brand names, `pg` pamphlet page, `pr` protocols that use it,
`rx` prescription flag, `i` ADTMC instructions, `o` other dosing in the pamphlet,
`k` children, `x` do-not-give, `w` cautions and side effects, `b` pregnancy and lactation,
`av` aviation, `m` mechanism, `chk` a "check with your provider" flag.

The quiz reads the rows labelled "ADTMC instructions" and "Do not give", so keep those labels.
