sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/ui/core/Fragment",
  "sap/ui/core/BusyIndicator",
  'sap/m/MessageBox',

], function (Controller, JSONModel, Fragment, BusyIndicator, MessageBox) {
  "use strict";
  return Controller.extend("payoutdev.controller.admin_payout_type", {
    /**
     * Initialization function called when the view is instantiated.
     *
     * @function
     * @private
     */
    onInit: function () {
      var that = this;
      // Get the resource bundle from the "i18n" model
      that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
      // Get the global model from the owner component
      that.globalModel = that.getOwnerComponent().getModel("globalModel");
      // Create a new JSONModel using the global model
      var oModel = new sap.ui.model.json.JSONModel(that.globalModel);
      // Set size limit for the model
      oModel.setSizeLimit(500);
      // Set the model to the view with a named model "oModel"
      that.getView().setModel(oModel, "oModel");
      // Get the URL from Component
      that.URL = that.globalModel.URL
      // Call the function to load payout status
      that.onLoadPayoutType();
    },

    /**
     * Loads payout type data.
     *
     * @function
     * @private
     */
    onLoadPayoutType: function () {
      var that = this;
      // Show busy indicator
      BusyIndicator.show(0);

      // Delay execution to simulate asynchronous operation
      setTimeout(function () {
        // Hide busy indicator after delay
        BusyIndicator.hide();

        // Perform AJAX request to retrieve payout type data
        $.ajax({
          url: that.URL + "/typedisplay",
          type: 'GET',
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          },
          dataType: "json",
          async: false,
          contentType: 'application/json',
          success: function (data) {
            // Update the global model with the retrieved data
            that.globalModel.PayoutType = data.data;

            // Format dates in the PayoutType array
            that.globalModel.PayoutType.forEach(element => {
              if (element.CREATED_DATE) {
                var date = new Date(element.CREATED_DATE)
                var month = date.getMonth() + 1;
                if (month.toString().length > 1) {
                  var formatMonth = month;
                } else {
                  var formatMonth = "0" + month;
                }
                var formattedDate = formatMonth + '/' + ("0" + date.getDate()).slice(-2) + '/' + date.getFullYear()
                element.CREATED_DATE_FORMAT = formattedDate.toString();
              } else {
                element.CREATED_DATE_FORMAT = '';
              }
              if (element.UPDATED_DATE) {
                var date = new Date(element.UPDATED_DATE)
                var month = date.getMonth() + 1;
                if (month.toString().length > 1) {
                  var formatMonth = month;
                } else {
                  var formatMonth = "0" + month;
                }
                var formattedDate = formatMonth + '/' + ("0" + date.getDate()).slice(-2) + '/' + date.getFullYear()
                element.UPDATED_DATE = formattedDate.toString();
              } else {
                element.UPDATED_DATE = '';
              }
            })
            // Refresh the "oModel" in the view
            that.getView().getModel("oModel").refresh();
          },
          error: function (e) {
          }
        });
      });
    },

    /**
     * Handles the press event for adding a payout type.
     *
     * @function
     * @private
     */
    onPressAdd: function () {
      var oView = this.getView();
      var that = this;

      // Check if the error log popover is not already loaded
      if (!that.pErrorLogPopover) {
        // Load the error log popover fragment for adding
        that.pErrorLogPopover = Fragment.load({
          id: oView.getId(),
          name: "payoutdev.view.admin_payout_type_add",
          controller: that
        }).then(function (oDialog) {
          // Add the popover as a dependent of the view
          oView.addDependent(oDialog);
          return oDialog;
        });
      }

      // Open the error log popover for adding once it is loaded
      that.pErrorLogPopover.then(function (oDialog) {
        oDialog.open();
      });
    },

    /**
     * Handles the save operation after adding a payout type.
     *
     * @function
     * @private
     */
    onSavePayoutTypeAdd: function () {
      var that = this;

      // Get resource bundle texts
      var sTextCreate = that.oResourceBundle.getText("TypeCreate");
      var sTextCreated = that.oResourceBundle.getText("TypeCreated");
      var sTextWarn = that.oResourceBundle.getText("TypeWarn");
      var sTextError = that.oResourceBundle.getText("Typeerror");
      let payouttype = that.byId("productInputpayout").getValue()
      // Prepare data for the AJAX request
      let data = {
        PAYOUT_TYPE: that.byId("productInputpayout").getValue()
      };

      let typeauditlogs = [{
        "CREATED_BY": that.globalModel.userinfoo,
        "REQUEST_MODE": "NEW",
        "DESCRIPTION": `Payout type ${payouttype} has been created successfully`,
        "OLD_VALUE": "N/A",
        "NEW_VALUE": payouttype
      }
      ]

      // Show confirmation dialog
      sap.m.MessageBox.show(sTextCreate,
        sap.m.MessageBox.Icon.QUESTION,
        "Confirmation",
        [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
        function (oAction) {
          if (oAction === sap.m.MessageBox.Action.YES) {
            // Show busy indicator
            BusyIndicator.show(0);

            // Delay execution to simulate asynchronous operation
            setTimeout(function () {
              // Hide busy indicator after delay
              BusyIndicator.hide();

              // Perform AJAX request to add payout type
              $.ajax({
                url: that.URL + `/typeadd?CREATED_BY=${that.globalModel.userinfoo}`,
                type: 'POST',
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                data: data,
                contentType: 'application/x-www-form-urlencoded',
                success: function (response) {
                  // Refresh the payout type data
                  that.onLoadPayoutType();

                  // Refresh the model in the view
                  that.getView().getModel("oModel").refresh();

                  // Show success message
                  MessageBox.success(sTextCreated);

                  $.ajax({
                    url: that.URL + "/postAuditLogs",
                    type: 'POST',
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    data: JSON.stringify(typeauditlogs),
                    success: function (response) {
                      //  console.log("response", response);

                    },
                    error: function (e) {
                      // console.log("e", e);
                      console.log("e.res", e.responseText);
                    }
                  });
                },
                error: function (e) {
                  if (e.responseText === sTextError) {
                    MessageBox.warning(sTextWarn);
                  }
                }
              });
            });
          }
        });

      // Clean up and destroy popover
      that.byId("admin_payout_type_add").destroy();
      that.pErrorLogPopover = undefined;
    },

    /**
     * Closes the dialog for adding payout types and cleans up resources.
     *
     * @function
     * @private
     */
    onClosePayoutTypeAdd: function () {
      // Clean up and destroy popover
      this.byId("admin_payout_type_add").destroy();
      this.pErrorLogPopover = undefined;
    },

    /**
     * Handles the press event for deleting a payout type.
     *
     * @function
     * @private
     */
    onPressDelete: function () {
      var that = this;

      // Get payout type information for deletion
      var payoutDelete = that.globalModel.payouttypeviewsummary;
      var payoutDeleteid = that.globalModel.payouttypeviewsummary.id;

      // Get resource bundle texts
      var sTextDelete = that.oResourceBundle.getText("Typedelete");
      var sTextDeleted = that.oResourceBundle.getText("TypeDeleted");

      let typedeleteauditlogs = [{
        "CREATED_BY": that.globalModel.userinfoo,
        "REQUEST_MODE": "DELETE",
        "DESCRIPTION": `Payout type ${that.type} has been deleted successfully`,
        "OLD_VALUE": that.type,
        "NEW_VALUE": "N/A"
      }
      ]
      // Show confirmation dialog
      sap.m.MessageBox.show(sTextDelete,
        sap.m.MessageBox.Icon.QUESTION,
        "Confirmation",
        [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
        function (oAction) {
          if (oAction === sap.m.MessageBox.Action.YES) {
            // Show busy indicator
            BusyIndicator.show(0);

            // Delay execution to simulate asynchronous operation
            setTimeout(function () {
              // Hide busy indicator after delay
              BusyIndicator.hide();

              // Perform AJAX request to delete payout type
              $.ajax({
                url: that.URL + `/typedelete/${that.globalModel.userinfoo}?ID=${payoutDeleteid}`,
                type: 'DELETE',
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: JSON.stringify(payoutDelete),
                success: function (response) {
                  // Refresh the payout type data
                  that.onLoadPayoutType();

                  // Refresh the model in the view
                  that.getView().getModel("oModel").refresh();

                  // Show success message
                  MessageBox.success(sTextDeleted);

                  $.ajax({
                    url: that.URL + "/postAuditLogs",
                    type: 'POST',
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    data: JSON.stringify(typedeleteauditlogs),
                    success: function (response) {
                      //  console.log("response", response);

                    },
                    error: function (e) {
                      // console.log("e", e);
                      console.log("e.res", e.responseText);
                    }
                  });
                },
                error: function (e) {
                }
              });
            });
          }
        });
    },

    /**
     * Handles the press event for editing a payout type.
     *
     * @function
     * @private
     */
    onPressEdit: function () {
      var oView = this.getView();
      var that = this;

      // Check if the error log popover is not already loaded
      if (!that.pErrorLogPopover) {
        // Load the error log popover fragment for editing
        that.pErrorLogPopover = Fragment.load({
          id: oView.getId(),
          name: "payoutdev.view.admin_payout_type_edit",
          controller: that
        }).then(function (oDialog) {
          // Add the popover as a dependent of the view
          oView.addDependent(oDialog);
          return oDialog;
        });
      }

      // Open the error log popover for editing once it is loaded
      that.pErrorLogPopover.then(function (oDialog) {
        oDialog.open();
      });
    },

    /**
     * Handles the update operation after editing a payout type.
     *
     * @function
     * @private
     */
    onUpdated: function () {
      var that = this;

      // Get payout type ID and update text values
      var payoutEdit = that.byId("id").getValue();

      // Get resource bundle texts
      var sTextUpdate = that.oResourceBundle.getText("Typeupdate");
      var sTextUpdated = that.oResourceBundle.getText("TypeUpdated");
      let payouttype = that.byId("payouttype").getValue()
      // Prepare data for the AJAX request
      let formData = {
        requestBody: {
          PAYOUT_TYPE: that.byId("payouttype").getValue()
        }
      };

      let typeditauditlogs = [{
        "CREATED_BY": that.globalModel.userinfoo,
        "REQUEST_MODE": "UPDATE",
        "DESCRIPTION": `Payout type ${payouttype} has been updated successfully`,
        "OLD_VALUE": that.type,
        "NEW_VALUE": payouttype
      }
      ]
      // Show confirmation dialog
      sap.m.MessageBox.show(sTextUpdate,
        sap.m.MessageBox.Icon.QUESTION,
        "Confirmation",
        [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
        function (oAction) {
          if (oAction === sap.m.MessageBox.Action.YES) {
            // Show busy indicator
            BusyIndicator.show(0);

            // Delay execution to simulate asynchronous operation
            setTimeout(function () {
              // Hide busy indicator after delay
              BusyIndicator.hide();

              // Perform AJAX request to update payout type
              $.ajax({
                url: that.URL + `/typeupdate/${payoutEdit}?CREATED_BY=${that.globalModel.userinfoo}`,
                type: 'PUT',
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: JSON.stringify(formData),
                success: function (response) {
                  // Refresh the payout type data
                  that.onLoadPayoutType();

                  // Refresh the model in the view
                  that.getView().getModel("oModel").refresh();

                  // Show success message
                  MessageBox.success(sTextUpdated);

                  $.ajax({
                    url: that.URL + "/postAuditLogs",
                    type: 'POST',
                    headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    data: JSON.stringify(typeditauditlogs),
                    success: function (response) {
                      //  console.log("response", response);

                    },
                    error: function (e) {
                      // console.log("e", e);
                      console.log("e.res", e.responseText);
                    }
                  });
                },
                error: function (e) {
                }
              });
            });
          }
        });
      // Clean up and destroy popover
      that.byId("admin_payout_type_edit").destroy();
      that.pErrorLogPopover = undefined;
    },

    /**
     * Handles the line item selection event for a payout type.
     *
     * @function
     * @private
     * @param {sap.ui.base.Event} oEvent - The event object.
     */
    onLineItem: function (oEvent) {
      var oTable = oEvent.getSource();
      var iSelectedIndex = oTable.getSelectedIndex();
      if (iSelectedIndex < 0) {
        this.globalModel.payouttypeviewsummary = null;
        this.type = null;
        this.byId("edit").setEnabled(false);
        this.byId("delete").setEnabled(false);
        return;
      }
      // Extract data from the selected payout type item
      var data = {
        id: oTable.getContextByIndex(iSelectedIndex).getObject().ID,
        payouttype: oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_TYPE
      }
      this.type = data.payouttype
      // Set the data in the global model for later use
      this.globalModel.payouttypeviewsummary = data;

      // Enable the "edit" and "delete" buttons
      this.byId("edit").setEnabled(true);
      this.byId("delete").setEnabled(true);
    },

    /**
     * Closes the dialog for editing payout types and cleans up resources.
     *
     * @function
     */
    onClosePayoutTypeEdit: function () {
      // Clean up and destroy popover
      this.byId("admin_payout_type_edit").destroy();
      this.pErrorLogPopover = undefined;
    },
  });
});