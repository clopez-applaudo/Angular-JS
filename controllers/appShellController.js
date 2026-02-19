(function () {
  'use strict';

  angular.module('firstModule')
    .controller('AppShellController', function ($scope, DebugDigest) {
      $scope.debug = DebugDigest.get();
      $scope.clearTimeline = function () { DebugDigest.clearTimeline(); };
    });

})();
