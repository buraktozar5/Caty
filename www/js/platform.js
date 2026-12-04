/* Platform bridge: ads (AdMob through Capacitor), sharing, vibration, back button.
 * In a normal browser there are no ads: ad buttons say "not available" and
 * no reward is ever given without a finished ad. */
(function (root) {
  'use strict';

  /* Google's official TEST ad unit ids. Replace with real ids (and set
   * TESTING=false) only after an AdMob account is connected. */
  var ADS = {
    TESTING: true,
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    MIN_LEVEL: 5,          // no interstitials during the first 5 levels
    EVERY: 3,              // at least 3 completed levels between interstitials
    GAP_MS: 120000         // and at least ~2 minutes
  };

  function cap() { return root.Capacitor || null; }
  function isNative() { var C = cap(); return !!(C && C.isNativePlatform && C.isNativePlatform()); }
  function plugin(name) { var C = cap(); return C && C.Plugins ? C.Plugins[name] : null; }

  var state = { ready: false, rewardedLoaded: false, interLoaded: false, privacyRequired: false, busy: false };
  var listeners = {};

  function on(event, fn) {
    var AdMob = plugin('AdMob');
    if (!AdMob || !AdMob.addListener) return;
    try { AdMob.addListener(event, fn); } catch (e) {}
  }
  function emit(name, data) { (listeners[name] || []).forEach(function (f) { f(data); }); }
  function once(name, fn) { (listeners[name] = listeners[name] || []).push(function h(d) { listeners[name] = listeners[name].filter(function (x) { return x !== h; }); fn(d); }); }

  var Ads = {
    config: ADS,
    available: function () { return isNative() && !!plugin('AdMob'); },
    init: function () {
      var AdMob = plugin('AdMob');
      if (!isNative() || !AdMob) return;
      // reward / dismiss events -> internal bus
      on('onRewardedVideoAdLoaded', function () { state.rewardedLoaded = true; });
      on('onRewardedVideoAdFailedToLoad', function () { state.rewardedLoaded = false; setTimeout(Ads.loadRewarded, 30000); });
      on('onRewardedVideoAdReward', function () { emit('reward'); });
      on('onRewardedVideoAdDismissed', function () { emit('rewardClosed'); });
      on('onRewardedVideoAdFailedToShow', function () { emit('rewardClosed'); });
      on('interstitialAdLoaded', function () { state.interLoaded = true; });
      on('interstitialAdFailedToLoad', function () { state.interLoaded = false; });
      on('interstitialAdDismissed', function () { emit('interClosed'); });
      on('interstitialAdFailedToShow', function () { emit('interClosed'); });

      AdMob.initialize({ initializeForTesting: ADS.TESTING }).then(function () {
        // Google User Messaging Platform consent (GDPR / privacy)
        return AdMob.requestConsentInfo ? AdMob.requestConsentInfo().then(function (info) {
          state.privacyRequired = info && info.privacyOptionsRequirementStatus === 'REQUIRED';
          if (info && info.isConsentFormAvailable && info.status === 'REQUIRED') return AdMob.showConsentForm().catch(function () {});
        }).catch(function () {}) : null;
      }).then(function () {
        state.ready = true;
        Ads.loadRewarded(); Ads.loadInterstitial();
        root.UI && root.UI.refreshSettings && root.UI.refreshSettings();
      }).catch(function () { state.ready = false; });
    },
    loadRewarded: function () {
      var AdMob = plugin('AdMob');
      if (!state.ready || !AdMob) return;
      AdMob.prepareRewardVideoAd({ adId: ADS.rewarded, isTesting: ADS.TESTING }).then(function () { state.rewardedLoaded = true; }).catch(function () { state.rewardedLoaded = false; });
    },
    loadInterstitial: function () {
      var AdMob = plugin('AdMob');
      if (!state.ready || !AdMob) return;
      AdMob.prepareInterstitial({ adId: ADS.interstitial, isTesting: ADS.TESTING }).then(function () { state.interLoaded = true; }).catch(function () { state.interLoaded = false; });
    },
    rewardedReady: function () { return state.ready && state.rewardedLoaded && !state.busy; },
    /* Resolves true only when the ad was watched to the reward point. */
    showRewarded: function () {
      var AdMob = plugin('AdMob');
      return new Promise(function (resolve) {
        if (!Ads.rewardedReady()) return resolve(false);
        state.busy = true; state.rewardedLoaded = false;
        var rewarded = false, finished = false;
        var finish = function () { if (finished) return; finished = true; state.busy = false; Ads.loadRewarded(); resolve(rewarded); };
        once('reward', function () { rewarded = true; });
        once('rewardClosed', function () { setTimeout(finish, 250); });
        // the reward is granted only by the plugin's 'rewarded' event
        AdMob.showRewardVideoAd().catch(function () { finish(); });
      });
    },
    privacyRequired: function () { return state.privacyRequired; },
    showPrivacy: function () {
      var AdMob = plugin('AdMob');
      if (AdMob && AdMob.showPrivacyOptionsForm) return AdMob.showPrivacyOptionsForm().catch(function () {});
      if (AdMob && AdMob.showConsentForm) return AdMob.showConsentForm().catch(function () {});
    },
    /* Called after a level is finished. cb runs right away when no ad is due or ready. */
    afterLevel: function (levelId, cb) {
      var st = root.Store.data.stats;
      st.sinceAd = (st.sinceAd || 0) + 1;
      var AdMob = plugin('AdMob');
      var due = state.ready && state.interLoaded && !state.busy && levelId > ADS.MIN_LEVEL &&
        st.sinceAd >= ADS.EVERY && Date.now() - (st.lastAdAt || 0) >= ADS.GAP_MS;
      if (!due || !AdMob) { root.Store.save(); return cb(); }
      state.busy = true; state.interLoaded = false;
      var done = false;
      var finish = function () { if (done) return; done = true; state.busy = false; Ads.loadInterstitial(); cb(); };
      once('interClosed', finish);
      AdMob.showInterstitial().then(function () {
        st.sinceAd = 0; st.lastAdAt = Date.now(); root.Store.save();
      }).catch(finish);
      setTimeout(function () { if (!done && !state.busy) finish(); }, 4000);
    }
  };

  var Platform = {
    isNative: isNative,
    vibrate: function (ms) {
      var H = plugin('Haptics');
      if (isNative() && H) { try { H.impact({ style: ms > 20 ? 'MEDIUM' : 'LIGHT' }); } catch (e) {} return; }
      if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} }
    },
    /* resolves 'shared' | 'copied' | 'manual' */
    share: function (text) {
      var S = plugin('Share');
      if (isNative() && S) return S.share({ text: text, dialogTitle: 'Paw Trail' }).then(function () { return 'shared'; }).catch(function () { return 'shared'; });
      if (navigator.share) return navigator.share({ text: text }).then(function () { return 'shared'; }).catch(function (e) { return e && e.name === 'AbortError' ? 'shared' : copy(text); });
      return copy(text);
    },
    onBack: function (fn) {
      var App = plugin('App');
      if (isNative() && App && App.addListener) App.addListener('backButton', fn);
    },
    exitApp: function () { var App = plugin('App'); if (App) { if (App.minimizeApp) App.minimizeApp(); else if (App.exitApp) App.exitApp(); } },
    onPause: function (fn) {
      document.addEventListener('visibilitychange', function () { fn(document.hidden); });
      var App = plugin('App');
      if (isNative() && App && App.addListener) App.addListener('appStateChange', function (s) { fn(!s.isActive); });
    }
  };

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return 'copied'; }).catch(function () { return 'manual'; });
    return Promise.resolve('manual');
  }

  root.Ads = Ads;
  root.Platform = Platform;
})(this);
