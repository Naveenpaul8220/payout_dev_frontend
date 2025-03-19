/*global QUnit*/

sap.ui.define([
	"payoutdev/controller/payout.controller"
], function (Controller) {
	"use strict";

	QUnit.module("payout Controller");

	QUnit.test("I should test the payout controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
