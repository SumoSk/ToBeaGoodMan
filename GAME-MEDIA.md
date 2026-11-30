# Game image storage

The existing Studio embedded-image and HTTPS URL options remain available. The optional Cloudinary uploader calls the dedicated Supabase Edge Function `goodman-media-upload`, authenticates using the existing Studio ADMIN session, accepts JPEG/PNG/WebP up to 8 MB and stores only the returned HTTPS URL in the project. Cloudinary IDs use `goodman/scenes/` or `goodman/characters/` prefixes, with random IDs and no overwrite. Removing an image from a scene does not delete the remote asset because other scenes and saved revisions may reference it.

## Required configuration
Use a Cloudinary product environment/account dedicated to the game, NOT the clinic's existing environment or keys. In the SUMOWEB Supabase project's Edge Function Secrets, add `GOODMAN_CLOUDINARY_CLOUD_NAME`, `GOODMAN_CLOUDINARY_API_KEY`, and `GOODMAN_CLOUDINARY_API_SECRET`. No credentials belong in this repository. Until configured, Cloudinary upload fails closed with a setup message. The existing clinic is not involved in the upload path.

## Privacy
Uploaded images use standard public Cloudinary delivery URLs. Anyone with the URL can see them even before a story is published. Do not upload private draft assets through this option if they must remain confidential; use embedded images or a separately secured storage design. Project and draft permissions remain unchanged. There is no remote image deletion or listing endpoint.
