sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
    "sap/ui/core/BusyIndicator",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    "payoutdev/model/formatter"

], function (Controller, JSONModel, BusyIndicator, Filter, FilterOperator, formatter) {
    "use strict";

    return Controller.extend("payoutdev.controller.group", {
        formatter: formatter,
        /**
 * Initializes the controller.
 *
 * @function
 * @public
 */
        onInit: function () {
            // Reference to the current instance of the controller.
            var that = this;

            // Resource bundle for internationalization.
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();

            // Global model for storing application-wide data.
            that.globalModel = that.getOwnerComponent().getModel("globalModel");

            // JSON model based on the global model.
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);

            // Sets the JSON model as "oModel" in the view.
            that.getView().setModel(oModel, "oModel");

            // The URL stored in the global model.
            that.URL = that.globalModel.URL;
            // that.FCLLayout = webcFioriLib.FCLLayout;
            that.onLoadUsers();
        },


        onLoadUsers: function (oEvent) {
            BusyIndicator.show(0);
            var that = this;
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                //  url: that.URL + "/getRoles",
                url: that.URL + "/getpayoutroles",
                dataType: "json",
                async: false,
                success: function (data) {
                    BusyIndicator.hide();
                    let oModelRoles = new JSONModel(data.data);
                    oModelRoles.setSizeLimit(999999);
                    that.getView().setModel(oModelRoles, "oModelRoles");
                },
                error: function (e) {
                    BusyIndicator.hide();
                    console.log("error: " + e);
                },
            });
        },

        onPressLineItem: function (oEvent) {
            var oTable = oEvent.getSource();
            var iSelectedIndex = oTable.getSelectedIndex();
            if (iSelectedIndex < 0) {
                return;
            }

            let ID = oTable.getContextByIndex(iSelectedIndex).getObject().BTP_DESCRIPTION;
            BusyIndicator.show(0);
            // this.getView().byId("fcl").setLayout(this.FCLLayout.TwoColumnsMidExpanded);
            var sNextLayout = 'TwoColumnsBeginExpanded';
            this.getOwnerComponent().getRouter().navTo("userss", { layout: sNextLayout });
            var that = this;
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + `/getUsersByGroup?group_name=['${ID}']`,
                dataType: "json",
                async: false,
                success: function (data) {
                    BusyIndicator.hide();

                    let oModelUsers = new JSONModel(data);
                    oModelUsers.setSizeLimit(999999);
                    that.getView().setModel(oModelUsers, "oModelUsers");
                },
                error: function (e) {
                    BusyIndicator.hide();
                    console.log("error: " + e);
                },
            });
        },

        onSearchRoleGroup: function (oEvent) {
            // Get the search query
            var sQuery = oEvent.getSource().getValue();
        
            // Define filters
            var aFilters = [];
            if (sQuery && sQuery.length > 0) {
                var aColumnFilters = [];
        
                // Check if ROLE_ID is a number in your data model
                if (!isNaN(sQuery)) {
                    // Add a numeric filter for ROLE_ID
                    aColumnFilters.push(new sap.ui.model.Filter("ROLE_ID", sap.ui.model.FilterOperator.EQ, parseInt(sQuery, 10)));
                } else {
                    // Add string filters for string columns
                    aColumnFilters.push(new sap.ui.model.Filter("ROLE_DESCRIPTION", sap.ui.model.FilterOperator.Contains, sQuery));
                }
        
                // Combine filters with OR
                var oCombinedFilter = new sap.ui.model.Filter({
                    filters: aColumnFilters,
                    and: false
                });
        
                aFilters.push(oCombinedFilter);
            }
        
            // Apply filters to table binding
            var oTable = this.byId("rolestable");
            var oBinding = oTable.getBinding("rows");
            oBinding.filter(aFilters, "Application");
        },        

        onSearchUsers: function (oEvent) {
            // add filter for search
            var aFilters = [];
            var sQuery = oEvent.getSource().getValue();
            if (sQuery && sQuery.length > 0) {
                // Create filters for each column you want to search
                var aColumnFilters = [
                    new sap.ui.model.Filter("email", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("name", sap.ui.model.FilterOperator.Contains, sQuery)
                    // Add more filters for additional columns as needed
                ];

                // Combine the filters with an OR operator
                var oCombinedFilter = new sap.ui.model.Filter({
                    filters: aColumnFilters,
                    and: false
                });

                aFilters.push(oCombinedFilter);
            }

            // Update list binding
            var oList = this.byId("idProcessTablePayout");
            var oBinding = oList.getBinding("rows");
            oBinding.filter(aFilters, "Application");
        },

        onPressClose: function () {
            var sNextLayout = 'OneColumn';
            this.getOwnerComponent().getRouter().navTo("RouteGroup", { layout: sNextLayout });
            // this.getView().byId("fcl").setLayout(this.FCLLayout.StartColumnFullScreen);
        },

    });
});