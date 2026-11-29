OmniForge - bundled fonts
=========================

These fonts are vendored so the renderer can stay offline under its
Content-Security-Policy (font-src 'self'). They are the same Latin-subset
files used by the Inkwell app, taken from the Fontsource packages below.
Characters outside the Latin subset fall back to the system fonts named in
styles.css.

Font            Use in the UI                       Package (version)                     License
--------------  ----------------------------------  ------------------------------------  -----------
EB Garamond     page titles, headings, wordmark     @fontsource/eb-garamond 5.3.0         SIL OFL 1.1
Newsreader      body text (variable: wght, opsz)    @fontsource-variable/newsreader 5.3.0 SIL OFL 1.1
Courier Prime   paths, hashes, timings, kbd hints   @fontsource/courier-prime 5.3.0       SIL OFL 1.1
Caveat          small handwritten margin notes      @fontsource/caveat 5.3.0              SIL OFL 1.1

The full license text for each family is in the OFL-*.txt file next to it.
The SIL Open Font License allows bundling the fonts with software as long as
the license text travels with them and the fonts are not sold on their own.
