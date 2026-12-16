# Microcopy

Interface text is part of the product. Write it like a competent human.

## Voice

- Direct, specific, calm. No exclamation marks in errors.
- Second person ("you"), active voice.
- Sentence case for everything except proper nouns.
- No "please" in every sentence; once is enough.

## Buttons

| Bad | Good |
|---|---|
| Submit | Save changes |
| OK | Got it |
| Click here | View invoice |
| Cancel | Keep editing |
| Yes / No | Delete project / Keep project |

Verb + object. The button should make sense out of context.

## Errors

Formula: what happened + why + what to do next.

```
✗ Error 422
✓ We couldn't save your changes because the email is already in use.
  Try signing in instead.
```

- Never blame the user.
- Never expose stack traces or codes without a human sentence.
- Put the fix next to the error, not in a separate help page.

## Empty states

- Explain what goes here and why it matters.
- One primary action.
- No illustrations that say nothing.

## Loading and success

- Loading: "Loading invoices…" not "Please wait".
- Success: confirm the outcome, not the click. "Invoice sent to ana@acme.com".

## Destructive actions

- Name the object: "Delete 'Q3 report'?" not "Are you sure?"
- Explain the consequence and whether it is reversible.
- Require typing the name only for high-risk, irreversible actions.

## Anti-slop

- No "Oops!", "Whoops!", "Uh oh!".
- No "Welcome to your dashboard!".
- No emoji in errors.
- No "Lorem ipsum" in a delivered mockup.
