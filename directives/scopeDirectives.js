(function () {
  'use strict';

  angular.module('firstModule')

    // 1) Inherited scope (no isolate scope) — demonstrates shadowing
    .directive('inheritedEditor', function () {
      return {
        // NO isolate scope
        template:
          '<div class="card">' +
          '<b>Inherited scope (primitive shadowing bug)</b><br>' +
          '<div class="muted">Edits <code>name</code> on child scope</div>' +
          '<input ng-model="name">' +
          '<div class="muted">Child sees: {{ name }}</div>' +
          '</div>'
      };
    })

    // 2) Two-way binding with isolate scope — avoids shadowing
    .directive('twoWayEditor', function () {
      return {
        scope: {
          value: '='
        },
        template:
          '<div class="card">' +
          '<b>Isolate scope with = (fix)</b><br>' +
          '<input ng-model="value">' +
          '<div class="muted">Directive value: {{ value }}</div>' +
          '</div>'
      };
    })

    // 3) Object binding (best practice)
    .directive('objectEditor', function () {
      return {
        scope: {
          model: '='
        },
        template:
          '<div class="card">' +
          '<b>Object binding (recommended)</b><br>' +
          '<input ng-model="model.name">' +
          '<div class="muted">Directive model.name: {{ model.name }}</div>' +
          '</div>'
      };
    });

})();
