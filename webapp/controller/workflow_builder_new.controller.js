sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "payoutdev/model/formatter"
],
    function (Controller, BusyIndicator, MessageBox, JSONModel, formatter) {
        "use strict";

        return Controller.extend("payoutdev.controller.workflow_builder_new", {
            formatter: formatter,
            onInit: function () {
                this.globalModel = this.getOwnerComponent().getModel("globalModel");

                // Set the URL from the global model
                this.URL = this.globalModel.URL;

                this.oGlobalWFModel = this.getOwnerComponent().getModel("oGlobalWFModel");

                this.oRouter = sap.ui.core.UIComponent.getRouterFor(this).getRoute("Routeworkflow_builder");
                this.oRouter.attachMatched(this.onObjectMatched, this);
                this.oRouter = this.getOwnerComponent().getRouter();

            },
            onObjectMatched: function () {
                this.getSaveWF();
                this.onClear();
            },
            onPressNewWorkflow: function () {
                this.getOwnerComponent().getModel("oGlobalWFModel").setProperty("/selectedWorkflowId", undefined);
                // this.getView().getModel("layoutMod").setProperty("/layout", "OneColumn");
                // var oNextUIState = "OneColumn";
                // this.oRouter.navTo("list", {layout: oNextUIState, workflow: this.ID});
                // this.getOwnerComponent().getRouter().navTo("Routeworkflow_node");
                var oNextUIState = "OneColumn";
                this.oRouter.navTo("Routeworkflow_node", { layout: oNextUIState });
            },
            onSelectrow: function () {
                var oTable = this.byId("overall");
                var selectedIndices = oTable.getSelectedIndices();
                // var assignButton = this.byId("Assign");
                var editButton = this.byId("edit");
                var activateButton = this.byId("activate");
                var deleteButton = this.byId("delete");

                if (selectedIndices.length === 0) {
                    editButton.setVisible(false);
                    activateButton.setVisible(false);
                    deleteButton.setVisible(false);

                    return;
                }

                var selectedIndex = selectedIndices[0];
                var selectedContext = oTable.getContextByIndex(selectedIndex);

                if (!selectedContext) {
                    return;
                }

                var status = selectedContext.getProperty("status");

                // assignButton.setVisible(true);
                editButton.setVisible(true);

                if (status === "Active") {
                    activateButton.setVisible(true);
                    activateButton.setEnabled(false); // Disable the Activate button if the status is Active

                    deleteButton.setVisible(true);
                    deleteButton.setEnabled(false); // Disable the Delete button if the status is Active
                } else {
                    activateButton.setVisible(true);
                    activateButton.setEnabled(true); // Enable the Activate button if the status is not Active

                    deleteButton.setVisible(true);
                    deleteButton.setEnabled(true); // Enable the Delete button if the status is not Active
                }
            },

            onAssignPress: function () {
                var oDialog = this.byId("assignDialog");
                oDialog.open();
            },
            onAssign: function () {
                this.byId("assignDialog").close();
            },
            onCancel: function () {

                this.byId("assignDialog").close();
            },
            onPressEditWorkflow: function () {
                var oTable = this.byId("overall"); // Get the sap.ui.table.Table instance
                var selectedIndices = oTable.getSelectedIndices(); // Get the indices of selected rows

                if (selectedIndices.length === 0) {
                    sap.m.MessageToast.show("Please select a workflow to edit.");
                    return;
                }

                // Assuming single selection mode, get the context of the first selected row
                var selectedIndex = selectedIndices[0];
                var selectedContext = oTable.getContextByIndex(selectedIndex);

                if (!selectedContext) {
                    sap.m.MessageToast.show("Invalid selection. Please try again.");
                    return;
                }

                var selectedWorkflowId = selectedContext.getProperty("id");
                this.getOwnerComponent().getModel("oGlobalWFModel").setProperty("/selectedWorkflowId", selectedWorkflowId);

                // Navigate to the next route
                var oNextUIState = "OneColumn";
                this.oRouter.navTo("Routeworkflow_node", { layout: oNextUIState });

            },

            onPressActivateWorkflow: function () {

                var oTable = this.byId("overall"); // Get the sap.ui.table.Table instance
                var selectedIndices = oTable.getSelectedIndices(); // Get the indices of selected rows

                if (selectedIndices.length === 0) {
                    sap.m.MessageToast.show("Please select a workflow to Activate!!");
                    return;
                }

                // Assuming single selection mode, get the context of the first selected row
                var selectedIndex = selectedIndices[0];
                var selectedContext = oTable.getContextByIndex(selectedIndex);

                if (!selectedContext) {
                    sap.m.MessageToast.show("Invalid selection. Please try again.");
                    return;
                }

                var selectedWorkflowId = selectedContext.getProperty("id");
                var selectedWorkflowType = selectedContext.getProperty("workflow_type");

                var that = this;
                BusyIndicator.show();

                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/wf_active?wf_id=" + selectedWorkflowId + "&wf_type=" + selectedWorkflowType,
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        BusyIndicator.hide();
                        MessageBox.success(data.message);
                        that.getSaveWF();
                        that.onClear();
                    },
                    error: function (error) {
                        MessageBox.error(error.responseText);
                        BusyIndicator.hide();
                        that.onClear();
                    }
                });

            },
            onPressDeleteWorkflow: function () {
                var oTable = this.byId("overall"); // Get the sap.ui.table.Table instance
                var selectedIndices = oTable.getSelectedIndices(); // Get the indices of selected rows

                if (selectedIndices.length === 0) {
                    sap.m.MessageToast.show("Please select a workflow to delete!!");
                    return;
                }

                // Assuming single selection mode, get the context of the first selected row
                var selectedIndex = selectedIndices[0];
                var selectedContext = oTable.getContextByIndex(selectedIndex);

                if (!selectedContext) {
                    sap.m.MessageToast.show("Invalid selection. Please try again.");
                    return;
                }

                var selectedWorkflowId = selectedContext.getProperty("id");

                var that = this;

                sap.m.MessageBox.confirm("Are you sure to delete this workflow?", {
                    actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                    onClose: function (oAction) {
                        if (oAction === sap.m.MessageBox.Action.YES) {
                            BusyIndicator.show();

                            jQuery.ajax({
                                type: "GET",
                                headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                },
                                contentType: "application/json",
                                url: that.URL + "/wf_delete?wf_id=" + selectedWorkflowId,
                                dataType: "json",
                                async: true,
                                success: function (data) {
                                    BusyIndicator.hide();
                                    MessageBox.success(data.message);
                                    that.getSaveWF();
                                    that.onClear();
                                },
                                error: function (error) {
                                    MessageBox.error(error.responseText);
                                    BusyIndicator.hide();
                                    that.onClear();
                                }
                            });
                        }
                    }
                });
            },

            getSaveWF: function () {
                var that = this;
                BusyIndicator.show();

                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: this.URL + "/wf_list",
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        that.oGlobalWFModel.setProperty("/oWFList", data.data);
                        that.oGlobalWFModel.setSizeLimit(1000);
                        that.oGlobalWFModel.refresh(true);
                        BusyIndicator.hide();
                    },
                    error: function (error) {
                        MessageBox.error(error.responseText);
                        BusyIndicator.hide();
                    }
                });
            },
            onClear: function () {
                this.getView().byId("overall").clearSelection();

                // var assignButton = this.byId("Assign");
                var editButton = this.byId("edit");
                var activateButton = this.byId("activate");
                var deleteButton = this.byId("delete");
                editButton.setVisible(false)
                activateButton.setVisible(false)
                deleteButton.setVisible(false)
                // assignButton.setVisible(false)

            },
        });
    });
