<!--
═══════════════════════════════════════════════════════════════════════════════
SYNC IMPACT REPORT
═══════════════════════════════════════════════════════════════════════════════
Version Change: NEW → 1.0.0
Type: MAJOR (Initial constitution ratification)
Date: 2025-10-13

Modified Principles:
  - NEW: I. Code Quality & Velocity
  - NEW: II. Testing & Stability
  - NEW: III. User Experience & Design Consistency
  - NEW: IV. Performance & Reliability (Demo Focus)

Added Sections:
  - Core Principles (4 hackathon-focused principles)
  - Hackathon Constraints
  - Development Workflow
  - Governance

Removed Sections: None (initial version)

Template Consistency Status:
  ✅ .specify/templates/plan-template.md - Constitution Check section compatible
  ✅ .specify/templates/spec-template.md - User story structure aligns
  ✅ .specify/templates/tasks-template.md - Task categorization compatible
  ⚠️  No command files found in .specify/templates/commands/ - N/A

Follow-up TODOs: None - all placeholders filled

Rationale:
  This is the initial constitution for SafePass, a hackathon project requiring
  lean, actionable principles optimized for rapid development and successful
  demo delivery. Focus on speed, stability, and user experience over long-term
  architectural concerns.
═══════════════════════════════════════════════════════════════════════════════
-->

# SafePass Engineering Principles

## Core Principles

### I. Code Quality & Velocity

**MUST** prioritize working features over perfect architecture. Ship functional code fast, refactor only if blocking progress or demo quality.

**MUST** follow DRY (Don't Repeat Yourself) for critical logic paths. Tactical duplication is acceptable in UI/glue code if it saves time.

**MUST** keep functions under 50 lines and files under 800 lines. If exceeding limits during hackathon, document with `TODO: Refactor post-demo`.

**MUST NOT** introduce unnecessary abstractions. Build for current requirements, not hypothetical futures.

**Rationale**: Hackathon success depends on velocity. Clean code matters, but shipping a working demo matters more. Strike a balance that enables fast iteration without creating unmaintainable chaos.

### II. Testing & Stability

**MUST** write smoke tests for critical user paths (login, password generation, vault operations). Full test coverage is optional.

**MUST** manually test each feature before marking complete. Automated tests are encouraged but not blocking.

**MUST** fix demo-blocking bugs immediately. Non-critical bugs can be logged and deferred.

**MUST NOT** let test failures block demo-critical features. Tests guide quality but don't gate progress during hackathon.

**Rationale**: Stability for the demo is paramount. Focus testing effort on what users will see and interact with. Comprehensive testing can follow after the hackathon if the project continues.

### III. User Experience & Design Consistency

**MUST** maintain visual consistency across all screens (colors, fonts, spacing, button styles).

**MUST** provide clear user feedback for all actions (loading states, success messages, error messages).

**MUST** design mobile-first and ensure responsive layouts work on demo devices.

**MUST** implement accessible UI basics (readable text, sufficient contrast, touch-friendly targets).

**MUST NOT** introduce new design patterns without team alignment. Stick to established component library.

**Rationale**: A polished, consistent UI distinguishes a professional demo from a prototype. Users judge quality by what they see, not backend architecture. Small UX details create big impressions.

### IV. Performance & Reliability (Demo Focus)

**MUST** ensure sub-200ms response for all user-facing operations during demo conditions.

**MUST** test on actual demo hardware/network conditions before showtime.

**MUST** implement graceful degradation for network failures (offline capability where feasible).

**MUST** keep bundle sizes under 5MB for web, app startup under 3 seconds for mobile.

**MUST NOT** rely on external services that could fail during demo without fallback/mocks.

**Rationale**: Demo failures due to performance or reliability issues are unrecoverable. Optimize for demo success scenarios while maintaining acceptable real-world performance.

## Hackathon Constraints

**Technology Stack**: Define stack early (frontend framework, backend language, database) and stick to team expertise. No learning new frameworks mid-hackathon unless absolutely necessary.

**Security Baseline**: For password manager demo, MUST implement:

- Basic encryption for stored passwords (AES-256 minimum)
- Secure master password handling (no plaintext storage)
- HTTPS/TLS for all network communication

**Scope Management**: Features are prioritized P1 (demo-critical), P2 (nice-to-have), P3 (post-hackathon). Team can drop P2/P3 features to ensure P1 delivery.

**Time Boxes**: No single feature should consume more than 4 hours without team check-in. Escalate blockers immediately.

## Development Workflow

**Branching**: Use feature branches (`feature/###-feature-name`). Merge to `main` when feature is demo-ready.

**Code Review**: Peer review required for critical security code (encryption, authentication). Other code can merge with single approval or self-merge if time-critical and tested.

**Integration**: Merge to `main` frequently (at least daily) to avoid merge hell. Fix integration issues immediately.

**Demo Prep**: Final 4 hours before demo are CODE FREEZE except for demo-blocking bugs. Focus on testing, rehearsal, and polish.

## Governance

**Constitution Authority**: These principles supersede individual preferences during the hackathon. Team consensus can modify principles via quick huddle (5-minute decision rule).

**Amendment Process**: Propose changes in team channel → Quick vote → Update this file → Notify team. Amendments increment version (1.1.0 for new principle, 1.0.1 for clarifications).

**Compliance**: Team members self-police. If something violates principles and blocks demo success, raise immediately.

**Post-Hackathon**: If project continues, schedule constitution review to evolve from hackathon mode to production-grade principles.

**Version**: 1.0.0 | **Ratified**: 2025-10-13 | **Last Amended**: 2025-10-13
