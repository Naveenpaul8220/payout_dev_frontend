sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox"
],
    function (Controller, JSONModel, BusyIndicator, MessageBox) {
        "use strict";

        return Controller.extend("payoutdev.controller.workflow_add_approvers", {
            onInit: function () {
                this.oGlobalWFModel = this.getOwnerComponent().getModel("oGlobalWFModel");
                // var oModelApi = this.getOwnerComponent().getModel("globalModel");
                // this.oApi = oModelApi.getData().API;
                this.globalModel = this.getOwnerComponent().getModel("globalModel");
		
			 // Set the URL from the global model
			 this.URL = this.globalModel.URL;
                this.getUsers();
                var router = sap.ui.core.UIComponent.getRouterFor(this).getRoute("Routeworkflow_addapprovers");
                router.attachMatched(this.onObjectMatched, this);
            },
            onObjectMatched:function(){
                this.selectedTable();
            },
            selectedTable: function() {
                var oGlobalWFModel = this.getOwnerComponent().getModel("oGlobalWFModel");
                var aExistingApprovers = oGlobalWFModel.getProperty('/approvers') || [];
                var aEmails = aExistingApprovers.map(function(approver) {
                    return approver.mail;
                });
                
                var oTable = this.byId("approvers");
                var aItems = oTable.getItems();
                
                aItems.forEach(function(oItem) {
                    var sEmail = oItem.getBindingContext("oGlobalWFModel").getProperty("email");
                    if (aEmails.includes(sEmail)) {
                        oItem.setSelected(true);
                    } else {
                        oItem.setSelected(false);
                    }
                });
            },            
            getUsers: function () {
                var that = this;
                BusyIndicator.show();

                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: this.URL + "/getUsersByGroup?group_name=['zsra_role_Payout_Supervisor']",
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        that.oGlobalWFModel.setProperty("/oUsers", data);
                        that.oGlobalWFModel.setSizeLimit(1000);
                        that.oGlobalWFModel.refresh(true);
                        BusyIndicator.hide();
                        that.selectedTable();
                    },
                    error: function (error) {
                        MessageBox.error(error.responseText);
                        BusyIndicator.hide();
                    }
                });
            },

            handleClose: function () {
                this.getView().getModel("layoutMod").setProperty("/layout", "TwoColumnsMidExpanded");
                this.getOwnerComponent().getRouter().navTo("Routeworkflow_stageconfigure");
            },

            onListItemPress: function () {
                var oList = this.byId("approvers");
                var aSelectedItems = oList.getSelectedItems();
                var aSelectedApprovers = aSelectedItems.map(function (oItem) {
                    var cells = oItem.getCells();
                    return {
                        name: cells[0].getText(),  // Adjust as needed to get name from the correct cell
                        mail: cells[1].getText(),  // Adjust as needed to get email from the correct cell
                        role: ''   // Adjust as needed to get role from the correct cell
                    };
                });

                // Get the global approvers model or create it if it doesn't exist
                var oGlobalWFModel = this.getOwnerComponent().getModel("oGlobalWFModel");


                // Retrieve the existing approvers from the model
                var aExistingApprovers = oGlobalWFModel.getProperty('/approvers') || [];
                console.log("aExistingApprovers", aExistingApprovers);
                // Create a map of existing approvers by their email for quick lookup
                var oExistingApproversMap = [];
                aExistingApprovers.forEach(function (approver) {
                    oExistingApproversMap[approver.mail] = approver;
                });
                console.log("oExistingApproversMap", oExistingApproversMap);
                // Create a set of emails from the selected approvers
                var aSelectedEmails = aSelectedApprovers.map(function (approver) {
                    return approver.mail;
                });

                // Remove unselected approvers from the existing array
                aExistingApprovers = aExistingApprovers.filter(function (existingApprover) {
                    return aSelectedEmails.includes(existingApprover.mail);
                });

                console.log("final aExistingApprovers", aExistingApprovers);
                // Add newly selected approvers if they don't already exist in the array
                aSelectedApprovers.forEach(function (approver) {
                    if (!oExistingApproversMap[approver.mail]) {
                        aExistingApprovers.push({
                            name: approver.name,
                            mail: approver.mail,
                            role: approver.role || ""  // Assuming role might be optional
                        });
                    }
                });

                console.log("aSelectedApprovers", aSelectedApprovers);
                console.log("aExistingApprovers", aExistingApprovers);
                // Set the updated approvers array back to the model
                oGlobalWFModel.setProperty("/approvers", aExistingApprovers);

                // Trigger the refresh to update the table
                oGlobalWFModel.refresh(true);
            }




        });
    });