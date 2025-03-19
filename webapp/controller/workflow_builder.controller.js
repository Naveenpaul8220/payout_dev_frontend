sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/mvc/Controller",
    'sap/ui/model/Filter',
    "sap/ui/core/BusyIndicator",
    'sap/ui/model/FilterOperator',
	"sap/m/MessageBox",
], function (JSONModel, Controller, Filter, BusyIndicator, FilterOperator, MessageBox) {
	"use strict";

	return Controller.extend("payoutdev.controller.workflow_builder", {
		onInit: function () {
			// var oExitButton = this.getView().byId("exitFullScreenBtn"),
			// 	oEnterButton = this.getView().byId("enterFullScreenBtn");
			// Get references to owner component, router, and attach route matched event
this.oOwnerComponent = this.getOwnerComponent();
this.oRouter = sap.ui.core.UIComponent.getRouterFor(this).getRoute("Routeworkflow_builder");
this.oRouter.attachMatched(this.onRouteMatched, this);
			this.oRouter = this.getOwnerComponent().getRouter();
			this.oModel = this.getOwnerComponent().getModel();

			 // Set up a global model and attach it to the view
			 this.globalModel = this.getOwnerComponent().getModel("globalModel");
			 var oModel = new JSONModel(this.globalModel);
			 oModel.setSizeLimit(500);
			 this.getView().setModel(oModel, "oModel");
		 
			 // Set the URL from the global model
			 this.URL = this.globalModel.URL;
           // this.onLoadUsers();
			// this.oRouter.getRoute("detailDetail").attachPatternMatched(this._onSupplierMatched, this);

			// [oExitButton, oEnterButton].forEach(function (oButton) {
			// 	oButton.addEventDelegate({
			// 		onAfterRendering: function () {
			// 			if (this.bFocusFullScreenButton) {
			// 				this.bFocusFullScreenButton = false;
			// 				oButton.focus();
			// 			}
			// 		}.bind(this)
			// 	});
			// }, this);
		},

		onRouteMatched: function(){
			this.onLoadUsers();
		},

        onLineItemPress: function(oEvent){
             let ID = oEvent.getSource().getBindingContext("oModelGetMailFlow").getObject().ID;
             this.ID = ID;
            this.byId("edit").setEnabled(true);
        },

        onPressEditWorkflow: function(){
			if (this.ID) {
				var oNextUIState = "OneColumn";
			this.oRouter.navTo("list", {layout: oNextUIState, workflow: this.ID});
			} else {
				MessageBox.warning("Please select the line item")
			}
            
        },

        onPressNewWorkflow: function(){
            var oNextUIState = "OneColumn";
			this.oRouter.navTo("list", {layout: oNextUIState, workflow: "new"});
        },

		onPressDeleteWorkflow: function(){
			let that = this;
			if (that.ID) {
				sap.m.MessageBox.show("Do you want delete this workflow?",
					sap.m.MessageBox.Icon.QUESTION,
					"Confirmation",
					[sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
					function (oAction) {
						if (oAction === sap.m.MessageBox.Action.YES) {
			$.ajax({
				url: that.URL + `/workflow_delete?wf_id=${that.ID}`,
				type: 'DELETE',
				headers: {
					auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
				},
				contentType: 'application/json; charset=utf-8',
				dataType: 'json',
				success: function (response) {
					that.onLoadUsers();
					sap.m.MessageToast.show("Selected workflow has been deleted");
					console.log("response", response);
				},
				error: function (e) {
				}
			});	
		}})
		}
		},

        onLoadUsers: function(){
			let that = this;
			// Display a busy indicator to indicate loading
			BusyIndicator.show(0);
    
			// Asynchronous function to fetch data
			setTimeout(function () {
				// Hide the busy indicator
				BusyIndicator.hide();
			jQuery.ajax({
				type: "GET",
				headers: {
					auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
				},
				contentType: "application/json",
				url: that.URL + "/workflow_list",
				dataType: "json",
				async: false,
				success: function (data) {
					// BusyIndicator.hide();
                    let oModelGetMailFlow = new JSONModel(data);
					that.getView().setModel(oModelGetMailFlow, "oModelGetMailFlow");
				},
				error: function (e) {
					// BusyIndicator.hide();
					console.log("error", e);
				},
			});
		});
		},
		// handleAboutPress: function () {
		// 	var oNextUIState = this.getOwnerComponent().getHelper().getNextUIState(3);
		// 	this.oRouter.navTo("page2", {layout: oNextUIState.layout});
		// },
		// handleFullScreen: function () {
		// 	this.bFocusFullScreenButton = true;
		// 	var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/endColumn/fullScreen");
		// 	this.oRouter.navTo("detailDetail", {layout: sNextLayout, product: this._product, supplier: this._supplier});
		// },
		// handleExitFullScreen: function () {
		// 	this.bFocusFullScreenButton = true;
		// 	var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/endColumn/exitFullScreen");
		// 	this.oRouter.navTo("detailDetail", {layout: sNextLayout, product: this._product, supplier: this._supplier});
		// },
		// handleClose: function () {
		// 	var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/endColumn/closeColumn");
		// 	this.oRouter.navTo("detail", {layout: sNextLayout, product: this._product});
		// },
		// _onSupplierMatched: function (oEvent) {
		// 	this._supplier = oEvent.getParameter("arguments").supplier || this._supplier || "0";
		// 	this._product = oEvent.getParameter("arguments").product || this._product || "0";
		// 	this.getView().bindElement({
		// 		path: "/ProductCollectionStats/Filters/1/values/" + this._supplier,
		// 		model: "products"
		// 	});
		// },

		onSearchPayoutID: function(oEvent){
			// add filter for search
			var aFilters = [];
			var sQuery = oEvent.getSource().getValue();
			if (sQuery && sQuery.length > 0) {
				var filter = new Filter("NAME", FilterOperator.Contains, sQuery);
				aFilters.push(filter);
			}
			
			// update list binding
			var oList = this.byId("overall");
			var oBinding = oList.getBinding("items");
			oBinding.filter(aFilters, "Application");
			},
	});
});
