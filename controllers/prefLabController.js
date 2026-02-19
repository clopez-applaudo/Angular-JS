(function () {
  'use strict';

  angular.module('firstModule')
    .controller('PerfLabController', function ($scope, $timeout, DebugDigest) {

      $scope.debug = DebugDigest.get();
      $scope.clearTimeline = function () {
        DebugDigest.clearTimeline();
      };
      DebugDigest.mark("Entered Performance Lab");

      $scope.perf = {
        itemCount: 200,
        useTrackBy: true,
        useTemplateFunction: false,
        filterText: '',
        items: []
      };

      function buildItems(n) {
        var arr = [];
        for (var i = 0; i < n; i++) {
          arr.push({ id: i + 1, name: 'Item ' + (i + 1), group: (i % 10) });
        }
        return arr;
      }

      $scope.perf.items = buildItems($scope.perf.itemCount);

      $scope.regenerate = function () {
        console.time('regenerate');
        $scope.perf.items = buildItems($scope.perf.itemCount);
        DebugDigest.mark("Regenerated list", "perf:regenerate");
        $timeout(function () { console.timeEnd('regenerate'); }, 0);
      };

      // BAD in templates: called every digest
      $scope.expensiveLabel = function (item) {
        // intentionally wasteful (teaching only)
        var s = item.name;
        for (var i = 0; i < 2000; i++) { s = s + ''; }
        return s;
      };

      $scope.getWatcherCount = function () { return DebugDigest.countWatchers(); };
      $scope.getPhase = function () { return $scope.$root.$$phase || '(none)'; };
    });

})();
