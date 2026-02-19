(function () {
  'use strict';

  angular.module('firstModule')
    .factory('NameStore', function () {
      var names = [
        { name: 'John', country: 'US' },
        { name: 'Carlos', country: 'ES' },
        { name: 'Roberto', country: 'GER' },
        { name: 'Ana', country: 'AUS' },
        { name: 'Maria', country: 'EU' }
      ];

      return {
        all: function () { return names; },
        add: function (item) { names.push(item); }
      };
    });

})();
