const OLD_HOST = 'recipes.supergood.site';
const SITE_HOST = 'supergood.site';

/** Serves the static site, and sends links to the old domain to the same page on the new one. */
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === OLD_HOST) {
      url.hostname = SITE_HOST;
      // Temporary, so browsers don't remember it and the old domain can be reused.
      return Response.redirect(url.href, 302);
    }
    return env.ASSETS.fetch(request);
  },
};
