# FE-03 AI-Assisted Workflow Comparison

## 1. Overview and Methodology

This report compares two independent implementations of the User Settings Form completed on separate Git branches using fresh AI sessions. Round 1 (`fe-03-vague-prompt`) was built from a deliberately vague prompt. Round 2 (`fe-03-precise-prompt`) was built from a detailed prompt specifying requirements, file structure, validation rules, accessibility, security, and automated tests.

## 2. Correctness and Implementation Differences

Round 1 delivered validation, password strength feedback, notification preferences, and `localStorage` persistence, but placed most UI, validation, strength scoring, and toggle logic in a single approximately 508-line `UserSettingsForm.jsx`. Persistence and password filtering lived inside `App.jsx`.

Round 2 separated persistence and validation into `src/utils/settingsStorage.js` and `src/utils/settingsValidation.js`, and extracted `src/components/PasswordField.jsx`, reducing `UserSettingsForm.jsx` to approximately 342 lines. It explicitly rejected whitespace-only passwords and kept Reset enabled whenever the form was not saving.

## 3. Accessibility and Security

Both rounds used semantic fieldsets, labeled inputs, `role="switch"` toggles, and focus on the first invalid field. Round 1 passed the password into `onSave` and filtered it in `App.jsx`. Round 2 kept password state separate from persisted settings and whitelisted only `fullName`, `email`, and notification booleans before persistence, preventing leakage on both successful and failed saves.

Review tightened two accessibility details: visually hidden `Met:` and `Not met:` status text for screen-reader checklist announcements, and a stable toggle name (`"Password visibility"`) paired with `aria-pressed` instead of changing labels while pressed.

## 4. Testing and Review Effort

Round 1 included 8 form component tests plus an `App` persistence test. Round 2 initially included 17 form component tests and an `App` smoke test. After addressing review findings and adding an `App` integration test confirming saved settings survive unmount/remount without persisting passwords, the suite grew to 24 passing tests across 2 test files.

Following the fixes, `npm run test:run`, `npm run lint`, and `npm run build` all passed. Manual browser testing was not performed.

## 5. AI Mistake Caught During Review

The main logic mistake caught in review was in password strength scoring: the meter awarded points independently of validation rules, labeling invalid passwords such as `Ab1!`, `aaaaaaaaaaaa!`, and `123456789012!` as `Good`. This was corrected by returning `Weak` until minimum length, letter, number, and non-whitespace checks all pass. Review also corrected untrimmed dirty-state comparison so leading or trailing spaces cannot enable no-op saves.

## 6. Conclusion: What the Precise Prompt Improved

The precise prompt led to clearer modularity, stricter password isolation, explicit edge-case handling, and substantially broader initial test coverage. Even with detailed instructions, however, targeted human-guided review remained essential to catch subtle scoring, screen-reader, and dirty-state defects.
