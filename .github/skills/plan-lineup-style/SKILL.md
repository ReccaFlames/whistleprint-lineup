---
name: plan-lineup-style
description: Plan a new or revised football lineup style in Whistleprint from a brief, screenshots or an issue. Use for repository discovery, design decisions, technical scope, work breakdown and acceptance criteria before implementation.
---

# Plan a lineup style

Work read-only unless the user asks for a written planning file. Keep implementation for a separate request.

1. Read the applicable repository instructions and the requested issue or style folder. Inspect the actual package scripts and current changes. Record the revision and the references you could inspect. If an image cannot be viewed, identify the missing visual evidence and proceed with the textual facts.
2. Follow the currently working style switch from its UI through preference validation, the root style attribute, the pitch, mobile controls and clean image download. Trace a drag in both directions. Locate draft restoration, position validation and undo. Cite paths and symbols for each part. Check where code silently treats every other style as the default.
3. Identify the single source of truth for saved names, player IDs, slot IDs, badges, assignment, formation and adjusted positions. Separate these from temporary selection, focus and drag previews. Explain which visual differences require a renderer and which need only scoped CSS or a local asset.
4. Fill the [style brief](references/style-brief.md) using the supplied design. Prefer the latest approved version. Preserve existing controls that a mockup leaves out unless their removal is explicitly part of the brief. Identify unresolved product choices and give recommended defaults.
5. Demonstrate how the new frame maps existing positions without rewriting the draft. Check a central and an off-centre point and an edge case in the tightest formation. Account for the full marker, badge and focus ring. Explain how to keep labels readable at phone width.
6. Reuse an existing style definition or registry. Where code assumes two choices, propose the smallest extension that lets the next style join without forking the editor. Keep local artwork and the current export mechanism where possible.

## Return

Give a short decision summary, a table of verified paths and proposed edits, the completed brief, ordered reviewable slices and acceptance evidence. If a roadmap already exists, preserve its phase numbers and list any corrections. Distinguish observed behaviour from proposals. End the planning turn before editing application files, installing packages, committing or deploying.
