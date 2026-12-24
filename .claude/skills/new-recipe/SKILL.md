---
name: new-recipe
description: Create a new blank recipe file in src/content/recipes. Use when the user types /new-recipe <title> or asks for a new recipe.
---

# New recipe

1. Run `npm run new -- "<title>"` with the title exactly as the user wrote it. The script picks the slug and refuses to overwrite an existing file.
2. Leave the file blank. Only fill in a field or section when the user gives that detail in the request, and then only that part. Don't invent ingredients, steps, times or tags.
3. Don't run `astro build` while the dev server is running: it rewrites the content cache the dev server reads, and the server stops seeing new files.
4. Reply with the file path and `http://localhost:4321/recipes/<slug>`. It starts as `draft: true`, so it shows on the dev server but not the live site until that line is removed. If an existing recipe has a similar name, say which.
