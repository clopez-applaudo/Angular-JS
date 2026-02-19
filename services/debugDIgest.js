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
        timeline: [] // newest first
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

        // record digest event
        pushEvent('digest');

        return originalDigest.apply(this, arguments);
      };

      // Mark an event with optional source
      // Usage: DebugDigest.mark('something happened', 'ng-click')
      function mark(reason, source) {
        state.lastMark = reason || '(no reason)';
        if (source) state.lastSource = source;
        pushEvent('mark');
      }

      // Set current source without pushing an event
      // Usage: DebugDigest.setSource('$timeout')
      function setSource(source) {
        state.lastSource = source || '(unknown)';
      }

      function get() {
        return state;
      }

      function clearTimeline() {
        state.timeline = [];
        // keep source, but record that it was cleared
        mark('Timeline cleared', 'debug-ui');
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
        setSource: setSource,
        get: get,
        clearTimeline: clearTimeline,
        countWatchers: countWatchers
      };
    });

})();
