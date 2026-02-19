(function () {
  'use strict';

  angular.module('firstModule')
    .controller('InfdigLabController', function ($scope, NameStore, DebugDigest) {

      $scope.namesExample = NameStore.all();
      $scope.debug = DebugDigest.get();
      $scope.clearTimeline = function () {
        DebugDigest.clearTimeline();
      };
      DebugDigest.mark("Entered Infdig Lab");

      $scope.lab = {
        mode: 'none',
        a: 0,
        b: 0,
        counter: 0,
        showComputedInTemplate: false
      };

      var unwatchers = [];

      function clearLabWatches() {
        while (unwatchers.length) {
          try { unwatchers.pop()(); } catch (e) {}
        }
      }

      $scope.resetLab = function () {
        clearLabWatches();
        $scope.lab.mode = 'none';
        $scope.lab.a = 0;
        $scope.lab.b = 0;
        $scope.lab.counter = 0;
        $scope.lab.showComputedInTemplate = false;
        DebugDigest.mark("Lab reset: watchers removed");
      };

      // --- Mode 1: self-mutating watch (BAD)
      $scope.startSelfMutatingWatch = function () {
        $scope.resetLab();
        $scope.lab.mode = 'selfMutatingWatch';
        DebugDigest.mark("Self-mutating $watch started (will infdig)", "infdig:self-watch");

        unwatchers.push($scope.$watch('lab.counter', function (nv) {
          $scope.lab.counter = nv + 1; // unstable on purpose
        }));

        $scope.lab.counter = 1;
      };

      // Fix: guard / avoid writing back
      $scope.startSelfMutatingWatchFixed = function () {
        $scope.resetLab();
        $scope.lab.mode = 'selfMutatingWatch';
        DebugDigest.mark("Guarded watch started (stable)", "infdig:guarded-watch");

        unwatchers.push($scope.$watch('lab.counter', function (nv, ov) {
          if (nv === ov) return;
          if (nv > 10) return; // clamp to avoid instability (teaching only)
        }));

        $scope.lab.counter = 1;
      };

      // --- Mode 2: new object in template (BAD)
      $scope.badComputed = function () {
        return { now: Date.now(), len: $scope.namesExample.length };
      };

      // Fix: memoize
      var cached = { now: null, len: null };
      $scope.goodComputed = function () {
        var len = $scope.namesExample.length;
        if (cached.len !== len) {
          cached.len = len;
          cached.now = Date.now();
        }
        return cached;
      };

      $scope.toggleTemplateComputed = function (enabled) {
        $scope.lab.mode = 'newObjectInTemplate';
        $scope.lab.showComputedInTemplate = !!enabled;
        DebugDigest.mark("Template computed toggled", "template");
      };

      // --- Mode 3: ping-pong watchers (BAD)
      $scope.startPingPong = function () {
        $scope.resetLab();
        $scope.lab.mode = 'pingPong';
        DebugDigest.mark("Ping-pong watchers started (likely infdig)", "infdig:pingpong");

        unwatchers.push($scope.$watch('lab.a', function (nv, ov) {
          if (nv === ov) return;
          $scope.lab.b = nv + 1;
        }));

        unwatchers.push($scope.$watch('lab.b', function (nv, ov) {
          if (nv === ov) return;
          $scope.lab.a = nv + 1;
        }));

        $scope.lab.a = 1;
      };

      // Fix: one-way derive
      $scope.startPingPongFixed = function () {
        $scope.resetLab();
        $scope.lab.mode = 'pingPong';
        DebugDigest.mark("Ping-pong fixed (one-way)", "infdig:pingpong-fix");

        unwatchers.push($scope.$watch('lab.a', function (nv, ov) {
          if (nv === ov) return;
          $scope.lab.b = nv + 1;
        }));

        $scope.lab.a = 1;
      };

      // Debug helpers
      $scope.getWatcherCount = function () { return DebugDigest.countWatchers(); };
      $scope.getPhase = function () { return $scope.$root.$$phase || '(none)'; };

      $scope.$on('$destroy', function () { clearLabWatches(); });
    });

})();
