(function () {
  'use strict';

  angular.module('firstModule', ['ngRoute'])
    .config(function ($routeProvider) {
      $routeProvider
        .when('/labs', {
          controller: 'LabsMenuController',
          templateUrl: 'views/view2.html'
        })
        .when('/labs/digest', {
          controller: 'DigestLabController',
          templateUrl: 'views/labs-digest.html'
        })
        .when('/labs/infdig', {
          controller: 'InfdigLabController',
          templateUrl: 'views/labs-infdig.html'
        })
        .when('/labs/perf', {
          controller: 'PerfLabController',
          templateUrl: 'views/labs-perf.html'
        })
        .when('/labs/scope', {
          controller: 'ScopeLabController',
          templateUrl: 'views/labs-scope.html'
        })
        .otherwise({ redirectTo: '/labs' });
    });

})();
