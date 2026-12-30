# MEDLABS v1.0.0 | Review notes for Dot

Priyanshu requested a v1 release after the original v2 planning handover. The working brand is MEDLABS. The older naming and campaign options have been superseded.

- Source comparison matched all 29 project files in medlabs-v0.2-source.zip to the private source revision 1809f27902ba8bfb38f734d82eb9504616afad13. The included handover matched README-medlabs-v2-handover.md. The original handover with private hosting references stays outside Git.
- The first commit omits the original private hosting address and requires same-origin writes. The remaining commits cover the data layer, interface, print materials and release checks. No hosting manifest, live data or compiled dependencies belong in this repository.
- The three original migrations are unchanged. Migration 0003 adds fulfilment, review results and branch inventory disclosures. Run against disposable local SQLite only. Revert locally by opening the first commit in a separate worktree and rebuilding with the original migration set. Never downgrade a live database.
- This version retains the guest paths, gated practice prescriptions and lab preferences, browser isolation and staff workflow. Run-specific keys are local controls. No production authentication or deployment is approved.
- Review CHECKLIST.md and the tests before recommending any wider release. A separate decision is required for hosting, real medical information, production access or commerce.
