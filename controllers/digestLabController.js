(function () {
  'use strict';

  angular.module('firstModule')
    .controller('DigestLabController', function ($scope, $timeout, NameStore, DebugDigest) {

      // Models
      $scope.namesExample = NameStore.all();
      $scope.filterText = '';
      $scope.newName = { name: '', country: '' };

      // Debug panel
      $scope.debug = DebugDigest.get();
      $scope.clearTimeline = function () {
        DebugDigest.clearTimeline();
      };
      DebugDigest.mark("Entered Digest Lab", "route");

      $scope.$watch('filterText', function (nv, ov) {
        if (nv !== ov) DebugDigest.mark("Watcher: filterText changed", "$watch");
      });

      $scope.addName = function () {
        if (!$scope.newName.name || !$scope.newName.country) return;

        NameStore.add({ name: $scope.newName.name, country: $scope.newName.country });
        $scope.newName = { name: '', country: '' };

        DebugDigest.mark("ng-click addName() → digest runs", "ng-click");
      };

      // Works: Angular-aware async
      $scope.simulateAsyncInsideAngular = function () {
        DebugDigest.mark("$timeout scheduled (Angular-aware)", "$timeout");
        $timeout(function () {
          DebugDigest.setSource("$timeout");
          $scope.filterText = 'a';
          DebugDigest.mark("$timeout executed → digest runs automatically", "$timeout");
        }, 500);
      };

      // Breaks: outside Angular async
      $scope.simulateAsyncOutsideAngular = function () {
        DebugDigest.mark("setTimeout scheduled (outside Angular)", "setTimeout");
        setTimeout(function () {
          DebugDigest.setSource("setTimeout")
          $scope.filterText = 'a';
          DebugDigest.mark("setTimeout executed (outside Angular) → NO digest", "setTimeout");
        }, 500);
      };

      // Fix: bridge safely
      $scope.fixOutsideAngular = function () {
        DebugDigest.mark("setTimeout scheduled + $evalAsync bridge", "setTimeout+$evalAsync");
        setTimeout(function () {
          DebugDigest.setSource("setTimeout+$evalAsync");
          $scope.$evalAsync(function () {
            DebugDigest.setSource("setTimeout+$evalAsync");
            $scope.filterText = 'a';
            DebugDigest.mark("Bridged with $evalAsync → digest runs", "$evalAsync");
          });
        }, 500);
      };

      // Debug helpers
      $scope.getWatcherCount = function () { return DebugDigest.countWatchers(); };
      $scope.getPhase = function () { return $scope.$root.$$phase || '(none)'; };
    });

})();
