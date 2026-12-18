Imagine a linkage on a train. One chain drives the rod, and a second chain reaches for a target on its tip. Both can look right in the rest pose. Once the rod moves, which pose should the second chain read?

## One result becomes the next input

The binder used to reject bone targets anywhere inside a driven subtree. That prevented cycles, but also ruled out a solvable rig: A moves the rod, B follows its target, and A never depends on B.

Lattice now checks dependencies between chains. If B takes its target from a bone driven by A, or from a descendant of that bone, put A before B in `asset.chains`. Within a single evaluation A commits its working pose before B resolves the target. B reads the result of this pass, not a value from the previous frame.

## Where the rule stops

If A also aims at a target driven by B, neither chain can go first. The binder rejects self-dependencies and longer cycles. It also reports an out-of-order chain list rather than silently reordering it. That gives the rig author a concrete fix instead of a moving skeleton to diagnose.

In the companion Blockbench exporter the goal is still an empty Group with no cubes or child groups. Put that Group inside the driven subtree; the driven bone itself need not become the goal.

## What to check

Choose two chains with a one-way dependency, move the upstream bone, and inspect the downstream target in that same evaluation. The merged runtime test checks that timing; binder tests cover out-of-order declarations and cycles. Each catches a different failure.
