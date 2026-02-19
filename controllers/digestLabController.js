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
      DebugDigest.mark("Entered Digest Lab");

      $scope.$watch('filterText', function (nv, ov) {
        if (nv !== ov) DebugDigest.mark("Watcher: filterText changed");
      });

      $scope.addName = function () {
        if (!$scope.newName.name || !$scope.newName.country) return;

        NameStore.add({ name: $scope.newName.name, country: $scope.newName.country });
        $scope.newName = { name: '', country: '' };

        DebugDigest.mark("ng-click addName() → digest runs");
      };

      // Works: Angular-aware async
      $scope.simulateAsyncInsideAngular = function () {
        DebugDigest.mark("$timeout scheduled (Angular-aware)");
        $timeout(function () {
          $scope.filterText = 'a';
          DebugDigest.mark("$timeout executed → digest runs automatically");
        }, 500);
      };

      // Breaks: outside Angular async
      $scope.simulateAsyncOutsideAngular = function () {
        DebugDigest.mark("setTimeout scheduled (outside Angular)");
        setTimeout(function () {
          $scope.filterText = 'a';
          DebugDigest.mark("setTimeout executed (outside Angular) → NO digest");
        }, 500);
      };

      // Fix: bridge safely
      $scope.fixOutsideAngular = function () {
        DebugDigest.mark("setTimeout scheduled + $evalAsync bridge");
        setTimeout(function () {
          $scope.$evalAsync(function () {
            $scope.filterText = 'a';
            DebugDigest.mark("Bridged with $evalAsync → digest runs");
          });
        }, 500);
      };

      // Debug helpers
      $scope.getWatcherCount = function () { return DebugDigest.countWatchers(); };
      $scope.getPhase = function () { return $scope.$root.$$phase || '(none)'; };
    });

})();
