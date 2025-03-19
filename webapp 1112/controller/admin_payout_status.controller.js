
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/ui/core/BusyIndicator",
    'sap/m/MessageBox',
    "sap/m/MessageToast",

], function (Controller, JSONModel, Fragment, BusyIndicator, MessageBox, MessageToast) {
    "use strict";
    return Controller.extend("payoutdev.controller.admin_payout_status", {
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
    that.onLoadPayoutStatus();
  },

/**
 * Loads payout status data.
 *
 * @function
 * @private
 */
        onLoadPayoutStatus: function () {
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // Perform AJAX request to retrieve payout status data
                $.ajax({
                    url: that.URL + "/statusdisplay",
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        // Update the global model with the retrieved data
                        that.globalModel.StatusType = data.data

                        // Format dates in the StatusType array
                        that.globalModel.StatusType.forEach(element => {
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
 * Handles the press event for adding a payout status.
 *
 * @function
 * @private
 */
onPressPayoutStatusAdd: function () {
    var oView = this.getView();
    var that = this;
  
    // Check if the error log popover is not already loaded
    if (!that.pErrorLogPopover) {
      // Load the error log popover fragment
      that.pErrorLogPopover = Fragment.load({
        id: oView.getId(),
        name: "payoutdev.view.admin_payout_status_add",
        controller: that
      }).then(function (oDialog) {
        // Add the popover as a dependent of the view
        oView.addDependent(oDialog);
        return oDialog;
      });
    }
  
    // Open the error log popover once it is loaded
    that.pErrorLogPopover.then(function (oDialog) {
      oDialog.open();
    });
  },  

/**
 * Handles the addition of payout status.
 *
 * @function
 * @private
 */
onPayoutStatusAdd: function () {
    var that = this;
    
    // Get resource bundle texts
    var sTextCreate = that.oResourceBundle.getText("StatusCreate");
    var sTextCreated = that.oResourceBundle.getText("StatusCreated");
    var sTextWarn = that.oResourceBundle.getText("StatusWarn");
    var sTextError = that.oResourceBundle.getText("Statuserror");
    // Prepare data for the AJAX request
    let data = {
      STATUS: that.byId("status").getValue()
    };

    let statusaddauditlogs= [{
      "CREATED_BY":that.globalModel.userinfoo,
"REQUEST_MODE":"NEW",
"DESCRIPTION":`Status ${data.STATUS} has been created successfully`,
"OLD_VALUE":"N/A",
"NEW_VALUE":data.STATUS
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
  
            // Perform AJAX request to add payout status
            $.ajax({
              url: that.URL + `/statusadd?CREATED_BY=${that.globalModel.userinfoo}`,
              type: 'POST',
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
              },
              data: data,
              contentType: 'application/x-www-form-urlencoded',
              success: function (response) {
                // Refresh the model and load payout status
                that.getView().getModel("oModel").refresh();
                that.onLoadPayoutStatus();
                MessageToast.show(sTextCreated);

                $.ajax({
                  url: that.URL + "/postAuditLogs",
                  type: 'POST',
                  headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                  },
                  contentType: 'application/json; charset=utf-8',
                  dataType: 'json',
                  data: JSON.stringify(statusaddauditlogs),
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
                // Handle errors, show warning message if necessary
                if (e.responseText === sTextError) {
                  MessageBox.warning(sTextWarn);
                }
              }
            });
          });
        }
      });
  
    // Clean up and destroy popover
    that.byId("admin_payout_status_add").destroy();
    that.pErrorLogPopover = undefined;
  },  

/**
 * Closes the payout status add dialog and cleans up resources.
 *
 * @function
 * @private
 */
onClosePayoutStatusAdd: function () {
    // Destroy the status add dialog
    this.byId("admin_payout_status_add").destroy();
    this.pErrorLogPopover = undefined;
  },
  
/**
   * Closes the payout status edit dialog and cleans up resources.
   *
   * @function
   * @private
   */
  onClosePayoutStatusEdit: function () {
    // Destroy the status edit dialog
    this.byId("admin_payout_status_edit").destroy();
    this.pErrorLogPopover = undefined;
  },  

/**
 * Handles the event for editing payout status.
 *
 * @function
 * @private
 */
onPayoutStatusEdit: function () {
    var oView = this.getView();
    var that = this;
  
    // Check if the error log popover is not already loaded
    if (!that.pErrorLogPopover) {
      // Load the error log popover fragment for editing
      that.pErrorLogPopover = Fragment.load({
        id: oView.getId(),
        name: "payoutdev.view.admin_payout_status_edit",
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
 * Handles the deletion of a payout status.
 *
 * @function
 * @private
 */
        onDeleteStatus: function () {
            var that = this;

            // Get status information for deletion
            var statusDelete = this.globalModel.statusviewsummary;
            var deleteStatusId = this.globalModel.statusviewsummary.id;

            // Get resource bundle texts
            var sTextDelete = that.oResourceBundle.getText("Statusdelete");
            var sTextDeleted = that.oResourceBundle.getText("StatusDeleted");

            let statusdeleteauditlogs= [{
              "CREATED_BY":that.globalModel.userinfoo,
        "REQUEST_MODE":"DELETE",
        "DESCRIPTION":`Status ${that.status} has been deleted successfully`,
        "OLD_VALUE":that.status,
        "NEW_VALUE":"N/A"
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

          // Perform AJAX request to delete payout status
                        $.ajax({
                            url: that.URL + `/statusdelete/${that.globalModel.userinfoo}?ID=${deleteStatusId}`,
                            type: 'DELETE',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(statusDelete),
                            success: function (response) {
                                // Refresh the payout status data
              that.onLoadPayoutStatus();
              MessageToast.show(sTextDeleted);

              // Clear selected status details
              that.globalModel.statusviewsummary = "";

              // Refresh the model in the view
              that.getView().getModel("oModel").refresh();

              $.ajax({
                url: that.URL + "/postAuditLogs",
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: JSON.stringify(statusdeleteauditlogs),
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
 * Handles the update of a payout status after editing.
 *
 * @function
 * @private
 */
        onUpdatePayoutStatusEdit: function () {
            var that = this;

            // Get status ID and update text values
            var statusID = that.byId("status_id").getValue();
            var sTextUpdate = that.oResourceBundle.getText("Statusupdate");
            var sTextUpdated = that.oResourceBundle.getText("StatusUpdated");
          let status = that.getView().byId("status_name").getValue()

            // Prepare data for the AJAX request
            var formData = {
                requestBody: {
                    STATUS: that.getView().byId("status_name").getValue()
                }
            };


            let statuseditauditlogs= [{
              "CREATED_BY":that.globalModel.userinfoo,
        "REQUEST_MODE":"UPDATE",
        "DESCRIPTION":`Status ${status} has been updated successfully`,
        "OLD_VALUE":that.status,
        "NEW_VALUE":status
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

          // Perform AJAX request to update payout status
                        $.ajax({
                            url: that.URL + `/statusupdate/${statusID}?CREATED_BY=${that.globalModel.userinfoo}`,
                            type: 'PUT',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(formData),
                            success: function (response) {
                                // Refresh the payout status data
              that.onLoadPayoutStatus();

              // Refresh the model in the view
              that.getView().getModel("oModel").refresh();
              
              // Show success message
              MessageToast.show(sTextUpdated);

              $.ajax({
                url: that.URL + "/postAuditLogs",
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: JSON.stringify(statuseditauditlogs),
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
            that.byId("admin_payout_status_edit").destroy();
            that.pErrorLogPopover = undefined;
        },

/**
 * Handles the update operation when an item is selected.
 *
 * @function
 * @param {sap.ui.base.Event} oEvent - The event object.
 */
        onUpdate: function (oEvent) {
            // Extract data from the selected item
            var data = {
                id: oEvent.getSource().getBindingContext("oModel").getObject().ID,
                status: oEvent.getSource().getBindingContext("oModel").getObject().STATUS
            }
            // Set the data in the global model for later use
  this.globalModel.statusviewsummary = data;
this.status= data.status;
  // Enable the "edit" and "delete" buttons
            this.byId("edit").setEnabled(true);
            this.byId("delete").setEnabled(true);
        }
    });
});