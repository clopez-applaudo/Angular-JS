(function () {
  'use strict';

  angular.module('firstModule')
    .factory('DebugDigest', function ($rootScope) {

      var MAX_EVENTS = 20;

      var state = {
        digestCount: 0,
        lastMark: '(none)',
        lastPhase: null,
        lastSource: '(unknown)',
        timeline: [],
        lastDigestAt: null,
        lastDigestSource: null,

        // For CSS pulse animation (toggles A/B each digest)
        pulse: 0,
        lastDigestTs: null
      };

      function nowStamp() {
        var d = new Date();
        var hh = String(d.getHours()).padStart(2, '0');
        var mm = String(d.getMinutes()).padStart(2, '0');
        var ss = String(d.getSeconds()).padStart(2, '0');
        var ms = String(d.getMilliseconds()).padStart(3, '0');
        return hh + ':' + mm + ':' + ss + '.' + ms;
      }

      function pushEvent(type, extra) {
        state.timeline.unshift({
          ts: nowStamp(),
          type: type, // 'mark' | 'digest'
          source: state.lastSource || '(unknown)',
          mark: state.lastMark,
          phase: state.lastPhase || '(none)',
          digestCount: state.digestCount,
          extra: extra || null
        });

        if (state.timeline.length > MAX_EVENTS) {
          state.timeline.length = MAX_EVENTS;
        }
      }

      // Wrap $digest to count + capture timeline
      var originalDigest = $rootScope.$digest;
      $rootScope.$digest = function () {
        state.digestCount++;
        state.lastPhase = $rootScope.$$phase;

        state.lastDigestAt = Date.now();
        state.lastDigestTs = nowStamp();
        state.lastDigestSource = state.lastSource || '(unknown)';

        // Toggle pulse so CSS animation restarts without needing timers
        state.pulse++;

        pushEvent('digest');
        return originalDigest.apply(this, arguments);
      };

      // Expose for console debugging
      window.ngDebug = {
        state: state,
        timeline: function () { return state.timeline; }
      };

      function mark(reason, source) {
        state.lastMark = reason || '(no reason)';
        if (source) state.lastSource = source;
        pushEvent('mark');
      }

      function setSource(source) {
        state.lastSource = source || '(unknown)';
      }

      function get() {
        return state;
      }

      function clearTimeline() {
        state.timeline = [];
        mark('Timeline cleared', 'debug-ui');
      }

      // Count watchers recursively (dev-only; can be expensive)
      function countWatchers() {
        var count = 0;
        (function walk(scope) {
          if (!scope) return;
          if (scope.$$watchers) count += scope.$$watchers.length;
          var child = scope.$$childHead;
          while (child) { walk(child); child = child.$$nextSibling; }
        })($rootScope);
        return count;
      }

      function getWarnings() {
        var warnings = [];
        var watchers = countWatchers();

        // Thresholds for teaching app
        if (watchers > 300) warnings.push('High watcher count: ' + watchers);

        // (Optional) if you want, add more heuristics later

        return warnings;
      }

      // Attach helpers onto state so templates can call debug.getWarnings()
      state.getWarnings = getWarnings;
      state.countWatchers = countWatchers;

      return {
        mark: mark,
        setSource: setSource,
        get: get,
        clearTimeline: clearTimeline,
        countWatchers: countWatchers,
        getWarnings: getWarnings
      };
    });

})();
