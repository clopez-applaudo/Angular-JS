(function () {
  'use strict';

  angular.module('firstModule')
    .controller('PerfLabController', function ($scope, $timeout, DebugDigest) {

      $scope.debug = DebugDigest.get();
      $scope.clearTimeline = function () { DebugDigest.clearTimeline(); };
      DebugDigest.mark("Entered Performance Lab", "route");

      $scope.perf = {
        itemCount: 200,
        useTrackBy: true,
        useTemplateFunction: false,
        useOneTime: false,
        filterText: '',
        items: [],
        fnCalls: 0
      };

      $scope.markPerf = function (msg) {
        DebugDigest.mark(msg, "perf");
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

      $scope.resetFnCalls = function () {
        $scope.perf.fnCalls = 0;
      };

      $scope.expensiveLabel = function (item) {
        $scope.perf.fnCalls++;

        // Make it *actually* expensive enough to see
        // (string concat is often optimized; do math + loop)
        var x = 0;
        for (var i = 0; i < 50000; i++) {
          x = (x + i) % 1000003;
        }

        return item.name + ' #' + x;
      };

      $scope.getWatcherCount = function () { return DebugDigest.countWatchers(); };
      $scope.getPhase = function () { return $scope.$root.$$phase || '(none)'; };
    });

})();
