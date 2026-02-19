(function () {
  'use strict';

  angular.module('firstModule', ['ngRoute'])
    .config(function ($routeProvider) {
      $routeProvider
        .when('/', {
          controller: 'ExampleController',
          templateUrl: 'views/view1.html'
        })
        .when('/view2', {
          controller: 'View2Controller',
          templateUrl: 'views/view2.html'
        })
        .otherwise({ redirectTo: '/' });
    })
    .run(function ($rootScope, DebugDigest) {
      // Track route events to show devs how $rootScope events are digested
      $rootScope.$on('$routeChangeSuccess', function () {
        DebugDigest.mark('Route change success (ngRoute)');
      });
    });

})();
