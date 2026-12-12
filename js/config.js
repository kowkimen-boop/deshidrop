/* Deshi Drop — social sign-in settings.
   Leave a provider empty and its button runs in DEMO mode (signs in a placeholder user so you can
   test the flow). Fill in the IDs below to go live. Sign-in pages must be served over https://.

   GOOGLE   Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web).
            Add your site address under "Authorized JavaScript origins".
   FACEBOOK developers.facebook.com → create an app → Facebook Login → add your site domain.
   APPLE    Works through the Supabase backend (Authentication → Providers → Apple); nothing to set here. */
window.DD_CONFIG = {
  auth: {
    google:   { clientId: '' },
    facebook: { appId: '', version: 'v21.0' }
  }
};
