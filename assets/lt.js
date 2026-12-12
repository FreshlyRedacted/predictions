/* Local times + local gambling help (7 Dec 2026, Lewis). Uses only the visitor's own clock setting (time zone): no
   location prompt, nothing sent anywhere. Pages are written in UK time; this rewrites marked times and the help line.
   Helplines checked on each organisation's own site, 7 Dec 2026. Unknown or shared zones keep the UK text. */
(function () {
  var TZ = "Europe/London";
  try { TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || TZ; } catch (e) { }
  var CA = /^America\/(Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Swift_Current|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Yellowknife|Inuvik|Cambridge_Bay|Rankin_Inlet|Resolute|Iqaluit|Atikokan|Thunder_Bay|Nipigon|Rainy_River|Blanc-Sablon|Pangnirtung)$/;
  var US = /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Juneau|Sitka|Yakutat|Nome|Adak|Metlakatla|Detroit|Boise|Menominee|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu|US\/.+)$/;
  var R = /^Europe\/(London|Belfast|Isle_of_Man|Jersey|Guernsey)$/.test(TZ) ? "uk" : TZ === "Europe/Dublin" ? "ie"
    : US.test(TZ) ? "us" : CA.test(TZ) ? "ca" : /^Australia\//.test(TZ) ? "au" : /^Pacific\/(Auckland|Chatham)$/.test(TZ) ? "nz" : "uk";
  var HELP = {
    uk: '<b>18+</b> · If you bet, please gamble responsibly. Free, confidential help 24/7: National Gambling Helpline <a href="tel:08088020133">0808 8020 133</a> (<a href="https://www.gamcare.org.uk/" target="_blank" rel="noopener">GamCare</a>) · <a href="https://www.gambleaware.org/" target="_blank" rel="noopener">GambleAware</a>.',
    ie: '<b>18+</b> · If you bet, please gamble responsibly. Free help 24/7: Gambling Care Helpline <a href="tel:1800936725">1800 936 725</a> (<a href="https://www.problemgambling.ie/" target="_blank" rel="noopener">Extern Problem Gambling</a>).',
    us: '<b>21+</b> in most states · If you bet, please gamble responsibly. Free, confidential help: call or text <a href="tel:18006973738">1-800-MY-RESET</a> (1-800-697-3738), the <a href="https://www.ncpgambling.org/help-treatment/" target="_blank" rel="noopener">National Problem Gambling Helpline</a>.',
    ca: '<b>18+ / 19+</b> by province · If you bet, please gamble responsibly. Free help in every province: <a href="https://responsiblegambling.org/for-the-public/problem-gambling-help/help-for-canadians/" target="_blank" rel="noopener">Responsible Gambling Council</a>.',
    au: '<b>18+</b> · If you bet, please gamble responsibly. Free, confidential help 24/7: <a href="tel:1800858858">1800 858 858</a>, <a href="https://www.gamblinghelponline.org.au/" target="_blank" rel="noopener">Gambling Help Online</a>.',
    nz: '<b>18+</b> · If you bet, please gamble responsibly. Free help, day or night: <a href="tel:0800654655">0800 654 655</a> or text 8006, <a href="https://gamblinghelpline.co.nz/" target="_blank" rel="noopener">Gambling Helpline</a>.'
  };
  window.PICKLAB_TZ = TZ;
  function run() {
    document.querySelectorAll("[data-rg]").forEach(function (el) { el.innerHTML = HELP[R]; });
    if (TZ === "Europe/London") return;
    var h12 = false;
    try { h12 = new Intl.DateTimeFormat(navigator.language, { hour: "numeric" }).resolvedOptions().hour12 === true; } catch (e) { }
    function f(d, o) { o.timeZone = TZ; if (o.hour) o.hour12 = h12; return new Intl.DateTimeFormat("en-GB", o).format(d); }
    var zone = "";
    try { zone = new Intl.DateTimeFormat(navigator.language || "en-GB", { timeZone: TZ, timeZoneName: "short" }).formatToParts(new Date()).filter(function (p) { return p.type === "timeZoneName"; })[0].value; } catch (e) { }
    document.querySelectorAll("[data-lt]").forEach(function (el) {
      var iso = el.getAttribute("data-ko") || el.getAttribute("datetime"), d = iso ? new Date(iso) : null;
      if (!d || isNaN(d)) return;
      var k = el.getAttribute("data-lt"), hm = f(d, { hour: "2-digit", minute: "2-digit" });
      el.textContent = k === "t" ? hm : k === "wt" ? f(d, { weekday: "short" }) + " " + hm
        : f(d, { weekday: "long", day: "numeric", month: "long" }) + ", " + hm + " " + zone;
    });
    document.querySelectorAll("[data-lt-label]").forEach(function (el) { el.textContent = "times are your local time (" + zone + ")"; });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
