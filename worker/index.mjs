const REDIRECTED_HOSTS = ['recipes.supergood.site', 'www.supergood.site'];
const SITE_HOST = 'supergood.site';

/** Serves the static site, and sends links on its other domains to the same page on the main one. */
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (REDIRECTED_HOSTS.includes(url.hostname)) {
      url.hostname = SITE_HOST;
      // Temporary, so browsers don't remember it and those domains can be reused.
      return Response.redirect(url.href, 302);
    }
    return env.ASSETS.fetch(request);
  },
};
