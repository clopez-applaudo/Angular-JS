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
          // NOTE: No $apply/$evalAsync here on purpose.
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
    });

})();
