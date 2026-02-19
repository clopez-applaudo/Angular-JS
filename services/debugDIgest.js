(function () {
  'use strict';

  angular.module('firstModule')
    .factory('DebugDigest', function ($rootScope) {

      var MAX_EVENTS = 15;

      var state = {
        digestCount: 0,
        lastMark: '(none)',
        lastPhase: null,
        timeline: [] // newest first
      };

      function nowStamp() {
        // simple, readable timestamp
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
          type: type,                    // 'mark' | 'digest'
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

        // record the digest event *before* running original
        pushEvent('digest');

        return originalDigest.apply(this, arguments);
      };

      function mark(reason) {
        state.lastMark = reason || '(no reason)';
        // record the mark so you can see *what happened* before a digest
        pushEvent('mark');
      }

      function get() {
        return state;
      }

      function clearTimeline() {
        state.timeline = [];
        mark('Timeline cleared');
      }

      // Count watchers recursively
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

      return {
        mark: mark,
        get: get,
        clearTimeline: clearTimeline,
        countWatchers: countWatchers
      };
    });

})();
