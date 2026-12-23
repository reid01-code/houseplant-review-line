# houseplant-review-line

Exactly one validated line: a houseplant's annual performance review of its owner, in corporate review-speak, covering watering, light, a yellowing leaf, and long absences. The program checks the line's length, shape, topic words, and review-beat order, writes it to `entry.txt`, reads it back, and prints it.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

This prints the line to stdout and writes the same line to `./out/entry.txt`.
