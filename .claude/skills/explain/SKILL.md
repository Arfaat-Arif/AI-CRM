---
name: explain
description: Explain a concept, file, error or the last code change to Arfat in very simple English with an analogy, our code, and an interview question. Use when Arfat asks "what is", "why", "how does this work" or "explain".
---

Explain this to Arfat: $ARGUMENTS
(If nothing is given, explain the most recent change we made.)

Use this structure, about 250–400 words:

1. **In one sentence:** what it is.
2. **Real-life example:** an everyday analogy (restaurant, bank, school, shop...).
3. **In our project:** the file path and a short code snippet (5–15 lines) with comments on the important lines.
4. **Why we do it this way:** and what would go wrong without it.
5. **Common mistake:** one thing beginners get wrong.
6. **Interview question:** ask it, let Arfat try, then give a model answer (3–5 sentences).

Rules:

- Short sentences. Simple words. Explain any technical word the first time.
- Don't change any code while explaining.
- At the end, offer to add it to `docs/CONCEPTS.md` if it isn't there.
