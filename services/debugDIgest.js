(function () {
  'use strict';

  angular.module('firstModule')
    .factory('DebugDigest', function ($rootScope) {
      var state = {
        digestCount: 0,
        lastMark: '(none)',
        lastPhase: null
      };

      // Wrap $digest to count how many times it runs
      // (Dev-only pattern; in real prod code you wouldn't usually patch this.)
      var originalDigest = $rootScope.$digest;
      $rootScope.$digest = function () {
        state.digestCount++;
        state.lastPhase = $rootScope.$$phase;
        return originalDigest.apply(this, arguments);
      };

      function mark(reason) {
        state.lastMark = reason || '(no reason)';
      }

      function get() {
        return state;
      }

      // Count watchers recursively (rough but useful for teaching)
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
        countWatchers: countWatchers
      };
    });

})();
