(function () {
  'use strict';

  angular.module('firstModule')
    .controller('ExampleController', function ($scope, $timeout, NameStore, DebugDigest) {

      // Model
      $scope.namesExample = NameStore.all();
      $scope.filterText = '';
      $scope.newName = { name: '', country: '' };

      // Debug panel data
      $scope.debug = DebugDigest.get();

      // Teaching: watch the filter text (shows watcher behavior)
      $scope.$watch('filterText', function (nv, ov) {
        if (nv !== ov) DebugDigest.mark("Watcher: filterText changed");
      });

      $scope.addName = function () {
        if (!$scope.newName.name || !$scope.newName.country) return;

        NameStore.add({
          name: $scope.newName.name,
          country: $scope.newName.country
        });

        $scope.newName = { name: '', country: '' };
        DebugDigest.mark("ng-click addName() (inside Angular → digest runs)");
      };

      // Scenario A (works): Angular-aware async
      $scope.simulateAsyncInsideAngular = function () {
        DebugDigest.mark("$timeout scheduled (Angular-aware)");
        $timeout(function () {
          $scope.filterText = 'a'; // will update view
          DebugDigest.mark("$timeout executed → digest runs automatically");
        }, 500);
      };

      // Scenario B (breaks): Non-Angular async
      $scope.simulateAsyncOutsideAngular = function () {
        DebugDigest.mark("setTimeout scheduled (outside Angular)");
        setTimeout(function () {
          $scope.filterText = 'a'; // view may NOT update
          DebugDigest.mark("setTimeout executed (outside Angular) → NO digest");
        }, 500);
      };

      // Fix for Scenario B: Bridge into Angular safely
      $scope.fixOutsideAngular = function () {
        DebugDigest.mark("setTimeout scheduled + $evalAsync bridge");
        setTimeout(function () {
          $scope.$evalAsync(function () {
            $scope.filterText = 'a';
            DebugDigest.mark("Bridged with $evalAsync → digest runs");
          });
        }, 500);
      };

      // Extra: show watcher count live (teaching only)
      $scope.getWatcherCount = function () {
        return DebugDigest.countWatchers();
      };

      // Show $$phase status
      $scope.getPhase = function () {
        return $scope.$root.$$phase || '(none)';
      };

      // =========================
      // INFDIG LAB
      // =========================

      // State for the lab
      $scope.lab = {
        enabled: false,
        mode: 'none', // 'selfMutatingWatch' | 'newObjectInTemplate' | 'pingPong'
        a: 0,
        b: 0,
        counter: 0,
        showComputedInTemplate: false
      };

      var unwatchers = [];

      function clearLabWatches() {
        while (unwatchers.length) {
          try { unwatchers.pop()(); } catch (e) { /* ignore */ }
        }
      }

      // Utility: reset lab state + remove watchers
      $scope.resetLab = function () {
        clearLabWatches();
        $scope.lab.enabled = false;
        $scope.lab.mode = 'none';
        $scope.lab.a = 0;
        $scope.lab.b = 0;
        $scope.lab.counter = 0;
        $scope.lab.showComputedInTemplate = false;
        DebugDigest.mark("Lab reset: watchers removed");
      };

      // Mode 1: Self-mutating watch (causes infdig)
      $scope.startSelfMutatingWatch = function () {
        $scope.resetLab();
        $scope.lab.enabled = true;
        $scope.lab.mode = 'selfMutatingWatch';
        DebugDigest.mark("Lab: self-mutating $watch started (will infdig)");

        // BAD: watches 'lab.counter' then writes back to it every time
        var un = $scope.$watch('lab.counter', function (nv, ov) {
          // always mutate -> never stabilizes
          $scope.lab.counter = nv + 1;
        });
        unwatchers.push(un);

        // Trigger initial change
        $scope.lab.counter = 1;
      };

      // Fix 1: Guarded watch (stabilizes)
      $scope.startSelfMutatingWatchFixed = function () {
        $scope.resetLab();
        $scope.lab.enabled = true;
        $scope.lab.mode = 'selfMutatingWatch';
        DebugDigest.mark("Lab: guarded $watch started (stable)");

        // BETTER: only mutate when necessary (guard)
        var un = $scope.$watch('lab.counter', function (nv, ov) {
          // Example guard: clamp to max 10
          if (nv > 10) return;
          if (nv === ov) return;
          // mutate only when below threshold
          // (still a smell in real apps, but shows stabilization)
        });
        unwatchers.push(un);

        $scope.lab.counter = 1;
      };

      // Mode 2: New object in template (constant changes)
      // We'll show a function used in template that returns a new object each digest.
      $scope.badComputed = function () {
        // BAD: new object every digest pass
        return { now: Date.now(), len: $scope.namesExample.length };
      };

      // Fix 2: Memoized computed value (stable reference)
      var cached = { now: null, len: null };
      $scope.goodComputed = function () {
        // Update cache only when needed (here: when len changes)
        var len = $scope.namesExample.length;
        if (cached.len !== len) {
          cached.len = len;
          cached.now = Date.now();
        }
        return cached;
      };

      $scope.toggleTemplateComputed = function (enabled) {
        $scope.lab.enabled = true;
        $scope.lab.mode = 'newObjectInTemplate';
        $scope.lab.showComputedInTemplate = !!enabled;
        DebugDigest.mark("Lab: template computed toggled → watch digest behavior");
      };

      // Mode 3: Ping-pong watchers (a -> b -> a loop)
      $scope.startPingPong = function () {
        $scope.resetLab();
        $scope.lab.enabled = true;
        $scope.lab.mode = 'pingPong';
        DebugDigest.mark("Lab: ping-pong watchers started (likely infdig)");

        // BAD: changing a changes b, changing b changes a
        unwatchers.push($scope.$watch('lab.a', function (nv, ov) {
          if (nv === ov) return;
          $scope.lab.b = nv + 1;
        }));

        unwatchers.push($scope.$watch('lab.b', function (nv, ov) {
          if (nv === ov) return;
          $scope.lab.a = nv + 1;
        }));

        $scope.lab.a = 1; // trigger
      };

      // Fix 3: Break the cycle (single source of truth)
      $scope.startPingPongFixed = function () {
        $scope.resetLab();
        $scope.lab.enabled = true;
        $scope.lab.mode = 'pingPong';
        DebugDigest.mark("Lab: ping-pong fixed (single source of truth)");

        // GOOD: derive b from a (one direction), no second watcher writing back
        unwatchers.push($scope.$watch('lab.a', function (nv, ov) {
          if (nv === ov) return;
          $scope.lab.b = nv + 1;
        }));

        $scope.lab.a = 1;
      };

      // Important: cleanup on scope destroy (route changes)
      $scope.$on('$destroy', function () {
        clearLabWatches();
      });
    });

})();
