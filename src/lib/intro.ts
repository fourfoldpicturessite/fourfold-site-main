/**
 * Runs before paint so reduced-motion users never see the intro, so a reload always starts at
 * the top where the intro choreography expects the grid to be, and so a couple gallery opens
 * with the name already heading for top centre.
 */
export const INTRO_BOOT_SCRIPT = `try{history.scrollRestoration="manual";var p=location.pathname;if(/^\\/portfolio\\/[^/]+/.test(p))document.documentElement.dataset.gallery="";if(p==="/"||p==="/couples")document.documentElement.dataset.brand="spread";if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="done"}catch(e){document.documentElement.dataset.intro="done"}`;

export const INTRO_NOSCRIPT_STYLE =
  ".intro-overlay{display:none}[data-intro-logo],[data-intro-pictures],[data-intro-rise],[data-intro-from],[data-footer-letter],[data-inquire-line]{transform:none!important;animation:none!important;opacity:1!important}[data-gallery-cover],[data-gallery-cover]>*,[data-gallery-edge],[data-gallery-line],[data-gallery-fade],[data-name-letter],[data-story-photo]>img{clip-path:none!important;animation:none!important;transform:none!important;scale:none!important;filter:none!important;opacity:1!important}";
