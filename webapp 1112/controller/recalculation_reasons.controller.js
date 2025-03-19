
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/ui/core/BusyIndicator",
    'sap/m/MessageBox',
    "sap/m/MessageToast",
    "payoutdev/model/formatter"

], function (Controller, JSONModel, Fragment, BusyIndicator, MessageBox, MessageToast, formatter) {
    "use strict";
    return Controller.extend("payoutdev.controller.recalculation_reasons", {
      formatter:formatter,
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
    that.onLoadworkreason();
  },

/**
 * Loads payout status data.
 *
 * @function
 * @private
 */
        onLoadworkreason: function () {
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // Perform AJAX request to retrieve payout status data
                $.ajax({
                    url: that.URL + "/recalreasonsdisplay",
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        data.data.map(element=>{
                            if (element.CREATED_AT) {
                                var date = element.CREATED_AT.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                        element.CREATED_AT = format.toString();
                            }
                            if (element.UPDATED_AT) {
                                var date = element.UPDATED_AT.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                        element.UPDATED_AT = format.toString();
                            }
                        })
                        // Update the global model with the retrieved data
                       // that.globalModel.StatusType = data.data
                        var oModelGetReason = new JSONModel(data);
                        oModelGetReason.setSizeLimit(500)
			 that.getView().setModel(oModelGetReason, "oModelGetReason");


                        // // Format dates in the StatusType array
                        // that.globalModel.StatusType.forEach(element => {
                        //     if (element.CREATED_DATE) {
                        //         var date = new Date(element.CREATED_DATE)
                        //         var month = date.getMonth() + 1;
                        //         if (month.toString().length > 1) {
                        //             var formatMonth = month;
                        //         } else {
                        //             var formatMonth = "0" + month;
                        //         }
                        //         var formattedDate = formatMonth + '-' + ("0" + date.getDate()).slice(-2) + '-' + date.getFullYear()
                        //         element.CREATED_DATE_FORMAT = formattedDate.toString();
                        //     } else {
                        //         element.CREATED_DATE_FORMAT = '';
                        //     }
                        // })

                        // Refresh the "oModel" in the view
                        that.getView().getModel("oModel").refresh();
                    },
                    error: function (e) {
                        console.log("error", e);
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
onPressReasonAdd: function () {
    var oView = this.getView();
    var that = this;
  
    // Check if the error log popover is not already loaded
    if (!that.pErrorLogPopover) {
      // Load the error log popover fragment
      that.pErrorLogPopover = Fragment.load({
        id: oView.getId(),
        name: "payoutdev.view.recalculation_reason_add",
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
onReasonAdd: function () {
    var that = this;
    
    // Get resource bundle texts
    var sTextCreate = that.oResourceBundle.getText("StatusCreate");
  
    // Prepare data for the AJAX request
    let data = {
        REASONS: that.byId("reasonadd").getValue(),
      CREATED_BY: that.globalModel.userinfoo
    };
  
    let reasonaddauditlogs= [{
      "CREATED_BY":that.globalModel.userinfoo,
"REQUEST_MODE":"NEW",
"DESCRIPTION":`Reason "${data.REASONS}" has been created successfully`,
"OLD_VALUE":"N/A",
"NEW_VALUE":data.REASONS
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
              url: that.URL + `/recalreasonsadd`,
              type: 'POST',
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
              },
              data: data,
              contentType: 'application/x-www-form-urlencoded',
              success: function (response) {
                // Refresh the model and load payout status
                that.getView().getModel("oModel").refresh();
                that.onLoadworkreason();
                MessageToast.show("Recalculation reason created successfully");

                $.ajax({
                  url: that.URL + "/postAuditLogs",
                  type: 'POST',
                  headers: {
                      auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                  },
                  contentType: 'application/json; charset=utf-8',
                  dataType: 'json',
                  data: JSON.stringify(reasonaddauditlogs),
                  success: function (response) {
                    //  console.log("response", response);
                  },
                  error: function (e) {
                      // console.log("e", e);
                      console.log("e.res", e.responseText);
                  }
              });
                // Clean up and destroy popover
    that.byId("recalculation_reason_add").destroy();
    that.pErrorLogPopover = undefined;
              },
              error: function (e) {
                console.log("error", e);
                // Handle errors, show warning message if necessary
                // if (e.responseText === sTextError) {
                //   MessageBox.warning(sTextWarn);
                // }
              }
            });
          });
        }
      });
  
    
  },  

/**
 * Closes the payout status add dialog and cleans up resources.
 *
 * @function
 * @private
 */
onCloseReasonAdd: function () {
    // Destroy the status add dialog
    this.byId("recalculation_reason_add").destroy();
    this.pErrorLogPopover = undefined;
  },
  
/**
   * Closes the payout status edit dialog and cleans up resources.
   *
   * @function
   * @private
   */
onCloseReasonEdit: function () {
    // Destroy the status edit dialog
    this.byId("recalculation_reason_edit").destroy();
    this.pErrorLogPopover = undefined;
  },  

/**
 * Handles the event for editing payout status.
 *
 * @function
 * @private
 */
onPressReasonEdit: function () {
    var oView = this.getView();
    var that = this;
  
    // Check if the error log popover is not already loaded
    if (!that.pErrorLogPopover) {
      // Load the error log popover fragment for editing
      that.pErrorLogPopover = Fragment.load({
        id: oView.getId(),
        name: "payoutdev.view.recalculation_reason_edit",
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
onDeleteReasondelete: function () {
            var that = this;

            // Get resource bundle texts
            var sTextDelete = that.oResourceBundle.getText("Statusdelete");
            let reasondeleteauditlogs= [{
              "CREATED_BY":that.globalModel.userinfoo,
        "REQUEST_MODE":"DELETE",
        "DESCRIPTION":`Reason "${that.reason}" has been deleted successfully`,
        "OLD_VALUE":that.reason,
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
                            url: that.URL + `/recalreasonsdelete?ID=${that.ID}`,
                            type: 'DELETE',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
        
                            success: function (response) {
              that.onLoadworkreason();
              MessageToast.show("Selected reason has been deleted successfully");

              $.ajax({
                url: that.URL + "/postAuditLogs",
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: JSON.stringify(reasondeleteauditlogs),
                success: function (response) {
                  //  console.log("response", response);
                },
                error: function (e) {
                    // console.log("e", e);
                    console.log("e.res", e.responseText);
                }
            });
              // Refresh the model in the view
              that.getView().getModel("oModel").refresh();
                            },
                            error: function (e) {
                              console.log("error", e);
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
onUpdateReasonEdit: function () {
            var that = this;

            // Get status ID and update text values
            // var statusID = that.byId("stage_id").getValue();
            var sTextUpdate = that.oResourceBundle.getText("Statusupdate");
    let reasons = that.getView().byId("reason_name").getValue()
            // Prepare data for the AJAX request
            var formData = {
                "condition": {
                    "ID": this.ID
                },
                "requestBody": {
                    "REASONS": reasons,
                    "UPDATED_BY": that.globalModel.userinfoo
                }
            }

            let reasoneditauditlogs= [{
              "CREATED_BY":that.globalModel.userinfoo,
        "REQUEST_MODE":"UPDATE",
        "DESCRIPTION":`Reason "${reasons}" has been updated successfully`,
        "OLD_VALUE":that.reason,
        "NEW_VALUE":reasons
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
                            url: that.URL + `/recalreasonsupdate`,
                            type: 'PUT',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(formData),
                            success: function (response) {
                                // Refresh the payout status data
              that.onLoadworkreason();

              // Refresh the model in the view
              that.getView().getModel("oModel").refresh();
              
              // Show success message
              MessageToast.show("Reason updated successfully");

              $.ajax({
                url: that.URL + "/postAuditLogs",
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: JSON.stringify(reasoneditauditlogs),
                success: function (response) {
                  //  console.log("response", response);

                },
                error: function (e) {
                    // console.log("e", e);
                    console.log("e.res", e.responseText);
                }
            });

              // Clean up and destroy popover
            that.byId("recalculation_reason_edit").destroy();
            that.pErrorLogPopover = undefined;
                            },
                            error: function (e) {
                              console.log("error", e);
                            }
                        });
                        });
                    }
                });
                
        },

/**
 * Handles the update operation when an item is selected.
 *
 * @function
 * @param {sap.ui.base.Event} oEvent - The event object.
 */
onPressLineItem: function (oEvent) {
            // Extract data from the selected item
            var data = {
                id: oEvent.getSource().getBindingContext("oModelGetReason").getObject().ID,
                stage: oEvent.getSource().getBindingContext("oModelGetReason").getObject().REASONS
            }
            // Set the data in the global model for later use
  // this.globalModel.statusviewsummary = data;
this.ID = data.id
this.reason = data.stage
  var oModelLineItem = new JSONModel(data);
			 this.getView().setModel(oModelLineItem, "oModelLineItem");
  // Enable the "edit" and "delete" buttons
            this.byId("edit").setEnabled(true);
            this.byId("delete").setEnabled(true);
        }
    });
});