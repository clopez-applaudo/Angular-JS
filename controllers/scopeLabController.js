(function () {
  'use strict';

  angular.module('firstModule')
    .controller('ScopeLabController', function ($scope, DebugDigest) {
      DebugDigest.mark("Entered Scope Lab", "route");

      // Use a plain primitive named 'name' for the inherited-scope demo
      $scope.name = "Carlos";

      // Force a child-scope boundary via ng-repeat
      $scope.rows = [1];

      // Object for safe binding demo
      $scope.parentModel = { name: "Carlos" };

      $scope.debug = DebugDigest.get();
      $scope.clearTimeline = function () { DebugDigest.clearTimeline(); };

      $scope.getWatcherCount = function () { return DebugDigest.countWatchers(); };
      $scope.getPhase = function () { return $scope.$root.$$phase || '(none)'; };
    });

})();
