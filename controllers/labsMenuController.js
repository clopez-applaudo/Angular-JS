(function () {
  'use strict';

  angular.module('firstModule')
    .controller('LabsMenuController', function ($scope, DebugDigest) {
      DebugDigest.mark("Entered Labs Menu");
      $scope.title = "AngularJS Digest Playground — Labs";
      $scope.debug = DebugDigest.get();
      $scope.clearTimeline = function () {
        DebugDigest.clearTimeline();
      };
    });

})();
