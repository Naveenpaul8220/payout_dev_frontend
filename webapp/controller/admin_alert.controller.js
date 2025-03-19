/*global XLSX*/
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/BusyIndicator",
    'sap/m/MessageBox',
    "sap/m/MessageToast",
], function (Controller, Fragment, JSONModel, BusyIndicator, MessageBox, MessageToast) {
    "use strict";
    return Controller.extend("payoutdev.controller.admin_alert", {
        /**
         * Initialization function called when the view is instantiated.
         *
         * @function
         * @private
         */
        onInit: function () {
            var that = this;
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.URL = that.globalModel.URL;
            that.onLoadAlertdisplay();
            that.onLoadAlertTypeDisplay();
        },

        /**
         * Loads alert data and binds it to the view model.
         *
         * @function
         * @private
         */
        onLoadAlertdisplay: function () {
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                $.ajax({
                    url: that.URL + "/alertjoindisplay",
                    type: 'GET',
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                    },
                    success: function (data) {
                        that.globalModel.AlertData = data;
                        // Format the CREATED_DATE in the alert data
                        that.globalModel.AlertData.data.forEach(element => {
                            if (element.CREATED_DATE) {
                                var date = element.CREATED_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.CREATED_DATE_FORMAT = format.toString();
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                        });
                        // Create a JSON model for the alert data
                        var oModelAlertData = new JSONModel(data);
                        oModelAlertData.setSizeLimit(500);
                        // Set the JSON model to the view with a name "oModelAlertData"
                        that.getView().setModel(oModelAlertData, "oModelAlertData");
                    },
                    error: function (e) {
                    }
                });
            });
        },

        /**
         * Loads alert type data and binds it to the view model.
         *
         * @function
         * @private
         */
        onLoadAlertTypeDisplay: function () {
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                $.ajax({
                    url: that.URL + "/alerttypedisplay",
                    type: 'GET',
                    dataType: "json",
                    contentType: 'application/json',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                    },
                    success: function (data) {
                        // Store the alert type data in the global model
                        that.globalModel.AlertTypeData = data;
                        // Create a JSON model for the alert type data
                        var oModelAlertTypeData = new JSONModel(data);
                        oModelAlertTypeData.setSizeLimit(500);
                        that.getView().setModel(oModelAlertTypeData, "oModelAlertTypeData");
                    },
                    error: function (e) {
                    }
                });
            });
        },

        /**
         * Saves an alert entry.
         *
         * @function
         * @private
         */
        onSaveAlertAdd: function () {
            var that = this;
            var sTextCreate = that.oResourceBundle.getText("AlertCreate");
            var sTextCreated = that.oResourceBundle.getText("AlertCreated");
            // Create data object with alert information
            let data = [{
                MESSAGE_TYPE_ID: that.byId("alerttype").getSelectedKey(),
                ALERT_MESSAGE: that.byId("alertmessage").getValue(),
                STATUS: that.byId("status").getSelectedKey(),
            }]
            sap.m.MessageBox.show(sTextCreate,
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        BusyIndicator.show(0);
                        setTimeout(function () {
                            BusyIndicator.hide();
                            $.ajax({
                                url: that.URL + "/alertmsgadd",
                                type: 'POST',
                                headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                },
                                data: JSON.stringify(data),
                                contentType: 'application/json; charset=utf-8',
                                success: function (data) {
                                    // Refresh the alert display and model
                                    that.onLoadAlertdisplay();
                                    that.getView().getModel("oModel").refresh();
                                    MessageToast.show(sTextCreated);
                                },
                                error: function (e) {
                                }
                            });
                        });
                    }
                });
            // Destroy the add dialog
            that.byId("admin_alert_add").destroy();
            that.pErrorLogPopover = undefined;
        },

        /**
         * Handles the press event on a line item.
         *
         * @function
         * @param {object} oEvent - The event object representing the press event.
         * @private
         */
        onPressLineItem: function (oEvent) {
            var oTable = oEvent.getSource();
            var iSelectedIndex = oTable.getSelectedIndex();
            if (iSelectedIndex < 0) {
                this.globalModel.Alertviewsummary = null;
                this.byId("edit").setEnabled(false);
                this.byId("delete").setEnabled(false);

                return;
            }

            // Extract relevant data from the pressed line item
            var data = {
                alertmessageid: oTable.getContextByIndex(iSelectedIndex).getObject().ALERT_MESSAGES_ID,
                alerttypeid: oTable.getContextByIndex(iSelectedIndex).getObject().MESSAGE_TYPE,
                alertmessage: oTable.getContextByIndex(iSelectedIndex).getObject().ALERT_MESSAGE,
                status: oTable.getContextByIndex(iSelectedIndex).getObject().STATUS
            }
            // Update the global model with the captured data
            this.globalModel.Alertviewsummary = data;
            // Enable the "edit" and "delete" buttons
            this.byId("edit").setEnabled(true);
            this.byId("delete").setEnabled(true);
        },

        /**
         * Handles the press event for adding an alert.
         *
         * @function
         * @private
         */
        onPressAdd: function () {
            var oView = this.getView();
            var that = this;
            // Check if the popover has been loaded
            if (!that.pErrorLogPopover) {
                // Load the popover as a fragment
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.admin_alert_add",
                    controller: that
                }).then(function (oDialog) {
                    // Add the loaded popover as a dependent to the view
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            // Open the popover
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });
        },

        /**
         * Handles the close event for the alert add dialog.
         *
         * @function
         * @private
         */
        onCloseAlertAdd: function () {
            // Destroy the alert add dialog
            this.byId("admin_alert_add").destroy();
            // Set the pErrorLogPopover variable to undefined
            this.pErrorLogPopover = undefined;
        },

        /**
         * Handles the press event for editing an alert.
         *
         * @function
         * @private
         */
        onEdit: function () {
            var oView = this.getView();
            var that = this;
            // Check if the popover has been loaded
            if (!that.pErrorLogPopover) {
                // Load the popover as a fragment
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.admin_alert_edit",
                    controller: that
                }).then(function (oDialog) {
                    // Add the loaded popover as a dependent to the view
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            // Open the popover
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });
        },

        /**
         * Handles the close event for the alert edit dialog.
         *
         * @function
         * @private
         */
        onCloseEdit: function () {
            // Destroy the alert edit dialog
            this.byId("admin_alert_edit").destroy();
            // Set the pErrorLogPopover variable to undefined
            this.pErrorLogPopover = undefined;
        },

        /**
         * Handles the save event for the alert edit dialog.
         *
         * @function
         * @private
         */
        onSaveEdit: function () {
            // Destroy the alert edit dialog
            this.byId("admin_alert_edit").destroy();

            // Set the pErrorLogPopover variable to undefined
            this.pErrorLogPopover = undefined;
        }
    });
});